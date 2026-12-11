// Consulta (somente leitura): atividade, dia e calendário. Nenhuma ação de execução aqui.
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { dataPorExtenso, diaDaSemana, mesDe, nomeMes, somarDias } from '../../dominio/datas';
import { estadoAtividade } from '../../dominio/estados';
import { resumoDia } from '../../dominio/metricas';
import type { AtividadePlanejada } from '../../dominio/tipos';
import { useApp, usePlano } from '../Contexto';
import { NOME_PILAR, Pagina, pct, plural, PlanoAusente, Selo } from '../componentes/Base';
import { DetalhePlano, LinhaAtividade, useContextoEstados } from '../componentes/Atividades';
import { Icone } from '../componentes/Icones';
import { RegistroDetalhe } from './Missao';

export function AtividadeConsulta() {
  const { id = '' } = useParams();
  const p = usePlano();
  const app = useApp();
  const ctx = useContextoEstados();
  if (!p) return <Pagina titulo="Atividade" voltar><PlanoAusente /></Pagina>;
  const a = p.servico.atividade(decodeURIComponent(id));
  if (!a) return <Pagina titulo="Atividade" voltar><p>Atividade não encontrada.</p></Pagina>;
  const estado = estadoAtividade(a, ctx);
  const reg = app.ix?.regPorAtividade.get(a.id);
  return (
    <Pagina titulo={a.titulo} sub={<>{NOME_PILAR[a.pilar]}, {dataPorExtenso(a.data)} <Selo estado={estado} /></>} voltar>
      {estado === 'futura' && (
        <div className="aviso info"><Icone nome="cadeado" />Consulta antecipada. A execução só é liberada em {dataPorExtenso(a.data)}.</div>
      )}
      {a.data === app.hoje && (
        <p><Link className="botao primario" to={`/missao/${encodeURIComponent(a.id)}`}>Abrir na missão do dia</Link></p>
      )}
      {reg ? <RegistroDetalhe r={reg} /> : <section className="bloco"><DetalhePlano a={a} /></section>}
    </Pagina>
  );
}

export function DiaConsulta() {
  const { data = '' } = useParams();
  const p = usePlano();
  const app = useApp();
  if (!p || !app.ix) return <Pagina titulo="Dia" voltar><PlanoAusente /></Pagina>;
  const lista = app.ix.porData.get(data) ?? [];
  const extras = (app.ix.regPorData.get(data) ?? []).filter((r) => r.origem === 'extra');
  const r = resumoDia(app.ix, data);
  const passado = data < app.hoje;
  return (
    <Pagina titulo={dataPorExtenso(data)} sub={data === app.hoje ? 'Hoje' : data > app.hoje ? 'Planejamento (consulta)' : `Cumprimento ${pct(r.pct)}`} voltar>
      {lista.length === 0 ? (
        <p className="texto-2">Nada programado nesta data.</p>
      ) : (
        <ul className="lista">{lista.map((a) => <LinhaAtividade key={a.id} a={a} />)}</ul>
      )}
      {extras.length > 0 && <p className="texto-2">{extras.length} {plural(extras.length, 'bloco extra de estudo registrado', 'blocos extras de estudo registrados')}.</p>}
      {(passado || data === app.hoje) && (
        <p style={{ marginTop: 20 }}><Link className="botao discreto" to={`/relatorios/dia/${data}`}>Relatório do dia</Link></p>
      )}
    </Pagina>
  );
}

const DSEM = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function Calendario() {
  const p = usePlano();
  const app = useApp();
  const [params, setParams] = useSearchParams();
  if (!p || !app.ix) return <Pagina titulo="Calendário"><PlanoAusente /></Pagina>;
  const { plano } = p;
  const ix = app.ix;
  const ctx = { hoje: app.hoje, agora: app.relogio.agora(), registros: ix.regPorAtividade, sessao: app.sessao };
  const mesInicial = app.hoje < plano.ciclo.inicio ? mesDe(plano.ciclo.inicio) : app.hoje > plano.ciclo.fim ? mesDe(plano.ciclo.fim) : mesDe(app.hoje);
  const mes = params.get('mes') ?? mesInicial;
  const primeiro = `${mes}-01`;
  const desloc = (diaDaSemana(primeiro) + 6) % 7;
  const dias: (string | null)[] = Array.from({ length: desloc }, () => null);
  for (let d = primeiro; mesDe(d) === mes; d = somarDias(d, 1)) dias.push(d);
  const mudar = (n: number) => {
    const [y, m] = mes.split('-').map(Number) as [number, number];
    const t = new Date(Date.UTC(y, m - 1 + n, 1));
    setParams({ mes: `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}` }, { replace: true });
  };
  const podeAntes = mes > mesDe(plano.ciclo.inicio);
  const podeDepois = mes < mesDe(plano.ciclo.fim);

  function marcas(lista: AtividadePlanejada[]) {
    return lista.map((a) => {
      const e = estadoAtividade(a, ctx);
      const cls = e === 'concluida' || e === 'nao_realizada' ? e : a.pilar;
      return <i key={a.id} className={cls} title={`${a.titulo}: ${e}`} />;
    });
  }

  return (
    <Pagina titulo="Calendário" sub="Consulta do planejamento anual. A execução acontece na missão do dia.">
      <div className="cal-nav">
        <button type="button" className="botao discreto" onClick={() => mudar(-1)} disabled={!podeAntes} aria-label="Mês anterior"><Icone nome="voltar" /></button>
        <h2>{nomeMes(mes)}</h2>
        <button type="button" className="botao discreto" onClick={() => mudar(1)} disabled={!podeDepois} aria-label="Próximo mês"><Icone nome="avancar" /></button>
      </div>
      <div className="calendario" role="grid" aria-label={nomeMes(mes)}>
        {DSEM.map((d) => <div key={d} className="dsem" role="columnheader">{d}</div>)}
        {dias.map((d, i) => {
          if (!d) return <div key={`v${i}`} className="cal-dia fora" />;
          const fora = d < plano.ciclo.inicio || d > plano.ciclo.fim;
          const lista = ix.porData.get(d) ?? [];
          const r = resumoDia(ix, d);
          const encerrado = d < app.hoje && d >= (app.inicioUso ?? plano.ciclo.inicio) && r.missoes > 0;
          return (
            <Link key={d} to={`/dia/${d}`} className={`cal-dia${d === app.hoje ? ' hoje' : ''}${fora ? ' fora-ciclo' : ''}`} aria-label={`${dataPorExtenso(d)}${r.missoes ? `, ${r.missoes} missões` : ''}`}>
              <span className="n">
                {Number(d.slice(8))}
                {encerrado && (r.completo ? <span style={{ color: 'var(--concluida)' }}><Icone nome="check" titulo="Dia completo" /></span> : <span className="texto-3 pequeno numero">{pct(r.pct)}</span>)}
              </span>
              <span className="cal-marcas">{marcas(lista)}</span>
            </Link>
          );
        })}
      </div>
      <div className="legenda-barra" style={{ marginTop: 16 }}>
        <span><i style={{ background: 'var(--fisico)', borderRadius: '50%' }} />Físico</span>
        <span><i style={{ background: 'var(--intelectual)', borderRadius: '50%' }} />Intelectual</span>
        <span><i style={{ background: 'var(--descanso)', borderRadius: '50%' }} />Descanso</span>
        <span><i style={{ background: 'var(--concluida)', borderRadius: '50%' }} />Concluída</span>
        <span><i style={{ boxShadow: 'inset 0 0 0 2px var(--nao-realizada)', borderRadius: '50%' }} />Não realizada</span>
      </div>
    </Pagina>
  );
}
