# HARD TO KILL — Análise de Requisitos (Passo 3)

Status: **APROVADO em 11/12/2026 — propostas A1–B12 aceitas integralmente.** Dados [INFO] ainda pendentes.
Base: `docs/REQUISITOS_v2.txt` + decisões D1–D9 já aprovadas (`PLANO_TECNICO_ETAPA2.md`).
Equipes consultadas (perspectivas apresentadas pelo coordenador, sem agentes independentes):
15.3 Dashboard/Missões/Calendário (produto, interação, lógica, QA de regras),
15.2 Arquitetura (dados e persistência), 15.5 Intelectual, 15.6 Relatórios.

Legenda: **[DECIDIR]** = precisa da sua resposta · **[INFO]** = só precisa de dados seus ·
**[OK]** = já resolvido.

---

## A. Contradições e tensões entre requisitos

### A1. Corrida às 05h30 × cronômetro no tablet  **[DECIDIR]**
Seç. 7 pede que o tempo seja registrado automaticamente entre iniciar e encerrar a sessão.
Mas é improvável que você corra carregando o tablet. Se o cronômetro do tablet medir a
corrida, o tempo registrado será falso (inclui deslocamento, aquecimento etc.).
**Proposta:** para atividades realizadas longe do tablet (corrida, velocidade, pliometria),
o cronômetro mede a **sessão** (do início ao fim do treino) e os **resultados** (distância,
tempo da corrida, ritmo) são digitados a partir do relógio/celular de corrida. Para
musculação e estudo, o cronômetro do tablet vale normalmente.

### A2. Plano anual fixo × agenda do curso que muda  **[DECIDIR]**
Seç. 1/8 exigem planejamento definido para o ano inteiro. Mas horários de aulas e mentorias
do curso preparatório normalmente variam ao longo do ano e não são conhecidos hoje.
**Proposta:** o plano intelectual define **blocos de estudo** (horário e duração, até 2 h).
No momento do registro, você informa **o que o bloco foi**: aula, mentoria, estudo
individual, questões ou revisão. O plano continua fixo; o tipo é dado de execução.

### A3. Planejamento imutável × imprevistos do ano (lesão, doença, mudança do curso)  **[DECIDIR]**
O app nunca altera o plano sozinho (correto). Mas em 12 meses é provável que o plano precise
de revisão humana (ex.: lesão exige remover sprints).
**Proposta:** revisão do plano só por **nova versão publicada**, decidida por você, que
afeta **apenas datas futuras**. Passado e registros nunca mudam. Cada versão fica
registrada com data e motivo. Não há tela para isso no app (respeita seç. 12).

### A4. Backup (D1) × "sem área de configurações" (seç. 12)  **[DECIDIR]**
O backup precisa de um lugar na interface, mas não pode haver tela de configurações.
**Proposta:** botões "Gerar backup" e "Restaurar" dentro da aba **Relatórios/Histórico**,
numa seção "Dados". Não altera metas, horários nem plano — não é configuração.

### A5. Imutabilidade × erro de digitação  **[OK com reforço]**
Já previsto: aviso antes de salvar. **Reforço proposto:** tela de revisão mostrando
planejado × digitado lado a lado, e destaque de valores fora do comum
(ex.: 50 km numa corrida planejada de 5 km) antes da confirmação. Não bloqueia; só alerta.

### A6. "Pelo menos 8 h" × blocos planejados  **[DECIDIR]**
Se você estudar além dos blocos planejados, onde registrar?
**Proposta:** permitir **bloco extra de estudo** (só intelectual), que soma horas,
questões e acertos, mas **não** entra no percentual de missões (que mede o planejado).
Não haverá atividade física extra.

---

## B. Lacunas de comportamento (o documento não define)

### B1. Conclusão parcial  **[DECIDIR] — impacta todos os percentuais**
Se você corre 3 km de 5 km planejados, a missão está "concluída" ou "não realizada"?
O documento só prevê dois estados.
**Proposta:** "concluída" = executada e registrada, mesmo abaixo do plano; o déficit
aparece na comparação planejado × realizado. "Não realizada" = nada registrado no dia.
Sem terceiro estado (mantém simplicidade).

### B2. Esqueceu de iniciar o cronômetro  **[DECIDIR]**
**Proposta:** permitir informar a duração manualmente, com o registro marcado como
"tempo manual" no histórico. Só no mesmo dia.

### B3. Sessões simultâneas  **[DECIDIR]**
**Proposta:** apenas uma sessão ativa por vez.

### B4. Fluxo de salvamento  **[DECIDIR]**
**Proposta:** um único salvamento final por atividade (encerrar → preencher resultados →
revisar → confirmar). Nada é gravado de forma definitiva antes disso. Sessão em andamento
fica guardada (sobrevive a fechar o app) até ser salva ou o dia encerrar.

