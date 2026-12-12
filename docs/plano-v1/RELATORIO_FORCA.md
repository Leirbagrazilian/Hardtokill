# Força e powerlifting — relatório (HARD TO KILL, ciclo 11/12/2026–11/12/2027)

Arquivos: `gerar.py` (determinístico) → `forca.json` · `validar.ts` (valida com `sessaoEsquema` do app via `npx tsx`).
Resultado: 53 semanas (W00 só sáb; W01–W52 seg/ter/qua/sex/sáb), 266 sessões, 151 exercícios principais
com `levantamento` (supino 50, agachamento 51, terra 50), 6 avaliações de 1RM (2 por levantamento).
Todas as sessões passam em `sessaoEsquema.parse`; nenhuma soma diária > 90 min; ≤ 6 orientações de ≤ 140 caracteres.

## 1. Decisões centrais
- **Intensidade só por RPE/RIR** em todas as séries. Sem `cargaKg` e **sem `percentual1RM`**: a única base seria o
  e1RM de Epley calculado pelo app, que, aplicado a séries com RIR (ex.: 5 reps a RPE 8), subestima o 1RM real em
  ~5% (Epley pressupõe falha). Percentuais sobre essa base gerariam cargas inconsistentes; o RPE resolve isso sozinho.
  Regra de carga nas orientações: parta da carga da semana anterior no mesmo esquema e ajuste 2,5–5 kg pelo RPE.
- **Só o levantamento principal leva `levantamento`** (qua terra, sex supino, sáb agachamento). Variações (supino
  pausado, agachamento pausado) ficam sem o campo para não poluir o gráfico de e1RM com valores mais baixos.
- **Placeholder do usuário** (texto exato do briefing) em todas as sessões de musculação; o plano não cria acessórios.
- **Sem falha** nos principais: teto RPE 8–9 (1–2 RIR) fora dos testes; critérios de interrupção em todas as sessões.

## 2. Semana-tipo (13:15, máx. 90 min)
| Dia | Conteúdo | Duração normal / descarga |
|---|---|---|
| Seg | Supino com pausa (variação, 2–3 séries, RPE 6–8) → acessórios de peito do usuário | 80 / 60 |
| Ter | Acessórios de costas do usuário → prancha RKC (2–3 × 20–30 s) | 75 / 55 |
| Qua | **Terra** → agachamento com pausa leve (técnico, RPE 6–7, desde W05) → acessórios | 90 / 70 |
| Sex | **Supino** → supino pegada fechada → acessórios | 90 / 70 |
| Sáb | **Agachamento** → RDL (até W36) / hiperextensão 45° (W37+) → acessórios | 90 / 70 |
Polimento (W27, W51): 70/65/75. Testes (W28, W52): avaliação 50 min + acessórios leves 30 min (W52 sáb: só o teste).

## 3. Periodização anual dos principais (agachamento e supino; terra com 1 série a menos)
| Fase (semanas) | Esquema principal | RPE |
|---|---|---|
| Referência W00 sáb, W01 | subir até top set 5 (RPE 7–8) + 2 back-offs ×5 (W01 seg: supino pausado de familiarização) | 6–8 |
| Readaptação W02–W07 | 4×5 → 4×6 → 5×5 (terra 3×5 → 4×4) | 6–8 |
| Base W09–W19 | M3 4×8 · M4 5×6 · M5 top set 5–6 + 3–4 back-offs (terra 3×6, 4×5, top 5) | 7–8 |
| Desenvolvimento W21–W35 | M6 top 4–3 + back-offs ×4–5 · M7 mini-pico 3→2→1 (W27 polimento) · **W28 1RM** · M8 reacumulação 4×6 → top 5/4 · M9 top 4–3 + ×3–4 | 7–9 |
| Especificidade W37–W47 | top 3–2–1 + back-offs ×2–3; singles RPE 8–9 sem falha | 7–9 |
| Consolidação W49–W52 | W49–W50 singles RPE 8–9 + 2–3×2 · W51 polimento (single RPE 7) · **W52 1RM** | 6–9 |
- Ondulação intra-mesociclo: semana 1 RPE 7 → semana 2 RPE 7–8 → semana 3 RPE 8 (ou +1 série); 4ª semana descarga.
- **Descarga/teste W04, W08, …, W48** (exceto W28): principal = 1 top set de referência + 1–2 back-offs leves
  (W04–W20: 5 reps RPE 8; W24–W36: 3 reps RPE 8; W40–W48: 3 reps RPE 8–9); assistência reduzida; acessórios do
  usuário com ~metade das séries e 3+ RIR. O top set gera o e1RM do bloco sem 1RM verdadeiro frequente.
- **1RM verdadeiro: W28 (meio do ciclo, após mini-pico do M7) e W52 (final)**, sessões `avaliacao` com protocolo
  textual: aquecimento por % do e1RM do último top set; 1ª tentativa ≈ RPE 8; máximo 3; quebra técnica encerra;
  critérios de validade por levantamento; parceiro obrigatório no supino e barras de segurança no agachamento.
  Ordem: qua terra → sex supino → sáb agachamento (72 h entre terra e agachamento).
- Frequência semanal: supino 2× (seg variação + sex), agachamento 2× (sáb principal + qua pausado leve), terra 1×
  (+ RDL/hiperextensão no sáb). Assistência específica: no máximo 2 itens por dia além do placeholder.

