# HARD TO KILL — Plano Técnico (Etapa 2)

Status: **APROVADO pelo usuário em 11/12/2026 (D1–D9 conforme recomendação).**
Data: 11/12/2026
Fonte de requisitos: `HARD_TO_KILL_requisitos_v2` (documento consolidado).
Equipe ativa: 15.2 Arquitetura e Funcionalidade + especialista PWA/Android (15.7).
Formato: as quatro perspectivas abaixo são apresentadas explicitamente pelo coordenador;
não foram executadas como agentes independentes.

---

## 1. Análise por especialista

### 1.1 Arquiteto de software
- Aplicação web estática (PWA), **sem servidor de aplicação e sem banco remoto**.
  Hospedagem só serve arquivos; todos os dados ficam no tablet.
- Stack proposta: **TypeScript + React + Vite**, `vite-plugin-pwa` (manifest + service
  worker), **Dexie** (camada sobre IndexedDB). Justificativa: ecossistema maduro, fácil
  manutenção em sessões futuras, build estático pequeno, custo zero.
- Alternativa considerada: JavaScript puro sem framework (menor, porém mais código
  manual para estados e telas) e Svelte (mais enxuto, menos difundido). Rejeitadas por
  custo de manutenção.
- Hospedagem: **GitHub Pages** via GitHub Actions (repositório já é público, gratuito,
  sem nova conta). Alternativa: Netlify (plano gratuito; conector já disponível).
- Planejamento anual **empacotado no build** como arquivos de dados versionados no
  repositório, validados por esquema. Alterar o plano exige nova publicação —
  deliberada e rastreável no git, coerente com "plano previamente estabelecido" e
  "sem área de configurações".

### 1.2 Desenvolvedor frontend
- Barra inferior com 5 abas: **Dashboard · Físico · Intelectual · Calendário · Relatórios**.
- Abertura sempre no Dashboard. Splash interno com brasão após a splash nativa.
- Layout prioritário tablet (paisagem e retrato), com quebra para celular.
- Gráficos com biblioteca leve (uPlot ou SVG próprio) — sem dependências pesadas.
- Tema exclusivamente escuro; textos em português; datas no formato brasileiro.

### 1.3 Especialista em dados e persistência
Modelo de dados (conceitual):

| Entidade | Origem | Mutável? | Conteúdo |
|---|---|---|---|
| Atividade planejada | Plano no build | Não (só leitura) | id, data, categoria (físico / intelectual / descanso), tipo (musculação, corrida, velocidade, pliometria, aula, mentoria, estudo individual, questões, revisão…), horário, duração prevista, orientações, métricas previstas |
| Sessão em andamento | Dispositivo | Sim, até encerrar | id da atividade, instantes de início/pausas/retomadas |
| Registro | Dispositivo | **Não — somente inclusão** | id da atividade, data, status (concluída / não realizada), tempo bruto e líquido, métricas realizadas, **cópia do planejado**, carimbo de tempo, versão do plano, hash encadeado |

- Registros são *append-only*: a aplicação não possui nenhuma operação de alterar ou
  apagar registro.
- Cada registro guarda uma cópia do que estava planejado, para que a comparação
  planejado × realizado permaneça correta mesmo que o plano seja republicado.
- **Hash encadeado** (cada registro inclui o hash do anterior): permite detectar
  adulteração ou corrupção do histórico.
- Relatórios, percentuais e sequências são **calculados** a partir dos registros; não
  são armazenados separadamente (evita inconsistência).
- Solicitar `navigator.storage.persist()` e exibir o resultado ao usuário.

### 1.4 Engenheiro de QA
- Testes automatizados de lógica (Vitest): datas, bloqueio de futuro, encerramento
  diário, percentuais, sequência, dias sem abrir o app, virada de mês/ano.
- Testes de ponta a ponta (Playwright) em viewports de tablet e celular: navegação,
  cronômetro, salvamento, persistência após recarregar, relatórios.
- Teste manual obrigatório no tablet real: instalação, ícone, splash, tela cheia,
  persistência após fechar o app e reiniciar o aparelho.