### B5. Horário de execução diferente do planejado  **[OK — proposta]**
Horários são orientação. Pode executar a atividade em qualquer hora **do mesmo dia**.

### B6. Metas diárias do Dashboard  **[INFO]**
Seç. 5 pede "metas diárias e progresso". A única meta diária definida é 8 h de estudo.
Há outras metas diárias? Se não houver, o Dashboard mostra: % do dia, 8 h de estudo e
missões físicas.

### B7. "Indicadores objetivos de desempenho" no Dashboard  **[DECIDIR]**
Não especificados. **Proposta (enxuta):** horas líquidas do dia, questões e % de acertos do
dia, sequência de dias 100%, % de conclusão dos últimos 30 dias.

### B8. Métricas de força  **[DECIDIR]**
Para acompanhar as metas de 1RM sem testar máximo toda hora, é comum calcular o
**1RM estimado** a partir de carga × repetições (fórmula de Epley/Brzycki).
**Proposta:** mostrar 1RM estimado como **indicador** nos relatórios, rotulado como
estimativa; nunca usado para alterar o plano. A equipe física confirma a fórmula.

### B9. Revisão mensal precisa de metas mensais  **[INFO]**
Seç. 11 pede comparar metas planejadas × resultados mensais. Logo, o **plano anual precisa
conter metas mensais** (ex.: volume de corrida, horas de estudo). Isso vai no formato do
plano (passo 4) e depende da equipe física/intelectual.

### B10. Conteúdo das abas Físico e Intelectual  **[DECIDIR]**
A missão diária é acessada pelo Dashboard. **Proposta:**
- **Físico:** metas (5 km, 10 km, 1RMs), evolução de corrida e força, próximas sessões.
- **Intelectual:** horas (dia/mês/ano), questões e acertos, evolução, próximos blocos.
Ambas somente leitura; execução sempre na missão diária.

### B11. Fim do ciclo (11/12/2027)  **[DECIDIR]**
**Proposta:** após o último dia, o app entra em modo "ciclo encerrado" (só consulta e
relatórios). Novo ciclo exige novo plano publicado. Sem contagem regressiva (seç. 12).

### B12. Indicador "dia X de 365"  **[DECIDIR]**
Pode ser lido como contagem regressiva (proibida). **Proposta:** não exibir.

---

## C. Lacunas de dados (já conhecidas — seç. 14)
| # | Lacuna | Situação |
|---|---|---|
| 1 | Meta do terra 175 ou 200 kg | **[INFO]** pendente |
| 2 | Supino atual; reavaliação | **[INFO]** pendente |
| 3 | Corrida recente e volume semanal | **[INFO]** pendente |
| 4 | Velocidade/pliometria; **histórico de lesões** | **[INFO]** pendente |
| 5 | Horários de estudo | Reduzida pela proposta A2: só os blocos |
| 6 | Plano anual completo | Depende de 1–5 e da sua programação de musculação |
| 7 | Armazenamento e backup | **[OK]** D1 |
| 8 | Modelo do tablet | **[INFO]** pendente |

**Nova lacuna C9 [INFO]:** sua **programação de musculação já existente** (exercícios,
séries, repetições, cargas/percentuais, progressão). Preciso do formato em que ela existe
hoje (planilha, PDF, texto) para definir como transcrevê-la para o plano do app.

---

## D. Decisões técnicas necessárias para o passo 4
1. **Formato do plano anual** (esquema de dados): atividade, tipos, métricas previstas por
   tipo, metas mensais, versões do plano. Depende de A2, A3, B9, C9.
2. **Modelo de estados** da atividade: prevista → (em sessão) → concluída / não realizada.
   Depende de B1–B4.
3. **Esquema de registro por tipo** (musculação, corrida, velocidade, pliometria, estudo).
4. **Fórmulas** de todos os indicadores: % do dia, dias completos, sequência, horas
   líquidas, % de acertos, 1RM estimado (B8), comparações mensais.
5. **Regras de tempo**: fuso fixo, tolerância de 02h00 (D4), verificação de hora (D3).
6. **Estratégia de testes** para virada de dia, ausência de vários dias e fim de ciclo.
7. **Publicação**: GitHub Pages, fluxo de nova versão do plano (A3).

## E. Riscos registrados
- Plano anual ainda inexistente: o app pode ficar pronto antes do conteúdo (aceitável;
  D8 cobre o início).
- Dependência de internet para registrar (D3): sem conexão no momento, não registra.
- Perda de dados sem backup (D1, D9 mitigam).

---

## Resumo das decisões pedidas
A1, A2, A3, A4, A6, B1, B2, B3, B4, B7, B8, B10, B11, B12 → aprovar a proposta ou ajustar.
Dados pedidos: B6, B9 (via equipes), C1–C4, C8, C9.
