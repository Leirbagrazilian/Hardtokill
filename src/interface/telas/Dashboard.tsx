import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { dataLocal, dataPorExtenso, dataCurta, diasEntre, somarDias } from '../../dominio/datas';
import { estadoAtividade } from '../../dominio/estados';
import { META_ESTUDO_SEG, pctAcerto, resumoDia, resumoPeriodo, sequencias, missoesDoDia } from '../../dominio/metricas';
import { duracaoCurta, formatarDuracao, tempos } from '../../dominio/sessao';
import { ErroRegra } from '../../aplicacao/servico';
import { useAgora, useApp, usePlano } from '../Contexto';
import { num, Pagina, pct, plural, PlanoAusente } from '../componentes/Base';
import { LinhaAtividade, useContextoEstados } from '../componentes/Atividades';
import { Icone } from '../componentes/Icones';
import { SuplementacaoCard } from '../componentes/SuplementacaoCard';

export function Dashboard() {
  const app = useApp();
  const p = usePlano();
  const hoje = app.hoje;
  if (!p || !app.ix) {
    return (
      <Pagina titulo="Hoje" sub={dataPorExtenso(hoje)}>
        {app.carregando ? null : <PlanoAusente />}
        {!app.carregando && <SuplementacaoCard />}
      </Pagina>
    );
  }
  const { plano } = p;
  if (hoje < plano.ciclo.inicio) {
    return (
      <Pagina titulo="Hoje" sub={dataPorExtenso(hoje)}>
        <div className="aviso info">O ciclo anual começa em {dataPorExtenso(plano.ciclo.inicio)}. O planejamento já pode ser consultado no Calendário.</div>
        <SuplementacaoCard />
      </Pagina>
    );
  }
  if (hoje > plano.ciclo.fim) {
    return (
      <Pagina titulo="Ciclo encerrado" sub={`${dataCurta(plano.ciclo.inicio)} de ${plano.ciclo.inicio.slice(0, 4)} a ${dataCurta(plano.ciclo.fim)} de ${plano.ciclo.fim.slice(0, 4)}`}>
        <div className="aviso info">O ciclo terminou. Consulta e relatórios continuam disponíveis; um novo ciclo exige um novo plano publicado.</div>
        <SuplementacaoCard />
        <Link className="botao" to="/relatorios">Abrir relatórios</Link>
      </Pagina>
    );
  }
  return <DashboardDia />;
}

