# Corrida, condicionamento e preparação atlética — relatório

Saída: `corrida.json` (gerado por `gerar.py`, determinístico). Validação: `validar.ts`
(`npx tsx` no repo, com `sessaoEsquema.parse` do app) → 394 sessões, 0 erros; W00 só sáb/dom; W52 sem domingo;
no máx. 2 sessões/manhã; soma das durações dentro da janela (75 / qui 60 / dom 120).
Tipos: corrida 234 · mobilidade 75 · pliometria 41 · velocidade 35 · avaliação 9.

## 1. Lógica da periodização (janela matinal)

| Fase | Semanas | Foco | Corridas/sem |
|---|---|---|---|
| Readaptação | W00–W08 | corrida/caminhada → 20 min contínuos; isometrias de tendão; pliometria introdutória (corda, pogos) | 3 → 4 |
| Base | W09–W20 | contínuo fácil; educativos de passada (W10+); fartlek leve às segundas (W13+); acelerações de 20 m aos sábados | 4 → 5 |
| Desenvolvimento | W21–W36 | seg intervalado (VO2/5 km), sex limiar/ritmo, ter velocidade 60–150 m + pliometria, dom longo até 110 min | 5 + velocidade |
| Especificidade | W37–W48 | seg séries de 5 km (400–1600 m), sex ritmo de 10 km (2–4 km), ter 200 m, longos com final moderado | 5 + velocidade |
| Consolidação | W49–W52 | afiação, testes finais (10 km W50 dom; 100 m W52 ter; 5 km W52 sex) | 4–5 |

Ordem de progressão: **frequência → duração → intensidade**. Intensidade só entra na W13 (fartlek RPE 7),
depois de 12 semanas de corrida fácil; intervalados "de verdade" só na W21.

Semana-tipo (a partir da Base):
- **Seg** — dia de qualidade (fartlek → intervalado). Peito à tarde: sem conflito.
- **Ter** — pliometria principal (Base) / velocidade + pliometria curta (Desenv./Espec.). Costas à tarde.
- **Qua** — PROTEGIDA (terra pesado): só regenerativo curto (12–35 min, RPE 3) ou mobilidade/ativação.
- **Qui** — recuperação real: mobilidade restaurativa 25 min, sem corrida nem saltos, todas as semanas.
- **Sex** — corrida fácil (Base), limiar/ritmo (Desenv./Espec.) ou TESTE de 5 km (vem após a quinta de recuperação).
- **Sáb** — PROTEGIDO (agachamento pesado): mobilidade/ativação, acelerações curtas 4–6× 20 m (≤20 saltitos) ou fácil curto 18–25 min. Nunca intervalado.
- **Dom** — longo aeróbio fácil; 15–18 km só se o ritmo fácil levar até lá dentro de 110 min (orientação explícita: "distância não é meta").

Descarga (W04, W08, …, W48): volume ↓ ~30–45%, intensidade mantida curta, pliometria reduzida ou retirada,
e testes posicionados nelas. Mesociclos 3:1.

Carga de corrida planejada (minutos, aprox.; caminhadas incluídas na readaptação): W01 ≈ 60 → W11 ≈ 90 →
W19 ≈ 165 → W23 ≈ 215 → pico ≈ 285–295 (W35–W47; ≈ 45–55 km conforme ritmo real). Longo: 22 min (W09) →
110 min (W35, W39, W43, W47).

Controle de picos: o gerador verifica se alguma corrida excede em >10% a mais longa dos 30 dias anteriores
(critério de Frandsen et al. 2025). Restam só W01 sex/dom (+14–17%, em minutos de corrida/caminhada que incluem
caminhada — irrelevante em termos absolutos).

## 2. Testes (posicionados em descarga, após dia leve)

| Semana | Dia | Teste | Como o app registra |
|---|---|---|---|
| W00 | sáb | Prontidão para correr (caminhada 20 min, 20 panturrilhas unipodais, equilíbrio 30 s, 10 saltitos unipodais) | `avaliacao/outro` (itens 0–4) |
| W04 | sex | Reteste de prontidão | `avaliacao/outro` |
| W08 | sex | 20 min contínuos em RPE 3–4 (fim da readaptação) | `avaliacao/outro` (km em 20 min) |
| W12 | sex | 3 km controlado | `avaliacao/outro` (s) |
| W20, W28, W36, W48 | sex | 5 km | `corrida` `teste` 5 km → conta como marca |
| W24, W32, W40 | dom | 10 km | `corrida` `teste` 10 km → conta como marca |
| W24, W36 | ter | 100 m | `avaliacao/outro` (s) |
| W32, W44 | ter | 200 m | `avaliacao/outro` (s) |
| W50 | dom | 10 km FINAL | `corrida` `teste` |
| W52 | ter / sex | 100 m FINAL / 5 km FINAL | `avaliacao/outro` / `corrida` `teste` |