## 4. "Hacks chineses" — o que entrou e por quê (não foi combinado antes; é escolha técnica justificável)
Práticas comuns no levantamento de peso chinês que têm apoio fisiológico e cabem na divisão aprovada:
- **Ênfase em cadeia posterior** (RDL, hiperextensão) — suporte ao terra e ao agachamento, fadiga baixa/moderada.
- **Alta frequência técnica de agachamento** (pausado leve na quarta). Frequência maior não aumenta força por si só
  quando o volume é igualado, mas ajuda a distribuir volume e praticar a técnica (Grgic 2018).
- **Pausas e isometria** (supino pausado, agachamento pausado, prancha RKC): isometria melhora força com boa
  transferência perto dos ângulos treinados (Oranchuk 2019; Lum & Barbosa 2019).
- NÃO incluídas: isometrias contra pinos (equipamento não confirmado) e volumes altíssimos típicos de atletas de
  elite chineses (incompatíveis com corrida diária + 8 h de estudo).

## 5. Plausibilidade das metas (avaliação honesta)
Estimativas de experiência prática + literatura de progressão; o dado real virá de W01 e dos top sets.
- **Agachamento 150 kg**: 90 kg × 2 → e1RM ~96 kg (Epley; talvez 100–105 se houve RIR). Exige +45–55% em 12 meses
  com corrida simultânea. **Improvável.** Faixa realista: ~115–130 kg, maior se a técnica for o limitante hoje.
- **Terra 175–200 kg**: 130 × 4 com RIR → e1RM ~147 kg (real ~150–160). **175 é plausível** (+10–17%);
  **200 é ambicioso/improvável** em 12 meses. Sugestão: decidir a meta após W12 (3 top sets) ou no teste W28.
- **Supino 120 kg**: sem dado. Após W01: e1RM ≥ ~100 kg → plausível; ~80–90 kg → improvável no ciclo.
- Peso corporal, histórico de treino e sono influenciam muito; nenhum é conhecido.
- Treino concorrente: separar corrida (05:30) e força (13:15) por ~7 h reduz interferência; força máxima é pouco
  afetada, potência e hipertrofia de membros inferiores podem ser (Wilson 2012; Schumann 2022).

## 6. Leitura do e1RM no app (atenção do coordenador)
- O app calcula Epley (1–10 reps) sobre a melhor série do principal; com RIR, o valor fica ~5% abaixo do real, e
  singles (Especificidade) mostram e1RM = carga (~8% abaixo). Compare só top sets de semanas de teste entre si.
- O app pré-cria uma linha por série prevista: listamos só séries de trabalho (o aquecimento não é registrado).

## 7. Riscos e mitigação
- Fadiga somada (corrida + 3 dias de pernas/posterior): quarta tem terra + pausado leve; o especialista de corrida
  evita estímulos intensos de pernas nas manhãs de qua/sáb. Reduções predefinidas no texto ("lombar cansada? 2 séries").
- Semanas W28/W52: provável coincidência com testes de corrida; sugerir que o teste de 5 km não caia em qua/sáb
  dessas semanas nem na véspera (sex de manhã antes do agachamento de sáb seria aceitável, mas não ideal).
- Lesões antigas de joelho/tornozelo: progressão a partir de RPE 6–7; critérios de interrupção em todas as sessões.
- Testes de 1RM: risco controlado por protocolo, máx. 3 tentativas, segurança obrigatória e regra "não teste mal".

## 8. Evidências
- RPE baseado em RIR: Zourdos 2016 — https://pubmed.ncbi.nlm.nih.gov/26049792/
- RPE vs %1RM em programas periodizados: Helms 2018 — https://pubmed.ncbi.nlm.nih.gov/29628895/
- Proximidade da falha (falha não é necessária para força): Refalo 2023 — https://pubmed.ncbi.nlm.nih.gov/36334240/
- Frequência e força: Grgic 2018 — https://pubmed.ncbi.nlm.nih.gov/29470825/
- Dose-resposta volume/frequência: Pelland et al. — https://pubmed.ncbi.nlm.nih.gov/41343037/
- Descarga (consenso Delphi): Bell 2023 — https://pubmed.ncbi.nlm.nih.gov/37730925/
- Isometria: Oranchuk 2019 — https://pubmed.ncbi.nlm.nih.gov/30580468/ · Lum & Barbosa 2019 — https://pubmed.ncbi.nlm.nih.gov/30943568/
- Treino concorrente: Wilson 2012 — https://pubmed.ncbi.nlm.nih.gov/22002517/ · Schumann 2022 — https://pubmed.ncbi.nlm.nih.gov/34757594/
- Progressão de longo prazo em powerlifters: Latella 2020 — https://pubmed.ncbi.nlm.nih.gov/32865942/
- Protocolo de 1RM: NSCA, *Essentials of Strength Training and Conditioning* (cap. de testes; aquecimento
  progressivo, 3–5 tentativas com 3–5 min de descanso).

## 9. Pendências do usuário
1. Lista de acessórios de hipertrofia (seg–sáb) para substituir o placeholder.
2. Meta de terra (175 ou 200 kg) — recomendação: decidir com dados de W12 ou W28.
3. Supino atual (será estimado em W01); estilo de terra (convencional/sumô) e de agachamento (barra alta/baixa).
4. Equipamento: rack com barras de segurança (obrigatório para agachamento pesado), banco 45° (hiperextensão),
   parceiro disponível nos testes de supino (W28 e W52). Sem banco 45°: trocar por RDL leve numa nova versão.
5. Peso corporal e histórico de treino (para calibrar a expectativa das metas).
