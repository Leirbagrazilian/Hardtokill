// Formulários de resultado por tipo. Valores do plano vêm pré-preenchidos, sempre editáveis.
import { useState } from 'react';
import { lerTempo, tempoProva } from '../../dominio/sessao';
import type { AtividadePlanejada, ExercicioRealizado, Resultado, TipoBlocoEstudo } from '../../dominio/tipos';
import { NOME_BLOCO, textoSerie } from './Atividades';

export function lerNumero(txt: string): number {
  const t = txt.trim().replace(',', '.');
  return t === '' ? NaN : Number(t);
}

type Linha = { repeticoes: string; cargaKg: string; segundos: string };

export interface EstadoForm {
  resultado: Resultado | null;
  erro: string | null;
}

/** Devolve o formulário e a função que monta o Resultado (ou erro de preenchimento). */
export function useFormResultado(a: AtividadePlanejada | null) {
  const tipo = a?.tipo ?? 'estudo';
  const p = a?.previsto;

  const [distancia, setDistancia] = useState(p?.tipo === 'corrida' && p.distanciaKm ? String(p.distanciaKm).replace('.', ',') : '');
  const [tempo, setTempo] = useState('');
  const [reps, setReps] = useState(p?.tipo === 'velocidade' ? String(p.repeticoes) : '');
  const [temposRep, setTemposRep] = useState('');
  const [valor, setValor] = useState('');
  const [bloco, setBloco] = useState<TipoBlocoEstudo | null>(null);
  const [questoes, setQuestoes] = useState('0');
  const [acertos, setAcertos] = useState('0');
  const [exercicios, setExercicios] = useState<{ nome: string; levantamento?: ExercicioRealizado['levantamento']; planejado: string; linhas: Linha[] }[]>(() => {
    if (!p || !('exercicios' in p) || !p.exercicios) return [];
    return p.exercicios.map((e) => ({
      nome: e.nome,
      levantamento: e.levantamento,
      planejado: e.series.map(textoSerie).join(' · '),
      linhas: e.series.map((s) => ({ repeticoes: s.repeticoes ? String(s.repeticoes) : '', cargaKg: s.cargaKg ? String(s.cargaKg).replace('.', ',') : '', segundos: s.segundos ? String(s.segundos) : '' }))
    }));
  });

  const avaliacaoKg = p?.tipo === 'avaliacao' && p.alvo.endsWith('_1rm');
  const avaliacaoTempo = p?.tipo === 'avaliacao' && p.alvo.startsWith('corrida');

  function montar(): EstadoForm {
    switch (tipo) {
      case 'corrida': {
        const d = lerNumero(distancia);
        const t = lerTempo(tempo);
        if (!(d > 0)) return { resultado: null, erro: 'Informe a distância em km (ex.: 5,2).' };
        if (t === null || t <= 0) return { resultado: null, erro: 'Informe o tempo da corrida (ex.: 27:42 ou 1:02:10).' };
        return { resultado: { tipo: 'corrida', distanciaKm: d, tempoSeg: t }, erro: null };
      }
      case 'velocidade': {
        const n = Number(reps);
        const ts = temposRep.trim() ? temposRep.trim().split(/[\s;]+/).map((x) => lerNumero(x)) : [];
        if (ts.some((x) => !(x > 0))) return { resultado: null, erro: 'Tempos por repetição: use números separados por espaço (ex.: 13,2 13,5).' };
        return { resultado: { tipo: 'velocidade', repeticoesFeitas: n, temposSeg: ts }, erro: null };
      }
      case 'avaliacao': {
        if (avaliacaoTempo) {
          const t = lerTempo(valor);
          if (t === null || t <= 0) return { resultado: null, erro: 'Informe o tempo do teste (ex.: 24:30).' };
          return { resultado: { tipo: 'avaliacao', valor: t, unidade: 'seg' }, erro: null };
        }
        const v = lerNumero(valor);
        if (!(v > 0)) return { resultado: null, erro: 'Informe o resultado do teste.' };
        return { resultado: { tipo: 'avaliacao', valor: v, unidade: avaliacaoKg ? 'kg' : 'outro' }, erro: null };
      }
      case 'estudo': {
        if (!bloco) return { resultado: null, erro: 'Escolha o que foi este bloco.' };
        const q = Number(questoes || 0);
        const ac = Number(acertos || 0);
        return { resultado: { tipo: 'estudo', bloco, questoes: q, acertos: ac }, erro: null };
      }
      case 'musculacao':
      case 'pliometria':
      case 'mobilidade': {
        const ex: ExercicioRealizado[] = [];
        for (const e of exercicios) {
          const series = [];
          for (const l of e.linhas) {
            const r = l.repeticoes ? Number(l.repeticoes) : undefined;
            const c = l.cargaKg ? lerNumero(l.cargaKg) : undefined;
            const s = l.segundos ? Number(l.segundos) : undefined;
            if ((r !== undefined && !(r >= 0)) || (c !== undefined && !(c >= 0)) || (s !== undefined && !(s >= 0))) {
              return { resultado: null, erro: `${e.nome}: valores inválidos.` };
            }
            if (!r && !s) continue;
            series.push({ ...(r ? { repeticoes: r } : {}), ...(c ? { cargaKg: c } : {}), ...(s ? { segundos: s } : {}) });
          }
          ex.push({ nome: e.nome, ...(e.levantamento ? { levantamento: e.levantamento } : {}), series });
        }
        return { resultado: { tipo, exercicios: ex }, erro: null };
      }
      default:
        return { resultado: null, erro: 'Tipo de atividade sem registro.' };
    }
  }

  const formulario = (
    <div className="grade" style={{ gap: 16 }}>
      {tipo === 'corrida' && (
        <>
          <p className="texto-2" style={{ margin: 0 }}>Use a distância e o tempo do seu relógio de corrida. O cronômetro do tablet mede a sessão inteira.</p>
          <div className="campos">
            <div className="campo">
              <label htmlFor="f-dist">Distância (km)</label>
              <input id="f-dist" inputMode="decimal" value={distancia} onChange={(e) => setDistancia(e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="f-tempo">Tempo da corrida</label>
              <input id="f-tempo" inputMode="numeric" placeholder="mm:ss" value={tempo} onChange={(e) => setTempo(e.target.value)} />
            </div>
          </div>
        </>
      )}
      {tipo === 'velocidade' && (
        <div className="campos">
          <div className="campo">
            <label htmlFor="f-reps">Repetições feitas</label>
            <input id="f-reps" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} />
          </div>
          <div className="campo" style={{ gridColumn: 'span 2' }}>
            <label htmlFor="f-trep">Tempo de cada repetição em segundos (opcional)</label>
            <input id="f-trep" inputMode="decimal" placeholder="13,2 13,4 13,1" value={temposRep} onChange={(e) => setTemposRep(e.target.value)} />
          </div>
        </div>
      )}
      {tipo === 'avaliacao' && (
        <div className="campos">
          <div className="campo">
            <label htmlFor="f-val">{avaliacaoKg ? 'Carga máxima (kg)' : avaliacaoTempo ? 'Tempo (mm:ss)' : 'Resultado'}</label>
            <input id="f-val" inputMode={avaliacaoTempo ? 'numeric' : 'decimal'} value={valor} onChange={(e) => setValor(e.target.value)} />
          </div>
        </div>
      )}
      {tipo === 'estudo' && (
        <>
          <div>
            <span className="rotulo-campo">O que foi este bloco</span>
            <div className="escolha" role="group" aria-label="Tipo do bloco" style={{ marginTop: 6 }}>
              {(Object.keys(NOME_BLOCO) as TipoBlocoEstudo[]).map((b) => (
                <button key={b} type="button" aria-pressed={bloco === b} onClick={() => setBloco(b)}>
                  {NOME_BLOCO[b]}
                </button>
              ))}
            </div>
          </div>
          <div className="campos">
            <div className="campo">
              <label htmlFor="f-q">Questões resolvidas</label>
              <input id="f-q" inputMode="numeric" value={questoes} onChange={(e) => setQuestoes(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="campo">
              <label htmlFor="f-a">Acertos</label>
              <input id="f-a" inputMode="numeric" value={acertos} onChange={(e) => setAcertos(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="campo">
              <span className="rotulo-campo">Erros</span>
              <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', fontSize: 19 }} className="numero">
                {Math.max(0, Number(questoes || 0) - Number(acertos || 0))}
              </div>
            </div>
          </div>
        </>
      )}
      {(tipo === 'musculacao' || tipo === 'pliometria' || tipo === 'mobilidade') && exercicios.length === 0 && (
        <p className="texto-2" style={{ margin: 0 }}>Sem exercícios detalhados no plano. Registre o tempo da sessão.</p>
      )}
      {exercicios.map((e, i) => (
        <div key={i}>
          <div style={{ fontFamily: 'var(--fonte-titulo)', fontWeight: 600, fontSize: 19 }}>{e.nome}</div>
          <div className="texto-3 pequeno">Planejado: {e.planejado}</div>
          <table className="tabela-series">
            <thead>
              <tr><th style={{ width: 50 }}>Série</th><th>Repetições</th><th>Carga (kg)</th>{e.linhas.some((l) => l.segundos) && <th>Segundos</th>}</tr>
            </thead>
            <tbody>
              {e.linhas.map((l, j) => (
                <tr key={j}>
                  <td className="texto-2">{j + 1}</td>
                  {(['repeticoes', 'cargaKg', ...(e.linhas.some((x) => x.segundos) ? ['segundos'] : [])] as (keyof Linha)[]).map((k) => (
                    <td key={k}>
                      <input
                        aria-label={`${e.nome}, série ${j + 1}, ${k === 'cargaKg' ? 'carga' : k}`}
                        inputMode={k === 'cargaKg' ? 'decimal' : 'numeric'}
                        value={l[k]}
                        onChange={(ev) =>
                          setExercicios((xs) => xs.map((x, xi) => (xi !== i ? x : { ...x, linhas: x.linhas.map((y, yi) => (yi !== j ? y : { ...y, [k]: ev.target.value })) })))
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            className="voltar"
            style={{ marginTop: 4 }}
            onClick={() => setExercicios((xs) => xs.map((x, xi) => (xi !== i ? x : { ...x, linhas: [...x.linhas, { repeticoes: '', cargaKg: '', segundos: '' }] })))}
          >
            + série
          </button>
        </div>
      ))}
    </div>
  );

  return { formulario, montar };
}

export function textoTempoProva(seg: number) {
  return tempoProva(seg);
}
