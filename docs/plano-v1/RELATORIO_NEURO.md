# HARD TO KILL: neurocognição e ciência da aprendizagem (relatório)

Arquivos: `gerar.py` (determinístico, valida limites) → `neuro.json`.
Conteúdo: 120 itens de protocolo (5 fases × 6 papéis × 4), 4 notas por bloco, 4 itens da regra de contagem e a rotina diária.
Chaves extras opcionais: `geral_bloco` (3), `registro_por_papel`, `rotina_quinta`, `rotina_domingo`.
O maior item tem 112 caracteres. Dois `gerar.py` seguidos dão o mesmo MD5.

## 1. Lógica: o que muda de I1 a I5
| Fase | Ênfase cognitiva | Por quê |
|---|---|---|
| I1 Organização/diagnóstico | Montar o sistema: caderno de erros, marca de confiança C/D/X e linha de base. Exemplos resolvidos com autoexplicação. Prática por tema recente | O iniciante aprende mais com exemplos do que com problemas abertos (worked example). Medir antes de treinar |
| I2 Fundamentos | Exemplos com lacunas (fading) → problemas inteiros. Elaboração ("por que é verdade?"). Começo da prática mista (1/3 de temas antigos). Revisões espaçadas 1d/1sem/1mês | Transição exemplo → problema. Espaçamento e recuperação |
| I3 Aprofundamento | Problemas completos de nível de prova. Intercalação entre temas e disciplinas. Tempo por questão. Reaprendizagem sucessiva no caderno | Com mais domínio, exemplos passam a atrapalhar (expertise reversal). A intercalação treina escolher o método |
| I4 Especificidade | Formato de prova, triagem, análise das perdas por tipo, estratégia de tempo, reavaliação da ansiedade | Transferência para a prova. Simulado com finalidade diagnóstica |
| I5 Revisão final | Sem conteúdo novo. Erros evitáveis. Caderno inteiro em ciclos. Ensaio do dia de prova. Sono protegido | Consolidação. Evitar interferência e privação de sono na reta final |

Itens fixos em todas as fases:
- Recuperar antes de conferir. Reler não é revisar.
- Marcar C/D/X antes do gabarito. Erro, dúvida ou chute vai ao caderno no mesmo dia.
- Critério de saída do caderno: 3 acertos sem consulta em dias diferentes.
- Na pausa do simulado, não conferir o gabarito.

**Por bloco** (horário): B1 vem 45 min depois do treino matinal, o melhor momento para a tarefa mais exigente.
B3 cai após almoço e musculação, num vale de alerta, e pede início ativo.
B4 termina 1 h antes de deitar e fecha com recuperação de memória do dia.

## 2. Regra única de contagem (resumo)
O app registra 1 missão com 1 tipo: Aula, Mentoria, Estudo individual, Questões ou Revisão.
O cronômetro tem pausa e existe o bloco extra.
- 1 bloco = 1 registro. O tipo é o predominante no tempo líquido. Teto de 120 min líquidos.
- Pausa o cronômetro qualquer saída da tarefa. Pensar e corrigir contam como estudo.
- Questões do bloco entram no próprio bloco, só depois de corrigidas, e nunca em dois registros.
- Estudo fora da grade só como bloco extra.
- Simulado: o app **não tem tipo "Simulado"**. Proponho registrar como Questões, com cada bloco lançando as questões da sua metade (ver `registro_por_papel`).

Atenção à aritmética: a grade tem janelas de exatamente 120 min com 15 min entre blocos.
Para fechar 120 min líquidos com 2 micro-pausas, cada bloco termina cerca de 8 min depois e consome o intervalo seguinte.
Cabe, mas sem folga. Em dias com interrupções, o mais realista é 105 a 115 min por bloco, ou seja, 7 h 00 a 7 h 40 no dia.

