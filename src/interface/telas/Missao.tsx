// Missão: execução de uma atividade de hoje (ou bloco extra). Única tela que grava registros.
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErroRegra, PREFIXO_EXTRA } from '../../aplicacao/servico';
import { dataPorExtenso } from '../../dominio/datas';
import { estadoAtividade, TEXTO_RECUSA } from '../../dominio/estados';
import { duracaoCurta, formatarDuracao, pausada, ritmo, tempoProva, tempos } from '../../dominio/sessao';
import type { AtividadePlanejada, Registro, Resultado } from '../../dominio/tipos';
import { avaliarResultado } from '../../dominio/validacao';
import { useAgora, useApp, usePlano } from '../Contexto';
import { Confirmar, NOME_PILAR, num, Pagina, PlanoAusente, Selo } from '../componentes/Base';
import { DetalhePlano, NOME_BLOCO, resumoPrevisto, textoResultado, textoSerie, useContextoEstados } from '../componentes/Atividades';
import { lerNumero, useFormResultado } from '../componentes/FormResultado';
import { Icone } from '../componentes/Icones';

export function Missao() {
  const { id = '' } = useParams();
  const atividadeId = decodeURIComponent(id);
  const p = usePlano();
  if (!p) return <Pagina titulo="Missão" voltar><PlanoAusente /></Pagina>;
  const extra = atividadeId.startsWith(PREFIXO_EXTRA);
  const a = extra ? null : p.servico.atividade(atividadeId);
  if (!extra && !a) return <Pagina titulo="Missão" voltar><p>Atividade não encontrada no plano.</p></Pagina>;
  return <MissaoAtividade key={atividadeId} atividadeId={atividadeId} a={a ?? null} />;
}

type Etapa = 'plano' | 'resultados' | 'revisao';

