// Encerramento diário (planejamento 6.3). Puro: devolve o que deve ser gravado.
import { intervaloDatas, somarDias } from './datas';
import { limiteTolerancia } from './estados';
import type { AtividadePlanejada, DadosRegistro, DataISO, Instante, PlanoCompilado, Registro, SessaoAtiva } from './tipos';

export interface EntradaEncerramento {
  plano: PlanoCompilado;
  hoje: DataISO;
  agora: Instante;
  inicioUso: DataISO;
  diasEncerrados: ReadonlySet<DataISO>;
  registros: ReadonlyMap<string, Registro>;
  sessao: SessaoAtiva | null;
}

export interface SaidaEncerramento {
  /** Registros "não realizada" a incluir, em ordem. */
  novos: DadosRegistro[];
  /** Datas a marcar como encerradas. */
  datas: DataISO[];
  /** Sessão ativa expirada deve ser descartada. */
  descartarSessao: boolean;
}

export function calcularEncerramento(e: EntradaEncerramento): SaidaEncerramento {
  const saida: SaidaEncerramento = { novos: [], datas: [], descartarSessao: false };
  const inicio = e.inicioUso > e.plano.ciclo.inicio ? e.inicioUso : e.plano.ciclo.inicio;
  const ontem = somarDias(e.hoje, -1);
  const ultimo = ontem < e.plano.ciclo.fim ? ontem : e.plano.ciclo.fim;
  if (ultimo < inicio) return saida;

  const porData = new Map<DataISO, AtividadePlanejada[]>();
  for (const a of e.plano.atividades) {
    if (a.data < inicio || a.data > ultimo) continue;
    const l = porData.get(a.data) ?? [];
    l.push(a);
    porData.set(a.data, l);
  }

  for (const data of intervaloDatas(inicio, ultimo)) {
    if (e.diasEncerrados.has(data)) continue;
    // D4: sessão iniciada nesse dia ainda pode ser encerrada até 02h00 do dia seguinte.
    if (e.sessao && e.sessao.data === data && e.agora < limiteTolerancia(data)) break;
    if (e.sessao && e.sessao.data === data) saida.descartarSessao = true;

    for (const a of porData.get(data) ?? []) {
      if (a.tipo === 'descanso' || e.registros.has(a.id)) continue;
      saida.novos.push({
        atividadeId: a.id,
        data,
        pilar: a.pilar,
        tipo: a.tipo,
        status: 'nao_realizada',
        origem: 'encerramento_automatico',
        versaoPlano: e.plano.versao,
        planejado: a,
        sessao: null,
        resultado: { tipo: 'nenhum' },
        criadoEm: e.agora
      });
    }
    saida.datas.push(data);
  }
  // Sessão de data anterior ao início de uso ou já encerrada: descartar se expirada.
  if (e.sessao && e.sessao.data < e.hoje && e.agora >= limiteTolerancia(e.sessao.data)) saida.descartarSessao = true;
  return saida;
}
