# Corrida, condicionamento e preparação atlética — relatório (v2)

Saída: `corrida.json` (gerado por `gerar.py`, determinístico). Validação: `validar.ts`
(`npx tsx` em `/home/claude/hardtokill`, `sessaoEsquema.parse`) → 449 sessões, 0 erros.
Tipos: corrida 293 · pliometria 50 · velocidade 37 · mobilidade 52 · avaliação 17.
A v1 (readaptação conservadora) está em `v1/` (gerador, JSON e relatório), só como histórico.

## v2: progressão agressiva a pedido do usuário

**Motivo.** O usuário revisou a v1 e a rejeitou por ser leve demais: está recuperado, apto a correr e saltar,
e assume o risco. A v2 segue as diretrizes do coordenador. Ficaram só as salvaguardas mínimas:
- uma linha de parada por sessão;
- quarta e sábado protegidos;
- quinta como recuperação real;
- descarga a cada 4ª semana;
- nenhum teste de corrida no dia de 1RM nem na véspera.

**O que mudou em relação à v1**
- **Sem readaptação.** Saem a corrida/caminhada e a avaliação de prontidão.
  - W00 sáb: rodagem curta de 20 min, depois educativos (skipping A/B, anfersen, dribbling), 2× 15 pogos e 8× 35 m.
  - W00 dom: TESTE DE ENTRADA de 3 km (`avaliacao/outro`).
- **Ritmos.** Todos os `ritmoAlvo` trazem RPE junto com "% da velocidade do teste": 3 km (W00) até a W04,
  depois o último teste de 5 km, e o último de 10 km para o ritmo de prova de 10 km. Nenhum min/km numérico.
- **Semana-tipo desde a W01:**
  - **Seg:** intervalado. 6× 400 m na W01, chegando a 14× 400 m, 6× 1000 m, 4× 1600 m e 3× 2000 m.
  - **Ter:** velocidade + pliometria.
    - Tiros: 60–80 m na W01–W03, 150 m na W04, 200 m a partir da W11.
    - Pliometria: pogos, skip saltado, saltos horizontais, bounds, caixa de 40–60 cm e unipodais.
    - Contatos: ~106 (W01) → 122 (W03) → 136 (W05–W16) → 139 (W17–W36) → 115 de manutenção reativa (W37+).
    - Drop jump só de caixa baixa: 30 cm a partir da W09, 30–40 cm a partir da W17.
    - Quando a velocidade ocupa mais tempo, a pliometria cai para ~70–83 contatos.
  - **Qua e sáb** (terra/agachamento à tarde): rodagem fácil 17–40 min (descargas no limite inferior) + educativos + 2× 10 pogos + 6× 30 m.
    Nunca intervalado, limiar, longo ou teste.
  - **Qui:** só mobilidade 25 min nas W01–W08 e nas descargas. Nas outras semanas da W09 à W51:
    regenerativo de 20 min (RPE 2–3) + mobilidade de 20 min.
  - **Sex:** limiar desde a W01 (3× 6 min), progredindo até 40 min progressivo, 2× 4 km e 4× 2 km em ritmo de 10 km.
  - **Dom:** longo de 48 min na W01, 90 min na W11 e 105–110 min (≈ 15–20 km) a partir da W15–W18.
- **Descarga** (W04, W08, …, W48): mantém a intensidade e corta volume. Menos repetições, rodagens 8 min
  mais curtas, longo de 45–80 min, pliometria com −1 série e sem regenerativo na quinta.
- **Volume de corrida (min/sem, aprox.; testes contam a sessão inteira):**

  | Período | Min/sem |
  |---|---|
  | W01–W03 | 215–240 |
  | W05–W07 | 250–280 |
  | W09–W20 | 325–370 |
  | W21–W47 | 345–415 (descargas 240–255) |
  | W49–W51 | 315–375 |
  | W52 (semana de 1RM) | ~140 |

  Na v1 o pico era ~290 e só era alcançado na W35.

**Testes v2**

| Teste | Semanas e dia |
|---|---|
| 3 km de entrada | W00 dom |
| 5 km | sex de W04, W10, W16, W22, W29, W36, W44 e W51 (final) |
| 10 km | dom de W12, W20, W26, W34, W42 e W50 (final) |
| 100 m | ter de W02, W06, W10, W14, W18, W24, W30, W38, W46 e W51 (final) |
| 200 m | ter de W08, W16, W26, W34, W42 e W49 (final) |

