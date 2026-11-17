# BUG-QA-003 — Estado obsoleto no fechamento diário e contenção nas suítes

**Data:** 25 de Setembro de 2026  
**Status:** Corrigido e validado

## Causa raiz

`handleEndDay` em `useCompanyScreen` capturava `market.commercialInquiries`, mas esse valor não estava nas dependências do `useCallback`. Depois de uma atualização do mercado, o fechamento podia montar `DayRecapData` com a lista anterior de sondagens comerciais.

As falhas de worker e o timeout visual observados durante a auditoria foram reproduzidos apenas quando verificações pesadas eram iniciadas simultaneamente. Os comandos sequenciais documentados passaram; a espera do menu também foi tornada semântica usando o heading `PRESIDENTING`.

## Correções

- Adicionada a dependência `market.commercialInquiries` ao callback de fechamento.
- Adicionado teste de regressão no fluxo diário para confirmar que uma sondagem aceita aparece no resumo.
- Substituído o locator textual do primeiro teste visual por `getByRole('heading', { name: 'PRESIDENTING' })`.
- Removida a sincronização via `useEffect` no menu e no wizard; a atualização das mesas agora ocorre no handler explícito.
- Estabilizado `checkUrgentAlerts` com `useCallback` e dependência correta no loop.

## Validação

- `npm test`: 14 suites, 114 testes aprovados.
- `npm test -- --maxWorkers=1`: 14 suites, 114 testes aprovados.
- `npm run test:visual`: 24 testes aprovados.
- `npm run build`: aprovado.
- `npm run lint`: aprovado com quatro warnings preexistentes de `PixelAvatar` (`react(only-export-components)`).
