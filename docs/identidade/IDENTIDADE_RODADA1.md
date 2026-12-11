# Identidade visual — Rodada 1 (equipe 15.1)

Status: **PROPOSTA — aguardando escolha do usuário.**
Prancha: `prancha_brasao_v1.png` · Vetores: `propostas/*.svg`
As quatro perspectivas foram apresentadas pelo coordenador; não houve agentes independentes.

## Conceito
Dois pilares — **físico (vermelho)** e **intelectual (dourado)** — formando uma única
ponta voltada para cima: uma só preparação, avanço contínuo. Moldura de escudo:
proteção, resistência, "difícil de abater". Sem caveiras, armas ou símbolos de
organizações reais; sem elementos que lembrem patente desbloqueável.

## Propostas
| | Descrição | Pontos fortes | Problemas |
|---|---|---|---|
| A | Escudo + monograma HTK + faixa vermelha + estrela | Leitura direta do nome | Estrela remete a patente/graduação; não representa os dois pilares; letras ocupam todo o escudo |
| B | Insígnia circular + ponta bicolor + duas barras | Forte em tamanho grande | Barras parecem divisa de patente; marcações somem abaixo de 96 px; lembra seta de navegação/GPS |
| C | Escudo + ponta bicolor + HTK menor | Conceito dos dois pilares, legível até 24 px (a ponta carrega o ícone), cabe na máscara circular do Android | HTK some em 24–48 px (aceitável: o símbolo permanece) |

## Perspectivas
- **Diretor de arte:** recomenda C — único que traduz o conceito do produto, e não só o nome.
- **Designer de UI:** C gera um ícone simples para a barra/tela inicial; a ponta bicolor
  pode servir de marcador discreto em cabeçalhos.
- **UX:** rejeita A e B pelo risco de leitura como gamificação (estrela, divisas) —
  contrário à seção 7 dos requisitos.
- **Responsividade/acessibilidade:** C mantém silhueta reconhecível em 24 px; dourado
  #A88B4A sobre #0A0A0A tem contraste ≈ 6:1 (AA). Vermelho #8E1A1A é usado só em
  superfícies/símbolo, nunca como cor de texto pequeno sobre preto.

## Recomendação integrada
**Proposta C**, com refinamento na rodada 2: lapidar proporções da ponta, versão
simplificada sem "HTK" para 48 px e menores, ícone maskable com margem de segurança,
versão monocromática (dourado) para uso pequeno.

## Tipografia proposta (todas gratuitas, licença OFL)
- **Big Shoulders Stencil Display** — somente marca e títulos de destaque (estêncil militar).
- **Barlow Condensed** — títulos de tela, rótulos, abas (condensada, cabe bem em tablet).
- **Inter** — texto corrido e números de métricas.
- **JetBrains Mono** — cronômetro (dígitos de largura fixa, não "pulam").

## Paleta proposta
| Uso | Cor |
|---|---|
| Fundo base | #0A0A0A |
| Superfície / grafite | #151515 · #1E1E1E · #2A2A2A |
| Texto principal | #ECE8DF (branco quente) |
| Texto secundário | #8A867E |
| Dourado envelhecido (acento / intelectual) | #A88B4A |
| Vermelho escuro (físico / intensidade) | #7A1414 – #8E1A1A |
| Vermelho para texto de alerta | #C94A4A |
| Cinza descanso | #3A3A3A |
| Verde concluída | #2F5D3A |

Ajuste em relação aos requisitos: nenhum — paleta segue a direção sugerida na seção 2.
