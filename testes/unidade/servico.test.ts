import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ErroRegra, Servico } from '../../src/aplicacao/servico';
import { instanteLocal } from '../../src/dominio/datas';
import { compilarPlano } from '../../src/dominio/plano/compilador';
import type { PlanoCompilado } from '../../src/dominio/tipos';
import { BancoHTK } from '../../src/infra/banco';
import { fonteFicticia } from '../fixtures/plano-ficticio';

const plano = compilarPlano(fonteFicticia(), { hoje: '2026-12-11' }).plano as PlanoCompilado;

class RelogioTeste {
  t = instanteLocal('2026-12-11', 5, 0);
  ok = true;
  agora() { return this.t; }
  verificada() { return this.ok; }
  ir(data: string, hh: number, mm = 0) { this.t = instanteLocal(data, hh, mm); }
  avancar(min: number) { this.t += min * 60_000; }
}

let n = 0;
let db: BancoHTK;
let rel: RelogioTeste;
let svc: Servico;

beforeEach(async () => {
  db = new BancoHTK(`teste-${++n}`);
  rel = new RelogioTeste();
  svc = new Servico(db, plano, rel);
  await svc.encerrarDias(); // define início de uso
});

async function erroDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return 'sem erro';
  } catch (e) {
    expect(e).toBeInstanceOf(ErroRegra);
    return (e as ErroRegra).motivo;
  }
}

describe('fluxo de execução', () => {
  it('executa uma corrida: iniciar → pausar → encerrar → salvar (imutável)', async () => {
    await svc.iniciar('2026-12-11#corrida');
    rel.avancar(10);
    await svc.pausar();
    rel.avancar(5);
    await svc.retomar();
    rel.avancar(30);
    await svc.encerrarSessao();
    const r = await svc.salvar('2026-12-11#corrida', { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1700 });
    expect(r.sessao).toMatchObject({ brutoSeg: 45 * 60, liquidoSeg: 40 * 60, tempoManual: false });
    expect(r.planejado?.id).toBe('2026-12-11#corrida');
    expect(await db.sessao.count()).toBe(0);
    expect(await erroDe(svc.salvar('2026-12-11#corrida', { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1700 }, 60))).toBe('ja_registrada');
    expect(await erroDe(svc.iniciar('2026-12-11#corrida'))).toBe('ja_registrada');
  });

  it('banco garante um registro por atividade mesmo se a regra falhar', async () => {
    await svc.salvar('2026-12-11#estudo', { tipo: 'estudo', bloco: 'aula', questoes: 0, acertos: 0 }, 3600);
    const r = (await db.registros.toArray())[0]!;
    await expect(db.registros.add({ ...r, seq: 99 })).rejects.toThrow();
  });

  it('futuro, sem hora verificada e duas sessões são recusados', async () => {
    expect(await erroDe(svc.iniciar('2026-12-14#corrida'))).toBe('data_futura');
    expect(await erroDe(svc.salvar('2026-12-14#corrida', { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1500 }, 1500))).toBe('data_futura');
    rel.ok = false;
    expect(await erroDe(svc.iniciar('2026-12-11#corrida'))).toBe('hora_nao_verificada');
    rel.ok = true;
    await svc.iniciar('2026-12-11#corrida');
    expect(await erroDe(svc.iniciar('2026-12-11#estudo'))).toBe('outra_sessao');
  });

  it('B2: duração manual só no mesmo dia; resultado incompatível é recusado', async () => {
    const r = await svc.salvar('2026-12-11#estudo', { tipo: 'estudo', bloco: 'mentoria', questoes: 0, acertos: 0 }, 5400);
    expect(r.sessao).toMatchObject({ liquidoSeg: 5400, tempoManual: true });
    expect(await erroDe(svc.salvar('2026-12-11#peito', { tipo: 'estudo', bloco: 'aula', questoes: 0, acertos: 0 }, 60))).toBe('validacao');
  });

  it('A6: bloco extra soma horas e é registrado como extra', async () => {
    const id = await svc.iniciarExtra();
    rel.avancar(50);
    await svc.encerrarSessao();
    const r = await svc.salvar(id, { tipo: 'estudo', bloco: 'questoes', questoes: 30, acertos: 21 });
    expect(r).toMatchObject({ origem: 'extra', data: '2026-12-11', pilar: 'intelectual', planejado: null });
    expect(r.sessao?.liquidoSeg).toBe(50 * 60);
  });

  it('D4: sessão iniciada às 23h pode ser salva à 01h do dia seguinte', async () => {
    rel.ir('2026-12-11', 23, 0);
    await svc.iniciar('2026-12-11#peito');
    rel.ir('2026-12-12', 1, 0);
    await svc.encerrarDias(); // não fecha o dia 11 ainda
    expect(await db.diasEncerrados.count()).toBe(0);
    await svc.encerrarSessao();
    const r = await svc.salvar('2026-12-11#peito', {
      tipo: 'musculacao',
      exercicios: [{ nome: 'Supino reto', levantamento: 'supino', series: [{ repeticoes: 5, cargaKg: 80 }] }]
    });
    expect(r.data).toBe('2026-12-11');
    await svc.encerrarDias();
    const regs = await db.registros.toArray();
    expect(regs.filter((x) => x.status === 'nao_realizada').map((x) => x.atividadeId).sort()).toEqual(['2026-12-11#corrida', '2026-12-11#estudo']);
  });

  it('encerramento descarta sessão expirada e registra "não realizada"', async () => {
    await svc.iniciar('2026-12-11#corrida');
    rel.ir('2026-12-12', 9);
    const n = await svc.encerrarDias();
    expect(n).toBe(3);
    expect(await db.sessao.count()).toBe(0);
    expect(await erroDe(svc.salvar('2026-12-11#corrida', { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1500 }, 1500))).toBe('ja_registrada');
  });

  it('encerramento não roda sem hora verificada', async () => {
    rel.ir('2026-12-20', 9);
    rel.ok = false;
    expect(await svc.encerrarDias()).toBe(0);
    expect(await db.diasEncerrados.count()).toBe(0);
  });
});

