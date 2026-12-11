import { Link } from 'react-router-dom';
import { estadoAtividade } from '../../dominio/estados';
import { duracaoCurta, ritmo, tempoProva } from '../../dominio/sessao';
import type { AtividadePlanejada, Previsto, Registro, Resultado } from '../../dominio/tipos';
import { useApp } from '../Contexto';
import { num, Selo } from './Base';

export function useContextoEstados() {
  const { hoje, relogio, sessao, ix } = useApp();
  return { hoje, agora: relogio.agora(), registros: ix?.regPorAtividade ?? new Map<string, Registro>(), sessao };
}

/** Linha de atividade. Hoje → abre a missão; outras datas → detalhe somente leitura. */
export function LinhaAtividade({ a, rotulo }: { a: AtividadePlanejada; rotulo?: string }) {
  const ctx = useContextoEstados();
  const estado = estadoAtividade(a, ctx);
  const para = a.data === ctx.hoje || estado === 'em_sessao' ? `/missao/${encodeURIComponent(a.id)}` : `/atividade/${encodeURIComponent(a.id)}`;
  const reg = ctx.registros.get(a.id);
  const inativa = estado === 'descanso' || estado === 'futura';
  return (
    <li>
      {rotulo && <div className="texto-3 pequeno" style={{ margin: '6px 0 4px' }}>{rotulo}</div>}
      <Link to={para} className={`atividade p-${a.pilar}${inativa ? ' inativa' : ''}`}>
        <span className="hora">{a.tipo === 'descanso' ? '—' : a.horario}</span>
        <span>
          <span className="nome">{a.titulo}</span>
          <span className="det" style={{ display: 'block' }}>
            {reg?.status === 'concluida' ? resumoResultado(reg) : resumoPrevisto(a)}
          </span>
        </span>
        <Selo estado={estado} />
      </Link>
    </li>
  );
}

export function resumoPrevisto(a: AtividadePlanejada): string {
  const p = a.previsto;
  const dur = a.tipo === 'descanso' ? '' : `${a.duracaoMin} min`;
  switch (p.tipo) {
    case 'corrida':
      return [p.distanciaKm ? `${num(p.distanciaKm, p.distanciaKm % 1 ? 1 : 0)} km` : null, p.duracaoMin ? `${p.duracaoMin} min` : null, p.ritmoAlvo]
        .filter(Boolean)
        .join(', ') || dur;
    case 'velocidade':
      return `${p.repeticoes} × ${p.distanciaM} m`;
    case 'musculacao':
    case 'pliometria':
      return `${p.exercicios.length} exercícios, ${dur}`;
    case 'avaliacao':
      return `Teste: ${NOME_AVALIACAO[p.alvo]}`;
    case 'estudo':
      return `Bloco de ${duracaoCurta(a.duracaoMin * 60)}`;
    case 'descanso':
      return 'Recuperação';
    default:
      return dur;
  }
}

export const NOME_AVALIACAO: Record<Extract<Previsto, { tipo: 'avaliacao' }>['alvo'], string> = {
  supino_1rm: '1RM de supino',
  agachamento_1rm: '1RM de agachamento',
  terra_1rm: '1RM de levantamento terra',
  corrida_5km: '5 km',
  corrida_10km: '10 km',
  outro: 'avaliação'
};

export const NOME_BLOCO = { aula: 'Aula', mentoria: 'Mentoria', individual: 'Estudo individual', questoes: 'Questões', revisao: 'Revisão' } as const;

export function resumoResultado(r: Registro): string {
  const t = r.sessao ? `${duracaoCurta(r.sessao.liquidoSeg)}${r.sessao.tempoManual ? ' (manual)' : ''}` : '';
  return [textoResultado(r.resultado), t].filter(Boolean).join(', ');
}

export function textoResultado(res: Resultado): string {
  switch (res.tipo) {
    case 'corrida':
      return `${num(res.distanciaKm, 2)} km em ${tempoProva(res.tempoSeg)} (${ritmo(res.tempoSeg, res.distanciaKm)})`;
    case 'estudo':
      return `${NOME_BLOCO[res.bloco]}${res.questoes ? `, ${res.acertos}/${res.questoes} acertos` : ''}`;
    case 'musculacao':
    case 'pliometria':
    case 'mobilidade': {
      const series = res.exercicios.reduce((n, e) => n + e.series.filter((s) => (s.repeticoes ?? 0) > 0 || (s.segundos ?? 0) > 0).length, 0);
      return `${series} séries`;
    }
    case 'velocidade':
      return `${res.repeticoesFeitas} repetições`;
    case 'avaliacao':
      return res.unidade === 'kg' ? `${num(res.valor, 1)} kg` : res.unidade === 'seg' ? tempoProva(res.valor) : `${num(res.valor, 2)}`;
    case 'nenhum':
      return '';
  }
}

