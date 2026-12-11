# Pilar intelectual: estrutura anual (concurseiro sênior)

Saída: `concurso.json`, gerado por `gerar.py` (determinístico, com validação interna). São 365 dias (2026-12-12 a 2027-12-11) e 1.460 blocos, com 4 papéis por dia (B1..B4). 2026-12-11 é o Dia 0, sem missões.

## 1. Calendário real das provas (pesquisa) e janelas de referência para 2027

O vestibular ITA 2027 e a EN do CPAEN/2026 **já foram aplicados em 2026**. O alvo deste ciclo são as edições aplicadas em 2027: o vestibular ITA 2028 e o CPAEN/2027. Nenhuma data de 2027 está publicada. As datas abaixo são **janelas de referência, não missões**.

| Prova | 2025 | 2026 | Janela 2027 (referência) |
|---|---|---|---|
| EN (CPAEN), objetiva + redação: 2 dias, início 10h30, 5 h cada | 24 e 31/08 | 29–30/08 | fim de ago./início de set. (≈ W36–W38) |
| ITA 1ª fase: 48 objetivas (Mat, Fís, Quím, Inglês), 5 h, início 13h | 05/10 | 27/09 | fim de set./início de out. (≈ W41–W43) |
| ITA 2ª fase: 4 dias seguidos (ter–sex), 4 h/dia, 13h: Mat, Quím, Fís, Port + Redação | 28–31/10 | 20–23/10 | 2ª quinzena de out. (≈ W44–W46) |

