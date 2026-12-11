// Relatórios: After Action Report, revisão mensal, evolução, histórico e dados (backup).
import { useRef, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ErroRegra } from '../../aplicacao/servico';
import { dataCurta, dataLocal, dataPorExtenso, horaLocal, intervaloDatas, mesDe, nomeMes, somarDias } from '../../dominio/datas';
import { agruparPorMes, agruparPorSemana, kmCorrida, metaAtingida, pctAcerto, registrosEntre, resumoDia, resumoPeriodo, somaEstudo, valorMetrica } from '../../dominio/metricas';
import { duracaoCurta } from '../../dominio/sessao';
import { useApp, usePlano } from '../Contexto';
import { Abas, Confirmar, num, Pagina, pct, plural, PlanoAusente } from '../componentes/Base';
import { resumoResultado } from '../componentes/Atividades';
import { GraficoBarras, GraficoLinha } from '../componentes/Graficos';
import { Icone } from '../componentes/Icones';

function AbasRel() {
  const { pathname } = useLocation();
  const it = (para: string, texto: string) => ({ para, texto, ativo: pathname.startsWith(para) });
  return (
    <Abas
      itens={[it('/relatorios/dia', 'Dia'), it('/relatorios/mes', 'Mês'), it('/relatorios/evolucao', 'Evolução'), it('/relatorios/historico', 'Histórico'), it('/relatorios/dados', 'Dados')]}
    />
  );
}

function Moldura({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <Pagina titulo="Relatórios" sub={sub}>
      <AbasRel />
      {children}
    </Pagina>
  );
}

function limites(app: ReturnType<typeof useApp>, plano: { ciclo: { inicio: string; fim: string } }) {
  const de = app.inicioUso ?? plano.ciclo.inicio;
  const ate = app.hoje > plano.ciclo.fim ? plano.ciclo.fim : app.hoje;
  return { de, ate };
}

// ---------- After Action Report ----------

