// Hora confiável (D3): conferida com o cabeçalho Date da própria hospedagem.
// Depois da conferência, o tempo avança pelo relógio monotônico (performance.now),
// imune a mudanças manuais do relógio do aparelho.

export const TOLERANCIA_MS = 5 * 60 * 1000;
export const VALIDADE_MS = 10 * 60 * 1000;

export type EstadoHora =
  | { situacao: 'verificando' }
  | { situacao: 'ok'; divergenciaMs: number }
  | { situacao: 'sem_conexao' }
  | { situacao: 'divergente'; divergenciaMs: number };

interface Ancora { servidor: number; monotonico: number }

export class RelogioConfiavel {
  private ancora: Ancora | null = null;
  estado: EstadoHora = { situacao: 'verificando' };
  private ouvintes = new Set<() => void>();
  private emCurso: Promise<EstadoHora> | null = null;

  constructor(
    private readonly url: string,
    private readonly buscar: typeof fetch = (...a) => fetch(...a),
    private readonly monotonico: () => number = () => performance.now(),
    private readonly relogioAparelho: () => number = () => Date.now()
  ) {}

  inscrever(f: () => void): () => void {
    this.ouvintes.add(f);
    return () => this.ouvintes.delete(f);
  }

  private mudar(e: EstadoHora) {
    this.estado = e;
    for (const f of this.ouvintes) f();
  }

  /** Hora atual. Usa a âncora do servidor quando houver; senão o relógio do aparelho (só para exibição). */
  agora(): number {
    if (this.ancora) return this.ancora.servidor + (this.monotonico() - this.ancora.monotonico);
    return this.relogioAparelho();
  }

  /** Gravações só são permitidas com hora verificada, recente e sem divergência. */
  verificada(): boolean {
    if (this.estado.situacao !== 'ok' || !this.ancora) return false;
    return this.monotonico() - this.ancora.monotonico < VALIDADE_MS;
  }

  invalidar() {
    this.ancora = null;
    this.mudar({ situacao: 'verificando' });
  }

  verificar(): Promise<EstadoHora> {
    if (this.emCurso) return this.emCurso;
    this.emCurso = (async () => {
      try {
        const t0 = this.monotonico();
        const resp = await this.buscar(`${this.url}?t=${Math.random().toString(36).slice(2)}`, { method: 'HEAD', cache: 'no-store' });
        const t1 = this.monotonico();
        const cab = resp.headers.get('date');
        const servidor = cab ? Date.parse(cab) : NaN;
        if (!resp.ok || !Number.isFinite(servidor)) {
          this.ancora = null;
          this.mudar({ situacao: 'sem_conexao' });
          return this.estado;
        }
        // O cabeçalho tem precisão de 1 s; soma metade do tempo de ida e volta.
        const meioRtt = (t1 - t0) / 2;
        const ancora = { servidor: servidor + meioRtt + 500, monotonico: t1 };
        const divergenciaMs = this.relogioAparelho() - ancora.servidor;
        this.ancora = ancora;
        this.mudar(Math.abs(divergenciaMs) > TOLERANCIA_MS ? { situacao: 'divergente', divergenciaMs } : { situacao: 'ok', divergenciaMs });
      } catch {
        this.ancora = null;
        this.mudar({ situacao: 'sem_conexao' });
      } finally {
        this.emCurso = null;
      }
      return this.estado;
    })();
    return this.emCurso;
  }
}
