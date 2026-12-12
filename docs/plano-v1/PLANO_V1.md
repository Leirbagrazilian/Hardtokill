# HARD TO KILL — Plano Anual (v1 + v2)

> **v2 (11/12/2026):** corrida e preparação atlética refeitas com progressão bem mais agressiva a pedido do usuário
> (corrida contínua desde o 1º dia, intervalado/limiar/velocidade/pliometria desde a W01, volume ~215–415 min/sem).
> Qua/sáb continuam protegidos (pernas pesadas à tarde) e quinta segue como recuperação. Detalhes em `RELATORIO_CORRIDA.md`.
> Com isso, as decisões C1–C3 da seção 4 deixaram de ser necessárias: o especialista evita os conflitos na origem.

# Pacote do Plano Anual v1 (ciclo 11/12/2026 → 11/12/2027)

Este pacote é o conteúdo **real** do plano, já no formato nativo do app (`plano/*.json`, esquema Zod de
`src/dominio/plano/esquema.ts`). Nenhum modelo paralelo foi criado: o modelo existente do app já cobre a
seção 9 do Plano Mestre (ciclo, fases, sessões/prescrição, metas; registros separados do planejado).

## 1. Como integrar (2 minutos)

**Opção A — patch (recomendado).** Na raiz do repositório `Hardtokill`, branch `main` atualizada:

```bash
git apply --check hardtokill-plano-v1.patch && git apply hardtokill-plano-v1.patch
npm ci
npm run plano:compilar   # esperado: "[plano] OK — ciclo htk-2026-2027, versão 1, 2121 atividades."
npm test && npm run build
git add plano vite.config.ts && git commit -m "plano: plano anual v1" && git push   # push na main publica o app
```

**Opção B — cópia manual.** Copie a pasta `plano/` deste pacote para a raiz do repo (inclui
`plano/publicado/ultimo.json`) e aplique no `vite.config.ts`, dentro de `workbox: { … }`:

```ts
// O plano anual é embutido no bundle (somente leitura) e passa de 2 MiB; folga para versões futuras do plano.
maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
```

> Por que mexer no `vite.config.ts`: com o plano real, o bundle principal fica em 2,56 MB e o
> `vite-plugin-pwa` recusa o build (limite padrão de precache de 2 MiB). É a **única** alteração de
> código, feita por subagente Sonnet conforme o `CLAUDE.md`. Nenhuma tela, regra ou fórmula foi alterada.

## 2. O que foi verificado (resultados reais, 11/12/2026)

| Verificação | Resultado |
|---|---|
| Compilador do app (`plano:compilar`, esquema estrito + sobreposição + bloco ≤ 120 min + A3) | **0 erros** — 2.121 atividades, 366 dias |
| Testes de unidade (`npm test`) | 42/42 ✓ |
| Testes de ponta a ponta (`npm run test:e2e`, tablet + celular) | 30/30 ✓ |
| Build de produção (`npm run build`) | ✓ (precache 28 entradas, 2.673 KiB) |
| App aberto no navegador com o plano real | Dashboard mostra o Dia 0; datas futuras só em consulta; 0 erros no console |
| Auditoria de domínio do coordenador (`coordenacao/validar.py`) | **0 erros, 0 avisos** |

A auditoria de domínio confere em **todos** os 366 dias: 4 blocos = 480 min de estudo/dia; musculação só
seg/ter/qua/sex/sáb e nunca qui/dom; 1º exercício = terra (qua), supino (sex), agachamento (sáb); janelas
matinais respeitadas (75/60/120 min); nada de intervalado/ritmo/longo/teste nas manhãs de qua e sáb;
quinta só recuperação; nenhuma carga em kg prescrita; nenhum ritmo em min/km inventado; IDs únicos;
nenhum teste de corrida no dia ou na véspera de um teste de 1RM.

