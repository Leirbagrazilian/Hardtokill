// Tipos centrais do HARD TO KILL. Sem dependência de React ou banco.

/** Data local no formato AAAA-MM-DD (fuso do ciclo). */
export type DataISO = string;
/** Instante em milissegundos desde a época Unix. */
export type Instante = number;

export type Pilar = 'fisico' | 'intelectual' | 'descanso';

export type TipoAtividade =
  | 'musculacao'
  | 'corrida'
  | 'velocidade'
  | 'pliometria'
  | 'mobilidade'
  | 'avaliacao'
  | 'estudo'
  | 'descanso';

export const PILAR_DO_TIPO: Record<TipoAtividade, Pilar> = {
  musculacao: 'fisico',
  corrida: 'fisico',
  velocidade: 'fisico',
  pliometria: 'fisico',
  mobilidade: 'fisico',
  avaliacao: 'fisico',
  estudo: 'intelectual',
  descanso: 'descanso'
};

/** Atividades normalmente executadas longe do tablet (A1): resultados digitados. */
export const LONGE_DO_TABLET: ReadonlySet<TipoAtividade> = new Set(['corrida', 'velocidade', 'pliometria', 'avaliacao']);

// ---------- Conteúdo previsto por tipo ----------

export interface SeriePrevista {
  repeticoes?: number;
  /** Carga absoluta em kg. */
  cargaKg?: number;
  /** Carga relativa (% de 1RM). */
  percentual1RM?: number;
  /** Repetições em reserva ou esforço percebido, como escrito na programação. */
  esforco?: string;
  /** Tempo de sustentação em segundos (isometria). */
  segundos?: number;
}

export interface ExercicioPrevisto {
  nome: string;
  series: SeriePrevista[];
  descansoSeg?: number;
  observacoes?: string;
  /** Identifica levantamentos principais para métricas de força. */
  levantamento?: 'supino' | 'agachamento' | 'terra';
}

export interface PrevistoMusculacao { tipo: 'musculacao'; exercicios: ExercicioPrevisto[] }
export interface PrevistoCorrida {
  tipo: 'corrida';
  modalidade: 'continua' | 'longo' | 'intervalado' | 'ritmo' | 'regenerativo' | 'teste';
  distanciaKm?: number;
  duracaoMin?: number;
  ritmoAlvo?: string;
  estrutura?: string[];
}
export interface PrevistoVelocidade {
  tipo: 'velocidade';
  distanciaM: number;
  repeticoes: number;
  recuperacao?: string;
  estrutura?: string[];
}
export interface PrevistoPliometria { tipo: 'pliometria'; exercicios: ExercicioPrevisto[] }
export interface PrevistoMobilidade { tipo: 'mobilidade'; exercicios?: ExercicioPrevisto[] }
export interface PrevistoAvaliacao {
  tipo: 'avaliacao';
  alvo: 'supino_1rm' | 'agachamento_1rm' | 'terra_1rm' | 'corrida_5km' | 'corrida_10km' | 'outro';
  protocolo?: string;
}
export interface PrevistoEstudo { tipo: 'estudo' }
export interface PrevistoDescanso { tipo: 'descanso' }

export type Previsto =
  | PrevistoMusculacao
  | PrevistoCorrida
  | PrevistoVelocidade
  | PrevistoPliometria
  | PrevistoMobilidade
  | PrevistoAvaliacao
  | PrevistoEstudo
  | PrevistoDescanso;

/** Atividade do plano compilado (uma ocorrência em uma data). */
export interface AtividadePlanejada {
  id: string;
  data: DataISO;
  pilar: Pilar;
  tipo: TipoAtividade;
  sessao: string;
  titulo: string;
  /** "HH:MM" */
  horario: string;
  duracaoMin: number;
  orientacoes: string[];
  previsto: Previsto;
}

export type MetricaMeta =
  | 'horas_estudo'
  | 'questoes'
  | 'acerto_pct'
  | 'km_corrida'
  | 'conclusao_pct'
  | 'melhor_5km_min'
  | 'melhor_10km_min'
  | 'e1rm_supino'
  | 'e1rm_agachamento'
  | 'e1rm_terra';

export interface Meta {
  id: string;
  pilar: Pilar;
  descricao: string;
  metrica: MetricaMeta;
  alvo: number;
  /** "menor" quando o objetivo é reduzir (tempos). */
  sentido: 'maior' | 'menor';
  unidade: string;
}

export interface MetaMensal extends Meta { mes: string /* AAAA-MM */ }

export interface PlanoCompilado {
  carregado: true;
  ciclo: { id: string; inicio: DataISO; fim: DataISO; fuso: string };
  versao: number;
  publicadoEm: string;
  metas: { anuais: Meta[]; mensais: MetaMensal[] };
  atividades: AtividadePlanejada[];
}

export interface PlanoAusente { carregado: false }
export type Plano = PlanoCompilado | PlanoAusente;

// ---------- Execução ----------

export type TipoBlocoEstudo = 'aula' | 'mentoria' | 'individual' | 'questoes' | 'revisao';

export interface SerieRealizada { repeticoes?: number; cargaKg?: number; segundos?: number }
export interface ExercicioRealizado { nome: string; levantamento?: ExercicioPrevisto['levantamento']; series: SerieRealizada[] }

export type Resultado =
  | { tipo: 'musculacao' | 'pliometria' | 'mobilidade'; exercicios: ExercicioRealizado[] }
  | { tipo: 'corrida'; distanciaKm: number; tempoSeg: number }
  | { tipo: 'velocidade'; repeticoesFeitas: number; temposSeg: number[] }
  | { tipo: 'avaliacao'; valor: number; unidade: 'kg' | 'seg' | 'outro'; descricao?: string }
  | { tipo: 'estudo'; bloco: TipoBlocoEstudo; questoes: number; acertos: number }
  | { tipo: 'nenhum' };

export interface IntervaloPausa { inicio: Instante; fim?: Instante }

export interface SessaoAtiva {
  /** Sempre "unica" (B3: no máximo uma sessão). */
  chave: 'unica';
  atividadeId: string;
  data: DataISO;
  extra: boolean;
  inicio: Instante;
  pausas: IntervaloPausa[];
  encerradaEm?: Instante;
}

export type StatusRegistro = 'concluida' | 'nao_realizada';
export type OrigemRegistro = 'execucao' | 'encerramento_automatico' | 'extra';

export interface DadosRegistro {
  atividadeId: string;
  data: DataISO;
  pilar: Pilar;
  tipo: TipoAtividade;
  status: StatusRegistro;
  origem: OrigemRegistro;
  versaoPlano: number;
  planejado: AtividadePlanejada | null;
  sessao: {
    inicio: Instante | null;
    fim: Instante | null;
    brutoSeg: number;
    liquidoSeg: number;
    tempoManual: boolean;
  } | null;
  resultado: Resultado;
  criadoEm: Instante;
}

export interface Registro extends DadosRegistro {
  seq: number;
  hashAnterior: string;
  hash: string;
}

/** Estado de uma atividade, visto pela interface. */
export type EstadoAtividade =
  | 'futura'
  | 'disponivel'
  | 'em_sessao'
  | 'bloqueada_outra_sessao'
  | 'concluida'
  | 'nao_realizada'
  | 'pendente_encerramento'
  | 'descanso';