describe('backup e restauração', () => {
  it('gera, recusa restaurar em app não vazio, restaura em app vazio', async () => {
    await svc.salvar('2026-12-11#estudo', { tipo: 'estudo', bloco: 'aula', questoes: 10, acertos: 8 }, 3600);
    rel.ir('2026-12-12', 9);
    await svc.encerrarDias();
    const b = JSON.parse(JSON.stringify(await svc.gerarBackup()));
    expect(b.registros.length).toBe(3);
    await expect(svc.restaurar(b)).rejects.toThrow(/app vazio/);

    const db2 = new BancoHTK(`teste-restaura-${n}`);
    const svc2 = new Servico(db2, plano, rel);
    expect(await svc2.restaurar(b)).toBe(3);
    expect((await svc2.verificarIntegridade()).ok).toBe(true);
    expect((await db2.meta.get('inicioUso'))?.valor).toBe('2026-12-11');
    // Continua a cadeia após restaurar
    await svc2.salvar('2026-12-12#teste5k', { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1500 }, 1500);
    expect((await svc2.verificarIntegridade()).ok).toBe(true);
  });

  it('recusa backup adulterado', async () => {
    await svc.salvar('2026-12-11#estudo', { tipo: 'estudo', bloco: 'aula', questoes: 10, acertos: 8 }, 3600);
    const b = JSON.parse(JSON.stringify(await svc.gerarBackup()));
    b.registros[0].resultado.acertos = 10;
    const svc2 = new Servico(new BancoHTK(`teste-adult-${n}`), plano, rel);
    await expect(svc2.restaurar(b)).rejects.toThrow(/alterado ou está corrompido/);
  });
});
