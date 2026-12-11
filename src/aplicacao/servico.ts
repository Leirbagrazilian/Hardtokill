// Casos de uso. Segunda barreira de integridade: recusa qualquer gravação que viole regra,
// independentemente do que a interface mostre.
import { dataLocal } from '../dominio/datas';
import { calcularEncerramento } from '../dominio/encerramento';
import { podeGravar, podeIniciar, TEXTO_RECUSA, type Contexto, type MotivoRecusa } from '../dominio/estados';
import { montarBackup, selar, ultimoHash, validarBackup, verificarCadeia, TEXTO_ERRO_BACKUP, type Backup, type ResultadoVerificacao } from '../dominio/integridade';
import { tempos } from '../dominio/sessao';
import { avaliarResultado } from '../dominio/validacao';
import type { AtividadePlanejada, DadosRegistro, DataISO, PlanoCompilado, Registro, Resultado, SessaoAtiva } from '../dominio/tipos';
import { CHAVES_META, type BancoHTK } from '../infra/banco';

export class ErroRegra extends Error {
  constructor(readonly motivo: MotivoRecusa | 'validacao' | 'backup', mensagem: string) {
    super(mensagem);
  }
}

export interface Relogio {
  agora(): number;
  verificada(): boolean;
}

export const PREFIXO_EXTRA = 'extra:';

export class Servico {
  private readonly atividades: Map<string, AtividadePlanejada>;

  constructor(
    readonly db: BancoHTK,
    readonly plano: PlanoCompilado,
    readonly relogio: Relogio
  ) {
    this.atividades = new Map(plano.atividades.map((a) => [a.id, a]));
  }

  hoje(): DataISO {
    return dataLocal(this.relogio.agora());
  }

  atividade(id: string): AtividadePlanejada | undefined {
    return this.atividades.get(id);
  }

  private async contexto(): Promise<Contexto> {
    const regs = await this.db.registros.toArray();
    return {
      hoje: this.hoje(),
      agora: this.relogio.agora(),
      registros: new Map(regs.map((r) => [r.atividadeId, r])),
      sessao: (await this.db.sessao.get('unica')) ?? null
    };
  }

  private recusar(m: MotivoRecusa): never {
    throw new ErroRegra(m, TEXTO_RECUSA[m]);
  }

  // ---------- Início de uso e encerramento ----------

  /** D8: o histórico começa no primeiro dia em que o app abre com plano e hora verificada. */
  async garantirInicioUso(): Promise<DataISO | null> {
    const atual = await this.db.meta.get(CHAVES_META.inicioUso);
    if (atual) return atual.valor as DataISO;
    if (!this.relogio.verificada()) return null;
    const hoje = this.hoje();
    if (hoje < this.plano.ciclo.inicio || hoje > this.plano.ciclo.fim) return null;
    await this.db.meta.put({ chave: CHAVES_META.inicioUso, valor: hoje });
    return hoje;
  }

  /** Encerra dias passados. Só com hora verificada (relógio adiantado não pode fechar dias). */
  async encerrarDias(): Promise<number> {
    if (!this.relogio.verificada()) return 0;
    const inicio = await this.garantirInicioUso();
    if (!inicio) return 0;
    return this.db.transaction('rw', [this.db.registros, this.db.diasEncerrados, this.db.sessao, this.db.meta], async () => {
      const regs = await this.db.registros.toArray();
      const dias = await this.db.diasEncerrados.toArray();
      const saida = calcularEncerramento({
        plano: this.plano,
        hoje: this.hoje(),
        agora: this.relogio.agora(),
        inicioUso: inicio,
        diasEncerrados: new Set(dias.map((d) => d.data)),
        registros: new Map(regs.map((r) => [r.atividadeId, r])),
        sessao: (await this.db.sessao.get('unica')) ?? null
      });
      let seq = regs.reduce((m, r) => Math.max(m, r.seq), 0);
      let anterior = ultimoHash(regs);
      for (const dados of saida.novos) {
        const r = selar(dados, ++seq, anterior);
        await this.db.registros.add(r);
        anterior = r.hash;
      }
      const em = this.relogio.agora();
      await this.db.diasEncerrados.bulkPut(saida.datas.map((data) => ({ data, em })));
      if (saida.descartarSessao) await this.db.sessao.delete('unica');
      return saida.novos.length;
    });
  }