function MissaoAtividade({ atividadeId, a }: { atividadeId: string; a: AtividadePlanejada | null }) {
  const app = useApp();
  const { servico } = usePlano()!;
  const nav = useNavigate();
  const ctx = useContextoEstados();
  const agora = useAgora();
  const [etapa, setEtapa] = useState<Etapa>('plano');
  const [manual, setManual] = useState(false);
  const [minutosManual, setMinutosManual] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [confirmarDescarte, setConfirmarDescarte] = useState(false);
  const { formulario, montar } = useFormResultado(a);

  const registro = app.ix?.regPorAtividade.get(atividadeId) as Registro | undefined;
  const sessao = app.sessao && app.sessao.atividadeId === atividadeId ? app.sessao : null;
  const estado = a ? estadoAtividade(a, ctx) : registro ? 'concluida' : sessao ? 'em_sessao' : 'disponivel';
  const titulo = a?.titulo ?? 'Bloco extra de estudo';
  const data = a?.data ?? atividadeId.slice(PREFIXO_EXTRA.length, PREFIXO_EXTRA.length + 10);
  const t = sessao ? tempos(sessao, agora) : null;
  const liquidoSeg = manual ? Math.round(lerNumero(minutosManual) * 60) : t?.liquidoSeg ?? 0;

  async function acao(f: () => Promise<unknown>) {
    setErro(null);
    try {
      await f();
    } catch (e) {
      setErro(e instanceof ErroRegra ? e.message : 'Operação não concluída.');
    }
  }

  function revisar() {
    setErro(null);
    if (manual && !(liquidoSeg > 0)) return setErro('Informe a duração em minutos.');
    const m = montar();
    if (!m.resultado) return setErro(m.erro);
    const av = avaliarResultado(m.resultado, a, liquidoSeg);
    if (av.erros.length) return setErro(av.erros.join(' '));
    setResultado(m.resultado);
    setEtapa('revisao');
  }

  async function salvar() {
    if (!resultado) return;
    await acao(async () => {
      await app.verificarHora();
      await servico.salvar(atividadeId, resultado, manual ? liquidoSeg : undefined);
      await app.pedirPersistencia();
      nav('/', { replace: true });
    });
  }

  const sub = (
    <>
      {a ? `${NOME_PILAR[a.pilar]}, ${dataPorExtenso(a.data)}` : dataPorExtenso(data)} <Selo estado={estado} />
    </>
  );

  // ---------- Registro existente: somente leitura ----------
  if (registro) {
    return (
      <Pagina titulo={titulo} sub={sub} voltar>
        <RegistroDetalhe r={registro} />
      </Pagina>
    );
  }

  // ---------- Não executável (futuro, passado, descanso) ----------
  if (a && !sessao && estado !== 'disponivel' && estado !== 'bloqueada_outra_sessao') {
    const msg = estado === 'futura' ? TEXTO_RECUSA.data_futura : estado === 'descanso' ? 'Dia de descanso e recuperação. Não há registro a fazer.' : TEXTO_RECUSA.data_passada;
    return (
      <Pagina titulo={titulo} sub={sub} voltar>
        <div className="aviso info"><Icone nome="cadeado" />{msg}</div>
        <section className="bloco"><DetalhePlano a={a} /></section>
      </Pagina>
    );
  }

  const bloqueioHora = !app.horaOk;

  return (
    <Pagina titulo={titulo} sub={sub} voltar>
      {erro && <div className="aviso serio" role="alert"><Icone nome="alerta" />{erro}</div>}
      <div className="grade grade-2b">
        {/* Coluna 1: plano ou revisão */}
        <section className="bloco">
          {etapa === 'revisao' && resultado ? (
            <Revisao a={a} resultado={resultado} liquidoSeg={liquidoSeg} brutoSeg={manual ? liquidoSeg : t?.brutoSeg ?? 0} manual={manual} />
          ) : a ? (
            <>
              <h2>Planejado</h2>
              <DetalhePlano a={a} />
            </>
          ) : (
            <>
              <h2>Bloco extra</h2>
              <p className="texto-2">Estudo além dos blocos planejados. Soma horas líquidas e questões, mas não entra no percentual de missões.</p>
            </>
          )}
        </section>

        {/* Coluna 2: execução */}
        <section className="bloco">
          {estado === 'bloqueada_outra_sessao' && !sessao && (
            <div className="aviso"><Icone nome="relogio" />{TEXTO_RECUSA.outra_sessao}</div>
          )}

          {/* Sem sessão: iniciar ou registrar manualmente */}
          {!sessao && !manual && estado === 'disponivel' && (
            <>
              <h2>Execução</h2>
              <p className="texto-2" style={{ marginTop: 0 }}>
                {a ? resumoPrevisto(a) : ''}. Inicie a sessão quando começar; o tempo é registrado automaticamente.
              </p>
              <div className="linha-botoes">
                <button type="button" className="botao primario" disabled={bloqueioHora} onClick={() => void acao(() => servico.iniciar(atividadeId))}>
                  <Icone nome="play" /> Iniciar sessão
                </button>
                <button type="button" className="botao discreto" disabled={bloqueioHora} onClick={() => { setManual(true); setEtapa('resultados'); }}>
                  Esqueci o cronômetro
                </button>
              </div>
            </>
          )}

          {/* Cronômetro */}
          {sessao && !sessao.encerradaEm && t && (
            <>
              <h2>{pausada(sessao) ? 'Sessão pausada' : 'Sessão em andamento'}</h2>
              <div className={`cronometro${pausada(sessao) ? ' pausado' : ''}`} aria-live="off">{formatarDuracao(t.liquidoSeg)}</div>
              <p className="texto-2 numero" style={{ margin: '6px 0 18px' }}>Tempo total {formatarDuracao(t.brutoSeg)}, pausas {formatarDuracao(t.brutoSeg - t.liquidoSeg)}</p>
              <div className="linha-botoes">
                {pausada(sessao) ? (
                  <button type="button" className="botao" onClick={() => void acao(() => servico.retomar())}><Icone nome="play" /> Retomar</button>
                ) : (
                  <button type="button" className="botao" onClick={() => void acao(() => servico.pausar())}><Icone nome="pausa" /> Pausar</button>
                )}
                <button type="button" className="botao primario" onClick={() => void acao(async () => { await servico.encerrarSessao(); setEtapa('resultados'); })}>
                  <Icone nome="parar" /> Encerrar sessão
                </button>
              </div>
              <button type="button" className="voltar" style={{ marginTop: 18 }} onClick={() => setConfirmarDescarte(true)}>Descartar sessão sem registrar</button>
            </>
          )}

          {/* Resultados */}
          {((sessao && sessao.encerradaEm) || manual) && etapa !== 'revisao' && (
            <>
              <h2>Resultados</h2>
              {manual ? (
                <div className="campos" style={{ marginBottom: 16 }}>
                  <div className="campo">
                    <label htmlFor="f-min">Duração da sessão (minutos)</label>
                    <input id="f-min" inputMode="decimal" value={minutosManual} onChange={(e) => setMinutosManual(e.target.value)} />
                  </div>
                </div>
              ) : (
                t && <p className="texto-2 numero" style={{ marginTop: 0 }}>Tempo líquido {formatarDuracao(t.liquidoSeg)}</p>
              )}
              {formulario}
              <div className="linha-botoes" style={{ marginTop: 20 }}>
                <button type="button" className="botao primario" onClick={revisar}>Revisar registro</button>
                {manual ? (
                  <button type="button" className="botao discreto" onClick={() => { setManual(false); setEtapa('plano'); }}>Cancelar</button>
                ) : (
                  <button type="button" className="botao discreto" onClick={() => void acao(() => servico.continuarSessao())}>Voltar ao cronômetro</button>
                )}
              </div>
            </>
          )}

          {etapa === 'revisao' && resultado && (
            <>
              <h2>Confirmar registro</h2>
              <div className="aviso info">
                <Icone nome="cadeado" />
                <div><strong>Após confirmar, este registro não poderá ser alterado nem apagado.</strong> Confira os valores ao lado.</div>
              </div>
              <div className="linha-botoes">
                <button type="button" className="botao confirmar" disabled={bloqueioHora} onClick={() => void salvar()}>
                  <Icone nome="check" /> Confirmar e salvar
                </button>
                <button type="button" className="botao discreto" onClick={() => setEtapa('resultados')}>Corrigir valores</button>
              </div>
            </>
          )}
          {bloqueioHora && <p className="texto-3 pequeno">{TEXTO_RECUSA.hora_nao_verificada}</p>}
        </section>
      </div>

      {confirmarDescarte && (
        <Confirmar
          titulo="Descartar a sessão?"
          textoConfirmar="Descartar"
          classe="perigo"
          aoCancelar={() => setConfirmarDescarte(false)}
          aoConfirmar={async () => {
            await servico.descartarSessao();
            setConfirmarDescarte(false);
            nav('/', { replace: true });
          }}
        >
          <p className="texto-2" style={{ margin: 0 }}>O tempo desta sessão será perdido e nada será registrado. A atividade volta a ficar disponível hoje.</p>
        </Confirmar>
      )}
    </Pagina>
  );
}

