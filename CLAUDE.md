# HARD TO KILL — Contexto persistente do projeto

Leia este arquivo inteiro antes de qualquer trabalho. Ele existe para evitar perda de
contexto entre sessões. Em caso de dúvida, a fonte principal é `docs/REQUISITOS_v2.txt`.

## O que é
Sistema pessoal de desenvolvimento **físico** e **intelectual**. Centro de comando para
consultar o planejamento anual, executar as missões do dia e acompanhar a evolução com
métricas reais. Usuário único. Ciclo: **11/12/2026 a 11/12/2027**.

**Princípio central:** o planejamento é estabelecido previamente. O app apresenta o
programado e registra a execução. **Nunca** modifica o plano em resposta a resultados e
**nunca** inventa prescrição de treino ou estudo.

## Estado atual
- Etapa 1 (contextualização): concluída.
- Etapa 2 (plano técnico): **aprovada** — ver `docs/PLANO_TECNICO_ETAPA2.md`.
- Etapas 3–5 (estrutura, implementação, testes): **app implementado** (F2–F9). 42 testes de
  unidade + 33 e2e passando.
- **Plano anual carregado — versão 2 (11/12/2026)** em `plano/` — 2.176 atividades (v2: corrida/atletismo
  mais agressivos a pedido do usuário), 1 fase por semana (W00–W52),
  produzido por 4 especialistas (força, corrida/atletismo, concurso ITA/EN, neurocognitivo). Documentação,
  decisões do coordenador e pendências: `docs/plano-v1/PLANO_V1.md` e relatórios em `docs/plano-v1/`.
  `vite.config.ts`: `maximumFileSizeToCacheInBytes` = 8 MiB (bundle com o plano passa de 2 MiB).
- Matriz requisito → implementação → teste: `docs/RASTREABILIDADE.md`.
- Identidade visual (15.1): brasão proposta C aprovado; refinamento em `docs/identidade/IDENTIDADE.md`
  (regras de uso, tipografia, paleta). Usar SEMPRE esses arquivos e tokens.
- O usuário autorizou a implementação completa (11/12/2026), com revisão final pelo Octopus.
- **Código novo deve ser escrito por subagente no modelo Sonnet** (pedido do usuário); o coordenador
  revisa, testa e documenta.

## Ordem de trabalho definida pelo usuário (11/12/2026)
1. Passo 3 — análise de requisitos: `docs/ANALISE_REQUISITOS.md` — **A1–B12 aprovadas**.
2. Passo 4 — planejamento técnico completo, SEM programar: `docs/PLANEJAMENTO_TECNICO.md` — **APROVADO**. Fase atual: F1 (identidade).
3. Passo 5 — só após aprovação do planejamento: identidade visual → arquitetura →
   estrutura → funcionalidades → integração e testes, uma etapa por vez.
O brasão C (docs/identidade) é proposta adiantada; será confirmado na etapa de identidade.

## Decisões técnicas aprovadas
- PWA estática: TypeScript + React + Vite + vite-plugin-pwa + Dexie (IndexedDB).
- Sem servidor de aplicação, sem banco remoto, sem login, sem sincronização.
- Hospedagem gratuita: GitHub Pages (repositório público aceito pelo usuário — D5).
- Navegador alvo: Chrome no Android (tablet prioritário, celular compatível).
- Manifest: `display: fullscreen` (fallback `standalone`), ícones 192/512 px, fundo preto.
  Splash nativa do Android é gerada automaticamente; splash interna com brasão em seguida.
- Plano anual empacotado no build como dados versionados e validados por esquema;
  somente leitura no app. Mudar o plano = nova publicação deliberada.
- Registros **append-only**, com cópia do planejado, versão do plano e hash encadeado.
  Não existe operação de editar ou apagar registro.
- Relatórios/percentuais/sequências são calculados a partir dos registros, nunca armazenados.
- Encerramento diário executado ao abrir o app (PWA não roda em segundo plano).
- Fuso horário fixo: America/Sao_Paulo.
- Solicitar `navigator.storage.persist()` e mostrar o resultado.

