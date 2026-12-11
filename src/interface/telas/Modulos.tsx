// Abas Físico e Intelectual (B10): metas, evolução e próximas atividades. Somente leitura.
import { dataCurta, inicioDaSemana, intervaloDatas, mesDe, somarDias } from '../../dominio/datas';
import { agruparPorSemana, kmCorrida, marcasForca, marcasProva, metaAtingida, pctAcerto, registrosEntre, somaEstudo, valorMetrica, type Levantamento } from '../../dominio/metricas';
import { duracaoCurta, tempoProva } from '../../dominio/sessao';
import type { Meta, PlanoCompilado } from '../../dominio/tipos';
import { useApp, usePlano } from '../Contexto';
import { num, Pagina, pct, PlanoAusente } from '../componentes/Base';
import { LinhaAtividade, NOME_BLOCO } from '../componentes/Atividades';
import { GraficoBarras, GraficoLinha } from '../componentes/Graficos';

function periodoUso(plano: PlanoCompilado, inicioUso: string | null, hoje: string) {
  const de = inicioUso ?? plano.ciclo.inicio;
  const ate = hoje > plano.ciclo.fim ? plano.ciclo.fim : hoje;
  return { de, ate };
}

function Metas({ metas, de, ate }: { metas: Meta[]; de: string; ate: string }) {
  const app = useApp();
  if (!metas.length) return <p className="texto-2" style={{ margin: 0 }}>Nenhuma meta anual cadastrada no plano.</p>;
  return (
    <table className="tabela">
      <thead><tr><th>Meta</th><th className="num">Alvo</th><th className="num">Atual</th><th>Situação</th></tr></thead>
      <tbody>
        {metas.map((m) => {
          const v = ate >= de ? valorMetrica(m.metrica, app.ix!, app.registros, de, ate) : null;
          const ok = metaAtingida(m.sentido, m.alvo, v);
          return (
            <tr key={m.id}>
              <td>{m.descricao}</td>
              <td className="num">{m.sentido === 'menor' ? '≤ ' : '≥ '}{num(m.alvo, m.alvo % 1 ? 1 : 0)} {m.unidade}</td>
              <td className="num">{v === null ? '—' : `${num(v, v % 1 ? 1 : 0)} ${m.unidade}`}</td>
              <td>{v === null ? <span className="texto-3">sem dado</span> : ok ? <span style={{ color: 'var(--concluida)' }}>atingida</span> : <span className="texto-2">em curso</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Proximas({ pilar, dias = 7 }: { pilar: 'fisico' | 'intelectual'; dias?: number }) {
  const app = useApp();
  const lista = intervaloDatas(somarDias(app.hoje, 1), somarDias(app.hoje, dias))
    .flatMap((d) => app.ix!.porData.get(d) ?? [])
    .filter((a) => a.pilar === pilar);
  if (!lista.length) return <p className="texto-2" style={{ margin: 0 }}>Nada programado nos próximos {dias} dias.</p>;
  return (
    <ul className="lista">
      {lista.slice(0, 10).map((a, i) => (
        <LinhaAtividade key={a.id} a={a} rotulo={i === 0 || lista[i - 1]!.data !== a.data ? dataCurta(a.data) : undefined} />
      ))}
    </ul>
  );
}

const LEVS: { lev: Levantamento; nome: string; metrica: Meta['metrica'] }[] = [
  { lev: 'supino', nome: 'Supino', metrica: 'e1rm_supino' },
  { lev: 'agachamento', nome: 'Agachamento', metrica: 'e1rm_agachamento' },
  { lev: 'terra', nome: 'Levantamento terra', metrica: 'e1rm_terra' }
];

export function Fisico() {
  const p = usePlano();
  const app = useApp();
  if (!p || !app.ix) return <Pagina titulo="Físico"><PlanoAusente /></Pagina>;
  const { de, ate } = periodoUso(p.plano, app.inicioUso, app.hoje);
  const regs = registrosEntre(app.registros, de, ate);
  const semanas = ate >= de ? agruparPorSemana(intervaloDatas(de, ate), (a, b) => kmCorrida(registrosEntre(regs, a, b))) : [];
  const ultimas = semanas.slice(-16);
  const metas = p.plano.metas.anuais.filter((m) => m.pilar === 'fisico');
  const meta5 = metas.find((m) => m.metrica === 'melhor_5km_min');
  const meta10 = metas.find((m) => m.metrica === 'melhor_10km_min');
  const kmSemana = kmCorrida(registrosEntre(regs, inicioDaSemana(app.hoje), app.hoje));

  return (
    <Pagina titulo="Físico" sub="Metas, evolução e próximas sessões">
      <div className="grade grade-2b">
        <section className="bloco">
          <h2>Metas anuais</h2>
          <Metas metas={metas} de={de} ate={ate} />
        </section>
        <section className="bloco">
          <h2>Corrida</h2>
          <div className="cifras" style={{ marginBottom: 12 }}>
            <div className="cifra"><div className="valor">{num(kmSemana, 1)} km</div><div className="rotulo">nesta semana</div></div>
            <div className="cifra"><div className="valor">{num(kmCorrida(regs), 1)} km</div><div className="rotulo">no ciclo</div></div>
          </div>
          <GraficoBarras
            titulo="Volume semanal"
            dados={ultimas.map((s) => ({ rotulo: dataCurta(s.semana), valor: s.valor, dica: `Semana de ${dataCurta(s.semana)}: ${num(s.valor, 1)} km` }))}
            cor="var(--fisico)"
            unidade="km"
            casas={1}
          />
        </section>
        {([5, 10] as const).map((km) => {
          const ms = marcasProva(regs, km);
          const meta = km === 5 ? meta5 : meta10;
          return (
            <section className="bloco" key={km}>
              <h2>{km} km</h2>
              <GraficoLinha
                titulo="Tempos em testes"
                dados={ms.map((m) => ({ rotulo: dataCurta(m.data), valor: Math.round((m.tempoSeg / 60) * 100) / 100, dica: `${dataCurta(m.data)}: ${tempoProva(m.tempoSeg)}` }))}
                cor="var(--fisico)"
                unidade="min"
                casas={2}
                referencia={meta ? { valor: meta.alvo, texto: `meta ${num(meta.alvo, 0)} min` } : undefined}
                vazio="Nenhum teste registrado ainda. Só testes do plano contam como marca."
              />
            </section>
          );
        })}
        {LEVS.map(({ lev, nome, metrica }) => {
          const ms = marcasForca(regs, lev);
          const meta = metas.find((m) => m.metrica === metrica);
          return (
            <section className="bloco" key={lev}>
              <h2>{nome}</h2>
              <GraficoLinha
                titulo="1RM (estimativa por Epley ou teste)"
                dados={ms.map((m) => ({ rotulo: dataCurta(m.data), valor: m.valor, dica: `${dataCurta(m.data)}: ${num(m.valor, 1)} kg (${m.fonte === 'teste' ? 'teste' : 'estimado'})` }))}
                cor="var(--fisico)"
                unidade="kg"
                casas={1}
                referencia={meta ? { valor: meta.alvo, texto: `meta ${num(meta.alvo, 0)} kg` } : undefined}
                vazio="Sem séries de 1 a 10 repetições registradas para este levantamento."
              />
            </section>
          );
        })}
        <section className="bloco">
          <h2>Próximas sessões</h2>
          <Proximas pilar="fisico" />
        </section>
      </div>
    </Pagina>
  );
}

export function Intelectual() {
  const p = usePlano();
  const app = useApp();
  if (!p || !app.ix) return <Pagina titulo="Intelectual"><PlanoAusente /></Pagina>;
  const { de, ate } = periodoUso(p.plano, app.inicioUso, app.hoje);
  const regs = registrosEntre(app.registros, de, ate);
  const sHoje = somaEstudo(registrosEntre(regs, app.hoje, app.hoje));
  const sSemana = somaEstudo(registrosEntre(regs, inicioDaSemana(app.hoje), app.hoje));
  const mes = mesDe(app.hoje);
  const sMes = somaEstudo(regs.filter((r) => mesDe(r.data) === mes));
  const sCiclo = somaEstudo(regs);
  const ultimos = ate >= de ? intervaloDatas(somarDias(ate, -29) < de ? de : somarDias(ate, -29), ate) : [];
  const semanas = ate >= de ? agruparPorSemana(intervaloDatas(de, ate), (a, b) => {
    const s = somaEstudo(registrosEntre(regs, a, b));
    const pa = pctAcerto(s.questoes, s.acertos);
    return pa === null ? null : Math.round(pa * 1000) / 10;
  }).slice(-16) : [];
  const metas = p.plano.metas.anuais.filter((m) => m.pilar === 'intelectual');

  return (
    <Pagina titulo="Intelectual" sub="ITA e Escola Naval: horas líquidas, questões e acertos">
      <div className="grade grade-2b">
        <section className="bloco">
          <h2>Horas líquidas</h2>
          <div className="cifras">
            <div className="cifra"><div className="valor">{duracaoCurta(sHoje.liquidoSeg)}</div><div className="rotulo">hoje (meta 8 h)</div></div>
            <div className="cifra"><div className="valor">{duracaoCurta(sSemana.liquidoSeg)}</div><div className="rotulo">nesta semana</div></div>
            <div className="cifra"><div className="valor">{duracaoCurta(sMes.liquidoSeg)}</div><div className="rotulo">neste mês</div></div>
            <div className="cifra"><div className="valor">{num(sCiclo.liquidoSeg / 3600, 0)} h</div><div className="rotulo">no ciclo</div></div>
          </div>
        </section>
        <section className="bloco">
          <h2>Questões</h2>
          <div className="cifras">
            <div className="cifra"><div className="valor">{num(sMes.questoes)}</div><div className="rotulo">neste mês</div></div>
            <div className="cifra"><div className="valor">{pct(pctAcerto(sMes.questoes, sMes.acertos))}</div><div className="rotulo">acertos no mês</div></div>
            <div className="cifra"><div className="valor">{num(sCiclo.questoes)}</div><div className="rotulo">no ciclo</div></div>
            <div className="cifra"><div className="valor">{pct(pctAcerto(sCiclo.questoes, sCiclo.acertos))}</div><div className="rotulo">acertos no ciclo</div></div>
          </div>
        </section>
        <section className="bloco">
          <GraficoBarras
            titulo="Horas líquidas por dia (30 dias)"
            dados={ultimos.map((d) => {
              const s = somaEstudo(registrosEntre(regs, d, d));
              return { rotulo: dataCurta(d), valor: Math.round((s.liquidoSeg / 3600) * 10) / 10, dica: `${dataCurta(d)}: ${duracaoCurta(s.liquidoSeg)}` };
            })}
            cor="var(--intelectual)"
            unidade="h"
            casas={1}
            referencia={{ valor: 8, texto: 'meta 8 h' }}
          />
        </section>
        <section className="bloco">
          <GraficoLinha
            titulo="Acertos por semana (%)"
            dados={semanas.map((s) => ({ rotulo: dataCurta(s.semana), valor: s.valor }))}
            cor="var(--intelectual)"
            unidade="%"
            casas={1}
            minimo={0}
            vazio="Nenhuma questão registrada ainda."
          />
        </section>
        <section className="bloco">
          <h2>Distribuição no mês</h2>
          <table className="tabela">
            <thead><tr><th>Tipo de bloco</th><th className="num">Horas</th><th className="num">Parcela</th></tr></thead>
            <tbody>
              {(Object.keys(NOME_BLOCO) as (keyof typeof NOME_BLOCO)[]).map((b) => (
                <tr key={b}>
                  <td>{NOME_BLOCO[b]}</td>
                  <td className="num">{duracaoCurta(sMes.porBloco[b])}</td>
                  <td className="num">{pct(sMes.liquidoSeg ? sMes.porBloco[b] / sMes.liquidoSeg : null)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="bloco">
          <h2>Metas anuais</h2>
          <Metas metas={metas} de={de} ate={ate} />
        </section>
        <section className="bloco">
          <h2>Próximos blocos</h2>
          <Proximas pilar="intelectual" dias={3} />
        </section>
      </div>
    </Pagina>
  );
}
