// Gráficos SVG próprios, série única (sem legenda), com dica ao tocar/passar e tabela alternativa.
import { useState, type ReactNode } from 'react';
import { num } from './Base';

export interface Ponto { rotulo: string; valor: number | null; dica?: string }

interface Props {
  dados: Ponto[];
  cor: string;
  unidade: string;
  casas?: number;
  /** Linha de referência (meta). */
  referencia?: { valor: number; texto: string };
  altura?: number;
  titulo: string;
  vazio?: ReactNode;
}

const L = 640;
const ESQ = 44;
const DIR = 12;
const TOPO = 14;
const BASE = 28;

function escala(max: number) {
  if (max <= 0) return { max: 1, passos: [0, 1] };
  const bruto = max / 4;
  const mag = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= bruto) ?? bruto;
  const topo = Math.ceil(max / passo) * passo;
  const passos: number[] = [];
  for (let v = 0; v <= topo + 1e-9; v += passo) passos.push(v);
  return { max: topo, passos };
}

function rotulosVisiveis(n: number): number {
  return Math.max(1, Math.ceil(n / 12));
}

function Moldura({ titulo, children, tabela, dados, unidade, casas }: { titulo: string; children: ReactNode; tabela: boolean; dados: Ponto[]; unidade: string; casas: number }) {
  if (!tabela) return <>{children}</>;
  return (
    <table className="tabela" aria-label={titulo}>
      <thead>
        <tr>
          <th>Período</th>
          <th className="num">Valor ({unidade})</th>
        </tr>
      </thead>
      <tbody>
        {dados.map((d) => (
          <tr key={d.rotulo}>
            <td>{d.rotulo}</td>
            <td className="num">{num(d.valor, casas)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cabeca({ titulo, tabela, setTabela }: { titulo: string; tabela: boolean; setTabela: (v: boolean) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 6 }}>
      <h3 style={{ margin: 0, flex: 1 }}>{titulo}</h3>
      <button type="button" className="voltar" style={{ margin: 0, minHeight: 32, fontSize: 15 }} onClick={() => setTabela(!tabela)}>
        {tabela ? 'Ver gráfico' : 'Ver tabela'}
      </button>
    </div>
  );
}

export function GraficoBarras({ dados, cor, unidade, casas = 0, referencia, altura = 220, titulo, vazio }: Props) {
  const [foco, setFoco] = useState<number | null>(null);
  const [tabela, setTabela] = useState(false);
  const valores = dados.map((d) => d.valor ?? 0);
  if (!dados.length || valores.every((v) => v === 0)) {
    return (
      <div className="grafico">
        <h3 style={{ marginBottom: 6 }}>{titulo}</h3>
        <div className="vazio-grafico">{vazio ?? 'Sem registros no período.'}</div>
      </div>
    );
  }
  const { max, passos } = escala(Math.max(...valores, referencia?.valor ?? 0));
  const larg = L - ESQ - DIR;
  const alt = altura - TOPO - BASE;
  const banda = larg / dados.length;
  const gap = Math.min(8, banda * 0.25);
  const lb = Math.max(2, banda - gap);
  const y = (v: number) => TOPO + alt - (v / max) * alt;
  const cada = rotulosVisiveis(dados.length);

  return (
    <div className="grafico">
      <Cabeca titulo={titulo} tabela={tabela} setTabela={setTabela} />
      <Moldura titulo={titulo} tabela={tabela} dados={dados} unidade={unidade} casas={casas}>
        <svg viewBox={`0 0 ${L} ${altura}`} role="img" aria-label={titulo} onMouseLeave={() => setFoco(null)}>
          {passos.map((p) => (
            <g key={p}>
              <line className="grade-linha" x1={ESQ} x2={L - DIR} y1={y(p)} y2={y(p)} />
              <text className="eixo" x={ESQ - 8} y={y(p) + 4} textAnchor="end">{num(p, p % 1 ? 1 : 0)}</text>
            </g>
          ))}
          {referencia && (
            <g>
              <line x1={ESQ} x2={L - DIR} y1={y(referencia.valor)} y2={y(referencia.valor)} stroke="var(--texto-2)" strokeDasharray="4 4" strokeWidth={1.5} />
              <text className="eixo" x={L - DIR} y={y(referencia.valor) - 5} textAnchor="end" style={{ fill: 'var(--texto-2)' }}>{referencia.texto}</text>
            </g>
          )}
          {dados.map((d, i) => {
            const v = d.valor ?? 0;
            const x = ESQ + i * banda + gap / 2;
            const h = Math.max(0, TOPO + alt - y(v));
            const r = Math.min(4, lb / 2, h);
            return (
              <g key={d.rotulo} onMouseEnter={() => setFoco(i)} onClick={() => setFoco(i)}>
                <rect x={ESQ + i * banda} y={TOPO} width={banda} height={alt} fill="transparent" />
                {h > 0 && (
                  <path
                    d={`M${x},${TOPO + alt} V${y(v) + r} Q${x},${y(v)} ${x + r},${y(v)} H${x + lb - r} Q${x + lb},${y(v)} ${x + lb},${y(v) + r} V${TOPO + alt} Z`}
                    fill={cor}
                    opacity={foco === null || foco === i ? 1 : 0.55}
                  />
                )}
                {i % cada === 0 && (
                  <text className="eixo" x={x + lb / 2} y={altura - 8} textAnchor="middle">{d.rotulo}</text>
                )}
              </g>
            );
          })}
          <line x1={ESQ} x2={L - DIR} y1={TOPO + alt} y2={TOPO + alt} stroke="var(--linha-forte)" />
        </svg>
        {foco !== null && dados[foco] && (
          <div className="dica" style={{ left: `${((ESQ + foco * banda + banda / 2) / L) * 100}%`, top: `${(y(dados[foco]!.valor ?? 0) / altura) * 100}%` }}>
            {dados[foco]!.dica ?? `${dados[foco]!.rotulo}: ${num(dados[foco]!.valor, casas)} ${unidade}`}
          </div>
        )}
      </Moldura>
    </div>
  );
}

export function GraficoLinha({ dados, cor, unidade, casas = 0, referencia, altura = 220, titulo, vazio, minimo }: Props & { minimo?: number }) {
  const [foco, setFoco] = useState<number | null>(null);
  const [tabela, setTabela] = useState(false);
  const validos = dados.filter((d) => d.valor !== null);
  if (!validos.length) {
    return (
      <div className="grafico">
        <h3 style={{ marginBottom: 6 }}>{titulo}</h3>
        <div className="vazio-grafico">{vazio ?? 'Sem registros no período.'}</div>
      </div>
    );
  }
  const vs = validos.map((d) => d.valor!);
  const lo = minimo ?? Math.max(0, Math.floor(Math.min(...vs, referencia?.valor ?? Infinity) * 0.9));
  const { max: topoRel, passos: passosRel } = escala(Math.max(...vs, referencia?.valor ?? 0) - lo);
  const max = lo + topoRel;
  const passos = passosRel.map((p) => p + lo);
  const larg = L - ESQ - DIR;
  const alt = altura - TOPO - BASE;
  const x = (i: number) => ESQ + (dados.length === 1 ? larg / 2 : (i / (dados.length - 1)) * larg);
  const y = (v: number) => TOPO + alt - ((v - lo) / (max - lo || 1)) * alt;
  const cada = rotulosVisiveis(dados.length);
  let caminho = '';
  dados.forEach((d, i) => {
    if (d.valor === null) return;
    caminho += `${caminho ? 'L' : 'M'}${x(i)},${y(d.valor)} `;
  });

  return (
    <div className="grafico">
      <Cabeca titulo={titulo} tabela={tabela} setTabela={setTabela} />
      <Moldura titulo={titulo} tabela={tabela} dados={dados} unidade={unidade} casas={casas}>
        <svg viewBox={`0 0 ${L} ${altura}`} role="img" aria-label={titulo} onMouseLeave={() => setFoco(null)}>
          {passos.map((p) => (
            <g key={p}>
              <line className="grade-linha" x1={ESQ} x2={L - DIR} y1={y(p)} y2={y(p)} />
              <text className="eixo" x={ESQ - 8} y={y(p) + 4} textAnchor="end">{num(p, p % 1 ? 1 : 0)}</text>
            </g>
          ))}
          {referencia && (
            <g>
              <line x1={ESQ} x2={L - DIR} y1={y(referencia.valor)} y2={y(referencia.valor)} stroke="var(--texto-2)" strokeDasharray="4 4" strokeWidth={1.5} />
              <text className="eixo" x={L - DIR} y={y(referencia.valor) - 5} textAnchor="end" style={{ fill: 'var(--texto-2)' }}>{referencia.texto}</text>
            </g>
          )}
          <path d={caminho} fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" />
          {foco !== null && <line x1={x(foco)} x2={x(foco)} y1={TOPO} y2={TOPO + alt} stroke="var(--linha-forte)" />}
          {dados.map((d, i) => (
            <g key={d.rotulo + i} onMouseEnter={() => setFoco(i)} onClick={() => setFoco(i)}>
              <rect x={x(i) - larg / dados.length / 2} y={TOPO} width={larg / Math.max(1, dados.length)} height={alt} fill="transparent" />
              {d.valor !== null && <circle cx={x(i)} cy={y(d.valor)} r={foco === i ? 5 : 3.5} fill={cor} stroke="var(--sup-1)" strokeWidth={2} />}
              {i % cada === 0 && <text className="eixo" x={x(i)} y={altura - 8} textAnchor="middle">{d.rotulo}</text>}
            </g>
          ))}
          <line x1={ESQ} x2={L - DIR} y1={TOPO + alt} y2={TOPO + alt} stroke="var(--linha-forte)" />
        </svg>
        {foco !== null && dados[foco]?.valor != null && (
          <div className="dica" style={{ left: `${(x(foco) / L) * 100}%`, top: `${(y(dados[foco]!.valor!) / altura) * 100}%` }}>
            {dados[foco]!.dica ?? `${dados[foco]!.rotulo}: ${num(dados[foco]!.valor, casas)} ${unidade}`}
          </div>
        )}
      </Moldura>
    </div>
  );
}