Os testes de 5/10 km orientam a registrar **apenas o trecho cronometrado** (5,0–5,1 km / 10,0–10,2 km), para a
marca ser reconhecida por `marcasProva`. Consequência: o aquecimento desses dias não entra em `km_corrida`.
Primeiro teste de 5 km só na W20 (antes disso a corrida mais longa era de ~26 min; 5 km "a fundo" seria pico).

Ritmos: nenhum min/km inventado. Até a W12 tudo é RPE + teste da fala. Depois, `ritmoAlvo` cita
"% da velocidade média do teste X (Wnn)" — sempre o último teste disponível (3 km W12 até a W20; depois 5 km;
ritmo de 10 km usa o teste de 10 km mais recente). Faixas: limiar 85–90%; intervalos longos 97–103%;
400 m/1 min 103–108%; ritmo de 10 km 92–95% do 5 km ou 98–101% do 10 km. Cada sessão explica a conversão
(ritmo do teste ÷ fração) e diz que, se divergir, **o RPE manda**.

## 3. Velocidade e pliometria
- Velocidade: acelerações 20 m na Base (sáb, W13–W20); 60–80 m W21–W23; 100 m W25–W27; 120–150 m W29–W35;
  200 m na Especificidade. Sempre: aquecimento 15 min + 3 progressivas, ~95% (não 100%), recuperação completa
  (4–9 min caminhando), volume de 300–800 m, encerrar se a velocidade/técnica cair. Fica na terça: ~30 h antes do
  terra, longe do agachamento.
- Pliometria: nunca em dias seguidos; no máx. 2×/sem (ter principal; sáb ≤ 20 saltitos). Contatos (fora a corda):
  W02–W04 ~40 → W05–W08 ~70 → Base 81 → 93 → 113 (teto ~120, faixa NSCA para iniciantes 80–100) →
  Desenvolvimento ~80 de complexidade moderada (bounds, saltos unipodais, caixa baixa) → Especificidade ~52
  (manutenção). Descargas: −1 série por exercício ou retirada.
- Isometrias (panturrilha unipodal, parede, ponte) na readaptação, como preparação de tendões.

## 4. "Hacks chineses"
Não temos a conversa original; nada aqui finge que foi o combinado. Adotei **um** método com respaldo:
**pular corda (跳绳)**, prática central da educação física escolar chinesa e item do exame esportivo do
ensino médio (中考体育). Um ECR com 96 corredores amadores mostrou que trocar 5 min do aquecimento por corda
(2–4×/sem, 10–20 min/sem, 10 semanas) melhorou o 3 km, o RSI e a rigidez do arco plantar (García-Pinillos 2020).
Entra no aquecimento de pliometria/velocidade/acelerações. Os educativos clássicos (小步跑 skipping curto,
高抬腿 skipping alto, 后蹬跑 passada saltada) também estão nos aquecimentos, mas são prática comum, com
evidência fraca. Se o usuário tinha outro método em mente, avaliar antes de incluir.

## 5. Meta 5 km < 20:00 — avaliação honesta
20:00 = 4:00/km. Partindo do zero, com musculação pesada 5×/sem (interferência maior quando o aeróbio é corrida
e de maior frequência/duração — Wilson 2012), a meta é **ambiciosa e incerta em 12 meses**. É plausível para quem
tem bom histórico atlético e chega à W20 com 5 km próximos de 24 min; com 25–26 min fica em "esticada";
acima de ~27 min, é improvável neste ciclo (melhoras de ~15–20% em um ano já são excelentes).
Sugestão ao coordenador: manter a meta anual (pedido do usuário), mas exibir marcos intermediários **só depois**
do teste da W20. O plano não muda sozinho; qualquer revisão é nova versão.
10 km: meta "melhorar" → comparar W24 → W32 → W40 → W50.

