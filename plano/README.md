# Plano-fonte do ciclo (pasta `plano/`)

Esta pasta contém os arquivos que descrevem o plano anual. Eles são validados e
compilados no build (`npm run build`) e o resultado é empacotado no app como
dados somente leitura. O app **nunca** altera o plano; mudar o plano é uma nova
publicação deliberada.

Enquanto não existir `plano/ciclo.json`, o build gera um plano vazio e o app
exibe "Plano anual não carregado". Não há plano de exemplo nesta pasta.

Fonte da verdade do formato: `src/dominio/plano/esquema.ts` (esquema Zod),
`src/dominio/plano/compilador.ts` (regras) e `scripts/compilar-plano.ts` (script).
Todos os objetos são estritos: campo desconhecido é erro.

## Arquivos

| Arquivo | Obrigatório | Conteúdo |
|---|---|---|
| `ciclo.json` | sim (sua ausência = plano não carregado) | identificação e datas do ciclo |
| `versoes.json` | sim | histórico de versões e motivos |
| `metas.json` | não (padrão: sem metas) | metas anuais e mensais |
| `sessoes.json` | sim | catálogo de sessões (o que é cada treino/estudo) |
| `fases.json` | sim | fases, com a semana-tipo de cada uma |
| `excecoes.json` | não (padrão: nenhuma) | ajustes em datas específicas |
| `publicado/ultimo.json` | gerado | último plano publicado (proteção do passado) |

Datas: `AAAA-MM-DD`. Horários: `HH:MM` (00:00 a 23:59).

### `ciclo.json`

Objeto com:

- `id` (texto): identificador do ciclo. Mudar o id em relação ao publicado é erro.
- `inicio`, `fim` (data): limites do ciclo. `fim` não pode ser anterior a `inicio`.
- `fuso`: exatamente `"America/Sao_Paulo"`.
- `versao` (inteiro positivo): deve ser igual à `versao` da última entrada de `versoes.json`.
- `publicadoEm` (data): data da publicação desta versão.

### `versoes.json`

Lista (mínimo 1 item) de objetos `{ "versao": inteiro positivo, "data": data, "motivo": texto não vazio }`,
em ordem crescente; a última deve coincidir com `ciclo.versao`.

### `metas.json`

Objeto `{ "anuais": [...], "mensais": [...] }` (ambos opcionais, padrão `[]`).
Cada meta tem:

- `id` (texto), `descricao` (texto não vazio), `unidade` (texto).
- `pilar`: `fisico`, `intelectual` ou `descanso`.
- `metrica`: `horas_estudo`, `questoes`, `acerto_pct`, `km_corrida`, `conclusao_pct`,
  `melhor_5km_min`, `melhor_10km_min`, `e1rm_supino`, `e1rm_agachamento`, `e1rm_terra`.
- `alvo` (número) e `sentido`: `maior` (atingir ou superar) ou `menor` (atingir ou ficar abaixo).
- Somente nas mensais: `mes` no formato `AAAA-MM`.

### `sessoes.json`

Objeto cujas chaves são os ids das sessões (referenciados por fases e exceções)
e cujos valores têm:

- `titulo` (texto não vazio).
- `duracaoMin` (inteiro positivo).
- `orientacoes` (lista de textos; padrão `[]`).
- `previsto`: objeto com `tipo` e os campos do tipo (abaixo).

Tipos de `previsto`:

- `musculacao` e `pliometria`: `exercicios` (lista com 1 ou mais).
- `mobilidade`: `exercicios` (opcional).
- `corrida`: `modalidade` (`continua`, `longo`, `intervalado`, `ritmo`, `regenerativo`, `teste`);
  opcionais `distanciaKm`, `duracaoMin` (números positivos), `ritmoAlvo` (texto), `estrutura` (lista de textos).
- `velocidade`: `distanciaM` (número positivo) e `repeticoes` (inteiro positivo) obrigatórios;
  opcionais `recuperacao` (texto) e `estrutura` (lista de textos).
- `avaliacao`: `alvo` (`supino_1rm`, `agachamento_1rm`, `terra_1rm`, `corrida_5km`, `corrida_10km`, `outro`);
  opcional `protocolo` (texto).
