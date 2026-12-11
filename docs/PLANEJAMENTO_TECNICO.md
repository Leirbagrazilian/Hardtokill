# HARD TO KILL — Planejamento Técnico Completo (Passo 4)

Status: **APROVADO pelo usuário em 11/12/2026.** Implementação segue as fases F1–F10.
Data: 11/12/2026
Consolida: `REQUISITOS_v2.txt`, `PLANO_TECNICO_ETAPA2.md` (D1–D9), `ANALISE_REQUISITOS.md` (A1–B12).
Equipe líder: 15.2 Arquitetura. Contribuições: 15.3 (regras), 15.5 (intelectual),
15.6 (métricas), 15.7 (PWA/qualidade). Perspectivas apresentadas pelo coordenador;
não houve agentes independentes.

Sumário: 1 Arquitetura · 2 Tecnologias · 3 Estrutura de pastas · 4 Plano anual (formato) ·
5 Registros e persistência · 6 Estados e regras de tempo · 7 Fórmulas · 8 Telas e fluxos ·
9 Backup e integridade · 10 PWA e publicação · 11 Segurança e privacidade · 12 Testes ·
13 Fases de implementação · 14 Riscos · 15 Entradas pendentes

---

## 1. Arquitetura

Aplicação web estática, instalável (PWA), sem servidor de aplicação. Quatro camadas, com
dependência sempre de cima para baixo:

```
 Interface (telas, componentes)          ← React
     │
 Aplicação (casos de uso: iniciar sessão, salvar registro, encerrar dias, gerar backup)
     │
 Domínio (regras puras: datas, estados, fórmulas, validações)   ← sem React, sem banco
     │
 Infraestrutura (banco local, hora confiável, plano compilado, arquivos de backup)
```

Por que assim: todas as regras críticas (bloqueio de futuro, encerramento, percentuais,
sequência) ficam no **Domínio**, em funções puras testáveis sem navegador. A interface
apenas mostra o que o domínio permite.

**Dupla barreira de integridade:** a interface esconde ações proibidas **e** a camada de
Aplicação recusa qualquer gravação que viole uma regra (data futura, registro duplicado,
hora não verificada). Um defeito na tela não consegue gravar dado inválido.

---

## 2. Tecnologias

| Item | Escolha | Motivo |
|---|---|---|
| Linguagem | TypeScript (modo estrito) | Erros de tipo detectados antes de rodar |
| Interface | React | Ecossistema maduro, manutenção simples em sessões futuras |
| Build | Vite | Rápido, gera site estático |
| PWA | vite-plugin-pwa | Manifest + service worker padronizados |
| Banco local | Dexie (IndexedDB) | API simples, transações, consultas por data |
| Validação | Zod | Valida plano e backup com o mesmo esquema |
| Datas/fuso | date-fns + date-fns-tz | Fuso fixo America/Sao_Paulo |
| Navegação | React Router (modo hash) | Funciona no GitHub Pages sem configuração de servidor; botão voltar do Android funciona |
| Gráficos | uPlot (leve) ou SVG próprio | Decisão final na fase de Relatórios, com a skill de visualização |
| Fontes | @fontsource (empacotadas) | Sem depender de serviço externo |
| Hash | Web Crypto (SHA-256, nativo) | Sem biblioteca extra |
| Testes | Vitest + fake-indexeddb · Playwright | Lógica e ponta a ponta |
| Publicação | GitHub Actions → GitHub Pages | Gratuito |

Todas gratuitas e de código aberto. Nenhum serviço pago, nenhuma conta nova.

---

## 3. Estrutura de pastas (a ser criada na fase F2)

```
/
├─ CLAUDE.md                   memória do projeto
├─ docs/                       requisitos, decisões, identidade, matriz de rastreabilidade
├─ plano/                      PLANO ANUAL (fonte, editado por humanos)
│  ├─ ciclo.json               datas, fuso, versão atual
│  ├─ versoes.json             histórico de versões do plano (data, motivo)
│  ├─ metas.json               metas anuais e mensais
│  ├─ fisico/                  semanas-modelo, fases, sessões de musculação/corrida
│  ├─ intelectual/             blocos de estudo
│  └─ excecoes.json            ajustes por data específica
├─ scripts/
│  └─ compilar-plano           expande o plano-fonte em lista diária e valida (roda no build)
├─ public/                     ícones, manifest (a partir de docs/identidade/final)
├─ src/
│  ├─ dominio/                 datas, estados, encerramento, fórmulas, validações
│  ├─ aplicacao/               casos de uso
│  ├─ infra/                   banco (Dexie), hora confiável, plano compilado, backup
│  ├─ interface/
│  │  ├─ telas/                Dashboard, Missão, Calendário, Físico, Intelectual, Relatórios
│  │  ├─ componentes/          barra inferior, cartões, cronômetro, formulários por tipo
│  │  └─ tema/                 tokens de cor, tipografia, espaçamentos
│  └─ main
└─ testes/
   ├─ unidade/
   ├─ e2e/
   └─ fixtures/                planos FICTÍCIOS só para teste (nunca publicados)
```

