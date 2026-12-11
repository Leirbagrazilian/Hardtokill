// Banco local (IndexedDB via Dexie). Registros: SOMENTE inclusão.
import Dexie, { type Table } from 'dexie';
import type { DataISO, Registro, SessaoAtiva } from '../dominio/tipos';

export interface LinhaMeta { chave: string; valor: unknown }
export interface DiaEncerrado { data: DataISO; em: number }

export class BancoHTK extends Dexie {
  registros!: Table<Registro, number>;
  sessao!: Table<SessaoAtiva, 'unica'>;
  diasEncerrados!: Table<DiaEncerrado, DataISO>;
  meta!: Table<LinhaMeta, string>;

  constructor(nome = 'hardtokill') {
    super(nome);
    this.version(1).stores({
      // &atividadeId: no máximo um registro por atividade (garantido pelo banco).
      registros: 'seq, &atividadeId, data',
      sessao: 'chave',
      diasEncerrados: 'data',
      meta: 'chave'
    });
  }
}

export const CHAVES_META = {
  inicioUso: 'inicioUso',
  ultimoBackup: 'ultimoBackup',
  persistencia: 'persistencia'
} as const;