export function RelatorioDia() {
  const { data: param } = useParams();
  const app = useApp();
  const p = usePlano();
  if (!p || !app.ix) return <Moldura><PlanoAusente /></Moldura>;
  const { de, ate } = limites(app, p.plano);
  const data = param ?? ate;
  const ix = app.ix;
  const lista = (ix.porData.get(data) ?? []).filter((a) => a.tipo !== 'descanso');
  const extras = (ix.regPorData.get(data) ?? []).filter((r) => r.origem === 'extra');
  const r = resumoDia(ix, data);
  const feitas = lista.filter((a) => ix.regPorAtividade.get(a.id)?.status === 'concluida');
  const naoFeitas = lista.filter((a) => ix.regPorAtividade.get(a.id)?.status === 'nao_realizada');
  const pendentes = lista.filter((a) => !ix.regPorAtividade.has(a.id));
  const anterior = somarDias(data, -1);
  const seguinte = somarDias(data, 1);

  return (
    <Moldura sub="Relatório de encerramento diário (After Action Report)">
      <div className="cal-nav">
        <Link className="botao discreto" to={`/relatorios/dia/${anterior}`} aria-label="Dia anterior" style={{ visibility: anterior < de ? 'hidden' : 'visible' }}><Icone nome="voltar" /></Link>
        <h2>{dataPorExtenso(data)}{data === app.hoje ? ' (parcial)' : ''}</h2>
        <Link className="botao discreto" to={`/relatorios/dia/${seguinte}`} aria-label="Dia seguinte" style={{ visibility: seguinte > ate ? 'hidden' : 'visible' }}><Icone nome="avancar" /></Link>
      </div>
      {data > app.hoje ? (
        <p className="texto-2">Data futura: ainda não há relatório.</p>
      ) : (
        <div className="grade">
          <section className="bloco">
            <div className="cifras">
              <div className="cifra"><div className="valor">{pct(r.pct)}</div><div className="rotulo">conclusão do dia</div></div>
              <div className="cifra"><div className="valor">{r.concluidas}/{r.missoes}</div><div className="rotulo">missões concluídas</div></div>
              <div className="cifra"><div className="valor">{duracaoCurta(r.tempoTotalSeg)}</div><div className="rotulo">tempo registrado</div></div>
              <div className="cifra"><div className="valor">{duracaoCurta(r.estudoSeg)}</div><div className="rotulo">estudo líquido</div></div>
              <div className="cifra"><div className="valor">{r.questoes ? `${r.acertos}/${r.questoes}` : '—'}</div><div className="rotulo">acertos / questões</div></div>
            </div>
          </section>
          <section className="bloco">
            <h2>Programado</h2>
            {lista.length === 0 ? <p className="texto-2">Sem missões programadas.</p> : (
              <table className="tabela">
                <thead><tr><th>Hora</th><th>Atividade</th><th>Situação</th><th>Resultado</th></tr></thead>
                <tbody>
                  {lista.map((a) => {
                    const reg = ix.regPorAtividade.get(a.id);
                    return (
                      <tr key={a.id}>
                        <td className="numero">{a.horario}</td>
                        <td><Link to={`/atividade/${encodeURIComponent(a.id)}`}>{a.titulo}</Link></td>
                        <td>{reg?.status === 'concluida' ? <span style={{ color: 'var(--concluida)' }}>Concluída</span> : reg ? <span className="erro-texto">Não realizada</span> : <span className="texto-3">Pendente</span>}</td>
                        <td className="texto-2">{reg?.status === 'concluida' ? resumoResultado(reg) : '—'}</td>
                      </tr>
                    );
                  })}
                  {extras.map((x) => (
                    <tr key={x.atividadeId}>
                      <td className="numero">{x.sessao?.inicio ? horaLocal(x.sessao.inicio) : '—'}</td>
                      <td>Bloco extra de estudo</td>
                      <td style={{ color: 'var(--concluida)' }}>Extra</td>
                      <td className="texto-2">{resumoResultado(x)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <div className="grade grade-2b">
            <section className="bloco">
              <h2>Concluído ({feitas.length})</h2>
              {feitas.length ? <ul className="orientacoes">{feitas.map((a) => <li key={a.id}>{a.titulo}</li>)}</ul> : <p className="texto-2" style={{ margin: 0 }}>Nada concluído.</p>}
            </section>
            <section className="bloco">
              <h2>Não realizado ({naoFeitas.length}){pendentes.length ? `, pendente (${pendentes.length})` : ''}</h2>
              {naoFeitas.length + pendentes.length ? (
                <ul className="orientacoes">
                  {naoFeitas.map((a) => <li key={a.id} className="erro-texto">{a.titulo}</li>)}
                  {pendentes.map((a) => <li key={a.id}>{a.titulo} <span className="texto-3">(ainda pode ser feito hoje)</span></li>)}
                </ul>
              ) : <p className="texto-2" style={{ margin: 0 }}>Nenhuma falha.</p>}
            </section>
          </div>
        </div>
      )}
    </Moldura>
  );
}

// ---------- Revisão mensal ----------

export function RelatorioMes() {
  const { mes: param } = useParams();
  const app = useApp();
  const p = usePlano();
  if (!p || !app.ix) return <Moldura><PlanoAusente /></Moldura>;
  const { de, ate } = limites(app, p.plano);
  const mes = param ?? mesDe(ate);
  const primeiro = `${mes}-01`;
  let ultimo = primeiro;
  while (mesDe(somarDias(ultimo, 1)) === mes) ultimo = somarDias(ultimo, 1);
  const deM = primeiro < de ? de : primeiro;
  const ateM = ultimo > ate ? ate : ultimo;
  const valido = ateM >= deM;
  const res = valido ? resumoPeriodo(app.ix, deM, ateM) : null;
  const regs = valido ? registrosEntre(app.registros, deM, ateM) : [];
  const est = somaEstudo(regs);
  const metas = p.plano.metas.mensais.filter((m) => m.mes === mes);
  const meses = ate >= de ? [...new Set(intervaloDatas(de, ate).map(mesDe))] : [];

  return (
    <Moldura sub="Revisão mensal: metas planejadas e resultados">
      <div className="abas" style={{ borderBottom: 0, marginBottom: 8 }}>
        {meses.map((m) => (
          <Link key={m} to={`/relatorios/mes/${m}`} className={m === mes ? 'ativo' : ''}>{nomeMes(m)}</Link>
        ))}
      </div>
      {!valido ? <p className="texto-2">Sem dados para {nomeMes(mes)}.</p> : (
        <div className="grade">
          <section className="bloco">
            <h2>{nomeMes(mes)}{ateM < ultimo ? ' (em andamento)' : ''}</h2>
            <div className="cifras">
              <div className="cifra"><div className="valor">{pct(res!.pct)}</div><div className="rotulo">missões cumpridas</div></div>
              <div className="cifra"><div className="valor">{res!.diasCompletos}/{res!.diasComMissao}</div><div className="rotulo">dias completos</div></div>
              <div className="cifra"><div className="valor">{res!.naoRealizadas}</div><div className="rotulo">não realizadas</div></div>
              <div className="cifra"><div className="valor">{num(est.liquidoSeg / 3600, 1)} h</div><div className="rotulo">estudo líquido</div></div>
              <div className="cifra"><div className="valor">{num(est.questoes)}</div><div className="rotulo">questões ({pct(pctAcerto(est.questoes, est.acertos))})</div></div>
              <div className="cifra"><div className="valor">{num(kmCorrida(regs), 1)} km</div><div className="rotulo">corrida</div></div>
            </div>
          </section>
          <section className="bloco">
            <h2>Metas do mês</h2>
            {metas.length === 0 ? <p className="texto-2" style={{ margin: 0 }}>O plano não define metas para este mês.</p> : (
              <table className="tabela">
                <thead><tr><th>Meta</th><th className="num">Planejado</th><th className="num">Realizado</th><th>Resultado</th></tr></thead>
                <tbody>
                  {metas.map((m) => {
                    const v = valorMetrica(m.metrica, app.ix!, app.registros, deM, ateM);
                    const ok = metaAtingida(m.sentido, m.alvo, v);
                    return (
                      <tr key={m.id}>
                        <td>{m.descricao}</td>
                        <td className="num">{m.sentido === 'menor' ? '≤ ' : '≥ '}{num(m.alvo, m.alvo % 1 ? 1 : 0)} {m.unidade}</td>
                        <td className="num">{v === null ? '—' : `${num(v, v % 1 ? 1 : 0)} ${m.unidade}`}</td>
                        <td>{ok ? <span style={{ color: 'var(--concluida)' }}>Atingida</span> : ateM < ultimo ? <span className="texto-2">Em andamento</span> : <span className="erro-texto">Não atingida</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}
    </Moldura>
  );
}

// ---------- Evolução ----------

export function RelatorioEvolucao() {
  const app = useApp();
  const p = usePlano();
  const [params, setParams] = useSearchParams();
  if (!p || !app.ix) return <Moldura><PlanoAusente /></Moldura>;
  const { de, ate } = limites(app, p.plano);
  const periodo = (params.get('p') ?? 'semanal') as 'semanal' | 'mensal' | 'anual';
  const ix = app.ix;
  const datas = ate >= de ? intervaloDatas(de, ate) : [];
  const calc = (a: string, b: string) => {
    const r = resumoPeriodo(ix, a, b);
    const regs = registrosEntre(app.registros, a, b);
    const e = somaEstudo(regs);
    return { pct: r.pct === null ? null : Math.round(r.pct * 1000) / 10, horas: Math.round((e.liquidoSeg / 3600) * 10) / 10, km: kmCorrida(regs), acerto: pctAcerto(e.questoes, e.acertos) };
  };
  const series =
    periodo === 'semanal'
      ? agruparPorSemana(datas, calc).map((x) => ({ rotulo: dataCurta(x.semana), v: x.valor }))
      : periodo === 'mensal'
        ? agruparPorMes(datas, calc).map((x) => ({ rotulo: nomeMes(x.mes).replace(/ de \d{4}/, '').slice(0, 3), v: x.valor }))
        : datas.length ? [{ rotulo: 'Ciclo', v: calc(de, ate) }] : [];

  return (
    <Moldura sub="Evolução semanal, mensal e anual">
      <div className="escolha" role="group" aria-label="Período" style={{ marginBottom: 16 }}>
        {(['semanal', 'mensal', 'anual'] as const).map((x) => (
          <button key={x} type="button" aria-pressed={periodo === x} onClick={() => setParams({ p: x }, { replace: true })}>
            {x === 'semanal' ? 'Semanal' : x === 'mensal' ? 'Mensal' : 'Anual'}
          </button>
        ))}
      </div>
      {periodo === 'anual' && series[0] ? (
        <section className="bloco">
          <h2>Ciclo até {dataCurta(ate)}</h2>
          <div className="cifras">
            <div className="cifra"><div className="valor">{series[0].v.pct === null ? '—' : `${num(series[0].v.pct, 1)}%`}</div><div className="rotulo">missões cumpridas</div></div>
            <div className="cifra"><div className="valor">{num(series[0].v.horas, 0)} h</div><div className="rotulo">estudo líquido</div></div>
            <div className="cifra"><div className="valor">{num(series[0].v.km, 1)} km</div><div className="rotulo">corrida</div></div>
            <div className="cifra"><div className="valor">{pct(series[0].v.acerto)}</div><div className="rotulo">acertos</div></div>
          </div>
        </section>
      ) : (
        <div className="grade grade-2b">
          <section className="bloco">
            <GraficoLinha titulo="Missões cumpridas (%)" dados={series.map((s) => ({ rotulo: s.rotulo, valor: s.v.pct }))} cor="var(--concluida)" unidade="%" casas={1} minimo={0} />
          </section>
          <section className="bloco">
            <GraficoBarras titulo="Estudo líquido (h)" dados={series.map((s) => ({ rotulo: s.rotulo, valor: s.v.horas }))} cor="var(--intelectual)" unidade="h" casas={1} />
          </section>
          <section className="bloco">
            <GraficoBarras titulo="Corrida (km)" dados={series.map((s) => ({ rotulo: s.rotulo, valor: s.v.km }))} cor="var(--fisico)" unidade="km" casas={1} />
          </section>
          <section className="bloco">
            <GraficoLinha titulo="Acertos (%)" dados={series.map((s) => ({ rotulo: s.rotulo, valor: s.v.acerto === null ? null : Math.round(s.v.acerto * 1000) / 10 }))} cor="var(--intelectual)" unidade="%" casas={1} minimo={0} vazio="Nenhuma questão registrada." />
          </section>
        </div>
      )}
    </Moldura>
  );
}

// ---------- Histórico ----------

export function RelatorioHistorico() {
  const app = useApp();
  const p = usePlano();
  const [params, setParams] = useSearchParams();
  if (!p || !app.ix) return <Moldura><PlanoAusente /></Moldura>;
  const { de, ate } = limites(app, p.plano);
  const soFalhas = params.get('f') === '1';
  const ix = app.ix;
  const dias = ate >= de ? intervaloDatas(de, ate).reverse() : [];
  const falhas = app.registros.filter((r) => r.status === 'nao_realizada').sort((a, b) => b.data.localeCompare(a.data));

  return (
    <Moldura sub="Histórico completo do ciclo">
      <div className="escolha" role="group" aria-label="Filtro" style={{ marginBottom: 16 }}>
        <button type="button" aria-pressed={!soFalhas} onClick={() => setParams({}, { replace: true })}>Todos os dias</button>
        <button type="button" aria-pressed={soFalhas} onClick={() => setParams({ f: '1' }, { replace: true })}>Missões não realizadas ({falhas.length})</button>
      </div>
      {soFalhas ? (
        falhas.length === 0 ? <p className="texto-2">Nenhuma missão não realizada.</p> : (
          <table className="tabela">
            <thead><tr><th>Data</th><th>Atividade</th><th>Hora</th></tr></thead>
            <tbody>
              {falhas.map((r) => (
                <tr key={r.seq}>
                  <td>{dataCurta(r.data)}</td>
                  <td><Link to={`/atividade/${encodeURIComponent(r.atividadeId)}`}>{r.planejado?.titulo ?? r.atividadeId}</Link></td>
                  <td className="numero">{r.planejado?.horario ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : dias.length === 0 ? <p className="texto-2">O histórico começa no primeiro dia de uso.</p> : (
        <table className="tabela">
          <thead><tr><th>Data</th><th className="num">Missões</th><th className="num">Cumprimento</th><th className="num">Não realizadas</th><th className="num">Estudo</th></tr></thead>
          <tbody>
            {dias.map((d) => {
              const r = resumoDia(ix, d);
              return (
                <tr key={d}>
                  <td><Link to={`/relatorios/dia/${d}`}>{dataCurta(d)}</Link>{d === app.hoje ? ' (hoje)' : ''}</td>
                  <td className="num">{r.missoes || '—'}</td>
                  <td className="num">{r.completo ? <span style={{ color: 'var(--concluida)' }}>100%</span> : pct(r.pct)}</td>
                  <td className="num">{r.naoRealizadas ? <span className="erro-texto">{r.naoRealizadas}</span> : '—'}</td>
                  <td className="num">{r.estudoSeg ? duracaoCurta(r.estudoSeg) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Moldura>
  );
}

// ---------- Dados: backup, restauração, integridade ----------

export function RelatorioDados() {
  const app = useApp();
  const p = usePlano();
  const arquivo = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, setPendente] = useState<unknown | null>(null);
  if (!p) return <Moldura><PlanoAusente /></Moldura>;
  const { servico, plano } = p;

  async function gerar() {
    setMsg(null);
    const b = await servico.gerarBackup();
    const blob = new Blob([JSON.stringify(b)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `htk-backup-${dataLocal(app.relogio.agora())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMsg({ ok: true, texto: `Backup gerado com ${b.registros.length} ${plural(b.registros.length, 'registro', 'registros')}. Guarde o arquivo fora do tablet (e-mail, nuvem ou computador).` });
  }

  async function escolher(f: File | undefined) {
    setMsg(null);
    if (!f) return;
    try {
      setPendente(JSON.parse(await f.text()));
    } catch {
      setMsg({ ok: false, texto: 'O arquivo não é um backup válido.' });
    }
  }

  const ultimo = app.ultimoBackup ? `${dataPorExtenso(dataLocal(app.ultimoBackup))}, ${horaLocal(app.ultimoBackup)}` : 'nunca';

  return (
    <Moldura sub="Backup, restauração e integridade">
      {msg && <div className={`aviso ${msg.ok ? 'info' : 'serio'}`} role="status"><Icone nome={msg.ok ? 'check' : 'alerta'} />{msg.texto}</div>}
      <div className="grade grade-2b">
        <section className="bloco">
          <h2>Backup</h2>
          <p className="texto-2" style={{ marginTop: 0 }}>
            Os dados ficam só neste tablet. Limpar os dados do Chrome, redefinir ou trocar o aparelho apaga tudo que não estiver em backup.
          </p>
          <p>Último backup: <strong>{ultimo}</strong></p>
          <button type="button" className="botao primario" onClick={() => void gerar()}>Gerar backup</button>
        </section>
        <section className="bloco">
          <h2>Restaurar</h2>
          <p className="texto-2" style={{ marginTop: 0 }}>
            Só é possível com o app vazio (por exemplo, num tablet novo). O arquivo é recusado se tiver sido alterado ou se for de outro ciclo.
          </p>
          <input ref={arquivo} type="file" accept="application/json,.json" hidden onChange={(e) => void escolher(e.target.files?.[0])} />
          <button type="button" className="botao" disabled={app.registros.length > 0} onClick={() => arquivo.current?.click()}>Escolher arquivo de backup</button>
          {app.registros.length > 0 && <p className="texto-3 pequeno">Indisponível: já {app.registros.length === 1 ? 'existe' : 'existem'} {app.registros.length} {plural(app.registros.length, 'registro', 'registros')} neste aparelho.</p>}
        </section>
        <section className="bloco">
          <h2>Integridade</h2>
          {app.integridade === null ? <p className="texto-2">Verificando…</p> : app.integridade.ok ? (
            <p style={{ margin: 0 }}><span style={{ color: 'var(--concluida)' }}>Íntegro.</span> {app.integridade.total} {plural(app.integridade.total, 'registro', 'registros')}, encadeamento conferido.</p>
          ) : (
            <p className="erro-texto" style={{ margin: 0 }}>Falha no registro {app.integridade.falhaEm}: {app.integridade.motivo}. O histórico foi alterado fora do app ou está corrompido.</p>
          )}
          <p className="texto-3 pequeno">A verificação detecta alterações, mas não as impede.</p>
        </section>
        <section className="bloco">
          <h2>Armazenamento e plano</h2>
          <table className="tabela">
            <tbody>
              <tr><th>Proteção contra limpeza automática</th><td>{app.persistencia === true ? 'concedida pelo navegador' : app.persistencia === false ? 'não concedida — mantenha backups frequentes' : 'solicitada no primeiro registro'}</td></tr>
              <tr><th>Plano</th><td>versão {plano.versao}, publicada em {dataCurta(plano.publicadoEm)} de {plano.publicadoEm.slice(0, 4)}</td></tr>
              <tr><th>Ciclo</th><td>{dataCurta(plano.ciclo.inicio)} de {plano.ciclo.inicio.slice(0, 4)} a {dataCurta(plano.ciclo.fim)} de {plano.ciclo.fim.slice(0, 4)}</td></tr>
              <tr><th>Início do histórico</th><td>{app.inicioUso ? dataPorExtenso(app.inicioUso) : '—'}</td></tr>
              <tr><th>Hora</th><td>{app.horaOk ? 'confirmada pela internet' : 'não confirmada'}</td></tr>
            </tbody>
          </table>
        </section>
      </div>
      {pendente !== null && (
        <Confirmar
          titulo="Restaurar backup?"
          textoConfirmar="Restaurar"
          aoCancelar={() => setPendente(null)}
          aoConfirmar={async () => {
            try {
              const n = await servico.restaurar(pendente);
              setMsg({ ok: true, texto: `Backup restaurado: ${n} ${plural(n, 'registro', 'registros')}.` });
            } catch (e) {
              setMsg({ ok: false, texto: e instanceof ErroRegra ? e.message : 'Falha ao restaurar.' });
            }
            setPendente(null);
            if (arquivo.current) arquivo.current.value = '';
          }}
        >
          <p className="texto-2" style={{ margin: 0 }}>Os registros do arquivo serão incluídos neste aparelho após a verificação de integridade.</p>
        </Confirmar>
      )}
    </Moldura>
  );
}