---

## 4. Plano anual — formato

### 4.1 Plano-fonte (o que humanos escrevem)
Escrever 365 dias à mão é inviável e sujeito a erro. O plano-fonte é composto de:
- **Fases** (ex.: base, construção, específico) com intervalo de datas.
- **Semanas-modelo** por fase: o que acontece em cada dia da semana (seg = peito, etc.).
- **Sessões** reutilizáveis (ex.: "Peito A", "Intervalado 6×400 m") com o conteúdo detalhado.
- **Blocos de estudo** por dia da semana (horário e duração ≤ 2 h).
- **Exceções** por data (feriado, prova, semana de recuperação, teste de 1RM).
- **Metas** anuais e mensais (B9).

### 4.2 Plano compilado (o que o app lê)
O script `compilar-plano` roda no build e gera a lista diária completa. **O build falha** se:
- alguma data estiver fora do ciclo; dois itens tiverem o mesmo identificador;
- bloco de estudo passar de 2 h; atividades se sobrepuserem no horário;
- uma sessão referenciada não existir; um campo obrigatório faltar;
- uma versão nova alterar qualquer data **passada** (A3).

### 4.3 Atividade planejada (campos)
| Campo | Descrição |
|---|---|
| id | estável: data + identificador da atividade |
| data | AAAA-MM-DD |
| pilar | físico · intelectual · descanso |
| tipo | musculação · corrida · velocidade · pliometria/potência · mobilidade · avaliação · bloco de estudo · descanso |
| titulo, horario, duracaoPrevista | |
| orientacoes | texto (aquecimento, recuperação, cuidados) |
| previsto | conteúdo específico do tipo (abaixo) |
| executadaLongeDoTablet | sim para corrida/velocidade/pliometria (A1) |

Conteúdo previsto por tipo:
- **Musculação:** exercícios em ordem → séries (repetições; carga em kg **ou** % de 1RM **ou** RIR/RPE, conforme sua programação), descanso, observações.
- **Corrida:** modalidade (contínua, longo, intervalado, ritmo, regenerativo, teste), distância e/ou duração, ritmo-alvo ou faixa, estrutura (aquecimento, repetições, recuperação, desaquecimento).
- **Velocidade:** distância (100/200 m), repetições, recuperação, aquecimento obrigatório.
- **Pliometria/potência/isometria:** exercícios, séries, repetições/contatos ou tempo de sustentação.
- **Avaliação:** o que é testado (1RM de um levantamento, 5 km, 10 km) e protocolo.
- **Bloco de estudo:** horário e duração (o tipo — aula, mentoria etc. — é informado no registro, A2).
- **Descanso:** orientações; não é missão (D6).

### 4.4 Versões do plano (A3)
Nova versão = alteração nos arquivos do plano + motivo registrado em `versoes.json` +
publicação. Só datas futuras mudam. Cada registro guarda a versão e uma cópia do planejado.

### 4.5 Sem plano carregado
Enquanto o plano real não existir, o app mostra "Plano anual não carregado" e não
apresenta dados inventados. Planos de exemplo existem só em `testes/fixtures`, marcados
como fictícios, e nunca são publicados.

---

## 5. Registros e persistência

### 5.1 Tabelas do banco local
| Tabela | Regra | Conteúdo |
|---|---|---|
| registros | **somente inclusão** | um registro final por atividade (ou bloco extra) |
| sessaoAtiva | no máximo 1 linha (B3) | atividade, início, pausas, retomadas |
| diasEncerrados | somente inclusão | datas já processadas pelo encerramento |
| meta | chave-valor | data de início de uso (D8), último backup (D9), status de `persist()` |