- `estudo` e `descanso`: sem campos adicionais.

Exercício: `nome` (texto não vazio), `series` (1 ou mais), opcionais `descansoSeg` (inteiro >= 0),
`observacoes` (texto) e `levantamento` (`supino`, `agachamento`, `terra`).
Série (todos os campos opcionais): `repeticoes` (inteiro positivo), `cargaKg` (positivo),
`percentual1RM` (positivo, máximo 110), `esforco` (texto), `segundos` (positivo).

### `fases.json`

Lista (mínimo 1) de fases:

- `id`, `nome` (textos não vazios), `inicio`, `fim` (datas).
- `semana`: objeto com as chaves `seg`, `ter`, `qua`, `qui`, `sex`, `sab`, `dom`
  (todas opcionais, padrão lista vazia). Cada uma é uma lista de itens
  `{ "sessao": id existente em sessoes.json, "horario": "HH:MM" }`.

A mesma sessão pode aparecer mais de uma vez no dia; as ocorrências recebem numeração própria.

### `excecoes.json`

Lista de ajustes por data:

- `data` (data), `motivo` (texto não vazio).
- `remover` (opcional): `"todas"` ou lista de ids de sessão a remover da data.
- `adicionar` (opcional): lista de itens `{ "sessao", "horario" }`.

## Regras que interrompem o build

1. Qualquer campo fora do esquema, ausente ou com tipo/formato errado.
2. `ciclo.fim` anterior a `ciclo.inicio`.
3. `ciclo.versao` diferente da última entrada de `versoes.json`.
4. Sessão de estudo com `duracaoMin` acima de 120 (blocos de estudo de até 2 h).
5. Fase com `fim` anterior ao `inicio`, fora do ciclo, ou sobreposta a outra fase.
6. Fase ou exceção que cita sessão inexistente em `sessoes.json`.
7. Exceção fora do ciclo ou duas exceções na mesma data.
8. Em um mesmo dia, atividades com horários sobrepostos (início + duração invade a seguinte);
   `descanso` não ocupa horário. Atividade que termina depois da meia-noite também é erro.
9. Regra A3 (abaixo).

Dias sem fase cobrindo a data ficam sem atividades.

## Regra A3: o passado nunca muda

Ao compilar, o plano novo é comparado com `publicado/ultimo.json`:

- Datas anteriores a hoje (fuso de São Paulo) não podem ter nenhuma diferença
  em relação ao publicado. Só datas de hoje em diante podem mudar.
- Se qualquer atividade ou meta mudou, `ciclo.versao` precisa ser maior que a
  publicada, com uma nova entrada e o **motivo** em `versoes.json`.
- O `ciclo.id` não pode mudar.

## Fluxo de trabalho

1. Edite os arquivos desta pasta.
2. `npm run plano:compilar` valida e compila; erros são listados e a compilação para.
3. Estando tudo certo, `npm run plano:publicar` compila e grava `plano/publicado/ultimo.json`.
4. Faça commit de `plano/` inteiro, **incluindo** `plano/publicado/ultimo.json`.
   O push na branch `main` publica o app.

Para mudar o plano depois de publicado: altere somente datas futuras, incremente
`ciclo.versao`, acrescente a entrada com o motivo em `versoes.json` e repita os passos 2 a 4.

## Exemplo de formato — valores ilustrativos, não é prescrição

Trecho mínimo apenas para mostrar a estrutura (não é um plano real e não deve ser copiado como conteúdo).

`sessoes.json`:

```json
{
  "exemplo-estudo": {
    "titulo": "Bloco de estudo (exemplo)",
    "duracaoMin": 60,
    "orientacoes": ["texto ilustrativo"],
    "previsto": { "tipo": "estudo" }
  }
}
```

`fases.json`:

```json
[
  {
    "id": "fase-exemplo",
    "nome": "Fase de exemplo",
    "inicio": "2026-12-11",
    "fim": "2027-01-10",
    "semana": {
      "seg": [{ "sessao": "exemplo-estudo", "horario": "08:00" }]
    }
  }
]
```
