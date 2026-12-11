# Identidade visual — HARD TO KILL (aprovada)

Status: **Aprovada e aplicada no app (11/12/2026).**
Histórico: `IDENTIDADE_RODADA1.md` · Prancha atual: `prancha_brasao_v2.png`

## Conceito
Escudo (resistência) com uma ponta voltada para cima formada por duas metades:
**vermelho = físico**, **dourado = intelectual** — uma única preparação, avanço contínuo.

## Arquivos (`final/`)
| Arquivo | Uso |
|---|---|
| `brasao.svg` / `png/brasao-1024.png` | Versão completa com "HTK". Splash interna, cabeçalhos grandes. **Somente ≥ 96 px.** |
| `brasao-compacto.svg` | Sem "HTK", borda reforçada. Ícones, favicon, barra superior. **≤ 64 px.** |
| `brasao-mono.svg` | Uma cor (dourado). Marca-d'água, usos discretos. |
| `icone-maskable.svg` / `png/icon-maskable-{192,512}.png` | Ícone do Android (manifest `purpose: maskable`). Emblema dentro da zona segura de 80%, fundo #0A0A0A. |
| `png/icon-{192,512}.png` | Manifest `purpose: any` (fundo transparente). |
| `icone-monocromatico.svg` / `png/icon-monochrome-512.png` | Manifest `purpose: monochrome` (ícones temáticos do Android 13+). |
| `png/favicon-{32,48}.png` | Favicon. |

## Regras de uso
- Nunca usar a versão completa abaixo de 96 px (o "HTK" fica ilegível) — usar a compacta.
- Não girar, não distorcer, não trocar as cores das metades, não adicionar efeitos
  (brilho, sombra, contorno extra).
- Fundo sempre escuro (#0A0A0A ou grafite). Não aplicar sobre fundo claro.
- Margem livre mínima ao redor do brasão: 15% da sua largura.
- O brasão não deve aparecer como recompensa, selo ou indicador de progresso
  (seção 7: sem gamificação).

## Splash
- Nativa (Android, automática): `icon-maskable-512` + `background_color #000000` + nome.
- Interna (do app): brasão completo + "HARD TO KILL" em Big Shoulders Stencil, centralizados,
  breve (≤ 1 s após carregamento), sem animação chamativa.

## Tipografia (licença OFL, gratuitas, empacotadas com o app — sem depender de CDN)
| Fonte | Uso |
|---|---|
| Big Shoulders Stencil Display 800 | Marca, percentual do dia, cronômetro (algarismos tabulares) |
| Barlow Condensed 500/600 | Títulos de tela, rótulos, abas, botões |
| Barlow 400/500/600 | Texto corrido e valores de métricas |

Ajuste na implementação: Inter e JetBrains Mono foram substituídas pela família Barlow para
manter só duas famílias tipográficas (diretriz de design); nenhuma fonte monoespaçada.

## Paleta
| Token | Cor | Uso |
|---|---|---|
| fundo | #000000 | Base (preto puro — tela OLED) |
| superficie-1/2/3 | #151515 · #1E1E1E · #2A2A2A | Cartões, divisórias |
| texto | #ECE8DF | Texto principal |
| texto-2 | #8A867E | Texto secundário |
| dourado | #A88B4A | Acento; intelectual |
| vermelho | #7A1414 · #8E1A1A | Físico; intensidade (superfícies, não texto pequeno) |
| vermelho-texto | #C94A4A | Texto de alerta / "não realizada" |
| descanso | #3A3A3A | Descanso / recuperação |
| concluida | #27A383 | Missão concluída (ajustado — ver abaixo) |

### Cores de dados (validadas)
O verde-oliva original (#2F5D3A) ficava indistinguível do dourado para daltonismo protan. Cores de
dados finais, aprovadas pelo validador de paleta (luminosidade, croma, separação para daltonismo,
contraste ≥ 3:1 sobre o grafite): **físico #C23B33 · intelectual #B98E2E · concluída #27A383**.
As cores de marca (#8E1A1A, #A88B4A) continuam no brasão e em superfícies. Estados nunca dependem
só de cor: concluída tem ✓, não realizada tem ✕/contorno.