> ⚠️ Depois de `npm run test:e2e`, rode `npm run plano:compilar` (o e2e troca temporariamente o plano por um fictício)
> e descarte as capturas regeradas em `docs/capturas/` se não quiser versioná-las.

## 3. Estrutura do plano

**Uma fase por semana** (W00…W52) — o esquema tem uma semana-tipo por fase, então a progressão
semana a semana exige isso. Nome de cada fase: `Semana NN · Físico: <macrofase> · Intelectual: <fase>`.
IDs estáveis: `fis-wNN-<dia>-<k>` (manhã), `mus-wNN-<dia>-<k>` (tarde), `est-<fase>-<papel>-b<n>` (estudo).

| Macrofase física | Semanas | Intelectual | Semanas |
|---|---|---|---|
| Readaptação e avaliação | W00–W08 | I1 Organização e diagnóstico | W00–W04 |
| Base | W09–W20 | I2 Consolidação de fundamentos | W05–W16 |
| Desenvolvimento | W21–W36 | I3 Aprofundamento e prática | W17–W28 |
| Especificidade | W37–W48 | I4 Especificidade e simulados | W29–W38 |
| Consolidação e avaliação final | W49–W52 | I5 Revisão final, provas e avaliação | W39–W52 |

Descarga física a cada 4ª semana (W04, W08, … W48). Sexta 11/12/2026 = **Dia 0** (só um item de descanso).

**Rotina-base.**
- **Dias duplos (seg, ter, qua, sex, sáb):** físico 05:30 · B1 07:30 · B2 09:45 · musculação 13:15 · B3 15:30 · B4 17:45 (fim 19:45).
- **Quinta:** mobilidade 05:30 · B1 08:00 · B2 10:15 · B3 14:00 · B4 16:15.
- **Domingo:** longo 05:30 · B1 08:15 · B2 10:30 · B3 14:00 · B4 16:15.
- **Refeições e sono:** as refeições ficam nos intervalos e não são missões. Sono-alvo das 20:45 às 05:00.

**Semana-tipo física.**
- **Seg:** qualidade na corrida + peito.
- **Ter:** velocidade/pliometria + costas.
- **Qua:** regenerativo curto + terra pesado.
- **Qui:** mobilidade restaurativa.
- **Sex:** limiar/ritmo ou teste + supino.
- **Sáb:** fácil curto/acelerações + agachamento.
- **Dom:** longo aeróbio, de 22 a 110 min.

**Testes no ciclo (v2 — corrida agressiva a pedido do usuário):**
- **3 km de entrada:** W00 dom (13/12), referência dos ritmos até a W04.
- **5 km (sex):** W04, W10, W16, W22, W29, W36, W44 e o final na W51.
- **10 km (dom):** W12, W20, W26, W34, W42 e o final na W50.
- **100 m (ter):** W02, W06, W10, W14, W18, W24, W30, W38, W46 e W51. **200 m (ter):** W08, W16, W26, W34, W42 e W49.
- **1RM verdadeiro:** W28 e W52 (qua terra, sex supino, sáb agachamento), sem teste de corrida de ter a sáb nessas semanas.
- **e1RM automático:** o app calcula por Epley em toda série registrada do levantamento principal.

**Metas cadastradas (só números que você confirmou):**
- 5 km < 20:00 (`alvo 19,99`).
- Supino 120 kg e agachamento 150 kg (por teste ou e1RM).
- Horas de estudo do ciclo (2.920 h) e horas planejadas de cada mês.
- **Ficam de fora até você decidir:** a meta do terra (175 ou 200 kg) e um número para o 10 km.

## 4. Decisões do coordenador (conflitos entre especialistas)

