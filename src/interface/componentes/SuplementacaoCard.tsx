import { SUPLEMENTACAO_AVISO, SUPLEMENTACAO_DIARIA } from '../../dominio/suplementacao';

/** Card fixo e somente informativo (D10): sem registro, lembrete ou efeito em métricas. */
export function SuplementacaoCard() {
  return (
    <section className="bloco" aria-labelledby="t-sup">
      <h2 id="t-sup">Suplementação diária</h2>
      <ul className="lista">
        {SUPLEMENTACAO_DIARIA.map((s) => (
          <li key={s.nome}>
            <strong>{s.nome}</strong> — {s.dose} <span className="texto-2">· {s.quando}</span>
          </li>
        ))}
      </ul>
      <p className="texto-3 pequeno" style={{ margin: '12px 0 0' }}>{SUPLEMENTACAO_AVISO}</p>
    </section>
  );
}
