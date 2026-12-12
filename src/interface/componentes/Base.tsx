import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../Contexto';
import type { EstadoAtividade, Pilar } from '../../dominio/tipos';
import { Icone } from './Icones';

/** Escolhe singular quando n === 1. */
export function plural(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}

export function Pagina({ titulo, sub, acoes, voltar, children }: { titulo: string; sub?: ReactNode; acoes?: ReactNode; voltar?: boolean; children: ReactNode }) {
  const nav = useNavigate();
  return (
    <main className="pagina">
      {voltar && (
        <button type="button" className="voltar" onClick={() => nav(-1)}>
          <Icone nome="voltar" /> Voltar
        </button>
      )}
      <header className="cabecalho">
        {!voltar && <img src={`${import.meta.env.BASE_URL}brasao-compacto.svg`} alt="" />}
        <div>
          <h1>{titulo}</h1>
          {sub && <p className="sub">{sub}</p>}
        </div>
        {acoes && <div className="acoes">{acoes}</div>}
      </header>
      <AvisosGlobais />
      {children}
    </main>
  );
}

/** Avisos de estado que afetam a confiabilidade (hora, integridade). */
export function AvisosGlobais() {
  const { hora, plano, integridade, verificarHora } = useApp();
  return (
    <>
      {plano.carregado && hora.situacao === 'sem_conexao' && (
        <div className="aviso serio" role="status">
          <Icone nome="alerta" />
          <div>
            <strong>Sem conexão para confirmar a hora.</strong> A consulta continua livre; registros ficam bloqueados até a conexão voltar.{' '}
            <button type="button" className="botao discreto" style={{ minHeight: 36, padding: '0 10px', fontSize: 15 }} onClick={() => void verificarHora()}>
              Tentar de novo
            </button>
          </div>
        </div>
      )}
      {plano.carregado && hora.situacao === 'divergente' && (
        <div className="aviso serio" role="status">
          <Icone nome="alerta" />
          <div>
            <strong>O relógio do tablet difere da hora real em {Math.round(Math.abs(hora.divergenciaMs) / 60000)} min.</strong> Ajuste data e hora automáticas nas
            configurações do Android. Registros ficam bloqueados até lá.
          </div>
        </div>
      )}
      {integridade && !integridade.ok && (
        <div className="aviso serio" role="alert">
          <Icone nome="alerta" />
          <div>
            <strong>Verificação de integridade falhou</strong> no registro {integridade.falhaEm} ({integridade.motivo}). O histórico pode ter sido alterado fora do app.
            Veja Relatórios › Dados.
          </div>
        </div>
      )}
    </>
  );
}

export function Vazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="vazio">
      <img src={`${import.meta.env.BASE_URL}brasao-mono.svg`} alt="" />
      <h2>{titulo}</h2>
      {children}
    </div>
  );
}

export function PlanoAusente() {
  return (
    <Vazio titulo="Plano anual não carregado">
      <p>
        O app executa e acompanha o planejamento aprovado, mas não cria prescrição. Assim que o plano anual físico e intelectual for definido, ele é carregado e as
        missões aparecem aqui.
      </p>
    </Vazio>
  );
}

const TEXTO_ESTADO: Record<EstadoAtividade, string> = {
  futura: 'Prevista',
  disponivel: 'Disponível',
  em_sessao: 'Em andamento',
  bloqueada_outra_sessao: 'Aguardando',
  concluida: 'Concluída',
  nao_realizada: 'Não realizada',
  pendente_encerramento: 'Pendente',
  descanso: 'Descanso'
};

export function Selo({ estado }: { estado: EstadoAtividade }) {
  const icone = estado === 'concluida' ? 'check' : estado === 'nao_realizada' ? 'x' : estado === 'em_sessao' ? 'relogio' : estado === 'futura' ? 'cadeado' : null;
  return (
    <span className={`selo ${estado}`}>
      {icone && <Icone nome={icone} />}
      {TEXTO_ESTADO[estado]}
    </span>
  );
}

export const NOME_PILAR: Record<Pilar, string> = { fisico: 'Físico', intelectual: 'Intelectual', descanso: 'Descanso' };

export function Abas({ itens }: { itens: { para: string; texto: string; ativo: boolean }[] }) {
  return (
    <nav className="abas" aria-label="Seções">
      {itens.map((i) => (
        <Link key={i.para} to={i.para} className={i.ativo ? 'ativo' : ''} aria-current={i.ativo ? 'page' : undefined}>
          {i.texto}
        </Link>
      ))}
    </nav>
  );
}

export function Confirmar({
  titulo,
  children,
  textoConfirmar,
  classe = 'confirmar',
  aoConfirmar,
  aoCancelar
}: {
  titulo: string;
  children: ReactNode;
  textoConfirmar: string;
  classe?: string;
  aoConfirmar: () => Promise<void> | void;
  aoCancelar: () => void;
}) {
  const [ocupado, setOcupado] = useState(false);
  return (
    <div className="dialogo-fundo" role="dialog" aria-modal="true" aria-labelledby="dlg-titulo">
      <div className="dialogo">
        <h2 id="dlg-titulo">{titulo}</h2>
        <div style={{ marginBottom: 18 }}>{children}</div>
        <div className="linha-botoes">
          <button
            type="button"
            className={`botao ${classe}`}
            disabled={ocupado}
            onClick={async () => {
              setOcupado(true);
              try {
                await aoConfirmar();
              } finally {
                setOcupado(false);
              }
            }}
          >
            {textoConfirmar}
          </button>
          <button type="button" className="botao discreto" onClick={aoCancelar} disabled={ocupado}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

export function pct(v: number | null, casas = 0): string {
  return v === null ? '—' : `${(v * 100).toFixed(casas).replace('.', ',')}%`;
}

export function num(v: number | null | undefined, casas = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}
