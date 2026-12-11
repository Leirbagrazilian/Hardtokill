// Estado de cada atividade e regras de permissão de execução/gravação.
import { instanteLocal, somarDias } from './datas';
import type { AtividadePlanejada, DataISO, EstadoAtividade, Instante, Registro, SessaoAtiva } from './tipos';

/** Hora local (do dia seguinte) até a qual uma sessão iniciada pode ser encerrada (D4). */
export const TOLERANCIA_HORA = 2;

export function limiteTolerancia(data: DataISO): Instante {
  return instanteLocal(somarDias(data, 1), TOLERANCIA_HORA, 0);
}

export interface Contexto {
  hoje: DataISO;
  agora: Instante;
  registros: ReadonlyMap<string, Registro>;
  sessao: SessaoAtiva | null;
}

export function estadoAtividade(a: AtividadePlanejada, ctx: Contexto): EstadoAtividade {
  if (a.tipo === 'descanso') return 'descanso';
  const reg = ctx.registros.get(a.id);
  if (reg) return reg.status === 'concluida' ? 'concluida' : 'nao_realizada';
  if (ctx.sessao && ctx.sessao.atividadeId === a.id) return 'em_sessao';
  if (a.data > ctx.hoje) return 'futura';
  if (a.data < ctx.hoje) return 'pendente_encerramento';
  if (ctx.sessao) return 'bloqueada_outra_sessao';
  return 'disponivel';
}

export type MotivoRecusa =
  | 'data_futura'
  | 'data_passada'
  | 'ja_registrada'
  | 'outra_sessao'
  | 'descanso'
  | 'hora_nao_verificada'
  | 'sem_sessao'
  | 'fora_do_ciclo';

export const TEXTO_RECUSA: Record<MotivoRecusa, string> = {
  data_futura: 'Esta atividade é de uma data futura. A execução só é liberada no dia programado.',
  data_passada: 'O dia desta atividade já foi encerrado.',
  ja_registrada: 'Esta atividade já tem registro salvo. Registros não podem ser alterados.',
  outra_sessao: 'Há outra sessão em andamento. Encerre-a antes de iniciar esta.',
  descanso: 'Descanso não é uma missão a registrar.',
  hora_nao_verificada: 'Não foi possível confirmar a hora pela internet. Registros ficam bloqueados até a conexão voltar.',
  sem_sessao: 'Nenhuma sessão em andamento para esta atividade.',
  fora_do_ciclo: 'Fora do período do ciclo.'
};

/** Pode iniciar sessão para a atividade agora? */
export function podeIniciar(a: AtividadePlanejada, ctx: Contexto, horaVerificada: boolean): MotivoRecusa | null {
  if (!horaVerificada) return 'hora_nao_verificada';
  if (a.tipo === 'descanso') return 'descanso';
  if (ctx.registros.has(a.id)) return 'ja_registrada';
  if (a.data > ctx.hoje) return 'data_futura';
  if (a.data < ctx.hoje) return 'data_passada';
  if (ctx.sessao) return 'outra_sessao';
  return null;
}

/**
 * Pode gravar o registro final de uma atividade (ou bloco extra) da data informada?
 * Regra: data de hoje; ou data de ontem com sessão iniciada ontem, antes das 02h00 (D4).
 */
export function podeGravar(
  atividadeId: string,
  data: DataISO,
  ctx: Contexto,
  horaVerificada: boolean,
  usaSessao: boolean
): MotivoRecusa | null {
  if (!horaVerificada) return 'hora_nao_verificada';
  if (ctx.registros.has(atividadeId)) return 'ja_registrada';
  if (data > ctx.hoje) return 'data_futura';
  if (data === ctx.hoje) {
    if (ctx.sessao && ctx.sessao.atividadeId !== atividadeId) return 'outra_sessao';
    return null;
  }
  // Data passada: só a sessão iniciada naquele dia, dentro da tolerância.
  if (usaSessao && ctx.sessao && ctx.sessao.atividadeId === atividadeId && ctx.sessao.data === data && ctx.agora < limiteTolerancia(data)) {
    return null;
  }
  return 'data_passada';
}