### 5.2 Registro (campos)
- id, atividadeId (ou "extra"), data, pilar, tipo
- status: **concluída** · **não realizada** (B1)
- origem: execução · encerramento automático · bloco extra (A6)
- versaoPlano + **cópia do planejado**
- sessão: início, fim, pausas, tempo bruto, tempo líquido, **tempoManual** (B2)
- resultados por tipo:
  - musculação: por exercício, séries realizadas (repetições, carga)
  - corrida: distância, tempo da corrida (digitado do relógio — A1); ritmo calculado
  - velocidade: tempo de cada repetição (opcional, se medido), repetições feitas
  - pliometria: séries e repetições/contatos feitos
  - avaliação: resultado do teste
  - estudo: tipo do bloco (aula · mentoria · estudo individual · questões · revisão), tempo líquido, questões, acertos (erros = questões − acertos)
- criadoEm (hora verificada — D3), hashAnterior, hash

### 5.3 Garantias
- Nenhuma função de alterar ou apagar registro existe no código.
- Um registro por atividade: tentativa de segundo registro é recusada.
- Gravação em transação: registro + limpeza da sessão ativa acontecem juntos ou não acontecem.
- `navigator.storage.persist()` solicitado no primeiro salvamento; resultado exibido em Relatórios › Dados.

---

## 6. Estados e regras de tempo

### 6.1 Estados de uma atividade
```
FUTURA ──(chega a data)──► DISPONÍVEL ──iniciar──► EM SESSÃO ⇄ PAUSADA
                               │                        │
                               │                   encerrar → resultados → revisão → confirmar
                               │                        ▼
                               │                   CONCLUÍDA (registro imutável)
                               └──(dia encerra sem registro)──► NÃO REALIZADA (registro imutável)
```
- FUTURA: só consulta. Nenhum botão de execução existe.
- Execução pode ocorrer em qualquer horário **do mesmo dia** (B5).
- Duração manual permitida no mesmo dia, marcada como manual (B2).

### 6.2 Hora confiável (D3)
- Ao abrir, a cada 10 min e **antes de cada gravação**: requisição leve à própria
  hospedagem, leitura do cabeçalho `Date`, cálculo da diferença para o relógio do aparelho.
- Diferença > 5 min ou sem conexão → **gravação e encerramento bloqueados**, consulta livre,
  aviso claro na tela.
- "Hoje" é sempre calculado com a hora verificada, no fuso America/Sao_Paulo.

### 6.3 Encerramento diário (C4, D4, D8)
Executado ao abrir o app e a cada minuto com o app aberto, **somente com hora verificada**:
1. Para cada data desde o início de uso (D8) até ontem, ainda não encerrada:
2. Se houver sessão ativa daquela data e ainda for antes de 02h00 do dia seguinte → aguarda (D4).
3. Caso contrário, toda atividade da data (exceto descanso) sem registro recebe registro
   "não realizada", origem "encerramento automático"; sessão ativa expirada é descartada
   e a atividade fica "não realizada".
4. Data marcada como encerrada.
Resultado idêntico a encerrar à meia-noite, mesmo se o app ficar dias sem ser aberto.

### 6.4 Início de uso (D8) e fim do ciclo (B11)
- Início de uso = primeira abertura com plano carregado. Dias anteriores não geram
  "não realizada".
- Após 11/12/2027: modo "ciclo encerrado" — só consulta e relatórios.

---

## 7. Fórmulas (equipe 15.6)

| Indicador | Fórmula |
|---|---|
| Missões do dia | atividades planejadas da data, **exceto descanso** (D6) e blocos extra (A6) |
| % do dia | concluídas ÷ missões do dia. Dia sem missões = "sem missões" (não 0%, não 100%) |
| Dia completo | % do dia = 100% e ≥ 1 missão |
| Sequência atual | dias completos consecutivos até ontem (+ hoje, se já completo). Dias sem missões são ignorados: não quebram nem somam (D6). Hoje incompleto não quebra até ser encerrado |
| Maior sequência | máximo histórico da regra acima |
| % do período | Σ concluídas ÷ Σ missões (semana, mês, ano, últimos 30 dias) |
| Horas líquidas | Σ tempo líquido dos registros intelectuais, **incluindo extras** |
| Meta diária de estudo | horas líquidas do dia ÷ 8 h |
| % de acertos | Σ acertos ÷ Σ questões |
| Ritmo de corrida | tempo ÷ distância (min/km) |
| Volume de corrida | Σ km por semana/mês |
| Melhor 5 km / 10 km | menor tempo em registros de corrida do tipo **avaliação/teste** da distância |
| 1RM estimado (B8) | Epley: carga × (1 + repetições ÷ 30), só séries de 1–10 repetições; rotulado "estimativa". Fórmula a confirmar pela equipe física |
| Volume de musculação | Σ séries × repetições × carga, por sessão |
| Planejado × realizado | por atividade: duração, distância, volume, questões; por mês: metas mensais × totais |

