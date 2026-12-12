// Cenário: silhuetas geométricas (cordilheira, coluna de soldados em marcha, ultramaratonista
// na trilha, arame farpado, bandeira no cume). Cada missão cumprida acende uma tocha na trilha.

/** Soldado em marcha com fuzil ao ombro (silhueta, ~10 x 16). */
function soldado(x: number, y: number, passo: number) {
  const p = passo % 2 === 0 ? 1.6 : -1.6;
  return (
    <g key={`s${x}`} transform={`translate(${x} ${y})`}>
      <path d="M-3.2 -14.2a3.2 3.2 0 0 1 6.4 0z" /> {/* capacete */}
      <rect x="-2" y="-14.2" width="4" height="1.6" />
      <path d="M-2.6 -12.4h5.2l.8 7h-6.8z" /> {/* tronco + mochila */}
      <path d="M-4.4 -12h2v5.6h-2z" />
      <path d={`M-1.6 -5.6l${-p} 5.6h1.7l${p * 0.6 + 0.7} -5.6zM.4 -5.6l${p} 5.6h1.7l${-p * 0.6 - 0.2} -5.6z`} />
      <path d="M2.2 -11.6l5.2 -6.4l.9 .7l-5.2 6.4z" /> {/* fuzil */}
    </g>
  );
}

/** Corredor de ultramaratona em passada (silhueta por traço). */
function corredor(x: number, y: number) {
  return (
    <g transform={`translate(${x} ${y})`} className="corredor">
      <circle cx="1.2" cy="-15.4" r="2.1" />
      <path d="M.6 -12.8L-1.4 -6M-1.4 -6l3.6 2.4l-.6 3.6M-1.4 -6l-3.4 3.2l-2.6 -.6M.4 -11.6l3.4 2.2l2 -2.2M.4 -11.6l-3 1.4l-1.2 2.6" />
    </g>
  );
}

const TOCHAS = [
  [150, 69.2], [166, 68.6], [182, 68.4], [198, 68.6], [214, 69.1], [230, 69.6],
  [246, 70], [262, 70.1], [278, 69.9], [294, 69.4], [310, 68.8], [326, 68.3]
] as const;

export function Horizonte({ total, acesas }: { total: number; acesas: number }) {
  const n = Math.min(total, TOCHAS.length);
  return (
    <svg className="horizonte" viewBox="0 0 400 90" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <path className="serra-fundo" d="M0 90V58l28-16l18 9l30-26l22 17l26-20l34 30l20-12l32 22l30-30l26 18l28-24l30 22l24-14l18 9l34-22V90z" />
      <path className="serra" d="M0 90V70l40-12l30 8l46-14l38 12l44-8l40 10l52-16l40 12l30-6l40 8V90z" />
      {/* bandeira no cume */}
      <path className="mastro" d="M347.4 22h1.2v16h-1.2z" />
      <path className="bandeira" d="M348.6 22.4h11l-2.8 3l2.8 3h-11z" />
      {/* arame farpado */}
      <g className="arame">
        <path d="M6 76v-10M30 73v-10M54 70v-10M78 68v-10" />
        <path d="M6 68l24 -3l24 -3l24 -2M6 72l24 -3l24 -3l24 -2" />
        <path d="M14 66.5l2 2.4M16 66.5l-2 2.4M40 63.5l2 2.4M42 63.5l-2 2.4M64 60.8l2 2.4M66 60.8l-2 2.4" />
      </g>
      {/* trilha e tochas */}
      <path className="trilha" d="M120 72q60-6 120-2t110-4" />
      {TOCHAS.slice(0, n).map(([x, y], i) => (
        <g key={i} className={`tocha${i < acesas ? ' acesa' : ''}`}>
          <path d={`M${x - 0.5} ${y}v-5h1v5z`} />
          <circle cx={x} cy={y - 6.2} r={i < acesas ? 1.9 : 1.2} />
        </g>
      ))}
      {corredor(132, 70.6)}
      {/* coluna em marcha */}
      <g className="soldados">{[0, 1, 2, 3, 4].map((i) => soldado(352 + i * 9.6, 80 - i * 0.4, i))}</g>
      <path className="chao" d="M0 86h400v4H0z" />
    </svg>
  );
}

/** Camada fixa de fundo: insígnias discretas e o lema em estêncil. */
export function FundoMotivacional() {
  return (
    <div className="fundo-motivacional" aria-hidden="true">
      <span className="lema lema-1">DURO DE MATAR</span>
      <span className="lema lema-2">HARD TO KILL</span>
      <svg className="insignia i-estrela" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" /></svg>
      <svg className="insignia i-divisa" viewBox="0 0 24 24"><path d="M2 8l10 6 10-6v3l-10 6-10-6zM2 13l10 6 10-6v3l-10 6-10-6z" /></svg>
      <svg className="insignia i-placa" viewBox="0 0 24 24"><path d="M7 2h10a3 3 0 0 1 3 3v11a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6V5a3 3 0 0 1 3-3zm5 2.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM8 11h8v1.4H8zm0 3h8v1.4H8zm0 3h5v1.4H8z" /></svg>
      <svg className="insignia i-montanha" viewBox="0 0 24 24"><path d="M1 20l7-12 4 6 3-4 8 10zM15 3h1v6h-1zm1 0h5l-1.5 1.5L21 6h-5z" /></svg>
    </div>
  );
}
