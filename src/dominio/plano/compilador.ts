// Compila o plano-fonte em lista diária e valida todas as regras (seção 4.2 do planejamento).
// Função pura: usada pelo script de build e pelos testes.
import { planoFonteEsquema } from './esquema';
import { chaveSemana, intervaloDatas, minutosDoHorario } from '../datas';
import { PILAR_DO_TIPO, type AtividadePlanejada, type DataISO, type PlanoCompilado, type Previsto, type TipoAtividade } from '../tipos';

export const LIMITE_BLOCO_ESTUDO_MIN = 120;

export interface ResultadoCompilacao {
  plano: PlanoCompilado | null;
  erros: string[];
}

export interface OpcoesCompilacao {
  /** Data de hoje no fuso do ciclo: datas anteriores não podem mudar (A3). */
  hoje: DataISO;
  /** Último plano publicado, para proteger o passado. */
  anterior?: PlanoCompilado | null;
}

export function compilarPlano(fonteBruta: unknown, opcoes: OpcoesCompilacao): ResultadoCompilacao {
  const erros: string[] = [];
  const analise = planoFonteEsquema.safeParse(fonteBruta);
  if (!analise.success) {
    for (const issue of analise.error.issues) erros.push(`Formato inválido em ${issue.path.join('.') || '(raiz)'}: ${issue.message}`);
    return { plano: null, erros };
  }
  const fonte = analise.data;
  const { ciclo } = fonte;

  if (ciclo.fim < ciclo.inicio) erros.push('Ciclo: data final anterior à inicial.');
  const ultimaVersao = fonte.versoes[fonte.versoes.length - 1]!;
  if (ultimaVersao.versao !== ciclo.versao) erros.push(`Versão do ciclo (${ciclo.versao}) difere da última entrada em versoes.json (${ultimaVersao.versao}).`);

  // Sessões: coerência de tipo e duração.
  for (const [id, s] of Object.entries(fonte.sessoes)) {
    if (s.previsto.tipo === 'estudo' && s.duracaoMin > LIMITE_BLOCO_ESTUDO_MIN) {
      erros.push(`Sessão "${id}": bloco de estudo de ${s.duracaoMin} min excede o limite de ${LIMITE_BLOCO_ESTUDO_MIN} min.`);
    }
  }

  // Fases: dentro do ciclo, sem sobreposição.
  const fases = [...fonte.fases].sort((a, b) => a.inicio.localeCompare(b.inicio));
  fases.forEach((f, i) => {
    if (f.fim < f.inicio) erros.push(`Fase "${f.id}": fim anterior ao início.`);
    if (f.inicio < ciclo.inicio || f.fim > ciclo.fim) erros.push(`Fase "${f.id}": fora do ciclo.`);
    const prox = fases[i + 1];
    if (prox && prox.inicio <= f.fim) erros.push(`Fases "${f.id}" e "${prox.id}" se sobrepõem.`);
    for (const itens of Object.values(f.semana)) {
      for (const it of itens) if (!fonte.sessoes[it.sessao]) erros.push(`Fase "${f.id}": sessão "${it.sessao}" não existe.`);
    }
  });

  const excecoesPorData = new Map<string, (typeof fonte.excecoes)[number]>();
  for (const e of fonte.excecoes) {
    if (e.data < ciclo.inicio || e.data > ciclo.fim) erros.push(`Exceção em ${e.data}: fora do ciclo.`);
    if (excecoesPorData.has(e.data)) erros.push(`Exceção duplicada em ${e.data}.`);
    excecoesPorData.set(e.data, e);
    for (const it of e.adicionar ?? []) if (!fonte.sessoes[it.sessao]) erros.push(`Exceção em ${e.data}: sessão "${it.sessao}" não existe.`);
  }

  if (erros.length) return { plano: null, erros };

  // Expansão diária.
  const atividades: AtividadePlanejada[] = [];
  for (const data of intervaloDatas(ciclo.inicio, ciclo.fim)) {
    const fase = fases.find((f) => f.inicio <= data && data <= f.fim);
    let itens = fase ? [...fase.semana[chaveSemana(data)]] : [];
    const exc = excecoesPorData.get(data);
    if (exc) {
      if (exc.remover === 'todas') itens = [];
      else if (exc.remover) itens = itens.filter((it) => !exc.remover!.includes(it.sessao));
      itens.push(...(exc.adicionar ?? []));
    }
    itens.sort((a, b) => a.horario.localeCompare(b.horario));

    const contagem = new Map<string, number>();
    const doDia: AtividadePlanejada[] = [];
    for (const it of itens) {
      const s = fonte.sessoes[it.sessao]!;
      const n = (contagem.get(it.sessao) ?? 0) + 1;
      contagem.set(it.sessao, n);
      const tipo = s.previsto.tipo as TipoAtividade;
      doDia.push({
        id: `${data}#${it.sessao}${n > 1 ? `#${n}` : ''}`,
        data,
        pilar: PILAR_DO_TIPO[tipo],
        tipo,
        sessao: it.sessao,
        titulo: s.titulo,
        horario: it.horario,
        duracaoMin: s.duracaoMin,
        orientacoes: s.orientacoes,
        previsto: s.previsto as Previsto
      });
    }
    // Sobreposição de horários (descanso não ocupa horário).
    const ocupando = doDia.filter((a) => a.tipo !== 'descanso');
    for (let i = 0; i < ocupando.length; i++) {
      for (let j = i + 1; j < ocupando.length; j++) {
        const a = ocupando[i]!;
        const b = ocupando[j]!;
        const fimA = minutosDoHorario(a.horario) + a.duracaoMin;
        if (minutosDoHorario(b.horario) < fimA) erros.push(`${data}: "${a.titulo}" (${a.horario}) sobrepõe "${b.titulo}" (${b.horario}).`);
      }
      const a = ocupando[i]!;
      if (minutosDoHorario(a.horario) + a.duracaoMin > 24 * 60) erros.push(`${data}: "${a.titulo}" termina depois da meia-noite.`);
    }
    atividades.push(...doDia);
  }

  const plano: PlanoCompilado = {
    carregado: true,
    ciclo: { id: ciclo.id, inicio: ciclo.inicio, fim: ciclo.fim, fuso: ciclo.fuso },
    versao: ciclo.versao,
    publicadoEm: ciclo.publicadoEm,
    metas: { anuais: fonte.metas.anuais, mensais: fonte.metas.mensais },
    atividades
  };

  // A3: o passado nunca muda.
  const anterior = opcoes.anterior;
  if (anterior) {
    if (anterior.ciclo.id !== plano.ciclo.id) {
      erros.push(`Ciclo mudou (${anterior.ciclo.id} → ${plano.ciclo.id}). Um novo ciclo exige nova publicação inicial.`);
    } else {
      const chave = (a: AtividadePlanejada) => JSON.stringify(a);
      const passadoAnterior = anterior.atividades.filter((a) => a.data < opcoes.hoje).map(chave);
      const passadoNovo = plano.atividades.filter((a) => a.data < opcoes.hoje).map(chave);
      if (passadoAnterior.join('\n') !== passadoNovo.join('\n')) {
        erros.push(`O plano altera datas anteriores a ${opcoes.hoje}. Só datas futuras podem mudar (decisão A3).`);
      }
      const mudouConteudo = JSON.stringify(anterior.atividades) !== JSON.stringify(plano.atividades)
        || JSON.stringify(anterior.metas) !== JSON.stringify(plano.metas);
      if (mudouConteudo && plano.versao <= anterior.versao) {
        erros.push(`O plano mudou, mas a versão continua ${plano.versao}. Registre nova versão e motivo em versoes.json.`);
      }
    }
  }

  return erros.length ? { plano: null, erros } : { plano, erros };
}