**Semanas de 1RM (W28 e W52).** O 1RM é na qua, sex e sáb, e não há nenhum teste de corrida de ter a sáb.
- Qua e sáb: rodagem leve de 20 min.
- Sex: rodagem de 30 min + acelerações.
- Ter: velocidade leve, sem pliometria (é véspera do terra).

O gerador verifica todas essas regras (`assert`) antes de gravar.

**Riscos assumidos (explícitos)**
- **Picos de carga.** O longo da W01 (48 min) passa muito de 10% da corrida mais longa dos 30 dias anteriores.
  Há outros saltos parecidos no 1º mês. Esse critério está associado a mais lesão por sobrecarga em corredores
  (Frandsen 2025, HRR 1,5–2,3), e progressões acima de 30% em 2 semanas afetam novatos (Nielsen 2014).
  O usuário aceitou o risco.
- **Pliometria.** Começa com volume de intermediário (~106 contatos; o NSCA indica 80–100 para iniciante).
  Combinada com intervalado e 5 sessões de musculação, aumenta a carga sobre o tendão de Aquiles e o patelar,
  justamente onde houve lesão antiga de joelho/tornozelo.
- **Interferência com a força.** Correr mais vezes e por mais tempo reduz os ganhos de força e hipertrofia
  (Wilson 2012). As metas de 1RM ficam mais difíceis, sobretudo o agachamento (sábado) e o terra (quarta).
- **Testes de 10 km no domingo.** Vêm ~40 h depois do agachamento de sábado. W12 e W20 são descarga;
  W26, W34, W42 e W50 não. Recomendo ao especialista de força deixar o sábado anterior mais leve nessas semanas.
- **Meta 5 km < 20:00.** Mais volume e intensidade aumentam a chance, mas não a garantem.
  O ponto de decisão continua sendo o 5 km da W10/W16. A meta é plausível se o teste da W16 der ~22–23 min ou menos.
- **Mitigação** (sem mudar o plano): a linha de parada em toda sessão e a quinta de recuperação toda semana.
  Dor persistente exige avaliação profissional; o app não ajusta nada sozinho.

## Evidências (fonte: PubMed; DOIs)
- Frandsen et al., BJSM 2025 — picos de distância por sessão acima de 10% aumentam lesão por sobrecarga. https://doi.org/10.1136/bjsports-2024-109380
- Nielsen et al., JOSPT 2014 — progressão acima de 30% em 2 semanas em novatos. https://doi.org/10.2519/jospt.2014.5164
- Seiler & Kjerland, SJMSS 2006 — distribuição de intensidade (maior parte fácil). https://doi.org/10.1111/j.1600-0838.2004.00418.x
- Wilson et al., JSCR 2012 — interferência do treino concorrente (corrida, frequência, duração). https://doi.org/10.1519/JSC.0b013e31823a3e2d
- Llanos-Lagos et al., Sports Med 2024 — pliometria e força pesada melhoram a economia de corrida. https://doi.org/10.1007/s40279-023-01978-y
- Eihara et al., Sports Med Open 2022 — força pesada × pliometria; efeito maior com 8–14 semanas. https://doi.org/10.1186/s40798-022-00511-1
- Balsalobre-Fernández et al., JSCR 2016 — força + pliometria (até 200 saltos) 2–3×/sem. https://doi.org/10.1519/JSC.0000000000001316
- García-Pinillos et al., IJSPP 2020 — corda no aquecimento melhora o 3 km. https://doi.org/10.1123/ijspp.2019-0529
- Volume de contatos: NSCA, *Essentials of Strength Training and Conditioning*. A recuperação dos tiros
  (≈1 min a cada 10 m) é convenção de treinadores.

## "Hacks chineses"
A conversa original não está disponível. Mantive só a **corda (跳绳)** no aquecimento das sessões de velocidade,
porque tem respaldo de ensaio randomizado (García-Pinillos 2020). Os educativos 小步跑, 高抬腿 e 后蹬跑 aparecem
como skipping, skipping alto e passada saltada, mas com evidência fraca. Não afirmo que era isso que o usuário
tinha em mente.

## Pendências (dependem do usuário)
1. Idade, massa corporal e histórico de corrida, que mudam a plausibilidade do 5 km < 20:00.
2. Pista ou trecho plano medido para os testes e tiros; relógio GPS; caixa de 30–60 cm; corda.
3. Quais eram os "hacks chineses".
4. Iluminação e segurança às 05:30 para velocidade e pliometria.
5. Coordenação com força: sábado mais leve antes dos 10 km de W26, W34, W42 e W50.