- **C1.** A sexta da W28 tinha o teste de 5 km de manhã e o 1RM de supino à tarde, na véspera do 1RM de agachamento. O 5 km foi para a sexta da W29.
- **C2.** A sexta da W52 tinha a mesma colisão. O 5 km final foi para a sexta da W51, semana de polimento da força.
- **C3.** Os ritmos-alvo que citavam o "teste W28" passaram a citar o W20 (antes da sexta da W29) e o W29 (depois dela).
- **C4.** Cada bloco de estudo mostra antes a instrução de registro (o app não tem categoria "Simulado": simulado entra como **Questões** e análise como **Revisão**). Depois vêm as notas da fase, o protocolo do papel e a dica do horário.

## 5. Pendências que dependem de você (não inventadas — viram a versão 2 do plano)

1. **Lista de acessórios** de cada dia. Hoje aparece o item "Acessórios de hipertrofia do seu programa".
2. **Meta do terra**: 175 ou 200 kg. A equipe sugere decidir em W12 ou W28.
3. **Datas oficiais 2027** de ITA e EN e calendário de simulados do cursinho. Com elas entram as exceções de dia de prova e véspera.
   - Janelas de referência: EN ≈ W36–W38 (fim de agosto); ITA 1ª fase ≈ W41–W43; ITA 2ª fase ≈ W44–W46.
4. **Provas de 5 h** (EN e ITA 1ª fase) não cabem no par de blocos (4h15). Duas saídas: simulado de 4 h ou exceção com janela especial.
5. **Feriados** e outros compromissos: não tratados.
6. **Dados físicos:** idade, peso, estilo do terra/agachamento, pista ou trecho medido, GPS, corda de pular, equipamento (rack com barras de segurança) e parceiro para os 1RM.
7. **TAF da Escola Naval inclui natação**, que não está no plano.
8. **"Hacks chineses"**: não temos a conversa anterior. Entrou só o que tem respaldo:
   - caderno de erros (错题本) com revisão espaçada até 3 acertos;
   - volume de questões sempre com correção (刷题);
   - corda de pular (跳绳);
   - ênfase em posteriores e isometria/pausas.

## 6. Avaliação honesta das metas (relatórios dos especialistas)

- **5 km < 20:00:** ambiciosa partindo do zero com musculação 5×/sem. A decisão sai do teste da W20:
  - ~24 min: encaminhada;
  - 25–26 min: meta esticada;
  - acima de ~27 min: improvável neste ciclo.
- **Agachamento 150 kg:** improvável (e1RM inicial ~96 kg); o realista é 115–130 kg.
- **Terra:** 175 kg é plausível; 200 kg é improvável no ciclo.
- **Supino:** depende da referência da W01.
- **8 h líquidas todos os dias por 52 semanas + dupla sessão:** dá ~73 h estruturadas por semana, sem folga cognitiva. O especialista neurocognitivo recomenda (decisão sua — a meta não foi alterada):
  - um dia mais leve por semana;
  - 6–7 h/dia nas semanas de descarga física;
  - aceitar 7h15–8h como faixa;
  - sono inegociável.
  - Na prática, espere 7h00–7h40 líquidas em dias com interrupções.

## 7. Como mudar o plano depois

Edite somente datas futuras em `plano/`, incremente `ciclo.versao`, acrescente o motivo em
`versoes.json`, rode `npm run plano:publicar` e faça commit (regra A3 do app: o passado nunca muda).
Para regenerar do zero a partir das fontes dos especialistas: `python3 coordenacao/integrar.py <repo>/plano`
(precisa da pasta `especialistas/` como `/home/claude/work`, ou ajuste o caminho `W` no script).

## 8. Conteúdo do pacote

- `hardtokill-plano-v1.patch`: tudo pronto para `git apply`.
- `plano/`: os arquivos-fonte + `publicado/ultimo.json`.
- `especialistas/<forca|corrida|concurso|neuro>/`:
  - `RELATORIO.md`: lógica, evidências com links, riscos e pendências;
  - `gerar.py`: gerador determinístico;
  - JSON de saída.
- `coordenacao/`: `BRIEF_COMUM.md` (regras dadas ao time), `integrar.py` e `validar.py`.
