// Esquema do PLANO-FONTE (arquivos em /plano). Validado no build com Zod.
import { z } from 'zod';

const dataISO = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data deve ser AAAA-MM-DD');
const horario = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'horário deve ser HH:MM');

const serie = z.object({
  repeticoes: z.number().int().positive().optional(),
  cargaKg: z.number().positive().optional(),
  percentual1RM: z.number().positive().max(110).optional(),
  esforco: z.string().optional(),
  segundos: z.number().positive().optional()
}).strict();

const exercicio = z.object({
  nome: z.string().min(1),
  series: z.array(serie).min(1),
  descansoSeg: z.number().int().nonnegative().optional(),
  observacoes: z.string().optional(),
  levantamento: z.enum(['supino', 'agachamento', 'terra']).optional()
}).strict();

export const previstoEsquema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('musculacao'), exercicios: z.array(exercicio).min(1) }).strict(),
  z.object({
    tipo: z.literal('corrida'),
    modalidade: z.enum(['continua', 'longo', 'intervalado', 'ritmo', 'regenerativo', 'teste']),
    distanciaKm: z.number().positive().optional(),
    duracaoMin: z.number().positive().optional(),
    ritmoAlvo: z.string().optional(),
    estrutura: z.array(z.string()).optional()
  }).strict(),
  z.object({
    tipo: z.literal('velocidade'),
    distanciaM: z.number().positive(),
    repeticoes: z.number().int().positive(),
    recuperacao: z.string().optional(),
    estrutura: z.array(z.string()).optional()
  }).strict(),
  z.object({ tipo: z.literal('pliometria'), exercicios: z.array(exercicio).min(1) }).strict(),
  z.object({ tipo: z.literal('mobilidade'), exercicios: z.array(exercicio).optional() }).strict(),
  z.object({
    tipo: z.literal('avaliacao'),
    alvo: z.enum(['supino_1rm', 'agachamento_1rm', 'terra_1rm', 'corrida_5km', 'corrida_10km', 'outro']),
    protocolo: z.string().optional()
  }).strict(),
  z.object({ tipo: z.literal('estudo') }).strict(),
  z.object({ tipo: z.literal('descanso') }).strict()
]);

export const sessaoEsquema = z.object({
  titulo: z.string().min(1),
  duracaoMin: z.number().int().positive(),
  orientacoes: z.array(z.string()).default([]),
  previsto: previstoEsquema
}).strict();

const itemDia = z.object({ sessao: z.string().min(1), horario }).strict();
const semana = z.object({
  seg: z.array(itemDia).default([]),
  ter: z.array(itemDia).default([]),
  qua: z.array(itemDia).default([]),
  qui: z.array(itemDia).default([]),
  sex: z.array(itemDia).default([]),
  sab: z.array(itemDia).default([]),
  dom: z.array(itemDia).default([])
}).strict();

export const faseEsquema = z.object({
  id: z.string().min(1),
  nome: z.string().min(1),
  inicio: dataISO,
  fim: dataISO,
  semana
}).strict();

export const excecaoEsquema = z.object({
  data: dataISO,
  motivo: z.string().min(1),
  remover: z.union([z.literal('todas'), z.array(z.string())]).optional(),
  adicionar: z.array(itemDia).optional()
}).strict();

const metrica = z.enum([
  'horas_estudo', 'questoes', 'acerto_pct', 'km_corrida', 'conclusao_pct',
  'melhor_5km_min', 'melhor_10km_min', 'e1rm_supino', 'e1rm_agachamento', 'e1rm_terra'
]);
const meta = z.object({
  id: z.string().min(1),
  pilar: z.enum(['fisico', 'intelectual', 'descanso']),
  descricao: z.string().min(1),
  metrica,
  alvo: z.number(),
  sentido: z.enum(['maior', 'menor']),
  unidade: z.string()
}).strict();

export const metasEsquema = z.object({
  anuais: z.array(meta).default([]),
  mensais: z.array(meta.extend({ mes: z.string().regex(/^\d{4}-\d{2}$/) })).default([])
}).strict();

export const cicloEsquema = z.object({
  id: z.string().min(1),
  inicio: dataISO,
  fim: dataISO,
  fuso: z.literal('America/Sao_Paulo'),
  versao: z.number().int().positive(),
  publicadoEm: dataISO
}).strict();

export const versoesEsquema = z.array(z.object({
  versao: z.number().int().positive(),
  data: dataISO,
  motivo: z.string().min(1)
}).strict()).min(1);

export const planoFonteEsquema = z.object({
  ciclo: cicloEsquema,
  versoes: versoesEsquema,
  metas: metasEsquema,
  sessoes: z.record(z.string(), sessaoEsquema),
  fases: z.array(faseEsquema).min(1),
  excecoes: z.array(excecaoEsquema).default([])
});

export type PlanoFonte = z.input<typeof planoFonteEsquema>;