## 6. Evidências (fonte: PubMed; DOIs)
- Frandsen et al., BJSM 2025 — risco de lesão aumenta quando uma sessão passa de 10% da mais longa dos 30 dias anteriores. https://doi.org/10.1136/bjsports-2024-109380
- Nielsen et al., JOSPT 2014 — novatos que progridem >30% em 2 semanas: mais lesões ligadas à distância. https://doi.org/10.2519/jospt.2014.5164
- Seiler & Kjerland, SJMSS 2006 — distribuição polarizada (~75–80% fácil). https://doi.org/10.1111/j.1600-0838.2004.00418.x
- Wilson et al., JSCR 2012 — interferência do treino concorrente depende de modalidade, frequência e duração. https://doi.org/10.1519/JSC.0b013e31823a3e2d
- Llanos-Lagos et al., Sports Med 2024 — pliometria e força pesada melhoram a economia de corrida. https://doi.org/10.1007/s40279-023-01978-y
- Eihara et al., Sports Med Open 2022 — força pesada > pliometria para economia/contrarrelógio; efeito cresce com 8–14 sem. https://doi.org/10.1186/s40798-022-00511-1
- Balsalobre-Fernández et al., JSCR 2016 — força + pliometria (até 200 saltos, 5–10 sprints curtos) 2–3×/sem melhoram a economia. https://doi.org/10.1519/JSC.0000000000001316
- García-Pinillos et al., IJSPP 2020 — corda no aquecimento melhora o 3 km. https://doi.org/10.1123/ijspp.2019-0529
- Critérios de prontidão adaptados de diretrizes de retorno à corrida (Goom, Donnelly & Brockwell, 2019) e
  dosagem de contatos de pliometria do NSCA (*Essentials of Strength Training and Conditioning*). Pausas de
  velocidade (≈1 min a cada 10 m sprintados) são convenção de treinadores, não dado de ECR.

## 7. Riscos
- **Carga total alta**: corrida + 5 sessões de musculação + 8 h de estudo. A quinta é o único dia sem treino
  exigente. Se a musculação também descarregar em W04/W08/…, os ciclos de fadiga ficam alinhados (CONFIRMAR com força).
- **Segunda de qualidade** vem depois do agachamento de sábado e do longo de domingo; está posicionada assim por
  pedido do briefing. Se as segundas saírem sistematicamente ruins, a revisão manual deve trocar seg ↔ ter.
- **Testes de 10 km no domingo** (W24, W32, W40, W50) vêm ~40 h depois do agachamento de sábado → o agachamento
  dessas semanas deveria ser leve (W24/W32/W40 já são descarga; **W50 não** — pedir ao especialista de força).
- **W52**: 100 m (ter) e 5 km (sex) na mesma semana dos testes de força: o 5 km final cai numa manhã de sexta
  (supino à tarde, sem conflito com pernas). Coordenar para que o teste de terra não seja na quarta W52 se quiserem 5 km fresco.
- Durações de intervalados estimadas para ~4:30–5:00/km; se o usuário for mais lento, as sessões mais longas
  (6× 1000 m, 2× 4 km) ainda cabem em 75 min (folga de ~8–10 min), mas o desaquecimento pode encurtar.
- Clima (Brasil, dez–mar): calor/umidade às 05h30 é menor, mas a orientação "o RPE manda" protege nos dias quentes.
- Km de aquecimento dos testes fica fora do volume no app (efeito da regra de marca 5,0–5,1 km).

## 8. Pendências (dependem do usuário)
1. Idade, massa corporal e histórico atlético/corrida (anos atrás?) — mudam a plausibilidade da meta < 20:00.
2. Local de treino: há pista ou trecho plano medido para testes e tiros? Relógio GPS disponível?
3. Tem corda de pular? (Sem corda: saltitar no lugar — orientação já está nas sessões.)
4. Quais foram os "hacks chineses" mencionados? Só a corda foi incluída, por ter evidência.
5. Superfície disponível às 05h30 (iluminação/segurança) para velocidade em dezembro–fevereiro.
6. Se a avaliação de prontidão (W00) não der 4/4: procurar avaliação profissional antes de seguir a progressão.
7. Coordenação com força: descarga nas mesmas semanas; agachamento leve no sábado W49/W50 (teste de 10 km final).