### 1.5 Especialista PWA/Android (apoio 15.7)
- **Instalação**: Chrome no Android instala a PWA como WebAPK (ícone próprio na tela
  inicial, aparece como aplicativo). Requer HTTPS, manifest e ícones 192 e 512 px.
- **Tela cheia**: `display: "fullscreen"` oculta barra de endereço e barra de status;
  `standalone` oculta só a barra de endereço. Proposta: `fullscreen` com fallback
  `standalone`. Confirmar no tablet real.
- **Splash screen — limitação real**: a splash nativa do Android é gerada
  automaticamente (ícone + cor de fundo + nome); **não é possível desenhar uma splash
  totalmente personalizada**. Solução: splash nativa com o brasão sobre fundo preto,
  seguida de uma splash interna breve com o brasão completo.
- **Navegador**: usar **Chrome**. Samsung Internet e outros navegadores têm suporte
  diferente (há relatos de `persist()` sempre negado em PWA do Samsung Internet).
- **Persistência**: o Chrome decide sozinho, sem perguntar, se concede armazenamento
  persistente; instalação é um dos fatores, mas **não há garantia documentada**.
  Mesmo concedido, os dados **serão apagados** se o usuário limpar os dados do Chrome,
  limpar dados do site, redefinir o aparelho ou trocar de tablet.

---

## 2. Revisão cruzada — conflitos identificados

| # | Conflito | Posição | Resolução proposta |
|---|---|---|---|
| C1 | Backup × "sem exportação de relatórios" (seç. 12) × imutabilidade | Dados: sem backup o risco de perda é alto. Integridade: restaurar um arquivo permitiria editar registros fora do app. | Backup manual de **dados brutos** (não é relatório), arquivo JSON com hash encadeado. Restauração **somente em app vazio** e **rejeitada se o hash não conferir**. → **Requer aprovação (D1).** |
| C2 | "Tempo decorrido entre início e encerramento" × "tempo líquido" de estudo | Produto: estudo exige tempo líquido. | Cronômetro com **pausa**; registrar tempo bruto e líquido. → **Requer aprovação (D2).** |
| C3 | Relógio do aparelho pode ser adiantado para liberar dias futuros | QA: burla o bloqueio. | Como o app pode depender de internet, conferir a hora com o cabeçalho `Date` do servidor de hospedagem; se divergir mais que alguns minutos ou não houver conexão, **bloquear registro** (consulta continua livre). → **Requer aprovação (D3).** |
| C4 | Encerramento diário sem processo em segundo plano | Lógica: PWA não roda em background. | Encerramento **ao abrir o app**: todo dia passado com atividades sem registro gera registros "não realizada" com a data original. Resultado idêntico ao encerramento à meia-noite. |
| C5 | Sessão iniciada antes da meia-noite e encerrada depois | Regras: ambiguidade. | → **Requer decisão (D4).** |
| C6 | Plano no repositório público | Privacidade: metas e cargas ficariam visíveis publicamente. | Baixo risco (sem dados pessoais identificáveis, sem registros). Alternativa: repositório privado + Netlify. → **Requer decisão (D5).** |

---

## 3. Recomendação integrada

1. PWA estática: TypeScript + React + Vite + vite-plugin-pwa + Dexie (IndexedDB).
2. Hospedagem gratuita (GitHub Pages ou Netlify), HTTPS.
3. Plano anual em arquivos de dados versionados, validados no build; só leitura no app.
4. Registros append-only com cópia do planejado e hash encadeado; nenhuma edição.
5. Encerramento diário executado ao abrir o app; dias perdidos preservados no histórico.
6. Bloqueio de futuro em todas as camadas: interface (botões ausentes) + regra de
   gravação (recusa registro com data diferente de "hoje").
7. Fuso horário fixo: **America/Sao_Paulo** (confirmar).
8. Backup manual por arquivo, conforme D1.
9. Uso exclusivo no **Chrome** do Android.

## 4. Decisões do usuário — TODAS APROVADAS conforme a coluna "Recomendação" (11/12/2026)