/** Conteúdo planejado completo (consulta). */
export function DetalhePlano({ a }: { a: AtividadePlanejada }) {
  const p = a.previsto;
  return (
    <div>
      {a.tipo !== 'descanso' && (
        <p className="texto-2" style={{ marginTop: 0 }}>
          {a.horario}, duração prevista {duracaoCurta(a.duracaoMin * 60)}
        </p>
      )}
      {(p.tipo === 'musculacao' || p.tipo === 'pliometria' || (p.tipo === 'mobilidade' && p.exercicios)) && (
        <table className="tabela">
          <thead>
            <tr>
              <th>Exercício</th>
              <th>Séries previstas</th>
              <th className="num">Descanso</th>
            </tr>
          </thead>
          <tbody>
            {(p.exercicios ?? []).map((e, i) => (
              <tr key={i}>
                <td>
                  {e.nome}
                  {e.observacoes && <div className="texto-2 pequeno">{e.observacoes}</div>}
                </td>
                <td>{e.series.map(textoSerie).join(' · ')}</td>
                <td className="num">{e.descansoSeg ? `${e.descansoSeg} s` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {p.tipo === 'corrida' && (
        <table className="tabela">
          <tbody>
            <tr><th>Modalidade</th><td>{NOME_MODALIDADE[p.modalidade]}</td></tr>
            {p.distanciaKm !== undefined && <tr><th>Distância</th><td>{num(p.distanciaKm, 1)} km</td></tr>}
            {p.duracaoMin !== undefined && <tr><th>Duração</th><td>{p.duracaoMin} min</td></tr>}
            {p.ritmoAlvo && <tr><th>Ritmo-alvo</th><td>{p.ritmoAlvo}</td></tr>}
          </tbody>
        </table>
      )}
      {p.tipo === 'velocidade' && (
        <table className="tabela">
          <tbody>
            <tr><th>Repetições</th><td>{p.repeticoes} × {p.distanciaM} m</td></tr>
            {p.recuperacao && <tr><th>Recuperação</th><td>{p.recuperacao}</td></tr>}
          </tbody>
        </table>
      )}
      {(p.tipo === 'corrida' || p.tipo === 'velocidade') && p.estrutura && (
        <>
          <h3>Estrutura</h3>
          <ol className="orientacoes">{p.estrutura.map((e, i) => <li key={i}>{e}</li>)}</ol>
        </>
      )}
      {p.tipo === 'avaliacao' && (
        <p>
          Teste: <strong>{NOME_AVALIACAO[p.alvo]}</strong>
          {p.protocolo && <span className="texto-2"> — {p.protocolo}</span>}
        </p>
      )}
      {p.tipo === 'estudo' && <p className="texto-2">O tipo do bloco (aula, mentoria, estudo individual, questões ou revisão) é informado no registro.</p>}
      {a.orientacoes.length > 0 && (
        <>
          <h3>Orientações</h3>
          <ul className="orientacoes">{a.orientacoes.map((o, i) => <li key={i}>{o}</li>)}</ul>
        </>
      )}
    </div>
  );
}

export const NOME_MODALIDADE = { continua: 'Contínua', longo: 'Longo', intervalado: 'Intervalado', ritmo: 'Ritmo', regenerativo: 'Regenerativo', teste: 'Teste' } as const;

export function textoSerie(s: { repeticoes?: number; cargaKg?: number; percentual1RM?: number; esforco?: string; segundos?: number }): string {
  const partes: string[] = [];
  if (s.repeticoes) partes.push(`${s.repeticoes} rep`);
  if (s.segundos) partes.push(`${s.segundos} s`);
  if (s.cargaKg) partes.push(`${num(s.cargaKg, s.cargaKg % 1 ? 1 : 0)} kg`);
  if (s.percentual1RM) partes.push(`${s.percentual1RM}% 1RM`);
  if (s.esforco) partes.push(s.esforco);
  return partes.join(' ') || '—';
}
