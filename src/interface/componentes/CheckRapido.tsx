// Check rápido: confirma uma missão de hoje pedindo só o essencial. A duração vem preenchida
// com a prevista (editável) e o registro é marcado como "tempo manual". Registro é definitivo.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErroRegra } from '../../aplicacao/servico';
import { lerTempo, ritmo } from '../../dominio/sessao';
import type { AtividadePlanejada, Resultado, TipoBlocoEstudo } from '../../dominio/tipos';
import { avaliarResultado } from '../../dominio/validacao';
import { useApp, usePlano } from '../Contexto';
import { NOME_BLOCO, resumoPrevisto } from './Atividades';
import { lerNumero } from './FormResultado';
import { Icone } from './Icones';

export function CheckRapido({ a, aoFechar }: { a: AtividadePlanejada; aoFechar: () => void }) {
  const app = useApp();
  const { servico } = usePlano()!;
  const p = a.previsto;
  const [minutos, setMinutos] = useState(String(a.duracaoMin));
  const [distancia, setDistancia] = useState(p.tipo === 'corrida' && p.distanciaKm ? String(p.distanciaKm).replace('.', ',') : '');
  const [tempo, setTempo] = useState('');
  const [reps, setReps] = useState(p.tipo === 'velocidade' ? String(p.repeticoes) : '');
  const [valor, setValor] = useState('');
  const [bloco, setBloco] = useState<TipoBlocoEstudo | null>(null);
  const [questoes, setQuestoes] = useState('');
  const [acertos, setAcertos] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [alertas, setAlertas] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const avaliacaoTempo = p.tipo === 'avaliacao' && p.alvo.startsWith('corrida');

  function montar(): Resultado | string {
    switch (p.tipo) {
      case 'estudo': {
        if (!bloco) return 'Escolha o que foi este bloco.';
        const q = Number(questoes || 0);
        const ac = Number(acertos || 0);
        return { tipo: 'estudo', bloco, questoes: q, acertos: ac };
      }
      case 'corrida': {
        const d = lerNumero(distancia);
        const t = lerTempo(tempo);
        if (!(d > 0)) return 'Informe a distância (km).';
        if (t === null || t <= 0) return 'Informe o tempo da corrida (ex.: 27:42).';
        return { tipo: 'corrida', distanciaKm: d, tempoSeg: t };
      }
      case 'velocidade':
        return { tipo: 'velocidade', repeticoesFeitas: Number(reps), temposSeg: [] };
      case 'avaliacao': {
        if (avaliacaoTempo) {
          const t = lerTempo(valor);
          if (t === null || t <= 0) return 'Informe o tempo do teste.';
          return { tipo: 'avaliacao', valor: t, unidade: 'seg' };
        }
        const v = lerNumero(valor);
        if (!(v > 0)) return 'Informe o resultado do teste.';
        return { tipo: 'avaliacao', valor: v, unidade: p.alvo.endsWith('_1rm') ? 'kg' : 'outro' };
      }
      case 'musculacao':
      case 'pliometria':
      case 'mobilidade':
        // Executado conforme o planejado: séries previstas viram realizadas.
        return {
          tipo: p.tipo,
          exercicios: (p.exercicios ?? []).map((e) => ({
            nome: e.nome,
            ...(e.levantamento ? { levantamento: e.levantamento } : {}),
            series: e.series.map((s) => ({ ...(s.repeticoes ? { repeticoes: s.repeticoes } : {}), ...(s.cargaKg ? { cargaKg: s.cargaKg } : {}), ...(s.segundos ? { segundos: s.segundos } : {}) }))
          }))
        };
      default:
        return 'Esta atividade não tem registro.';
    }
  }

  async function confirmar() {
    setErro(null);
    const seg = Math.round(lerNumero(minutos) * 60);
    if (!(seg > 0)) return setErro('Informe a duração em minutos.');
    const r = montar();
    if (typeof r === 'string') return setErro(r);
    const av = avaliarResultado(r, a, seg);
    if (av.erros.length) return setErro(av.erros.join(' '));
    if (av.alertas.length && alertas.join() !== av.alertas.join()) {
      setAlertas(av.alertas); // primeira vez: mostra alertas e pede segunda confirmação
      return;
    }
    setSalvando(true);
    try {
      await app.verificarHora();
      await servico.salvar(a.id, r, seg);
      await app.pedirPersistencia();
      aoFechar();
    } catch (e) {
      setErro(e instanceof ErroRegra ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  const ritmoTxt = p.tipo === 'corrida' ? ritmo(lerTempo(tempo) ?? 0, lerNumero(distancia)) : null;

  return (
    <div className="folha-fundo" role="dialog" aria-modal="true" aria-labelledby="cr-titulo" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="folha">
        <div className="folha-alca" aria-hidden="true" />
        <p className="folha-sobre">{a.horario} · {resumoPrevisto(a)}</p>
        <h2 id="cr-titulo">{a.titulo}</h2>

        <div className="grade" style={{ gap: 14, marginTop: 14 }}>
          {p.tipo === 'estudo' && (
            <>
              <div className="escolha" role="group" aria-label="O que foi este bloco">
                {(Object.keys(NOME_BLOCO) as TipoBlocoEstudo[]).map((b) => (
                  <button key={b} type="button" aria-pressed={bloco === b} onClick={() => setBloco(b)}>{NOME_BLOCO[b]}</button>
                ))}
              </div>
              <div className="campos">
                <div className="campo"><label htmlFor="cr-q">Questões</label><input id="cr-q" inputMode="numeric" placeholder="0" value={questoes} onChange={(e) => setQuestoes(e.target.value.replace(/\D/g, ''))} /></div>
                <div className="campo"><label htmlFor="cr-a">Acertos</label><input id="cr-a" inputMode="numeric" placeholder="0" value={acertos} onChange={(e) => setAcertos(e.target.value.replace(/\D/g, ''))} /></div>
              </div>
            </>
          )}
          {p.tipo === 'corrida' && (
            <div className="campos">
              <div className="campo"><label htmlFor="cr-d">Distância (km)</label><input id="cr-d" inputMode="decimal" value={distancia} onChange={(e) => setDistancia(e.target.value)} /></div>
              <div className="campo"><label htmlFor="cr-t">Tempo da corrida</label><input id="cr-t" inputMode="numeric" placeholder="mm:ss" value={tempo} onChange={(e) => setTempo(e.target.value)} /></div>
              {ritmoTxt && ritmoTxt !== '—' && <p className="texto-2" style={{ margin: 0, alignSelf: 'end' }}>Ritmo {ritmoTxt}</p>}
            </div>
          )}
          {p.tipo === 'velocidade' && (
            <div className="campos"><div className="campo"><label htmlFor="cr-r">Repetições feitas</label><input id="cr-r" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} /></div></div>
          )}
          {p.tipo === 'avaliacao' && (
            <div className="campos"><div className="campo"><label htmlFor="cr-v">Resultado {avaliacaoTempo ? '(mm:ss)' : '(kg)'}</label><input id="cr-v" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} /></div></div>
          )}
          {(p.tipo === 'musculacao' || p.tipo === 'pliometria' || p.tipo === 'mobilidade') && (
            <p className="texto-2" style={{ margin: 0 }}>
              Registra as séries <strong>exatamente como planejadas</strong>. Fez diferente? <Link to={`/missao/${encodeURIComponent(a.id)}`}>Abrir a missão completa</Link>.
            </p>
          )}
          <div className="campos">
            <div className="campo"><label htmlFor="cr-min">Duração (minutos)</label><input id="cr-min" inputMode="decimal" value={minutos} onChange={(e) => setMinutos(e.target.value)} /></div>
          </div>
        </div>

        {alertas.length > 0 && (
          <div className="aviso serio" style={{ marginTop: 14 }}>
            <Icone nome="alerta" />
            <div><strong>Confira:</strong> {alertas.join(' ')} Toque de novo em confirmar se estiver certo.</div>
          </div>
        )}
        {erro && <div className="aviso serio" role="alert" style={{ marginTop: 14 }}><Icone nome="alerta" />{erro}</div>}

        <p className="folha-imutavel"><Icone nome="cadeado" /> Ao confirmar, a missão fica registrada como cumprida e não pode ser desfeita.</p>
        <div className="linha-botoes">
          <button type="button" className="botao confirmar largo" disabled={salvando || !app.horaOk} onClick={() => void confirmar()}>
            <Icone nome="check" /> Missão cumprida
          </button>
          <button type="button" className="botao discreto" onClick={aoFechar}>Cancelar</button>
        </div>
        {!app.horaOk && <p className="texto-3 pequeno">Sem confirmação da hora pela internet, nada pode ser registrado.</p>}
      </div>
    </div>
  );
}
