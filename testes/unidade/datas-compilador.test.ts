import { describe, expect, it } from 'vitest';
import { dataLocal, diasEntre, inicioDaSemana, instanteLocal, somarDias, chaveSemana } from '../../src/dominio/datas';
import { compilarPlano } from '../../src/dominio/plano/compilador';
import { fonteFicticia } from '../fixtures/plano-ficticio';

describe('datas no fuso America/Sao_Paulo', () => {
  it('converte instante para data local perto da meia-noite', () => {
    // 2026-12-12 02:59 UTC = 2026-12-11 23:59 em São Paulo (UTC-3)
    expect(dataLocal(Date.UTC(2026, 11, 12, 2, 59))).toBe('2026-12-11');
    expect(dataLocal(Date.UTC(2026, 11, 12, 3, 0))).toBe('2026-12-12');
  });
  it('instanteLocal é o inverso de dataLocal', () => {
    const t = instanteLocal('2027-03-01', 2, 0);
    expect(t).toBe(Date.UTC(2027, 2, 1, 5, 0));
    expect(dataLocal(t)).toBe('2027-03-01');
  });
  it('soma dias atravessando mês e ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(somarDias('2027-03-01', -1)).toBe('2027-02-28');
    expect(diasEntre('2026-12-11', '2027-12-11')).toBe(365);
  });
  it('semana começa na segunda', () => {
    expect(chaveSemana('2026-12-11')).toBe('sex');
    expect(inicioDaSemana('2026-12-13')).toBe('2026-12-07');
    expect(inicioDaSemana('2026-12-14')).toBe('2026-12-14');
  });
});

describe('compilador do plano', () => {
  const hoje = '2026-12-11';

  it('compila um plano válido em lista diária', () => {
    const { plano, erros } = compilarPlano(fonteFicticia(), { hoje });
    expect(erros).toEqual([]);
    expect(plano!.atividades.filter((a) => a.data === '2026-12-11').map((a) => a.sessao)).toEqual(['corrida', 'estudo', 'peito']);
    expect(plano!.atividades.filter((a) => a.data === '2026-12-15').map((a) => a.id)).toEqual(['2026-12-15#estudo', '2026-12-15#estudo#2']);
    expect(plano!.atividades.filter((a) => a.data === '2026-12-25').map((a) => a.tipo)).toEqual(['descanso']);
    expect(plano!.atividades.at(-1)!.data).toBe('2027-12-11');
  });

  it('recusa bloco de estudo acima de 2 h', () => {
    const f = fonteFicticia();
    f.sessoes.estudo!.duracaoMin = 150;
    expect(compilarPlano(f, { hoje }).erros.join()).toMatch(/excede o limite/);
  });

  it('recusa sessão inexistente, sobreposição e datas fora do ciclo', () => {
    const f = fonteFicticia();
    f.fases[0]!.semana!.qui = [{ sessao: 'nao-existe', horario: '08:00' }];
    expect(compilarPlano(f, { hoje }).erros.join()).toMatch(/não existe/);

    const g = fonteFicticia();
    g.fases[0]!.semana!.qui = [{ sessao: 'estudo', horario: '08:00' }, { sessao: 'estudo', horario: '09:00' }];
    expect(compilarPlano(g, { hoje }).erros.join()).toMatch(/sobrepõe/);

    const h = fonteFicticia();
    h.excecoes = [{ data: '2028-01-01', motivo: 'x', remover: 'todas' }];
    expect(compilarPlano(h, { hoje }).erros.join()).toMatch(/fora do ciclo/);
  });

  it('recusa formato inválido com mensagem clara', () => {
    const f = fonteFicticia();
    (f.ciclo as { inicio: string }).inicio = '11/12/2026';
    expect(compilarPlano(f, { hoje }).erros.join()).toMatch(/ciclo\.inicio/);
  });

  it('A3: não permite alterar o passado e exige nova versão', () => {
    const anterior = compilarPlano(fonteFicticia(), { hoje }).plano!;
    const f = fonteFicticia();
    f.sessoes.corrida!.titulo = 'Outra corrida';
    // Mudança afeta datas passadas (hoje = 2027-01-10)
    f.ciclo.versao = 2;
    f.versoes = [...f.versoes, { versao: 2, data: '2027-01-10', motivo: 'ajuste' }];
    expect(compilarPlano(f, { hoje: '2027-01-10', anterior }).erros.join()).toMatch(/altera datas anteriores/);

    // Mudança só no futuro via exceção, mas sem nova versão
    const g = fonteFicticia();
    g.excecoes = [...g.excecoes!, { data: '2027-06-01', motivo: 'lesão', remover: 'todas' }];
    expect(compilarPlano(g, { hoje: '2027-01-10', anterior }).erros.join()).toMatch(/versão continua/);

    // Com nova versão: aceito
    g.ciclo.versao = 2;
    g.versoes = [...g.versoes, { versao: 2, data: '2027-01-10', motivo: 'lesão' }];
    expect(compilarPlano(g, { hoje: '2027-01-10', anterior }).erros).toEqual([]);
  });
});