Todos calculados a partir dos registros, nunca armazenados (sem risco de divergência).

---

## 8. Telas e fluxos

Barra inferior fixa: **Dashboard · Físico · Intelectual · Calendário · Relatórios**.
Alvos de toque ≥ 48 dp. Layout de duas colunas em tablet paisagem; uma coluna em retrato/celular.

### 8.1 Dashboard (abre aqui)
- Data de hoje e % do dia.
- Missões do dia, ordenadas por horário, com estado (disponível, em sessão, concluída).
- Físico: missões físicas do dia e situação.
- Intelectual: horas líquidas / 8 h, questões, % de acertos; botão **"Bloco extra de estudo"** (A6).
- Indicadores (B7): sequência atual, % dos últimos 30 dias.
- Faixa de sessão ativa (se houver), com cronômetro — toque volta à missão.
- Avisos discretos: último backup há N dias (D9); hora não verificada; armazenamento não persistente; integridade.
- Sem contagem regressiva e sem "dia X de 365" (B12).

### 8.2 Missão (atividade de hoje)
1. Plano e orientações.
2. Iniciar → cronômetro (pausar/retomar) → Encerrar. Opção "informar duração manualmente".
3. Formulário de resultados do tipo (campos pré-preenchidos com o planejado para agilizar,
   sempre editáveis antes de salvar).
4. **Revisão:** planejado × realizado lado a lado; alertas de valores fora do comum (A5);
   aviso: "Após confirmar, este registro não poderá ser alterado."
5. Confirmar → registro imutável → volta ao Dashboard.

### 8.3 Detalhe somente leitura
Para datas futuras (plano) e passadas (plano + registro). Nenhum botão de execução.

### 8.4 Calendário
Mês a mês, limitado ao ciclo. Marcadores: vermelho físico, dourado intelectual, cinza
descanso, verde concluída; "não realizada" com marcador próprio (vermelho vazado).
Toque no dia → lista de atividades → detalhe somente leitura (ou missão, se for hoje).

### 8.5 Físico (B10)
Metas (5 km < 20 min, 10 km, 1RMs), evolução de corrida (volume, ritmo, testes),
evolução de força (1RM estimado por levantamento), próximas sessões. Somente leitura.

### 8.6 Intelectual (B10)
Horas dia/mês/ano, distribuição por tipo de bloco, questões e % de acertos, evolução,
próximos blocos. Somente leitura.

### 8.7 Relatórios
- **After Action Report** do dia (hoje parcial; dias passados finais): programado,
  concluído, não realizado, tempo, resultados, % do dia.
- **Revisão mensal:** metas mensais × resultados.
- **Evolução:** gráficos semanais, mensais e anuais.
- **Histórico:** lista de dias com %, missões não realizadas.
- **Dados:** gerar backup, restaurar (só app vazio), status de persistência, versão do
  plano, verificação de integridade (A4).

---

## 9. Backup e integridade (D1)

- Arquivo `htk-backup-AAAA-MM-DD.json`: formato, versão do app, ciclo, gerado em,
  registros, dias encerrados, metadados, hash final da cadeia.
- Salvo na pasta Downloads do Android.
- Restauração: só com app vazio; recusada se a cadeia de hash não conferir ou se o ciclo for outro.
- Ao abrir, a cadeia é verificada; quebra → aviso em Relatórios › Dados (não bloqueia o uso).
- Limite honesto: o hash **detecta** adulteração, não impede.

---

## 10. PWA e publicação (equipe 15.7)

- Manifest: nome "HARD TO KILL", `display: fullscreen` (fallback `standalone`),
  `background_color/theme_color #0A0A0A`, orientação livre, ícones any/maskable/monochrome.
- Service worker: guarda os arquivos do app (abre mais rápido); **não** é modo offline
  (registro exige hora verificada). Atualização aplicada na próxima abertura, nunca no meio
  de uma sessão.
- Publicação: push no branch principal → GitHub Actions compila (inclui validação do plano)
  → GitHub Pages. Endereço previsto: `leirbagrazilian.github.io/hardtokill/`.
- **Teste de instalação no tablet logo na fase F2** (app vazio), para descobrir cedo
  qualquer limitação do aparelho.

---

