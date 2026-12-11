// Fórmulas (planejamento, seção 7). Tudo calculado a partir de plano + registros.
import { intervaloDatas, inicioDaSemana, mesDe } from './datas';
import type { AtividadePlanejada, DataISO, MetricaMeta, PlanoCompilado, Registro, TipoBlocoEstudo } from './tipos';

export interface Indices {
  /** Atividades planejadas por data (inclui descanso). */
  porData: Map<DataISO, AtividadePlanejada[]>;
  /** Registros por atividadeId (planejadas e extras). */
  regPorAtividade: Map<string, Registro>;
  /** Registros por data. */
  regPorData: Map<DataISO, Registro[]>;
}

export function indexar(plano: PlanoCompilado, registros: readonly Registro[]): Indices {
  const porData = new Map<DataISO, AtividadePlanejada[]>();
  for (const a of plano.atividades) {
    const l = porData.get(a.data);
    if (l) l.push(a);
    else porData.set(a.data, [a]);
  }
  const regPorAtividade = new Map<string, Registro>();
  const regPorData = new Map<DataISO, Registro[]>();
  for (const r of registros) {
    regPorAtividade.set(r.atividadeId, r);
    const l = regPorData.get(r.data);
    if (l) l.push(r);
    else regPorData.set(r.data, [r]);
  }
  return { porData, regPorAtividade, regPorData };
}

/** Missões = atividades planejadas exceto descanso (D6). Extras não são missões (A6). */
export function missoesDoDia(ix: Indices, data: DataISO): AtividadePlanejada[] {
  return (ix.porData.get(data) ?? []).filter((a) => a.tipo !== 'descanso');
}

export interface ResumoDia {
  data: DataISO;
  missoes: number;
  concluidas: number;
  naoRealizadas: number;
  pendentes: number;
  /** null = dia sem missões. */
  pct: number | null;
  completo: boolean;
  estudoSeg: number;
  questoes: number;
  acertos: number;
  tempoTotalSeg: number;
}

export function resumoDia(ix: Indices, data: DataISO): ResumoDia {
  const missoes = missoesDoDia(ix, data);
  let concluidas = 0;
  let naoRealizadas = 0;
  for (const m of missoes) {
    const r = ix.regPorAtividade.get(m.id);
    if (r?.status === 'concluida') concluidas++;
    else if (r?.status === 'nao_realizada') naoRealizadas++;
  }
  const est = somaEstudo(ix.regPorData.get(data) ?? []);
  let tempoTotalSeg = 0;
  for (const r of ix.regPorData.get(data) ?? []) tempoTotalSeg += r.sessao?.liquidoSeg ?? 0;
  const pct = missoes.length ? concluidas / missoes.length : null;
  return {
    data,
    missoes: missoes.length,
    concluidas,
    naoRealizadas,
    pendentes: missoes.length - concluidas - naoRealizadas,
    pct,
    completo: missoes.length > 0 && concluidas === missoes.length,
    estudoSeg: est.liquidoSeg,
    questoes: est.questoes,
    acertos: est.acertos,
    tempoTotalSeg
  };
}

export interface Sequencias { atual: number; maior: number }

/**
 * Sequência de dias 100%. Dias sem missões são ignorados (D6). O dia de hoje soma se
 * já estiver completo, e não quebra a sequência enquanto não for encerrado.
 */
export function sequencias(ix: Indices, inicio: DataISO, hoje: DataISO): Sequencias {
  let atual = 0;
  let maior = 0;
  if (hoje < inicio) return { atual, maior };
  for (const data of intervaloDatas(inicio, hoje)) {
    const r = resumoDia(ix, data);
    if (r.missoes === 0) continue;
    if (r.completo) {
      atual++;
      maior = Math.max(maior, atual);
    } else if (data < hoje) {
      atual = 0;
    }
  }
  return { atual, maior };
}

export interface ResumoPeriodo {
  missoes: number;
  concluidas: number;
  naoRealizadas: number;
  pct: number | null;
  diasComMissao: number;
  diasCompletos: number;
}

