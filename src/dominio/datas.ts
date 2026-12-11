// Datas no fuso fixo do ciclo (America/Sao_Paulo). Funções puras.
import type { DataISO, Instante } from './tipos';

export const FUSO = 'America/Sao_Paulo';

const fmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23'
});

function partes(instante: Instante): Record<string, number> {
  const r: Record<string, number> = {};
  for (const p of fmt.formatToParts(new Date(instante))) {
    if (p.type !== 'literal') r[p.type] = Number(p.value);
  }
  return r;
}

/** Data local (fuso do ciclo) de um instante. */
export function dataLocal(instante: Instante): DataISO {
  const p = partes(instante);
  return `${p.year}-${pad(p.month!)}-${pad(p.day!)}`;
}

/** Hora local "HH:MM" de um instante. */
export function horaLocal(instante: Instante): string {
  const p = partes(instante);
  return `${pad(p.hour!)}:${pad(p.minute!)}`;
}

/** Instante correspondente a uma data e hora locais no fuso do ciclo. */
export function instanteLocal(data: DataISO, hh = 0, mm = 0): Instante {
  const [y, m, d] = data.split('-').map(Number) as [number, number, number];
  const chute = Date.UTC(y, m - 1, d, hh, mm);
  // Ajusta pelo deslocamento do fuso naquele momento (duas passagens cobrem horário de verão).
  let t = chute;
  for (let i = 0; i < 2; i++) {
    const p = partes(t);
    const comoUTC = Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!);
    t = t + (chute - comoUTC);
  }
  return t;
}

export function somarDias(data: DataISO, n: number): DataISO {
  const [y, m, d] = data.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function diasEntre(a: DataISO, b: DataISO): number {
  const [y1, m1, d1] = a.split('-').map(Number) as [number, number, number];
  const [y2, m2, d2] = b.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/** 0 = domingo … 6 = sábado. */
export function diaDaSemana(data: DataISO): number {
  const [y, m, d] = data.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export const CHAVES_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'] as const;
export type ChaveSemana = (typeof CHAVES_SEMANA)[number];

export function chaveSemana(data: DataISO): ChaveSemana {
  return CHAVES_SEMANA[diaDaSemana(data)]!;
}

export function intervaloDatas(inicio: DataISO, fim: DataISO): DataISO[] {
  const out: DataISO[] = [];
  for (let d = inicio; d <= fim; d = somarDias(d, 1)) out.push(d);
  return out;
}

export function mesDe(data: DataISO): string {
  return data.slice(0, 7);
}

/** Segunda-feira da semana da data (semana de segunda a domingo). */
export function inicioDaSemana(data: DataISO): DataISO {
  const dow = diaDaSemana(data);
  return somarDias(data, dow === 0 ? -6 : 1 - dow);
}

export function minutosDoHorario(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  return h * 60 + m;
}

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

export function nomeMes(mes: string): string {
  const [y, m] = mes.split('-').map(Number) as [number, number];
  return `${MESES[m - 1]} de ${y}`;
}

export function dataPorExtenso(data: DataISO): string {
  const [y, m, d] = data.split('-').map(Number) as [number, number, number];
  return `${DIAS[diaDaSemana(data)]}, ${d} de ${MESES[m - 1]} de ${y}`;
}

export function dataCurta(data: DataISO): string {
  const [, m, d] = data.split('-').map(Number) as [number, number, number];
  return `${d} ${MESES_CURTOS[m - 1]}`;
}

export function nomeDiaSemana(data: DataISO): string {
  return DIAS[diaDaSemana(data)]!;
}