function DashboardDia() {
  const app = useApp();
  const { servico } = usePlano()!;
  const ix = app.ix!;
  const hoje = app.hoje;
  const nav = useNavigate();
  const [erro, setErro] = useState<string | null>(null);
  const ctx = useContextoEstados();
  const doDia = ix.porData.get(hoje) ?? [];
  const missoes = missoesDoDia(ix, hoje);
  const r = resumoDia(ix, hoje);
  const inicio = app.inicioUso ?? hoje;
  const seq = sequencias(ix, inicio, hoje);
  const de30 = somarDias(hoje, -29) < inicio ? inicio : somarDias(hoje, -29);
  const p30 = resumoPeriodo(ix, de30, hoje);
  const acerto = pctAcerto(r.questoes, r.acertos);
  const fisicas = doDia.filter((a) => a.pilar === 'fisico');
  const intelectuais = doDia.filter((a) => a.pilar === 'intelectual');
  const descansos = doDia.filter((a) => a.pilar === 'descanso');
  const fisConcl = fisicas.filter((a) => ix.regPorAtividade.get(a.id)?.status === 'concluida').length;
  const intConcl = intelectuais.filter((a) => ix.regPorAtividade.get(a.id)?.status === 'concluida').length;
  const diasBackup = app.ultimoBackup ? diasEntre(dataLocal(app.ultimoBackup), hoje) : null;

  async function iniciarExtra() {
    setErro(null);
    try {
      const id = await servico.iniciarExtra();
      nav(`/missao/${encodeURIComponent(id)}`);
    } catch (e) {
      setErro(e instanceof ErroRegra ? e.message : 'Não foi possível iniciar o bloco extra.');
    }
  }

  return (
    <Pagina titulo="Hoje" sub={dataPorExtenso(hoje)}>
      {app.sessao && <FaixaSessao />}
      <div className="grade grade-2">
        <div className="grade">
          <section className="bloco" aria-labelledby="t-dia">
            <h2 id="t-dia">Progresso do dia</h2>
            {r.missoes === 0 ? (
              <p className="texto-2" style={{ margin: 0 }}>Hoje não há missões programadas. {descansos.length ? 'Dia de descanso e recuperação.' : ''}</p>
            ) : (
              <>
                <div className="hoje-numero" aria-label={`${Math.round((r.pct ?? 0) * 100)} por cento concluído`}>
                  {Math.round((r.pct ?? 0) * 100)}
                  <small>%</small>
                </div>
                <div className="barra-missoes" role="img" aria-label={`${r.concluidas} de ${r.missoes} missões concluídas`}>
                  {missoes.map((m) => (
                    <span key={m.id} className={estadoAtividade(m, ctx)} title={m.titulo} />
                  ))}
                </div>
                <div className="legenda-barra">
                  <span><i style={{ background: 'var(--concluida)' }} />{r.concluidas} {plural(r.concluidas, 'concluída', 'concluídas')}</span>
                  <span><i style={{ background: 'var(--sup-3)' }} />{r.pendentes} {plural(r.pendentes, 'pendente', 'pendentes')}</span>
                  {r.naoRealizadas > 0 && <span><i style={{ boxShadow: 'inset 0 0 0 2px var(--nao-realizada)' }} />{r.naoRealizadas} {plural(r.naoRealizadas, 'não realizada', 'não realizadas')}</span>}
                </div>
              </>
            )}
          </section>

          <SuplementacaoCard />

          <section className="bloco" aria-labelledby="t-est">
            <h2 id="t-est">Estudo líquido</h2>
            <div className="cifra">
              <div className="valor">{duracaoCurta(r.estudoSeg)} <span className="texto-3" style={{ fontSize: 20 }}>de 8 h</span></div>
            </div>
            <div className="medidor-estudo" role="img" aria-label={`${Math.round((r.estudoSeg / META_ESTUDO_SEG) * 100)}% da meta de 8 horas`}>
              {Array.from({ length: 8 }, (_, h) => {
                const fr = Math.min(1, Math.max(0, r.estudoSeg / 3600 - h));
                return <span key={h}><i style={{ width: `${fr * 100}%` }} /></span>;
              })}
            </div>
            <div className="medidor-escala"><span>0</span><span>4 h</span><span>8 h</span></div>
            <div className="cifras" style={{ marginTop: 16 }}>
              <div className="cifra"><div className="valor">{num(r.questoes)}</div><div className="rotulo">questões</div></div>
              <div className="cifra"><div className="valor">{pct(acerto)}</div><div className="rotulo">de acertos</div></div>
            </div>
            <div style={{ marginTop: 16 }}>
              <button type="button" className="botao" onClick={() => void iniciarExtra()} disabled={!app.horaOk || !!app.sessao}>
                <Icone nome="mais" /> Bloco extra de estudo
              </button>
              <p className="texto-3 pequeno" style={{ margin: '6px 0 0' }}>Soma horas e questões, sem entrar no percentual de missões.</p>
              {erro && <p className="erro-texto pequeno">{erro}</p>}
            </div>
          </section>

          <section className="bloco" aria-labelledby="t-ind">
            <h2 id="t-ind">Consistência</h2>
            <div className="cifras">
              <div className="cifra"><div className="valor">{seq.atual}</div><div className="rotulo">dias seguidos com 100%</div></div>
              <div className="cifra"><div className="valor">{seq.maior}</div><div className="rotulo">maior sequência</div></div>
              <div className="cifra"><div className="valor">{pct(p30.pct)}</div><div className="rotulo">missões cumpridas em 30 dias</div></div>
            </div>
            <p className="texto-3 pequeno" style={{ margin: '14px 0 0' }}>
              <Link to="/relatorios/dados" style={{ color: 'inherit' }}>
                {diasBackup === null ? 'Nenhum backup gerado ainda' : diasBackup === 0 ? 'Backup gerado hoje' : `Último backup há ${diasBackup} ${diasBackup === 1 ? 'dia' : 'dias'}`}
              </Link>
              {app.persistencia === false && ' · armazenamento sem proteção contra limpeza automática'}
            </p>
          </section>
        </div>

        <div className="grade">
          <section className="bloco" aria-labelledby="t-fis">
            <h2 id="t-fis">Físico <span className="texto-3" style={{ fontWeight: 500 }}>{fisicas.length ? `${fisConcl} de ${fisicas.length}` : ''}</span></h2>
            {fisicas.length || descansos.length ? (
              <ul className="lista">{[...fisicas, ...descansos].map((a) => <LinhaAtividade key={a.id} a={a} />)}</ul>
            ) : (
              <p className="texto-2" style={{ margin: 0 }}>Sem atividade física programada hoje.</p>
            )}
          </section>
          <section className="bloco" aria-labelledby="t-int">
            <h2 id="t-int">Intelectual <span className="texto-3" style={{ fontWeight: 500 }}>{intelectuais.length ? `${intConcl} de ${intelectuais.length}` : ''}</span></h2>
            {intelectuais.length ? (
              <ul className="lista">{intelectuais.map((a) => <LinhaAtividade key={a.id} a={a} />)}</ul>
            ) : (
              <p className="texto-2" style={{ margin: 0 }}>Sem blocos de estudo programados hoje.</p>
            )}
          </section>
          <Link className="botao discreto" to={`/relatorios/dia/${hoje}`}>Relatório do dia</Link>
        </div>
      </div>
    </Pagina>
  );
}

export function FaixaSessao() {
  const { sessao, servico } = useApp();
  const agora = useAgora();
  if (!sessao) return null;
  const t = tempos(sessao, agora);
  const a = servico?.atividade(sessao.atividadeId);
  return (
    <Link to={`/missao/${encodeURIComponent(sessao.atividadeId)}`} className="faixa-sessao">
      <Icone nome="relogio" />
      <span style={{ flex: 1 }}>
        <span className="texto-2 pequeno" style={{ display: 'block' }}>{sessao.encerradaEm ? 'Sessão encerrada, falta salvar' : 'Sessão em andamento'}</span>
        <strong style={{ fontFamily: 'var(--fonte-titulo)', fontSize: 20 }}>{a?.titulo ?? 'Bloco extra de estudo'}</strong>
      </span>
      <span className="tempo">{formatarDuracao(t.liquidoSeg)}</span>
    </Link>
  );
}