/** Considera apenas dias já encerrados ou hoje (dias futuros não entram). */
export function resumoPeriodo(ix: Indices, de: DataISO, ate: DataISO): ResumoPeriodo {
  let missoes = 0;
  let concluidas = 0;
  let naoRealizadas = 0;
  let diasComMissao = 0;
  let diasCompletos = 0;
  if (ate >= de) {
    for (const data of intervaloDatas(de, ate)) {
      const r = resumoDia(ix, data);
      if (!r.missoes) continue;
      diasComMissao++;
      missoes += r.missoes;
      concluidas += r.concluidas;
      naoRealizadas += r.naoRealizadas;
      if (r.completo) diasCompletos++;
    }
  }
  return { missoes, concluidas, naoRealizadas, pct: missoes ? concluidas / missoes : null, diasComMissao, diasCompletos };
}

// ---------- Estudo ----------

export interface SomaEstudo {
  liquidoSeg: number;
  questoes: number;
  acertos: number;
  porBloco: Record<TipoBlocoEstudo, number>;
}

export function somaEstudo(registros: readonly Registro[]): SomaEstudo {
  const s: SomaEstudo = { liquidoSeg: 0, questoes: 0, acertos: 0, porBloco: { aula: 0, mentoria: 0, individual: 0, questoes: 0, revisao: 0 } };
  for (const r of registros) {
    if (r.status !== 'concluida' || r.resultado.tipo !== 'estudo') continue;
    const seg = r.sessao?.liquidoSeg ?? 0;
    s.liquidoSeg += seg;
    s.questoes += r.resultado.questoes;
    s.acertos += r.resultado.acertos;
    s.porBloco[r.resultado.bloco] += seg;
  }
  return s;
}

export const META_ESTUDO_SEG = 8 * 3600;

export function pctAcerto(questoes: number, acertos: number): number | null {
  return questoes > 0 ? acertos / questoes : null;
}

// ---------- Físico ----------

/** Epley: carga × (1 + reps/30), apenas 1–10 repetições (B8). */
export function e1rm(cargaKg: number, repeticoes: number): number | null {
  if (!(cargaKg > 0) || !(repeticoes >= 1) || repeticoes > 10) return null;
  return repeticoes === 1 ? cargaKg : cargaKg * (1 + repeticoes / 30);
}

export type Levantamento = 'supino' | 'agachamento' | 'terra';

export interface MarcaForca { data: DataISO; valor: number; fonte: 'estimado' | 'teste' }

/** Melhor 1RM (estimado ou testado) por registro, para um levantamento. */
export function marcasForca(registros: readonly Registro[], lev: Levantamento): MarcaForca[] {
  const out: MarcaForca[] = [];
  for (const r of registros) {
    if (r.status !== 'concluida') continue;
    const res = r.resultado;
    if (res.tipo === 'avaliacao' && r.planejado?.previsto.tipo === 'avaliacao' && r.planejado.previsto.alvo === `${lev}_1rm` && res.unidade === 'kg') {
      out.push({ data: r.data, valor: res.valor, fonte: 'teste' });
    } else if (res.tipo === 'musculacao') {
      let melhor = 0;
      for (const ex of res.exercicios) {
        if (ex.levantamento !== lev) continue;
        for (const s of ex.series) {
          const v = e1rm(s.cargaKg ?? 0, s.repeticoes ?? 0);
          if (v && v > melhor) melhor = v;
        }
      }
      if (melhor > 0) out.push({ data: r.data, valor: Math.round(melhor * 10) / 10, fonte: 'estimado' });
    }
  }
  return out;
}

export function volumeMusculacao(r: Registro): number {
  if (r.resultado.tipo !== 'musculacao') return 0;
  let v = 0;
  for (const ex of r.resultado.exercicios) for (const s of ex.series) v += (s.repeticoes ?? 0) * (s.cargaKg ?? 0);
  return v;
}

export function kmCorrida(registros: readonly Registro[]): number {
  let km = 0;
  for (const r of registros) if (r.status === 'concluida' && r.resultado.tipo === 'corrida') km += r.resultado.distanciaKm;
  return Math.round(km * 100) / 100;
}

