import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { dataPorExtenso, dataCurta, horaLocal, nomeDiaSemana, somarDias } from '../../dominio/datas';
import { estadoAtividade } from '../../dominio/estados';
import { META_ESTUDO_SEG, pctAcerto, resumoDia, resumoPeriodo, sequencias, missoesDoDia } from '../../dominio/metricas';
import { duracaoCurta, formatarDuracao, tempos } from '../../dominio/sessao';
import { ErroRegra } from '../../aplicacao/servico';
import { useAgora, useApp, usePlano } from '../Contexto';
import { AvisosGlobais, num, Pagina, pct, plural, PlanoAusente } from '../componentes/Base';
import { resumoPrevisto, resumoResultado, useContextoEstados } from '../componentes/Atividades';
import { CheckRapido } from '../componentes/CheckRapido';
import { Horizonte } from '../componentes/Cenario';
import { fraseDoDia, NOME, saudacao } from '../motivacao';
import type { AtividadePlanejada } from '../../dominio/tipos';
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
  const [checando, setChecando] = useState<AtividadePlanejada | null>(null);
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
  const concl = (l: AtividadePlanejada[]) => l.filter((a) => ix.regPorAtividade.get(a.id)?.status === 'concluida').length;
  const hora = Number(horaLocal(app.relogio.agora()).slice(0, 2));
  const periodos: { nome: string; itens: AtividadePlanejada[] }[] = [
    { nome: 'Manhã', itens: missoes.filter((a) => a.horario < '12:00') },
    { nome: 'Tarde', itens: missoes.filter((a) => a.horario >= '12:00' && a.horario < '18:00') },
    { nome: 'Noite', itens: missoes.filter((a) => a.horario >= '18:00') }
  ].filter((g) => g.itens.length);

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
    <main className="pagina hoje">
      <AvisosGlobais />
      <header className="hoje-cab">
        <p className="hoje-data">{dataCurtaSemana(hoje)}</p>
        <h1 className="hoje-saudacao">{saudacao(hora)}, {NOME}.</h1>
        <p className="hoje-frase">{fraseDoDia(hoje)}</p>
      </header>
      <Horizonte total={r.missoes} acesas={r.concluidas} />

      {app.sessao && <FaixaSessao />}

      <div className="grade grade-hoje">
        <div className="grade">
          <section className="progresso" aria-labelledby="t-dia">
            <h2 id="t-dia" className="rotulo-secao">Progresso do dia</h2>
            {r.missoes === 0 ? (
              <p className="texto-2" style={{ margin: 0 }}>Hoje não há missões programadas. {descansos.length ? 'Dia de descanso e recuperação.' : ''}</p>
            ) : (
              <>
                <div className="progresso-linha">
                  <span className="hoje-numero" aria-label={`${Math.round((r.pct ?? 0) * 100)} por cento concluído`}>{Math.round((r.pct ?? 0) * 100)}<small>%</small></span>
                  <span className="progresso-meta">{r.concluidas} de {r.missoes} {plural(r.missoes, 'missão', 'missões')}</span>
                </div>
                <div className="barra-ouro" role="img" aria-label={`${r.concluidas} de ${r.missoes} missões concluídas`}>
                  <i style={{ width: `${(r.pct ?? 0) * 100}%` }} />
                </div>
                <div className="pilares">
                  <span className="pilar p-fisico"><i />Físico <b>{concl(fisicas)}/{fisicas.length}</b></span>
                  <span className="pilar p-intelectual"><i />Intelectual <b>{concl(intelectuais)}/{intelectuais.length}</b></span>
                </div>
              </>
            )}
            <p className="seq-linha">
              Sequência: <b>{seq.atual}</b> {plural(seq.atual, 'dia', 'dias')} com 100% · recorde <b>{seq.maior}</b> · 30 dias <b>{pct(p30.pct)}</b>
            </p>
          </section>

          <SuplementacaoCard />

          <section className="estudo" aria-labelledby="t-est">
            <h2 id="t-est" className="rotulo-secao">Estudo líquido</h2>
            <div className="progresso-linha">
              <span className="estudo-valor">{duracaoCurta(r.estudoSeg)}</span>
              <span className="progresso-meta">de 8 h · {num(r.questoes)} questões · {pct(acerto)} acertos</span>
            </div>
            <div className="medidor-estudo" role="img" aria-label={`${Math.round((r.estudoSeg / META_ESTUDO_SEG) * 100)}% da meta de 8 horas`}>
              {Array.from({ length: 8 }, (_, h) => {
                const fr = Math.min(1, Math.max(0, r.estudoSeg / 3600 - h));
                return <span key={h}><i style={{ width: `${fr * 100}%` }} /></span>;
              })}
            </div>
            <button type="button" className="botao discreto" onClick={() => void iniciarExtra()} disabled={!app.horaOk || !!app.sessao} style={{ marginTop: 14 }}>
              <Icone nome="mais" /> Bloco extra de estudo
            </button>
            {erro && <p className="erro-texto pequeno">{erro}</p>}
          </section>
        </div>

        <div className="missoes">
          {periodos.map((g) => (
            <section key={g.nome} className="periodo" aria-label={g.nome}>
              <h2 className="rotulo-secao periodo-cab"><span>{g.nome}</span><span>{concl(g.itens)}/{g.itens.length}</span></h2>
              <ul className="checklist">
                {g.itens.map((a) => <ItemMissao key={a.id} a={a} aoChecar={() => setChecando(a)} />)}
              </ul>
            </section>
          ))}
          {descansos.length > 0 && (
            <section className="periodo" aria-label="Descanso">
              <h2 className="rotulo-secao periodo-cab"><span>Recuperação</span></h2>
              <ul className="checklist">{descansos.map((a) => <ItemMissao key={a.id} a={a} aoChecar={() => undefined} />)}</ul>
            </section>
          )}
          <Link className="botao discreto largo" to={`/relatorios/dia/${hoje}`}>Relatório do dia</Link>
          <p className="rodape-lema">{fraseDoDia(hoje, 7)}</p>
        </div>
      </div>
      {checando && <CheckRapido a={checando} aoFechar={() => setChecando(null)} />}
    </main>
  );
}