function Revisao({ a, resultado, liquidoSeg, brutoSeg, manual }: { a: AtividadePlanejada | null; resultado: Resultado; liquidoSeg: number; brutoSeg: number; manual: boolean }) {
  const av = avaliarResultado(resultado, a, liquidoSeg);
  return (
    <>
      <h2>Planejado e realizado</h2>
      <Comparacao a={a} resultado={resultado} liquidoSeg={liquidoSeg} brutoSeg={brutoSeg} manual={manual} />
      {av.alertas.length > 0 && (
        <div className="aviso serio" style={{ marginTop: 16 }}>
          <Icone nome="alerta" />
          <div>
            <strong>Confira antes de salvar:</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{av.alertas.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>
        </div>
      )}
    </>
  );
}

/** Tabela planejado × realizado (usada na revisão e no registro salvo). */
export function Comparacao({ a, resultado, liquidoSeg, brutoSeg, manual }: { a: AtividadePlanejada | null; resultado: Resultado; liquidoSeg: number; brutoSeg: number; manual: boolean }) {
  const p = a?.previsto;
  const linhas: [string, string, string][] = [];
  linhas.push(['Tempo líquido', a ? `${a.duracaoMin} min` : '—', `${duracaoCurta(liquidoSeg)}${manual ? ' (manual)' : ''}`]);
  if (!manual) linhas.push(['Tempo total', '—', duracaoCurta(brutoSeg)]);
  if (resultado.tipo === 'corrida') {
    linhas.push(['Distância', p?.tipo === 'corrida' && p.distanciaKm ? `${num(p.distanciaKm, 1)} km` : '—', `${num(resultado.distanciaKm, 2)} km`]);
    linhas.push(['Tempo da corrida', p?.tipo === 'corrida' && p.duracaoMin ? `${p.duracaoMin} min` : '—', tempoProva(resultado.tempoSeg)]);
    linhas.push(['Ritmo', p?.tipo === 'corrida' && p.ritmoAlvo ? p.ritmoAlvo : '—', ritmo(resultado.tempoSeg, resultado.distanciaKm)]);
  }
  if (resultado.tipo === 'velocidade') {
    linhas.push(['Repetições', p?.tipo === 'velocidade' ? `${p.repeticoes} × ${p.distanciaM} m` : '—', String(resultado.repeticoesFeitas)]);
    if (resultado.temposSeg.length) linhas.push(['Tempos', '—', resultado.temposSeg.map((x) => `${num(x, 2)} s`).join(', ')]);
  }
  if (resultado.tipo === 'estudo') {
    linhas.push(['Tipo do bloco', '—', NOME_BLOCO[resultado.bloco]]);
    linhas.push(['Questões', '—', String(resultado.questoes)]);
    linhas.push(['Acertos / erros', '—', `${resultado.acertos} / ${resultado.questoes - resultado.acertos}`]);
  }
  if (resultado.tipo === 'avaliacao') linhas.push(['Resultado do teste', '—', textoResultado(resultado)]);
  if (resultado.tipo === 'musculacao' || resultado.tipo === 'pliometria' || resultado.tipo === 'mobilidade') {
    resultado.exercicios.forEach((e, i) => {
      const pe = p && 'exercicios' in p ? p.exercicios?.[i] : undefined;
      linhas.push([e.nome, pe ? pe.series.map(textoSerie).join(' · ') : '—', e.series.length ? e.series.map(textoSerie).join(' · ') : 'não feito']);
    });
  }
  return (
    <table className="tabela">
      <thead>
        <tr><th></th><th>Planejado</th><th>Realizado</th></tr>
      </thead>
      <tbody>
        {linhas.map(([r, pl, re], i) => (
          <tr key={i}><th style={{ fontWeight: 500 }}>{r}</th><td className="texto-2">{pl}</td><td>{re}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export function RegistroDetalhe({ r }: { r: Registro }) {
  if (r.status === 'nao_realizada') {
    return (
      <>
        <div className="aviso serio"><Icone nome="x" />Não realizada. O dia foi encerrado sem registro desta atividade.</div>
        {r.planejado && <section className="bloco"><h2>Planejado</h2><DetalhePlano a={r.planejado} /></section>}
      </>
    );
  }
  return (
    <div className="grade grade-2b">
      <section className="bloco">
        <h2>Registro salvo</h2>
        <Comparacao a={r.planejado} resultado={r.resultado} liquidoSeg={r.sessao?.liquidoSeg ?? 0} brutoSeg={r.sessao?.brutoSeg ?? 0} manual={!!r.sessao?.tempoManual} />
        <p className="texto-3 pequeno" style={{ marginBottom: 0 }}>Registro nº {r.seq}, versão {r.versaoPlano} do plano. Registros salvos não podem ser alterados.</p>
      </section>
      {r.planejado && <section className="bloco"><h2>Planejado</h2><DetalhePlano a={r.planejado} /></section>}
    </div>
  );
}
