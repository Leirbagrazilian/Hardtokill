import { describe, expect, it } from 'vitest';
import { instanteLocal } from '../../src/dominio/datas';
import { calcularEncerramento } from '../../src/dominio/encerramento';
import { estadoAtividade, podeGravar, podeIniciar, type Contexto } from '../../src/dominio/estados';
import { canonico, montarBackup, selar, validarBackup, verificarCadeia, HASH_INICIAL } from '../../src/dominio/integridade';
import { e1rm, indexar, marcasProva, resumoDia, sequencias } from '../../src/dominio/metricas';
import { compilarPlano } from '../../src/dominio/plano/compilador';
import { tempos, lerTempo } from '../../src/dominio/sessao';
import type { DadosRegistro, PlanoCompilado, Registro, SessaoAtiva } from '../../src/dominio/tipos';
import { avaliarResultado } from '../../src/dominio/validacao';
import { fonteFicticia } from '../fixtures/plano-ficticio';

const plano = compilarPlano(fonteFicticia(), { hoje: '2026-12-11' }).plano as PlanoCompilado;
const ativ = (id: string) => plano.atividades.find((a) => a.id === id)!;

function ctx(hoje: string, hh = 12, registros: Registro[] = [], sessao: SessaoAtiva | null = null): Contexto {
  return { hoje, agora: instanteLocal(hoje, hh), registros: new Map(registros.map((r) => [r.atividadeId, r])), sessao };
}

async function registrar(lista: Registro[], dados: Partial<DadosRegistro> & { atividadeId: string; data: string }): Promise<Registro> {
  const a = plano.atividades.find((x) => x.id === dados.atividadeId) ?? null;
  const base: DadosRegistro = {
    pilar: a?.pilar ?? 'intelectual',
    tipo: a?.tipo ?? 'estudo',
    status: 'concluida',
    origem: 'execucao',
    versaoPlano: 1,
    planejado: a,
    sessao: { inicio: 0, fim: 0, brutoSeg: 3600, liquidoSeg: 3600, tempoManual: false },
    resultado: a?.tipo === 'estudo' || !a ? { tipo: 'estudo', bloco: 'individual', questoes: 10, acertos: 7 } : { tipo: 'nenhum' },
    criadoEm: 0,
    ...dados
  };
  const r = await selar(base, lista.length + 1, lista.at(-1)?.hash ?? HASH_INICIAL);
  lista.push(r);
  return r;
}

describe('estados e bloqueio de futuro', () => {
  it('atividade futura é só consulta', () => {
    const c = ctx('2026-12-11');
    const a = ativ('2026-12-14#corrida');
    expect(estadoAtividade(a, c)).toBe('futura');
    expect(podeIniciar(a, c, true)).toBe('data_futura');
    expect(podeGravar(a.id, a.data, c, true, true)).toBe('data_futura');
  });
  it('hoje fica disponível; sem hora verificada nada é permitido', () => {
    const a = ativ('2026-12-11#corrida');
    expect(estadoAtividade(a, ctx('2026-12-11'))).toBe('disponivel');
    expect(podeIniciar(a, ctx('2026-12-11'), false)).toBe('hora_nao_verificada');
  });
  it('B3: uma sessão por vez', () => {
    const s: SessaoAtiva = { chave: 'unica', atividadeId: '2026-12-11#corrida', data: '2026-12-11', extra: false, inicio: 0, pausas: [] };
    const c = ctx('2026-12-11', 12, [], s);
    expect(estadoAtividade(ativ('2026-12-11#estudo'), c)).toBe('bloqueada_outra_sessao');
    expect(podeIniciar(ativ('2026-12-11#estudo'), c, true)).toBe('outra_sessao');
  });
  it('D4: sessão de ontem pode ser gravada até 02h00, não depois', () => {
    const s: SessaoAtiva = { chave: 'unica', atividadeId: '2026-12-11#peito', data: '2026-12-11', extra: false, inicio: 0, pausas: [] };
    expect(podeGravar(s.atividadeId, '2026-12-11', ctx('2026-12-12', 1, [], s), true, true)).toBeNull();
    expect(podeGravar(s.atividadeId, '2026-12-11', ctx('2026-12-12', 2, [], s), true, true)).toBe('data_passada');
    // Sem sessão iniciada ontem, nada de ontem pode ser gravado
    expect(podeGravar('2026-12-11#estudo', '2026-12-11', ctx('2026-12-12', 1, [], s), true, true)).toBe('data_passada');
  });
  it('descanso não é missão', () => {
    expect(estadoAtividade(ativ('2026-12-13#descanso'), ctx('2026-12-13'))).toBe('descanso');
  });
});