function ItemMissao({ a, aoChecar }: { a: AtividadePlanejada; aoChecar: () => void }) {
  const ctx = useContextoEstados();
  const { horaOk } = useApp();
  const estado = estadoAtividade(a, ctx);
  const reg = ctx.registros.get(a.id);
  const feito = estado === 'concluida';
  const falhou = estado === 'nao_realizada';
  const podeChecar = estado === 'disponivel' && horaOk;
  const link = `/missao/${encodeURIComponent(a.id)}`;
  return (
    <li className={`item p-${a.pilar} e-${estado}`}>
      {a.tipo === 'descanso' ? (
        <span className="check vazio" aria-hidden="true" />
      ) : (
        <button
          type="button"
          className={`check${feito ? ' feito' : ''}${falhou ? ' falhou' : ''}`}
          aria-label={feito ? `${a.titulo}: concluída` : `Marcar como cumprida: ${a.titulo}`}
          disabled={!podeChecar}
          onClick={aoChecar}
        >
          {feito ? <Icone nome="check" /> : falhou ? <Icone nome="x" /> : null}
        </button>
      )}
      <Link to={link} className="item-corpo" aria-label={a.titulo}>
        <span className="item-titulo">{a.titulo}</span>
        <span className="item-meta">
          <span className="item-hora">{a.tipo === 'descanso' ? 'dia inteiro' : a.horario}</span>
          {reg?.status === 'concluida' ? resumoResultado(reg) : resumoPrevisto(a)}
          {estado === 'em_sessao' && <span className="item-ao-vivo"> · em andamento</span>}
        </span>
      </Link>
      {(estado === 'disponivel' || estado === 'em_sessao') && (
        <Link to={link} className="play" aria-label={`${estado === 'em_sessao' ? 'Voltar ao cronômetro' : 'Iniciar com cronômetro'}: ${a.titulo}`}>
          <Icone nome="play" />
        </Link>
      )}
    </li>
  );
}

function dataCurtaSemana(d: string): string {
  return `${nomeDiaSemana(d).replace('-feira', '')} · ${dataCurta(d)}`;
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
