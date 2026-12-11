// Cadeia de hash dos registros (detecta adulteração/corrupção) e formato de backup (D1).
import { sha256Hex } from './sha256';
import type { DadosRegistro, DataISO, Registro } from './tipos';

export const HASH_INICIAL = '0'.repeat(64);

/** JSON canônico: chaves ordenadas, sem espaços. */
export function canonico(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return `[${v.map(canonico).join(',')}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonico(o[k])}`)
    .join(',')}}`;
}

export function selar(dados: DadosRegistro, seq: number, hashAnterior: string): Registro {
  const base = { ...dados, seq, hashAnterior };
  return { ...base, hash: sha256Hex(canonico(base)) };
}

export interface ResultadoVerificacao { ok: boolean; total: number; falhaEm?: number; motivo?: string }

export async function verificarCadeia(registros: readonly Registro[]): Promise<ResultadoVerificacao> {
  const ordenados = [...registros].sort((a, b) => a.seq - b.seq);
  let anterior = HASH_INICIAL;
  for (let i = 0; i < ordenados.length; i++) {
    const r = ordenados[i]!;
    if (r.seq !== i + 1) return { ok: false, total: ordenados.length, falhaEm: r.seq, motivo: 'sequência com lacuna' };
    if (r.hashAnterior !== anterior) return { ok: false, total: ordenados.length, falhaEm: r.seq, motivo: 'encadeamento quebrado' };
    const { hash, ...base } = r;
    if (sha256Hex(canonico(base)) !== hash) return { ok: false, total: ordenados.length, falhaEm: r.seq, motivo: 'conteúdo alterado' };
    anterior = hash;
  }
  return { ok: true, total: ordenados.length };
}

export function ultimoHash(registros: readonly Registro[]): string {
  let max: Registro | undefined;
  for (const r of registros) if (!max || r.seq > max.seq) max = r;
  return max?.hash ?? HASH_INICIAL;
}

// ---------- Backup ----------

export const FORMATO_BACKUP = 'htk-backup';
export const VERSAO_BACKUP = 1;

export interface Backup {
  formato: typeof FORMATO_BACKUP;
  versao: number;
  ciclo: string;
  geradoEm: number;
  inicioUso: DataISO | null;
  diasEncerrados: DataISO[];
  registros: Registro[];
  hashFinal: string;
}

export function montarBackup(ciclo: string, geradoEm: number, inicioUso: DataISO | null, diasEncerrados: DataISO[], registros: Registro[]): Backup {
  const ordenados = [...registros].sort((a, b) => a.seq - b.seq);
  return {
    formato: FORMATO_BACKUP,
    versao: VERSAO_BACKUP,
    ciclo,
    geradoEm,
    inicioUso,
    diasEncerrados: [...diasEncerrados].sort(),
    registros: ordenados,
    hashFinal: ultimoHash(ordenados)
  };
}

export type ErroBackup = 'formato' | 'ciclo' | 'integridade' | 'app_nao_vazio';

export const TEXTO_ERRO_BACKUP: Record<ErroBackup, string> = {
  formato: 'O arquivo não é um backup do HARD TO KILL.',
  ciclo: 'O backup pertence a outro ciclo anual.',
  integridade: 'O backup foi alterado ou está corrompido. Restauração recusada.',
  app_nao_vazio: 'A restauração só é permitida com o app vazio, sem nenhum registro.'
};

export async function validarBackup(bruto: unknown, cicloAtual: string): Promise<{ ok: true; backup: Backup } | { ok: false; erro: ErroBackup }> {
  const b = bruto as Partial<Backup> | null;
  if (!b || b.formato !== FORMATO_BACKUP || b.versao !== VERSAO_BACKUP || !Array.isArray(b.registros) || !Array.isArray(b.diasEncerrados)) {
    return { ok: false, erro: 'formato' };
  }
  if (b.ciclo !== cicloAtual) return { ok: false, erro: 'ciclo' };
  const v = await verificarCadeia(b.registros);
  if (!v.ok || ultimoHash(b.registros) !== b.hashFinal) return { ok: false, erro: 'integridade' };
  return { ok: true, backup: b as Backup };
}