describe('encerramento diário', () => {
  const base = { plano, inicioUso: '2026-12-11', diasEncerrados: new Set<string>(), registros: new Map(), sessao: null };

  it('fecha ontem e gera "não realizada" para cada missão pendente', () => {
    const s = calcularEncerramento({ ...base, hoje: '2026-12-12', agora: instanteLocal('2026-12-12', 8) });
    expect(s.datas).toEqual(['2026-12-11']);
    expect(s.novos.map((n) => n.atividadeId)).toEqual(['2026-12-11#corrida', '2026-12-11#estudo', '2026-12-11#peito']);
    expect(s.novos.every((n) => n.status === 'nao_realizada' && n.data === '2026-12-11')).toBe(true);
  });
  it('app fechado por 3 e 30 dias: todos os dias fechados com a data original, descanso ignorado', () => {
    const s3 = calcularEncerramento({ ...base, hoje: '2026-12-14', agora: instanteLocal('2026-12-14', 8) });
    expect(s3.datas).toEqual(['2026-12-11', '2026-12-12', '2026-12-13']);
    expect(s3.novos.some((n) => n.tipo === 'descanso')).toBe(false);
    const s30 = calcularEncerramento({ ...base, hoje: '2027-01-10', agora: instanteLocal('2027-01-10', 8) });
    expect(s30.datas.length).toBe(30);
    expect(s30.novos.some((n) => n.data === '2026-12-25')).toBe(false);
  });
  it('não refaz dias já encerrados nem registros existentes', () => {
    const s = calcularEncerramento({
      ...base,
      hoje: '2026-12-13',
      agora: instanteLocal('2026-12-13', 8),
      diasEncerrados: new Set(['2026-12-11'])
    });
    expect(s.datas).toEqual(['2026-12-12']);
  });
  it('D8: dias antes do início de uso não viram "não realizada"', () => {
    const s = calcularEncerramento({ ...base, inicioUso: '2026-12-20', hoje: '2026-12-22', agora: instanteLocal('2026-12-22', 8) });
    expect(s.datas).toEqual(['2026-12-20', '2026-12-21']);
  });
  it('D4: sessão cruzando a meia-noite segura o encerramento até 02h00', () => {
    const sessao: SessaoAtiva = { chave: 'unica', atividadeId: '2026-12-11#peito', data: '2026-12-11', extra: false, inicio: 0, pausas: [] };
    const antes = calcularEncerramento({ ...base, sessao, hoje: '2026-12-12', agora: instanteLocal('2026-12-12', 1, 30) });
    expect(antes.datas).toEqual([]);
    const depois = calcularEncerramento({ ...base, sessao, hoje: '2026-12-12', agora: instanteLocal('2026-12-12', 2, 0) });
    expect(depois.datas).toEqual(['2026-12-11']);
    expect(depois.descartarSessao).toBe(true);
    expect(depois.novos.map((n) => n.atividadeId)).toContain('2026-12-11#peito');
  });
  it('fim do ciclo: nada além de 2027-12-11', () => {
    const s = calcularEncerramento({ ...base, inicioUso: '2027-12-10', hoje: '2028-01-05', agora: instanteLocal('2028-01-05', 8) });
    expect(s.datas).toEqual(['2027-12-10', '2027-12-11']);
  });
});

describe('fórmulas', () => {
  it('% do dia, extras fora do percentual, dia sem missões = null', async () => {
    const regs: Registro[] = [];
    await registrar(regs, { atividadeId: '2026-12-11#corrida', data: '2026-12-11', resultado: { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1500 } });
    await registrar(regs, { atividadeId: '2026-12-11#estudo', data: '2026-12-11' });
    await registrar(regs, { atividadeId: 'extra:2026-12-11:1', data: '2026-12-11', origem: 'extra', planejado: null });
    const ix = indexar(plano, regs);
    const r = resumoDia(ix, '2026-12-11');
    expect(r.missoes).toBe(3);
    expect(r.concluidas).toBe(2);
    expect(r.pct).toBeCloseTo(2 / 3);
    expect(r.estudoSeg).toBe(7200); // bloco + extra
    expect(r.questoes).toBe(20);
    expect(resumoDia(ix, '2026-12-13').pct).toBeNull();
  });

  it('sequência: descanso não quebra nem soma; hoje incompleto não quebra', async () => {
    const regs: Registro[] = [];
    const completar = async (data: string) => {
      for (const a of plano.atividades.filter((x) => x.data === data && x.tipo !== 'descanso')) {
        await registrar(regs, { atividadeId: a.id, data, resultado: a.tipo === 'estudo' ? { tipo: 'estudo', bloco: 'aula', questoes: 0, acertos: 0 } : { tipo: 'nenhum' } });
      }
    };
    await completar('2026-12-11'); // sex
    await completar('2026-12-12'); // sab
    // 13 = domingo (descanso)
    const ix = indexar(plano, regs);
    expect(sequencias(ix, '2026-12-11', '2026-12-14')).toEqual({ atual: 2, maior: 2 });
    // 15 (ter) não completo e já passado → quebra
    expect(sequencias(ix, '2026-12-11', '2026-12-16')).toEqual({ atual: 0, maior: 2 });
  });

  it('1RM estimado (Epley) só para 1–10 repetições', () => {
    expect(e1rm(100, 1)).toBe(100);
    expect(e1rm(90, 2)).toBeCloseTo(96);
    expect(e1rm(100, 12)).toBeNull();
  });

  it('marca de 5 km só a partir de teste', async () => {
    const regs: Registro[] = [];
    await registrar(regs, { atividadeId: '2026-12-11#corrida', data: '2026-12-11', resultado: { tipo: 'corrida', distanciaKm: 5, tempoSeg: 1200 } });
    await registrar(regs, { atividadeId: '2026-12-12#teste5k', data: '2026-12-12', resultado: { tipo: 'corrida', distanciaKm: 5.02, tempoSeg: 1700 } });
    expect(marcasProva(regs, 5)).toEqual([{ data: '2026-12-12', tempoSeg: 1700 }]);
  });
});