  // ---------- Sessão ----------

  async iniciar(atividadeId: string): Promise<void> {
    const ctx = await this.contexto();
    const a = this.atividades.get(atividadeId);
    if (!a) throw new ErroRegra('validacao', 'Atividade não encontrada no plano.');
    const m = podeIniciar(a, ctx, this.relogio.verificada());
    if (m) this.recusar(m);
    await this.db.sessao.put({ chave: 'unica', atividadeId, data: a.data, extra: false, inicio: ctx.agora, pausas: [] });
  }

  /** A6: bloco extra de estudo (soma horas, não entra no percentual). */
  async iniciarExtra(): Promise<string> {
    const ctx = await this.contexto();
    if (!this.relogio.verificada()) this.recusar('hora_nao_verificada');
    if (ctx.hoje < this.plano.ciclo.inicio || ctx.hoje > this.plano.ciclo.fim) this.recusar('fora_do_ciclo');
    if (ctx.sessao) this.recusar('outra_sessao');
    const n = [...ctx.registros.keys()].filter((k) => k.startsWith(`${PREFIXO_EXTRA}${ctx.hoje}:`)).length + 1;
    const id = `${PREFIXO_EXTRA}${ctx.hoje}:${n}`;
    await this.db.sessao.put({ chave: 'unica', atividadeId: id, data: ctx.hoje, extra: true, inicio: ctx.agora, pausas: [] });
    return id;
  }

  private async sessaoAtual(): Promise<SessaoAtiva> {
    const s = await this.db.sessao.get('unica');
    if (!s) this.recusar('sem_sessao');
    return s;
  }

  async pausar(): Promise<void> {
    const s = await this.sessaoAtual();
    const ultima = s.pausas[s.pausas.length - 1];
    if (s.encerradaEm || (ultima && ultima.fim === undefined)) return;
    s.pausas.push({ inicio: this.relogio.agora() });
    await this.db.sessao.put(s);
  }

  async retomar(): Promise<void> {
    const s = await this.sessaoAtual();
    const ultima = s.pausas[s.pausas.length - 1];
    if (ultima && ultima.fim === undefined) ultima.fim = this.relogio.agora();
    await this.db.sessao.put(s);
  }

  async encerrarSessao(): Promise<void> {
    const s = await this.sessaoAtual();
    if (s.encerradaEm) return;
    const agora = this.relogio.agora();
    const ultima = s.pausas[s.pausas.length - 1];
    if (ultima && ultima.fim === undefined) ultima.fim = agora;
    s.encerradaEm = agora;
    await this.db.sessao.put(s);
  }

  /** Volta ao cronômetro depois de encerrar (o intervalo vira pausa). */
  async continuarSessao(): Promise<void> {
    const s = await this.sessaoAtual();
    if (!s.encerradaEm) return;
    s.pausas.push({ inicio: s.encerradaEm, fim: this.relogio.agora() });
    delete s.encerradaEm;
    await this.db.sessao.put(s);
  }

  /** Descarta a sessão sem registrar nada (a atividade volta a ficar disponível no dia). */
  async descartarSessao(): Promise<void> {
    await this.db.sessao.delete('unica');
  }

  // ---------- Gravação final (imutável) ----------

