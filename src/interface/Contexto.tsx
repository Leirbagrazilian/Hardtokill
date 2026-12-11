// Estado global: plano, banco, hora confiável, serviço e dados ao vivo.
import { useLiveQuery } from 'dexie-react-hooks';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Servico } from '../aplicacao/servico';
import { dataLocal } from '../dominio/datas';
import { verificarCadeia, type ResultadoVerificacao } from '../dominio/integridade';
import { indexar, type Indices } from '../dominio/metricas';
import type { DataISO, Plano, PlanoCompilado, Registro, SessaoAtiva } from '../dominio/tipos';
import { BancoHTK, CHAVES_META } from '../infra/banco';
import { RelogioConfiavel, type EstadoHora } from '../infra/hora';
import planoGerado from '../gerado/plano.json';

export interface ValorApp {
  plano: Plano;
  /** Presente quando há plano carregado. */
  servico: Servico | null;
  db: BancoHTK;
  relogio: RelogioConfiavel;
  hora: EstadoHora;
  horaOk: boolean;
  hoje: DataISO;
  registros: Registro[];
  sessao: SessaoAtiva | null;
  inicioUso: DataISO | null;
  ultimoBackup: number | null;
  persistencia: boolean | null;
  integridade: ResultadoVerificacao | null;
  ix: Indices | null;
  carregando: boolean;
  verificarHora: () => Promise<void>;
  pedirPersistencia: () => Promise<void>;
}

const Ctx = createContext<ValorApp | null>(null);

export function useApp(): ValorApp {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp fora do ProvedorApp');
  return v;
}

/** Plano carregado + serviço (para telas que só existem com plano). */
export function usePlano(): { plano: PlanoCompilado; servico: Servico } | null {
  const { plano, servico } = useApp();
  return plano.carregado && servico ? { plano, servico } : null;
}

const db = new BancoHTK();
const relogio = new RelogioConfiavel(`${import.meta.env.BASE_URL}hora.txt`);

export function ProvedorApp({ children }: { children: ReactNode }) {
  const plano = planoGerado as Plano;
  const servico = useMemo(() => (plano.carregado ? new Servico(db, plano, relogio) : null), [plano]);

  const hora = useSyncExternalStore(
    (f) => relogio.inscrever(f),
    () => relogio.estado
  );
  const [hoje, setHoje] = useState(() => dataLocal(relogio.agora()));

  const registros = useLiveQuery(() => db.registros.orderBy('seq').toArray(), []);
  const sessao = useLiveQuery(async () => (await db.sessao.get('unica')) ?? null, []);
  const metas = useLiveQuery(() => db.meta.toArray(), []);
  const [integridade, setIntegridade] = useState<ResultadoVerificacao | null>(null);

  const ciclo = useCallback(async () => {
    await relogio.verificar();
    setHoje(dataLocal(relogio.agora()));
    if (servico) {
      try {
        await servico.encerrarDias();
      } catch (e) {
        console.error('Falha no encerramento diário', e);
      }
    }
  }, [servico]);

  useEffect(() => {
    void ciclo();
    const minuto = setInterval(() => {
      setHoje(dataLocal(relogio.agora()));
      if (!relogio.verificada()) void ciclo();
      else if (servico) void servico.encerrarDias();
    }, 60_000);
    const visivel = () => {
      if (document.visibilityState === 'visible') {
        relogio.invalidar(); // o aparelho pode ter dormido: confere de novo
        void ciclo();
      }
    };
    document.addEventListener('visibilitychange', visivel);
    window.addEventListener('online', visivel);
    return () => {
      clearInterval(minuto);
      document.removeEventListener('visibilitychange', visivel);
      window.removeEventListener('online', visivel);
    };
  }, [ciclo, servico]);

  // Verificação de integridade quando a quantidade de registros muda.
  const totalRegs = registros === undefined ? -1 : registros.length;
  useEffect(() => {
    if (!registros) return;
    let vivo = true;
    void verificarCadeia(registros).then((r) => vivo && setIntegridade(r));
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalRegs]);

  const meta = useMemo(() => new Map((metas ?? []).map((m) => [m.chave, m.valor])), [metas]);
  const ix = useMemo(() => (plano.carregado && registros ? indexar(plano, registros) : null), [plano, registros]);

  const pedirPersistencia = useCallback(async () => {
    let ok = false;
    try {
      ok = (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false;
    } catch {
      ok = false;
    }
    await db.meta.put({ chave: CHAVES_META.persistencia, valor: ok });
  }, []);

  useEffect(() => {
    // Consulta (sem pedir) o estado atual de persistência.
    void navigator.storage?.persisted?.().then((p) => {
      if (p) void db.meta.put({ chave: CHAVES_META.persistencia, valor: true });
    });
  }, []);

  const valor: ValorApp = {
    plano,
    servico,
    db,
    relogio,
    hora,
    horaOk: hora.situacao === 'ok' && relogio.verificada(),
    hoje,
    registros: registros ?? [],
    sessao: sessao ?? null,
    inicioUso: (meta.get(CHAVES_META.inicioUso) as DataISO | undefined) ?? null,
    ultimoBackup: (meta.get(CHAVES_META.ultimoBackup) as number | undefined) ?? null,
    persistencia: (meta.get(CHAVES_META.persistencia) as boolean | undefined) ?? null,
    integridade,
    ix,
    carregando: registros === undefined || sessao === undefined || metas === undefined,
    verificarHora: ciclo,
    pedirPersistencia
  };

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

/** Tique por segundo (apenas para componentes que mostram cronômetro). */
export function useAgora(intervaloMs = 1000): number {
  const { relogio } = useApp();
  const [agora, setAgora] = useState(() => relogio.agora());
  useEffect(() => {
    const t = setInterval(() => setAgora(relogio.agora()), intervaloMs);
    return () => clearInterval(t);
  }, [relogio, intervaloMs]);
  return agora;
}
