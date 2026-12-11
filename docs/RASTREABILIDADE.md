# Matriz de rastreabilidade — HARD TO KILL

Liga cada requisito (`REQUISITOS_v2.txt`) e decisão aprovada (D1–D10, A1–B12) ao lugar onde foi
implementado e ao teste que o verifica. Base da auditoria final (F10).

Legenda de testes: **U** = unidade (`testes/unidade`), **E** = ponta a ponta (`testes/e2e/app.spec.ts`,
executado em tablet paisagem, tablet retrato e celular), **M** = verificação manual no tablet real (pendente).

## Seções 1–4: conceito, identidade, plataforma, navegação

| Requisito | Implementação | Teste |
|---|---|---|
| Plano previamente estabelecido; app não altera o plano | Plano compilado no build, somente leitura (`src/dominio/plano`, `scripts/compilar-plano.ts`) | U: compilador |
| Sem módulo espiritual | Inexistente | Auditoria |
| Tema exclusivamente escuro, português | `src/interface/tema/tema.css`, `color-scheme: dark`, textos pt-BR | E (capturas) |
| Estética militar/austera, sem gamificação | Identidade em `docs/identidade`; sem XP/níveis | Auditoria |
| Tablet prioritário, responsivo no celular | Grades 1/2 colunas | E: 3 tamanhos de tela |
| Instalável, ícone próprio, tela cheia | Manifest (`vite.config.ts`): `display: fullscreen`, ícones any/maskable/monochrome | M |
| Splash com brasão | Splash nativa (manifest) + splash interna (`App.tsx`) | E (capturas), M |
| Barra inferior; abre no Dashboard | `App.tsx` (`BarraInferior`, rota `/`) | E: navega pelas cinco abas |
| Sem login, sem sincronização, sem conta | Inexistente; dados em IndexedDB | Auditoria |
| Armazenamento local, riscos informados | `infra/banco.ts`; Relatórios › Dados explica riscos | E: backup |

## Seções 5–8: Dashboard, calendário, missão, integridade

| Requisito | Implementação | Teste |
|---|---|---|
| % diário, missões do dia, situação física/intelectual | `telas/Dashboard.tsx`, `dominio/metricas.ts` | U: % do dia · E: execução |
| Metas diárias (8 h) | Medidor de 8 segmentos | E |
| Consistência e sequência 100% | `sequencias()` | U: sequência com descanso |
| Calendário mensal, cores por categoria/estado | `telas/Consulta.tsx` (`Calendario`) | E (capturas) |
| Consulta antecipada, sem execução futura | `estados.ts` (`podeIniciar`, `podeGravar`) + interface sem botões | U · E: atividade futura |
| Execução só na data | Barreira dupla (interface + `Servico`) | U · E: rota direta bloqueada |
| Iniciar/encerrar sessão, tempo automático | `Servico.iniciar/encerrarSessao`, `dominio/sessao.ts` | U · E |
| Resultados quantitativos por tipo | `componentes/FormResultado.tsx` | E: estudo, corrida |
| Planejado × realizado | Cópia do planejado no registro; `Comparacao` | E: revisão |
| Encerramento automático, sem transferir pendências | `dominio/encerramento.ts`, `Servico.encerrarDias` | U: 1, 3 e 30 dias |
| Registros imutáveis; aviso antes de salvar | Sem operação de alteração; índice único `&atividadeId`; aviso na revisão | U: duplicado recusado · E |
| Histórico de missões não realizadas | Relatórios › Histórico | E |

## Seções 9–11: físico, intelectual, relatórios

| Requisito | Implementação | Teste |
|---|---|---|
| Físico: corrida, força, velocidade, pliometria | Tipos em `dominio/tipos.ts`; aba Físico | U · E |
| Não inventar prescrição | App mostra "Plano anual não carregado"; plano fictício só em testes | Auditoria |
| Intelectual: blocos ≤ 2 h, 8 h líquidas | Compilador recusa bloco > 2 h; soma de tempo líquido | U |
| Aulas, mentorias, individual, questões, revisões | Tipo do bloco informado no registro (A2) | E |
| Horas, questões, acertos, evolução | Aba Intelectual, Relatórios › Evolução | E |
| Gráficos semanal/mensal/anual | `componentes/Graficos.tsx`, Relatórios › Evolução | E |
| After Action Report | Relatórios › Dia | E |
| Revisão mensal planejado × realizado | Relatórios › Mês (metas mensais do plano) | E |

## Seção 12: não implementado de propósito

| Item proibido | Situação |
|---|---|
| XP, níveis, patentes, recompensas | Ausente |
| Notificações/lembretes | Ausente (sem permissão de notificação) |
| Login, cadastro, pareamento, sincronização | Ausente |
| Tela de configurações de metas/horários/plano | Ausente (backup fica em Relatórios › Dados — A4) |
| Edição de registros | Ausente (sem função de alteração; índice único) |
| Perfil com peso/medidas, gestão por disciplina, biblioteca | Ausente |
| Revisão semanal dedicada, contagem regressiva, exportação | Ausente ("dia X de 365" não exibido — B12) |

## Decisões aprovadas

| Decisão | Implementação | Teste |
|---|---|---|
| D1 backup JSON com integridade, restauração só em app vazio | `dominio/integridade.ts`, `Servico.restaurar` | U · E: adulterado recusado |
| D2 pausa; bruto e líquido | `dominio/sessao.ts` | U · E |
| D3 hora pelo servidor; bloqueio se divergir/sem conexão | `infra/hora.ts` (âncora monotônica) | E: relógio adiantado, sem conexão |
| D4 tolerância até 02h00 | `limiteTolerancia`, `podeGravar` | U |
| D5 GitHub Pages | Workflow de publicação | M |
| D6 descanso fora do % e da sequência | `missoesDoDia`, `sequencias` | U |
| D7 blocos planejados; meta 8 h | Compilador + medidor | U |
| D8 histórico a partir do 1º dia de uso | `garantirInicioUso`, `calcularEncerramento` | U |
| D9 "último backup há N dias" | Dashboard › Consistência | E (capturas) |
| D10 card informativo "Suplementação diária" | `dominio/suplementacao.ts`, `componentes/SuplementacaoCard.tsx`, Dashboard | U (`suplementacao.test.ts`) · E: Dashboard |
| A1 corrida: resultados digitados do relógio | Formulário de corrida | E |
| A3 passado do plano imutável; nova versão | Compilador | U |
| A5 alertas de valores fora do comum | `dominio/validacao.ts` | U · E |
| A6 bloco extra de estudo | `Servico.iniciarExtra` | U |
| B1 parcial = concluída | Status binário | U |
| B2 duração manual no mesmo dia | `Servico.salvar` | U · E |
| B3 uma sessão por vez | `podeIniciar` | U |
| B8 1RM estimado (Epley, 1–10 reps) | `e1rm()` | U |
| B11 ciclo encerrado | Dashboard após o fim | Auditoria |

## Pendente de verificação manual (M) no tablet real
Instalação pelo Chrome, ícone, splash nativa, tela cheia, giro de tela, persistência após
reiniciar o aparelho, concessão de armazenamento persistente, desempenho.