  /**
   * Salva o registro final. `duracaoManualSeg` (B2): sem cronômetro, só no mesmo dia.
   */
  async salvar(atividadeId: string, resultado: Resultado, duracaoManualSeg?: number): Promise<Registro> {
    return this.db.transaction('rw', [this.db.registros, this.db.sessao], async () => {
      const ctx = await this.contexto();
      const extra = atividadeId.startsWith(PREFIXO_EXTRA);
      const plan = extra ? null : this.atividades.get(atividadeId) ?? null;
      if (!extra && !plan) throw new ErroRegra('validacao', 'Atividade não encontrada no plano.');
      if (plan?.tipo === 'descanso') this.recusar('descanso');
      const data = extra ? atividadeId.slice(PREFIXO_EXTRA.length, PREFIXO_EXTRA.length + 10) : plan!.data;
      const sessao = ctx.sessao && ctx.sessao.atividadeId === atividadeId ? ctx.sessao : null;
      const manual = duracaoManualSeg !== undefined;
      if (manual && sessao) throw new ErroRegra('validacao', 'Há uma sessão com cronômetro para esta atividade. Use o tempo registrado.');
      if (!manual && !sessao) this.recusar('sem_sessao');
      if (extra && !sessao) this.recusar('sem_sessao');
      if (manual && !(duracaoManualSeg! > 0 && duracaoManualSeg! <= 24 * 3600)) throw new ErroRegra('validacao', 'Duração manual inválida.');

      const m = podeGravar(atividadeId, data, ctx, this.relogio.verificada(), !manual);
      if (m) this.recusar(m);
      if (manual && data !== ctx.hoje) this.recusar('data_passada');

      let sessaoReg: DadosRegistro['sessao'];
      if (sessao) {
        const fim = sessao.encerradaEm ?? ctx.agora;
        const t = tempos({ ...sessao, encerradaEm: fim }, ctx.agora);
        sessaoReg = { inicio: sessao.inicio, fim, brutoSeg: t.brutoSeg, liquidoSeg: t.liquidoSeg, tempoManual: false };
      } else {
        sessaoReg = { inicio: null, fim: null, brutoSeg: duracaoManualSeg!, liquidoSeg: duracaoManualSeg!, tempoManual: true };
      }

      const tipoEsperado = extra ? 'estudo' : plan!.tipo;
      if (resultado.tipo !== tipoEsperado) throw new ErroRegra('validacao', 'Resultado incompatível com o tipo da atividade.');
      const av = avaliarResultado(resultado, plan, sessaoReg.liquidoSeg);
      if (av.erros.length) throw new ErroRegra('validacao', av.erros.join(' '));

      const dados: DadosRegistro = {
        atividadeId,
        data,
        pilar: extra ? 'intelectual' : plan!.pilar,
        tipo: extra ? 'estudo' : plan!.tipo,
        status: 'concluida',
        origem: extra ? 'extra' : 'execucao',
        versaoPlano: this.plano.versao,
        planejado: plan,
        sessao: sessaoReg,
        resultado,
        criadoEm: ctx.agora
      };
      const regs = await this.db.registros.toArray();
      const seq = regs.reduce((mx, r) => Math.max(mx, r.seq), 0) + 1;
      const reg = selar(dados, seq, ultimoHash(regs));
      await this.db.registros.add(reg);
      if (sessao) await this.db.sessao.delete('unica');
      return reg;
    });
  }

  // ---------- Integridade e backup ----------

  async verificarIntegridade(): Promise<ResultadoVerificacao> {
    return verificarCadeia(await this.db.registros.toArray());
  }

  async gerarBackup(): Promise<Backup> {
    const [regs, dias, inicio] = await Promise.all([
      this.db.registros.toArray(),
      this.db.diasEncerrados.toArray(),
      this.db.meta.get(CHAVES_META.inicioUso)
    ]);
    const b = montarBackup(this.plano.ciclo.id, this.relogio.agora(), (inicio?.valor as DataISO) ?? null, dias.map((d) => d.data), regs);
    await this.db.meta.put({ chave: CHAVES_META.ultimoBackup, valor: this.relogio.agora() });
    return b;
  }

  async restaurar(bruto: unknown): Promise<number> {
    const v = await validarBackup(bruto, this.plano.ciclo.id);
    if (!v.ok) throw new ErroRegra('backup', TEXTO_ERRO_BACKUP[v.erro]);
    return this.db.transaction('rw', [this.db.registros, this.db.diasEncerrados, this.db.meta, this.db.sessao], async () => {
      if ((await this.db.registros.count()) > 0 || (await this.db.diasEncerrados.count()) > 0) {
        throw new ErroRegra('backup', TEXTO_ERRO_BACKUP.app_nao_vazio);
      }
      const b = v.backup;
      await this.db.registros.bulkAdd(b.registros);
      const em = this.relogio.agora();
      await this.db.diasEncerrados.bulkPut(b.diasEncerrados.map((data) => ({ data, em })));
      if (b.inicioUso) await this.db.meta.put({ chave: CHAVES_META.inicioUso, valor: b.inicioUso });
      await this.db.sessao.clear();
      return b.registros.length;
    });
  }
}