| Id | Pergunta | Recomendação |
|---|---|---|
| D1 | Aprovar backup manual (arquivo JSON) com restauração só em app vazio e verificação de integridade? | Sim — é a única proteção contra perda sem custo e sem conta. |
| D2 | Aprovar cronômetro com pausa (tempo bruto + líquido)? | Sim, para todas as atividades. |
| D3 | Aprovar verificação de hora pela internet, bloqueando registro se não conferir? | Sim. |
| D4 | Sessão que atravessa a meia-noite: pertence ao dia em que começou e pode ser salva após 00h00, ou o dia fecha às 23h59 sem exceção? | Pertence ao dia de início, com tolerância até 02h00 apenas para encerrar sessão já iniciada. |
| D5 | Plano em repositório público (GitHub Pages) ou privado (Netlify)? | Público é aceitável; privado se preferir sigilo das metas. |
| D6 | Dias de descanso contam no percentual e na sequência? | Não contam como missão; dia só de descanso não quebra nem soma à sequência. |
| D7 | Meta de 8 h: atividades planejadas em blocos fixos (com horários) ou meta diária em que você registra blocos livremente? | Blocos planejados no plano; meta de 8 h exibida como soma do tempo líquido. Depende da lacuna 5. |
| D8 | O que fazer com o período entre 11/12/2026 e o primeiro dia de uso do app? | Histórico começa no primeiro dia com plano carregado; dias anteriores não aparecem como "não realizados". |
| D9 | Indicador "último backup há N dias" no Dashboard (não é notificação)? | Sim, discreto. |

## 5. Riscos residuais (informados conforme seç. 3)

- **Perda de dados**: limpeza do Chrome, redefinição ou troca do tablet apagam tudo
  que não estiver em backup.
- **Imutabilidade é garantida pelo app, não pelo aparelho**: quem tiver acesso técnico
  (ferramentas de desenvolvedor) pode alterar o armazenamento; o hash encadeado
  **detecta**, mas não impede.
- **Dependência da hospedagem**: se o serviço ficar fora do ar, o app pode não abrir
  (funcionamento offline não é requisito). O service worker tende a manter o app
  abrindo, mas isso não é garantido.
- **Splash personalizada limitada** pelo Android (ver 1.5).
- **Modelo do tablet desconhecido**: limitações específicas só serão confirmadas no teste real.

## 6. Critérios de aceite da arquitetura

- [ ] Instala pelo Chrome com ícone próprio e abre sem barra de endereço.
- [ ] Abre no Dashboard após splash com brasão.
- [ ] Dados persistem após fechar o app, encerrar o Chrome e reiniciar o tablet.
- [ ] Nenhuma tela permite editar ou excluir registro salvo.
- [ ] Nenhuma ação de execução disponível para data futura, inclusive com relógio alterado (se D3 aprovada).
- [ ] Ao abrir após N dias sem uso, os dias perdidos aparecem como "não realizados" com a data correta.
- [ ] Relatórios recalculados batem com testes de totais, percentuais e sequência.
- [ ] Backup e restauração funcionam e restauração adulterada é recusada (se D1 aprovada).
- [ ] Nenhuma funcionalidade da seção 12 presente.

## 7. Próximas etapas

1. ~~Usuário responde D1–D9~~ (aprovado). Pendente: modelo do tablet.
2. Etapa 3: estrutura do projeto + `CLAUDE.md` com requisitos e decisões aprovadas.
3. Em paralelo e fora do software: equipe 15.4 aguarda dados físicos (lacunas 1–4) e
   equipe 15.5 aguarda horários (lacuna 5).

## Fontes consultadas
- web.dev — Persistent storage: https://web.dev/articles/persistent-storage
- web.dev — Add a web app manifest: https://web.dev/articles/add-manifest
- Chrome Lighthouse — splash screen: https://developer.chrome.com/docs/lighthouse/pwa/splash-screen
- Samsung Developer Forum — persist() em PWA no Samsung Internet: https://forum.developer.samsung.com/t/how-to-activate-persistent-storage-on-pwa-using-samsung-internet/29949