## 3. Evidências usadas
- **Prática de recuperação (testing effect)**: utilidade "alta" na revisão de Dunlosky et al. 2013 ([PMID 26173288](https://pubmed.ncbi.nlm.nih.gov/26173288/)). Roediger & Karpicke 2006 ([16507066](https://pubmed.ncbi.nlm.nih.gov/16507066/)). Meta-análise de Rowland 2014 ([25150680](https://pubmed.ncbi.nlm.nih.gov/25150680/)).
  Ressalva: o efeito diminui em material de alta interatividade (van Gog & Sweller 2015, Educ Psychol Rev 27:247). Por isso, em I1–I2 os exemplos resolvidos vêm antes dos problemas abertos.
- **Espaçamento**: Cepeda 2006 ([16719566](https://pubmed.ncbi.nlm.nih.gov/16719566/)). Cepeda 2008 ([19076480](https://pubmed.ncbi.nlm.nih.gov/19076480/)) mostra que o intervalo ótimo cresce com o horizonte de retenção, que aqui é de meses.
  A meta-análise de Latimier, Peyre & Ramus 2021 ([Educ Psychol Rev](https://link.springer.com/10.1007/s10648-020-09572-8)) encontrou g = 0,74 para recuperação espaçada contra concentrada.
  O mesmo estudo **não encontrou vantagem do esquema expansivo sobre o uniforme** (g = 0,03); ver também Karpicke & Roediger 2007 ([17576148](https://pubmed.ncbi.nlm.nih.gov/17576148/)).
  O esquema 1d/1sem/1mês/mensal foi escolhido por praticidade e pelo horizonte longo, não por superioridade da expansão.
- **Reaprendizagem sucessiva** (recuperar até acertar, em várias sessões espaçadas): Rawson, Dunlosky & Sciartelli 2013, Educ Psychol Rev 25:523. É a base do critério "3 acertos em dias diferentes".
- **Intercalação**: meta-análise de Brunmair & Richter 2019 ([31556629](https://pubmed.ncbi.nlm.nih.gov/31556629/)), com efeito positivo em matemática e ausente em parte dos materiais.
  Física universitária: Samani & Pan 2021 ([34772951](https://pubmed.ncbi.nlm.nih.gov/34772951/)). Matemática em sala de aula: Rohrer, Dedrick & Stershic 2015 (J Educ Psychol 107:900).
- **Autoexplicação e elaboração**: Bisra et al. 2018 ([Educ Psychol Rev](https://doi.org/10.1007/s10648-018-9434-x)), meta-análise de 64 estudos com g ≈ 0,55. Dunlosky 2013 classifica ambas como utilidade moderada.
- **Exemplos resolvidos → exemplos com lacunas**: Renkl & Atkinson 2003 (Educ Psychol 38:15). Expertise reversal: Kalyuga et al. 2003 (Educ Psychol 38:23).
- **Erros e feedback**: Metcalfe 2017 ([27648988](https://pubmed.ncbi.nlm.nih.gov/27648988/)) mostra que o erro seguido de correção ajuda a aprender.
  Butler, Karpicke & Roediger 2008 ([18605878](https://pubmed.ncbi.nlm.nih.gov/18605878/)) mostra que feedback em acertos de baixa confiança melhora a retenção. Daí a marca C/D/X e a regra de tratar acertos D/X como erros.
- **Perguntas prévias e testes durante a aula**: Carpenter & Toftness 2017 (J Appl Res Mem Cogn 6:104) testaram perguntas prévias em vídeo.
  Szpunar et al. 2013 ([23576743](https://pubmed.ncbi.nlm.nih.gov/23576743/)) mostraram que testes intercalados reduzem a divagação e melhoram o aprendizado de videoaulas.
- **Velocidade de videoaula**: Murphy et al. 2022 ([PDF](https://castel.psych.ucla.edu/wp-content/uploads/sites/111/2022/03/Applied-Cognitive-Psychology-2021-Murphy-Learning-in-double-time-The-effect-of-lecture-video-speed-on-immediate-and.pdf)) viram perda pequena até cerca de 2x.
  Adotei o teto conservador de 1,5x para conteúdo novo e difícil.
- **Pausas e celular**:
  - Micro-pausas aumentam vigor e reduzem fadiga, mas o ganho de desempenho em tarefa cognitiva exigente é incerto (Albulescu 2022, [36044424](https://pubmed.ncbi.nlm.nih.gov/36044424/)).
  - Pausas sistemáticas, como no Pomodoro, dão produtividade igual às autorreguladas com menos fadiga (Biwer 2023, [36859717](https://pubmed.ncbi.nlm.nih.gov/36859717/)).
  - Notificações prejudicam a atenção mesmo sem serem atendidas (Stothart 2015, [26121498](https://pubmed.ncbi.nlm.nih.gov/26121498/)).
  - O efeito da "mera presença" do celular (Ward 2017) teve replicação falha ([36007374](https://pubmed.ncbi.nlm.nih.gov/36007374/)). A regra "fora da vista" vale pelas interrupções, não por esse efeito.
- **Sono**: o sono consolida a memória (Rasch & Born 2013, [23589831](https://pubmed.ncbi.nlm.nih.gov/23589831/)).
  Dormir pouco depois de aprender ajuda: Gais 2006 ([16741280](https://pubmed.ncbi.nlm.nih.gov/16741280/)), Payne 2012 ([22457736](https://pubmed.ncbi.nlm.nih.gov/22457736/)). Reaprender intercalando sono: Mazza 2016 ([27530500](https://pubmed.ncbi.nlm.nih.gov/27530500/)).
  Restringir o sono a 6 h por 2 semanas gera déficit equivalente a 1–2 noites sem dormir, sem que a pessoa perceba (Van Dongen 2003, [12683469](https://pubmed.ncbi.nlm.nih.gov/12683469/)).
  Recomendação NSF: 8–10 h até 17 anos e 7–9 h de 18 a 25 anos (Hirshkowitz 2015, [29073412](https://pubmed.ncbi.nlm.nih.gov/29073412/)).
  Luz de tela à noite atrasa o sono (Chang 2015, [25535358](https://pubmed.ncbi.nlm.nih.gov/25535358/)).
- **Exercício matinal**: o efeito agudo pós-exercício sobre a cognição é pequeno e positivo, e um pouco maior após um intervalo. Durante o esforço, ou logo após esforço muito intenso, pode haver queda transitória (Chang 2012, [22480735](https://pubmed.ncbi.nlm.nih.gov/22480735/); Lambourne & Tomporowski 2010, [20381468](https://pubmed.ncbi.nlm.nih.gov/20381468/)).
  Isso sustenta colocar no B1, 45 min depois do treino, a tarefa mais exigente.
- **Cafeína** (sem dose): melhora vigilância e atenção (McLellan 2016, [27612937](https://pubmed.ncbi.nlm.nih.gov/27612937/)).
  A meta-análise de Gardiner 2023 ([36870101](https://pubmed.ncbi.nlm.nih.gov/36870101/)) encontrou redução média de 45 min no sono total. Ela recomenda café pelo menos 8,8 h antes de deitar e pré-treino pelo menos 13,2 h antes; ver também Drake 2013 ([24235903](https://pubmed.ncbi.nlm.nih.gov/24235903/)).
  Com deitar às 20:45, isso dá **café até ~12h** e **nenhum pré-treino com cafeína antes da musculação das 13:15**.
- **Fadiga cognitiva**: trabalho cognitivo difícil por cerca de 6 h acumula glutamato no córtex pré-frontal lateral e desloca escolhas para opções de menor esforço (Wiehler 2022, [35961314](https://pubmed.ncbi.nlm.nih.gov/35961314/)).
  A "depleção do ego" não replicou em estudo multicêntrico (Hagger 2016, [27474142](https://pubmed.ncbi.nlm.nih.gov/27474142/)). A fadiga é real, mas não é um "tanque de força de vontade".
- **Ansiedade de prova**: reinterpretar a ativação como útil melhorou o desempenho no GRE de matemática (Jamieson 2010, [20161454](https://pubmed.ncbi.nlm.nih.gov/20161454/)).
  A escrita expressiva antes da prova (Ramirez & Beilock 2011, [21233387](https://pubmed.ncbi.nlm.nih.gov/21233387/)) tem replicações mistas e **não foi incluída**.

### "Hacks chineses" e culturas de exame: o que foi aproveitado
- **错题本 (caderno de erros)**: não achei ensaio controlado do caderno em si. Um estudo pequeno de análise de erros em matemática deu ganho só no pós-teste tardio (Rushton 2018, [link](https://link.springer.com/10.1186/s40928-018-0009-y)).
  Adotei uma versão com base indireta forte: correção com feedback (Metcalfe), refazer sem consulta (recuperação), datas espaçadas e critério de saída (reaprendizagem sucessiva). Copiar ou decorar a resolução não basta.
- **三轮复习** (três rodadas de revisão do gaokao: fundamentos → temas → simulados) corresponde a I2 → I3 → I4/I5. É coerente com espaçamento e intercalação, mas não há teste controlado da sequência.
- **题海战术** ("mar de questões", volume máximo): volume ajuda, mas prática concentrada por tema é inferior à espaçada e intercalada. A cultura de privação de sono que costuma acompanhar esse método **não deve ser copiada**.

### Sem respaldo ou com respaldo fraco (não usar)
- Estilos de aprendizagem (Pashler 2008, [26162104](https://pubmed.ncbi.nlm.nih.gov/26162104/)).
- Releitura e marca-texto como estratégia principal (Dunlosky 2013: utilidade baixa).
- Binaural beats: resultados inconsistentes e heterogêneos (Ingendoh 2023, [37205669](https://pubmed.ncbi.nlm.nih.gov/37205669/); Garcia-Argibay 2019, [30073406](https://pubmed.ncbi.nlm.nih.gov/30073406/)).
- "Nootrópicos" e smart drugs: o modafinil tem ganhos modestos e limitados em pessoas que dormiram bem (Battleday & Brem 2015, [26381811](https://pubmed.ncbi.nlm.nih.gov/26381811/)). Medicamento só com prescrição médica. Suplementos "nootrópicos" não têm base.
- Jogos de "treino cerebral" com promessa de transferência (Simons et al. 2016, PSPI 17:103).
- Pomodoro rígido de 25/5 como superior (Biwer 2023: produtividade igual).

## 4. Sustentabilidade: 8 h líquidas todos os dias por 12 meses com treino em dupla sessão
**Carga semanal planejada**:
- 56 h de estudo líquido.
- Cerca de 16,75 h de treino: 5 × (75 + 90 min), mais 60 min na quinta e 120 min no domingo.
- Total de ≈ 73 h/semana estruturadas, **sem nenhum dia de folga cognitiva**. Quinta e domingo aliviam o corpo, mas mantêm 8 h de estudo.

**Pontos a favor**:
- Sono-alvo de 8 h 15 na cama.
- Horário de acordar fixo e estudo encerrado 1 h antes de deitar.
- Blocos de 2 h com pausas.
- As 8 h incluem aulas e mentorias, que exigem menos esforço que resolver problemas.

**Riscos**:
1. **Sono real abaixo do necessário**: 8 h 15 na cama costuma render cerca de 7,5 h de sono.
   - Se o usuário tiver menos de 18 anos, fica abaixo dos 8–10 h recomendados.
   - A dupla sessão aumenta a demanda de recuperação.
   - Qualquer atraso, como jantar às 19:53 ou tela à noite, corta direto do sono, e o déficit crônico passa despercebido (Van Dongen 2003).
2. **Esforço cognitivo intenso diário**: os relatos de prática deliberada de elite apontam cerca de 4 h/dia de trabalho de máxima concentração, com descanso (Ericsson, Krampe & Tesch-Römer 1993, Psychol Rev 100:363; evidência observacional).
   8 h só são sustentáveis se parte delas for de menor esforço (aula, revisão leve). Simulado e prática pesada no mesmo dia não devem somar 8 h de esforço máximo.
3. **Grade sem folga**: micro-pausas consomem os intervalos (seção 2). Às segundas, terças, quartas, sextas e sábados, B3 começa 45 min depois do fim da musculação, com banho e refeição 3 no meio.
   Haverá dias com 7–7,7 h líquidas. Se 8 h for tratado como "falha" diária, o risco de desmotivação ou de cortar sono para compensar é alto.
4. **Sem dia de recuperação cognitiva em 52 semanas**: o risco de queda de rendimento, adoecimento e abandono no 2º semestre é maior que o ganho marginal da 8ª hora.
5. **Dia de simulado + treino intenso** na mesma manhã degrada os dois.

**Recomendações (decisão do usuário; a meta NÃO foi alterada por mim)**:
- R1. Manter as 8 h em 6 dias e ter **1 dia mais leve** (ex.: domingo com 4–6 h, só REVISÃO/FLEX), ou meio período livre.
- R2. Alternativa a R1: alinhar com as semanas de descarga física (W04, W08, …) uma **semana de 6–7 h/dia** com mais revisão e menos prática nova.
- R3. Tratar 8 h como **meta de referência**, com faixa aceitável de 7 h 15 a 8 h líquidas. Exige decisão do coordenador sobre como o app exibe isso; o app hoje só soma.
- R4. **Sono inegociável**: nenhum estudo depois do B4 e nenhum bloco extra que avance sobre a janela de sono. Se o usuário tiver menos de 18 anos, avaliar deitar às 20:15–20:30.
- R5. No dia de SIMULADO (I3–I5), a sessão física da manhã deve ser leve. Repassar à equipe física.
- R6. Sinais de excesso para avaliação humana (o app não ajusta nada sozinho):
  - latência de sono longa ou despertar sem descanso por mais de 1 semana;
  - % de acerto em queda por 2–3 semanas;
  - irritabilidade, doenças frequentes ou dor persistente.
  Diante disso: conversar com a mentoria ou um profissional de saúde, nunca "compensar" com mais horas.

## 5. Decisões de formato
- Itens imperativos de até 140 caracteres e no máximo 4 por papel. Com `por_bloco` e, opcionalmente, 1 item de `geral_bloco`, a tela fica com 6 itens ou menos.
- O protocolo de FLEX cobre os três casos (mentoria, aula extra ou pendência, nada) e, sem nada pendente, vira PRÁTICA.
- `rotina_diaria` = dias de dupla sessão. Quinta e domingo estão em chaves próprias, com as refeições redistribuídas: refeição 2 curta na pausa da manhã e almoço como refeição 3.
- Não há prescrição alimentar, dose de cafeína ou disciplina.

## 6. Riscos de interpretação
- "Tempo-alvo por questão" e "provas anteriores" dependem da orientação do cursinho. Não inventei números.
- O protocolo SIMULADO pressupõe a prova cronometrada em 2 blocos com o tempo oficial. Se o tempo oficial passar de 2 × 120 min, cabe ao especialista em concursos decidir o recorte.
- Recomendações gerais de sono e luz não são tratamento. Insônia persistente exige avaliação profissional.

## 7. PENDÊNCIAS (dependem do usuário)
1. **Idade** do usuário, que define a necessidade de sono: 8–10 h ou 7–9 h.
2. Decidir R1–R4 (dia leve, semana leve, faixa aceitável ou manter 8 h fixas todos os dias).
3. Se usa cafeína e em que horário: a orientação "até ~12h" vale se usar.
4. Formato das aulas do cursinho (vídeo gravado, ao vivo ou presencial): muda a aplicabilidade de "pausar a cada 20–25 min" e da velocidade 1,5x.
5. Tempo oficial e formato das provas ITA/EN 2027, para o recorte dos simulados (especialista em concursos).
6. Coordenador: confirmar o registro de SIMULADO como "Questões" e de ANÁLISE como "Revisão", já que o app não tem tipo "Simulado".