## Decisões do usuário (D1–D10, aprovadas em 11/12/2026)
- **D1** Backup manual em arquivo JSON (dados brutos, não relatório). Restauração somente
  em app vazio e recusada se a integridade (hash encadeado) não conferir.
- **D2** Cronômetro com pausa; registrar tempo bruto e tempo líquido em todas as atividades.
- **D3** Conferir a hora com o cabeçalho `Date` do servidor de hospedagem; sem conexão ou
  divergência de alguns minutos → bloquear registro (consulta continua livre).
- **D4** Sessão pertence ao dia em que começou; tolerância até 02h00 apenas para encerrar
  sessão já iniciada.
- **D5** Repositório público / GitHub Pages aceito.
- **D6** Dias de descanso não contam como missão; dia só de descanso não quebra nem soma
  à sequência de 100%.
- **D7** Estudo em blocos planejados (até 2 h, com horário) no plano; meta de 8 h exibida
  como soma do tempo líquido. Aulas e mentorias contam dentro das 8 h.
- **D8** Histórico começa no primeiro dia com plano carregado; dias anteriores não viram
  "não realizados".
- **D9** Indicador discreto "último backup há N dias" no Dashboard (não é notificação).
- **D10** Card informativo "Suplementação diária" no Dashboard (creatina 8 g, ashwagandha 2 comp. manhã, cafeína 1 comp. manhã até 12h). Sem lembrete/notificação, sem registro, sem efeito em métricas. Doses definidas pelo usuário.

## Decisões do usuário de 12/12/2026 (alteram requisitos anteriores)
- **D11 Estética "duro de matar"** (substitui "evitar elementos decorativos" da seç. 2): Dashboard no
  estilo do app de estudos (Appdeestudos): saudação "Avante/Firme/Até o fim, Gabriel.", frase do dia,
  cenário em silhuetas (serra, ultramaratonista, coluna de soldados, arame, bandeira; uma tocha acesa
  por missão cumprida), fundo com lema "DURO DE MATAR" e insígnias, fonte Inter grande. Frases são
  ORIGINAIS (sem citar nem usar imagem de pessoas reais, ex.: David Goggins). Ver `src/interface/motivacao.ts`.
- **D12 Check rápido**: círculo de check em cada missão de hoje abre folha curta (só o essencial,
  duração pré-preenchida com a prevista, registro marcado como tempo manual) com aviso de que é
  definitivo. Musculação/pliometria registram as séries exatamente como planejadas. O botão de play
  continua abrindo a missão completa com cronômetro.

## Regras invioláveis do produto
- Tema exclusivamente escuro, interface em português, estética militar e austera.
- Barra inferior: Dashboard · Físico · Intelectual · Calendário · Relatórios. Abre no Dashboard.
- Atividade futura: pode ser **consultada**, nunca iniciada, registrada ou concluída.
- Calendário é só consulta; execução acontece na missão diária, na data correta.
- Ao fim do dia, pendentes viram "não realizado"; **nada é transferido** para o dia seguinte.
- Interface avisa que o registro é imutável **antes** de confirmar o salvamento.
- Cores do calendário: vermelho = físico, dourado = intelectual, cinza = descanso,
  verde = concluída.

## NÃO implementar (seção 12 dos requisitos)
Módulo espiritual/religioso · XP, níveis, patentes, recompensas · notificações/lembretes ·
login/cadastro/e-mail/senha · pareamento · sincronização · offline como requisito ·
tela de configurações de metas/horários/plano · edição de registros · marcação antecipada ·
transferência de pendências · perfil com peso/medidas · gestão por disciplina ·
biblioteca de documentos · revisão semanal dedicada · contagem regressiva do ciclo ·
exportação de relatórios (PDF/Excel).