- No ITA 2027, as inscrições foram de 02/06 a 12/07/2026; o resultado final saiu em 08/12/2026, e a inspeção de saúde e a matrícula ficaram para jan.–fev.
- Na EN, as inscrições do CPAEN/2026 foram de 30/04 a 04/06/2026. A EN 2026 teve 40 questões por dia: dia 1 Matemática e Física; dia 2 Português, Inglês e redação. Depois vêm os eventos complementares: verificação de dados, inspeção de saúde, **TAF de ingresso (natação e corrida)**, avaliação psicológica e verificação documental.
- Fontes:
  - ITA 2027: [Estratégia Vestibulares, calendário ITA 2027](https://vestibulares.estrategia.com/portal/enem-e-vestibulares/vestibulares/vestibular-ita/)
  - ITA 2026: [ITA 2026, classificados para a 2ª fase](https://vestibulares.estrategia.com/portal/noticias/ita-2026-classificados-2a-fase/)
  - EN 2026: [instruções EN 2026](https://militares.estrategia.com/portal/noticias/escola-naval-2026-instrucoes-provas/)
  - EN 2025: [instruções EN 2025](https://militares.estrategia.com/portal/noticias/escola-naval-2025-instrucoes-para-a-prova-sao-divulgadas/)
  - Formato e etapas da EN: [Gran Cursos, CPAEN](https://blog.grancursosonline.com.br/concurso-marinha-escola-naval-cpaen/)

**Como tratar as datas oficiais:** quando os editais saírem (EN por volta de abril; ITA por volta de abril a junho de 2027), o coordenador publica uma nova versão com `excecoes.json`.
- **Dia de prova:** remover todos os blocos de estudo.
- **Véspera:** trocar para Revisão leve, ou para um único bloco.
- **Dia seguinte à prova:** B1 = Análise da prova oficial, se o gabarito já tiver saído.
- **2ª fase do ITA (4 tardes seguidas):** remover B3 e B4 nesses dias e deixar a manhã leve, só com Revisão.

Isso **não** está no JSON, porque as datas ainda não existem.

## 2. Fases (alinhadas a segundas-feiras; cobrem W00–W52 sem lacunas)

| Fase | Semanas | Datas | Lógica |
|---|---|---|---|
| I1 Organização e diagnóstico | W00–W04 | 12/12/26–10/01/27 | Acertar a rotina com cursinho e mentor, abrir o caderno de erros e fazer 2 simulados diagnósticos na descarga W04 |
| I2 Consolidação de fundamentos | W05–W16 | 11/01–04/04 | Período de mais Teoria (aula e estudo ativo), com Prática logo em seguida |
| I3 Aprofundamento e prática | W17–W28 | 05/04–27/06 | Prática no nível ITA/EN e simulado semanal |
| I4 Especificidade e simulados | W29–W38 | 28/06–05/09 | Dois simulados por semana, formatos EN e ITA. Começa cerca de 9 semanas antes da EN e vai até o fim da janela da EN |
| I5 Revisão final, provas e avaliação | W39–W52 | 06/09–11/12 | W39–W46: revisão final e as fases do ITA. W47–W52: pós-provas, análise e balanço do ano |

## 3. Cadência de simulados (total 67)

| Fase | Cadência | Nº |
|---|---|---|
| I1 | 2 diagnósticos na W04 (descarga): qui manhã e dom tarde | 2 |
| I2 | Quinzenal, dom tarde (W06, W08, …, W16) | 6 |
| I3 | Semanal, dom tarde, +1 qui tarde nas descargas W20, W24, W28 | 15 |
| I4 | Qui manhã (formato EN: prova às 10h30) + dom tarde (formato ITA: 13h); +1 sáb manhã nas descargas W32, W36 | 22 |
| I5 | W39–W46: qui tarde + dom tarde (horário ITA). W47–W51: dom tarde. W52: qui tarde (simulado final) | 22 |

Regras aplicadas e validadas no script:
- O simulado sempre ocupa um par: B1+B2 ou B3+B4.
- Simulado de manhã: Análise no B3 do mesmo dia.
- Simulado de tarde: Análise no B1 do dia seguinte.

Por que esses dias e turnos:
- **Quinta e domingo** são os dias sem musculação. A quinta tem a sessão física mais curta (60 min).
- **Domingo à tarde:** a sessão matinal longa (até 120 min) desaconselha simulado de manhã.
- **Semanas de descarga física:** recebem o simulado extra, porque a fadiga física é menor.
- **Turno:** o simulado no horário da banca (EN de manhã, ITA a partir das 13h) habitua o candidato à hora real da prova. É uma escolha prática, com pouca evidência direta.
- **Limitação:** o par de blocos tem 4 h (mais 15 min de intervalo), o que cobre a 2ª fase do ITA (4 h). Provas de 5 h (EN e 1ª fase do ITA) não cabem. A nota da fase manda usar a versão de 4 h ou parcial do cursinho (ver Pendências).
- **Registro no app:** não há categoria "simulado". O simulado é registrado como **"Questões"**, com nº de questões e acertos. Isso consta nas notas de SIMULADO.

## 4. Composição semanal típica (28 blocos)

| Papel | I2 | I3 | I4 | I5 (até ITA) |
|---|---|---|---|---|
| TEORIA | 8–9 | 5–6 | 3 | 1 |
| PRATICA | 9–10 | 10 | 8–10 | 10 |
| REVISAO | 7 | 6–7 | 7 | 9 |
| SIMULADO (blocos) | 0–2 | 2–4 | 4–6 | 4 |
| ANALISE | 0–1 | 1–2 | 2–3 | 2 |
| FLEX | 2 | 1–2 | 1–2 | 2 |

Padrão diário:
- **B1 (descansado, após a sessão física):** Teoria, ou Análise depois de um simulado.
- **B2:** Prática logo após a Teoria (efeito de teste sobre o conteúdo que acabou de ser visto).
- **B3 (após musculação ou almoço):** Prática ou Flex. Mentoria e aula extra ficam em qua/qui/sáb B3, pois exigem menos geração ativa depois de treino pesado.
- **B4:** Revisão diária, com caderno de erros e recuperação espaçada.
- **Domingo B1:** revisão semanal cumulativa.

O FLEX vira PRATICA quando não houver mentoria ou aula extra. A semana tem 2 FLEX, menos nas semanas com simulado extra.

**Totais do ano:** TEORIA 265, PRATICA 509, REVISAO 375, SIMULADO 134 blocos (67 provas), ANALISE 68, FLEX 109.

## 5. Evidências

Os DOIs abaixo foram citados de memória, sem conferência nesta sessão. Exceção: o item da KQED foi conferido nesta sessão.

- **Prática de recuperação e testes:** são as técnicas de maior utilidade para aprender. É a base de PRATICA, REVISAO e SIMULADO.
  - Dunlosky et al., 2013, PSPI: https://doi.org/10.1177/1529100612453266
  - Roediger & Karpicke, 2006: https://doi.org/10.1111/j.1467-9280.2006.01693.x
  - Meta-análise de Adesope et al., 2017: https://doi.org/10.3102/0034654316689306
  - Meta-análise em sala de aula de Yang et al., 2021, Psychol Bull: https://doi.org/10.1037/bul0000309
- **Espaçamento:** o intervalo ótimo cresce com o horizonte de retenção, cerca de 10–20% do intervalo até a prova. Daí as revisões de 1 dia, 1 semana e 1 mês.
  - Cepeda et al., 2006: https://doi.org/10.1037/0033-2909.132.3.354
  - Cepeda et al., 2008: https://doi.org/10.1111/j.1467-9280.2008.02209.x
- **Reaprendizagem sucessiva:** o critério de "3 acertos espaçados para tirar o item do caderno" vem daqui.
  - Rawson & Dunlosky, 2011: https://doi.org/10.1037/a0023956
- **Intercalação em matemática:** ensaio randomizado em sala de aula. Apoia misturar cerca de 1/3 de questões antigas na Prática.
  - Rohrer et al., 2020: https://doi.org/10.1037/edu0000367
- **Aprender com erros (caderno de erros):**
  - Efeito de hipercorreção, em que erros cometidos com alta confiança e depois corrigidos são bem retidos: Butterfield & Metcalfe, 2001, https://doi.org/10.1037/0278-7393.27.6.1491
  - Revisão de Metcalfe, 2017: https://doi.org/10.1146/annurev-psych-010416-044022
  - Estudo de Metcalfe et al., 2024 (BJEP), em turmas de álgebra: revisar erros depois de mini-provas deu ganho semelhante ao das aulas expositivas em metade do tempo de instrução. A qualidade da condução variou; ver [reportagem KQED/Hechinger](https://kqed.org/mindshift/63278/the-surprising-effectiveness-of-having-kids-study-why-they-failed).
- **Prática deliberada:** volume com feedback imediato e foco nas fraquezas.
  - Ericsson et al., 1993: https://doi.org/10.1037/0033-295X.100.3.363
- **Superaprendizagem:** repetir em massa depois de já dominar tem pouco efeito no longo prazo. Daí a regra "correção > volume".
  - Rohrer & Taylor, 2006: https://doi.org/10.1002/acp.1266

**Práticas de culturas de exames muito concorridos (gaokao):** não sabemos o que foi combinado na conversa anterior sobre "hacks chineses". Usei duas práticas, com respaldo:
1. **错题本 (caderno de erros):** está nas notas de REVISAO e ANALISE. Cada erro é registrado com causa, correção e data para refazer do zero. A sustentação vem da literatura de aprendizagem com erros, e não há ensaio específico do caderno.
2. **刷题 (alto volume de questões):** foi adotado só **com correção imediata** (PRATICA). Volume sem correção foi rejeitado, conforme a evidência de superaprendizagem e de prática deliberada.

Não usei práticas sem respaldo nem cargas que comprometam o sono, como estudo noturno estendido.

## 6. Riscos

- **8 h por dia em todos os dias:** são 56 h por semana, somadas a dupla sessão física. Há risco de fadiga acumulada, e não existe um dia de descanso intelectual. A estrutura cumpre o briefing, mas recomendo que o usuário e o mentor decidam se o domingo, ou as semanas de descarga, terão meta menor. Isso seria uma nova versão do plano.
- **Feriados** (Natal e Réveillon caem na W02–W03; Carnaval; outros) não estão tratados. Se o usuário quiser, entram como exceções.
- **Fixo vs. real:** o plano não se adapta. Se o cursinho marcar simulados próprios em outros dias, o usuário faz o simulado do cursinho no bloco previsto mais próximo. O app não remaneja nada.
- **Datas de prova** que caiam em blocos com missão geram missões "não realizadas" até que o coordenador publique as exceções.
- **Pós-provas (W47–W52):** a estrutura mantém 4 blocos com cadência menor de simulados. Pode ser desnecessária se o usuário for aprovado ou mudar de objetivo.

## 7. Pendências que dependem do usuário

1. **Datas oficiais de 2027** (EN, ITA 1ª e 2ª fases) e o **calendário de simulados do cursinho**. São necessárias para criar as exceções e, se for o caso, deslocar simulados.
2. **Provas de 5 h** (EN e 1ª fase do ITA): aceitar a versão de 4 h no par de blocos ou autorizar uma janela especial em alguns domingos, via exceção. O briefing hoje limita cada bloco a 120 min.
3. **Inscrições** (EN em abr–jun; ITA em jun–jul): não são missões do app. O usuário precisa acompanhar.
4. **Carga no domingo e nas semanas de descarga:** confirmar se fica em 8 h.
5. **Calendário do cursinho depois das provas** (o cursinho continua em nov–dez?). Isso define o uso de TEORIA e FLEX em W47–W52.
6. **Para a equipe física:**
   - A EN exige TAF de ingresso com natação e corrida, e o índice exato está no edital. O plano físico não prevê natação; vale avaliar.
   - Evitar testes máximos na semana das provas.
   - A 2ª fase do ITA ocupa 4 tardes seguidas (ter–sex).