describe('cronômetro e validação', () => {
  it('tempo bruto e líquido descontam pausas', () => {
    const s: SessaoAtiva = { chave: 'unica', atividadeId: 'x', data: 'd', extra: false, inicio: 0, pausas: [{ inicio: 600_000, fim: 900_000 }], encerradaEm: 3_600_000 };
    expect(tempos(s, 9_999_999)).toEqual({ brutoSeg: 3600, liquidoSeg: 3300 });
  });
  it('lê tempos digitados', () => {
    expect(lerTempo('27:42')).toBe(1662);
    expect(lerTempo('1:02:03')).toBe(3723);
    expect(lerTempo('25,5')).toBe(1530);
    expect(lerTempo('abc')).toBeNull();
  });
  it('acertos > questões é erro; valores fora do comum geram alerta', () => {
    expect(avaliarResultado({ tipo: 'estudo', bloco: 'questoes', questoes: 5, acertos: 6 }, null, 600).erros.length).toBe(1);
    const a = ativ('2026-12-11#corrida');
    expect(avaliarResultado({ tipo: 'corrida', distanciaKm: 50, tempoSeg: 14000 }, a, 2400).alertas.join()).toMatch(/acima do planejado/);
  });
});

describe('integridade e backup', () => {
  it('JSON canônico ignora ordem de chaves', () => {
    expect(canonico({ b: 1, a: [1, { d: 2, c: 3 }] })).toBe('{"a":[1,{"c":3,"d":2}],"b":1}');
  });
  it('detecta alteração, lacuna e quebra de encadeamento', async () => {
    const regs: Registro[] = [];
    await registrar(regs, { atividadeId: '2026-12-11#estudo', data: '2026-12-11' });
    await registrar(regs, { atividadeId: '2026-12-11#corrida', data: '2026-12-11' });
    expect((await verificarCadeia(regs)).ok).toBe(true);
    const adulterado = regs.map((r) => (r.seq === 1 ? { ...r, resultado: { tipo: 'estudo' as const, bloco: 'aula' as const, questoes: 99, acertos: 99 } } : r));
    expect(await verificarCadeia(adulterado)).toMatchObject({ ok: false, falhaEm: 1, motivo: 'conteúdo alterado' });
    expect((await verificarCadeia([regs[1]!])).ok).toBe(false);
  });
  it('backup válido passa; adulterado ou de outro ciclo é recusado', async () => {
    const regs: Registro[] = [];
    await registrar(regs, { atividadeId: '2026-12-11#estudo', data: '2026-12-11' });
    const b = montarBackup('teste-ciclo', 1, '2026-12-11', ['2026-12-11'], regs);
    expect((await validarBackup(JSON.parse(JSON.stringify(b)), 'teste-ciclo')).ok).toBe(true);
    expect(await validarBackup(b, 'outro')).toEqual({ ok: false, erro: 'ciclo' });
    const mexido = JSON.parse(JSON.stringify(b));
    mexido.registros[0].data = '2026-12-12';
    expect(await validarBackup(mexido, 'teste-ciclo')).toEqual({ ok: false, erro: 'integridade' });
    expect(await validarBackup({ foo: 1 }, 'teste-ciclo')).toEqual({ ok: false, erro: 'formato' });
  });
});

import { sha256Hex } from '../../src/dominio/sha256';
import { createHash } from 'node:crypto';
describe('SHA-256 próprio confere com vetores oficiais e com o Node', () => {
  it('vetores FIPS 180-4', () => {
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
  it('textos longos e acentuados iguais ao crypto do Node', () => {
    for (const t of ['ação não realizada — 05h30', 'x'.repeat(55), 'y'.repeat(64), 'z'.repeat(1000)]) {
      expect(sha256Hex(t)).toBe(createHash('sha256').update(t).digest('hex'));
    }
  });
});