## 11. Segurança e privacidade
- Nenhuma requisição a terceiros: sem analytics, sem CDN, fontes empacotadas.
- Política de segurança de conteúdo (CSP) restritiva.
- Registros ficam só no tablet; repositório público contém código e plano (D5 aceito),
  nunca registros.
- Backup é arquivo comum: quem tiver o arquivo vê os dados.

---

## 12. Estratégia de testes

### 12.1 Unidade (Vitest) — prioridade máxima no Domínio
- Datas e fuso; "hoje" com hora verificada; virada de dia; virada de mês/ano.
- Bloqueio de futuro (aplicação recusa mesmo sem interface).
- Encerramento: app fechado por 1, 3 e 30 dias; sessão cruzando meia-noite antes/depois de 02h00; início de uso (D8); fim do ciclo.
- Fórmulas: % do dia, dias sem missão, sequência com descansos, extras fora do %, % de acertos, 1RM estimado.
- Registro duplicado recusado; transação de salvamento.
- Cadeia de hash; backup válido, adulterado, de outro ciclo; restauração em app não vazio recusada.
- Compilador do plano: cada regra de falha da seção 4.2.

### 12.2 Ponta a ponta (Playwright) — tablet paisagem, tablet retrato, celular
- Navegação pelas 5 abas; abre no Dashboard.
- Executar musculação, corrida (resultados digitados) e bloco de estudo; revisão; confirmação.
- Futuro: nenhum botão de execução; detalhe visível.
- Persistência após recarregar e fechar o navegador.
- Sem conexão / relógio adiantado → gravação bloqueada.
- Backup → limpar → restaurar; arquivo adulterado recusado.

### 12.3 Dispositivo real (checklist manual)
Instalação, ícone, splash, tela cheia, giro de tela, persistência após reiniciar o tablet,
desempenho, legibilidade ao ar livre/de manhã.

### 12.4 Matriz de rastreabilidade
`docs/RASTREABILIDADE.md`: cada requisito do documento → onde foi implementado → qual
teste o verifica. Base da auditoria final (Etapa 6).

---

## 13. Fases de implementação (Passo 5 — só após aprovação)

| Fase | Conteúdo | Critério de aceite |
|---|---|---|
| F1 Identidade | Confirmar brasão C; tokens de cor/tipografia | Aprovação do usuário |
| F2 Arquitetura + estrutura | Projeto, pastas, tema, barra inferior vazia, PWA, publicação no Pages | **Instalado no tablet**, abre em tela cheia no Dashboard vazio |
| F3 Plano | Esquema, compilador, validações, plano fictício de teste | Build falha com plano inválido; testes do compilador passam |
| F4 Domínio + dados | Hora confiável, estados, encerramento, registros, hash | Testes de unidade 12.1 passam |
| F5 Dashboard + Missão | Execução completa | Fluxos 8.1–8.2 funcionando; E2E de execução |
| F6 Calendário + detalhe | | Navegação no ciclo; futuro bloqueado |
| F7 Físico + Intelectual | | Indicadores conferidos com valores calculados à mão |
| F8 Relatórios + Dados | AAR, revisão mensal, evolução, backup | Totais conferidos; backup/restauração testados |
| F9 Integração e testes | E2E completo, dispositivo real | Checklists 12.2 e 12.3 |
| F10 Auditoria | Matriz de rastreabilidade, seção 12 dos requisitos | Relatório final: implementado × limitado |
| Paralela | Plano anual real (equipes 15.4 e 15.5) → carregado | Validado por você antes de publicar |

Cada fase termina com: testes passando, commit, e sua revisão antes da próxima.

---

## 14. Riscos
| Risco | Mitigação |
|---|---|
| Perda de dados (limpeza do Chrome, troca de tablet) | Backup manual + indicador D9 + `persist()` |
| Sem internet no momento de registrar | Aviso claro; registro possível ao reconectar no mesmo dia |
| GitHub Pages fora do ar | Service worker mantém o app abrindo; registro aguarda |
| Plano real atrasar | App funciona e é testado com plano fictício; nada fictício é publicado |
| Limitação específica do tablet | Teste de instalação já na F2 |
| Erro de digitação imutável | Revisão lado a lado + alertas (A5) |

## 15. Entradas pendentes (não bloqueiam F1–F9)
- Modelo do tablet (necessário na F2).
- Programação de musculação existente e seu formato (C9).
- Dados físicos: supino, meta do terra, lesões, volume de corrida (C1–C4).
- Horários dos blocos de estudo (C5, simplificado por A2).
- Metas mensais (B9) — produzidas com o plano anual.