export interface MarcaProva { data: DataISO; tempoSeg: number }

/**
 * Tempos de prova (5 ou 10 km). Contam só registros de TESTE/AVALIAÇÃO da distância,
 * para que treinos não virem marca por acidente.
 */
export function marcasProva(registros: readonly Registro[], km: 5 | 10): MarcaProva[] {
  const out: MarcaProva[] = [];
  for (const r of registros) {
    if (r.status !== 'concluida' || !r.planejado) continue;
    const p = r.planejado.previsto;
    const res = r.resultado;
    if (p.tipo === 'avaliacao' && p.alvo === `corrida_${km}km` && res.tipo === 'avaliacao' && res.unidade === 'seg') {
      out.push({ data: r.data, tempoSeg: res.valor });
    } else if (p.tipo === 'corrida' && p.modalidade === 'teste' && res.tipo === 'corrida' && res.distanciaKm >= km && res.distanciaKm <= km * 1.02) {
      out.push({ data: r.data, tempoSeg: res.tempoSeg });
    }
  }
  return out;
}

// ---------- Agregações por período ----------

export function registrosEntre(registros: readonly Registro[], de: DataISO, ate: DataISO): Registro[] {
  return registros.filter((r) => r.data >= de && r.data <= ate);
}

export function agruparPorSemana<T>(datas: DataISO[], f: (de: DataISO, ate: DataISO) => T): { semana: DataISO; valor: T }[] {
  const semanas = new Map<DataISO, DataISO[]>();
  for (const d of datas) {
    const s = inicioDaSemana(d);
    const l = semanas.get(s) ?? [];
    l.push(d);
    semanas.set(s, l);
  }
  return [...semanas.entries()].map(([semana, ds]) => ({ semana, valor: f(ds[0]!, ds[ds.length - 1]!) }));
}

export function agruparPorMes<T>(datas: DataISO[], f: (de: DataISO, ate: DataISO) => T): { mes: string; valor: T }[] {
  const meses = new Map<string, DataISO[]>();
  for (const d of datas) {
    const m = mesDe(d);
    const l = meses.get(m) ?? [];
    l.push(d);
    meses.set(m, l);
  }
  return [...meses.entries()].map(([mes, ds]) => ({ mes, valor: f(ds[0]!, ds[ds.length - 1]!) }));
}

/** Valor realizado de uma métrica de meta num período (revisão mensal / metas anuais). */
export function valorMetrica(metrica: MetricaMeta, ix: Indices, registros: readonly Registro[], de: DataISO, ate: DataISO): number | null {
  const regs = registrosEntre(registros, de, ate);
  switch (metrica) {
    case 'horas_estudo':
      return Math.round((somaEstudo(regs).liquidoSeg / 3600) * 10) / 10;
    case 'questoes':
      return somaEstudo(regs).questoes;
    case 'acerto_pct': {
      const s = somaEstudo(regs);
      const p = pctAcerto(s.questoes, s.acertos);
      return p === null ? null : Math.round(p * 1000) / 10;
    }
    case 'km_corrida':
      return kmCorrida(regs);
    case 'conclusao_pct': {
      const p = resumoPeriodo(ix, de, ate).pct;
      return p === null ? null : Math.round(p * 1000) / 10;
    }
    case 'melhor_5km_min':
    case 'melhor_10km_min': {
      const m = marcasProva(regs, metrica === 'melhor_5km_min' ? 5 : 10);
      return m.length ? Math.round((Math.min(...m.map((x) => x.tempoSeg)) / 60) * 100) / 100 : null;
    }
    case 'e1rm_supino':
    case 'e1rm_agachamento':
    case 'e1rm_terra': {
      const m = marcasForca(regs, metrica.replace('e1rm_', '') as Levantamento);
      return m.length ? Math.max(...m.map((x) => x.valor)) : null;
    }
  }
}

export function metaAtingida(sentido: 'maior' | 'menor', alvo: number, valor: number | null): boolean {
  if (valor === null) return false;
  return sentido === 'maior' ? valor >= alvo : valor <= alvo;
}