## Lacunas abertas (não inventar — seção 14)
1. Meta do terra: 175 ou 200 kg de 1RM.
2. Marca atual de supino; reavaliação das marcas.
3. Dados recentes de corrida e volume semanal.
4. Detalhes de corrida, velocidade, pliometria; histórico de lesões.
5. Horários dos blocos de estudo, aulas e mentorias.
6. ~~Plano anual físico e intelectual completo~~ — v1 publicado. Pendentes para a v2: lista de acessórios,
   datas oficiais ITA/EN 2027 (exceções de prova), feriados, formato do simulado de 5 h.
7. ~~Armazenamento e backup~~ — resolvido (D1).
8. Limitações PWA no tablet específico — **modelo do tablet ainda não informado**.

## Revisão de código
- O usuário pediu que revisões usem o plugin **Octopus** (`octopus pr review <n>`),
  a partir do momento em que houver código (F2 em diante), via PR do branch de trabalho.
- Pré-requisitos ainda não atendidos (11/12/2026): host `octopus-review.ai` bloqueado pela
  rede do ambiente; CLI não instalada; `octopus login` pendente; nenhum PR aberto
  (PR só com pedido explícito do usuário).

## Método de trabalho (seção 15 dos requisitos)
- Claude atua como coordenador/integrador. Para cada frente, quatro especialistas com
  papéis explícitos (15.1 a 15.7). Ativar só a equipe da etapa em curso.
- Sem subagentes reais salvo pedido do usuário; as perspectivas são apresentadas
  explicitamente, sem fingir que agentes independentes foram executados.
- A equipe física (15.4) não prescreve nada sem dados e fontes (PubMed, ACSM).
  O planejamento físico é validado separadamente do software.
- Nenhuma equipe altera requisito aprovado sem justificar e pedir aprovação.
- Testes reais antes de afirmar que algo funciona.

## Ordem de implementação prevista (quando autorizada)
1. Identidade visual (15.1): brasão, ícones, paleta, tipografia.
2. Esqueleto PWA + navegação + persistência (15.2).
3. Dashboard, missão diária, calendário, regras de data (15.3).
4. Módulos físico e intelectual (registro de métricas) (15.5 / formato de dados do 15.4).
5. Relatórios, After Action Report, revisão mensal (15.6).
6. Instalação, desempenho, testes em dispositivo (15.7).
7. Auditoria final contra `docs/REQUISITOS_v2.txt`.

## Comandos
- `npm run dev` — compila o plano e abre o servidor de desenvolvimento.
- `npm test` — testes de unidade (Vitest). `npm run test:e2e` — Playwright (gera plano FICTÍCIO
  temporário; depois rode `npm run plano:compilar` para restaurar).
- `npm run build` — compila plano, verifica tipos e gera `dist/` (no Pages, HTK_BASE = /<nome exato do repo>/ → https://leirbagrazilian.github.io/Hardtokill/ — caminho diferencia maiúsculas).
- `npm run plano:compilar` / `npm run plano:publicar` — ver `plano/README.md`.

## Estrutura do código
- `src/dominio/` regras puras (datas, estados, encerramento, métricas, integridade, SHA-256 síncrono).
- `src/aplicacao/servico.ts` casos de uso — segunda barreira de integridade.
- `src/infra/` banco (Dexie) e hora confiável.
- `src/interface/` React: Contexto, componentes, telas, tema.
- Lição registrada: hash dentro de transação do IndexedDB precisa ser síncrono (crypto.subtle
  encerra a transação antes da hora).

## Documentos
- `docs/REQUISITOS_v2.txt` — requisitos originais do usuário (fonte principal).
- `docs/PLANO_TECNICO_ETAPA2.md` — plano técnico aprovado, riscos e critérios de aceite.
- `docs/identidade/IDENTIDADE.md` — brasão, ícones, tipografia, paleta e regras de uso.
- `docs/ANALISE_REQUISITOS.md`, `docs/PLANEJAMENTO_TECNICO.md` — análise e planejamento aprovados.
- `docs/RASTREABILIDADE.md` — matriz de rastreabilidade.
- `docs/capturas/` — capturas geradas pelos testes e2e (plano fictício).
