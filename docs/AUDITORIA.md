# Auditoria final (F10) — 11/12/2026

Base: `REQUISITOS_v2.txt`, decisões D1–D9 e A1–B12, matriz `RASTREABILIDADE.md`.
Revisão externa pendente: **Octopus** (pedido do usuário), quando liberado (ver CLAUDE.md).

## Resultado dos testes
- Verificação de tipos (TypeScript estrito): sem erros.
- Unidade (Vitest): **42/42** — datas/fuso, compilador do plano, estados, bloqueio de futuro,
  tolerância de 02h00, encerramento (1, 3 e 30 dias, início de uso, fim do ciclo), fórmulas,
  sequência com descanso, 1RM estimado, cronômetro, validações, SHA-256 (vetores oficiais),
  cadeia de integridade, backup válido/adulterado/de outro ciclo, serviço completo com banco.
- Ponta a ponta (Playwright): **30/30** — 10 cenários × tablet paisagem, tablet retrato e celular.

## Defeitos encontrados e corrigidos durante a construção
1. Hash assíncrono (crypto.subtle) encerrava a transação do banco antes da gravação — trocado por
   SHA-256 síncrono verificado contra vetores oficiais e o Node.
2. Verificação de integridade não rodava com o app vazio ("Verificando…" eterno).
3. Calendário mostrava "0%" em dias anteriores ao início de uso (contrariava D8).
4. Concordância de número em textos de contagem.
5. Verde de "concluída" indistinguível do dourado para daltonismo — paleta revalidada.

## Segurança e privacidade
- Sem HTML injetado, `eval`, segredos ou requisições a terceiros; CSP restringe conexões à própria origem.
- Dependências de produção: 0 vulnerabilidades. Ferramentas de build: 4 moderadas (glob/minimatch,
  usadas só na geração do service worker; não chegam ao app).
- Registros ficam só no tablet; o repositório público contém código (e, futuramente, o plano), nunca registros.

## Limitações que permanecem
| Limitação | Consequência | Mitigação |
|---|---|---|
| Plano anual real inexistente | App mostra "Plano anual não carregado" | Formato documentado em `plano/README.md`; depende dos dados do usuário |
| Não testado no tablet real | Instalação, tela cheia, splash e persistência não confirmados no aparelho | Checklist manual (RASTREABILIDADE.md) após publicação |
| Publicação | Workflow pronto, mas o repositório não tem branch `main` nem Pages ativado | Requer autorização do usuário |
| Perda de dados locais | Limpeza do Chrome/troca de aparelho apaga dados | Backup manual + indicador D9 + pedido de armazenamento persistente |
| Imutabilidade garantida pelo app | Ferramentas técnicas podem alterar o banco | Cadeia de hash detecta e avisa |
| Registro exige internet (D3) | Sem conexão, não registra | Aviso claro; registra ao reconectar no mesmo dia |
| Splash nativa gerada pelo Android | Não é totalmente personalizável | Splash interna com brasão completo |
| Fórmula de 1RM (Epley) | Precisa de confirmação da equipe física | Rotulada como estimativa |
