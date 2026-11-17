# Estabilização e Correções de Qualidade — Plano de Implementação

> **Para agentes:** usar `superpowers:executing-plans` ou `superpowers:subagent-driven-development` para executar este plano tarefa por tarefa. Cada etapa usa checkbox para acompanhamento.

**Objetivo:** corrigir o risco de dados obsoletos no fechamento diário, tornar as suítes de teste confiáveis sob os comandos documentados e alinhar a documentação ao estado real do projeto.

**Arquitetura:** manter a lógica de negócio em Redux/GameEngine e limitar as mudanças de produção ao hook que monta o resumo diário. A estabilidade de testes será resolvida na configuração do Vitest/Playwright e nos testes, sem mascarar falhas funcionais. O backlog de novas funcionalidades continuará separado desta correção de qualidade.

**Stack:** React 19, TypeScript 6, Redux Toolkit, Vitest 5, Playwright, Vite, oxlint.

**Especificação:** `NEXT_STEPS.md`, `spec/features/000-game-overview-and-roadmap.md`, `spec/qa/001-visual-and-flows-test-report.md` e `spec/qa/002-market-newspaper-and-visual-tests-report.md`.

## Restrições globais

- Não alterar funcionalidades do backlog durante esta rodada.
- Não enfraquecer asserções nem atualizar snapshots para esconder regressões.
- Preservar a estrutura `index.tsx` + `style.ts` dos componentes existentes.
- O comando documentado `npm test` deve ser reproduzível em ambiente com recursos limitados.
- A validação final deve incluir testes unitários/integrados, build, lint e Playwright visual.
- Não sobrescrever alterações não relacionadas já presentes no worktree.

## Focos de revisão

- Atualização de sondagens comerciais entre uma renderização e o fechamento do expediente: o `DayRecapModal` deve receber a lista atual.
- Execução do Vitest com workers concorrentes: nenhum worker deve expirar por configuração excessivamente agressiva.
- Execução inicial do Playwright após iniciar o Vite: o primeiro cenário deve aguardar uma condição estável da aplicação.
- Warnings de dependência de hooks: callbacks e effects não podem capturar estado antigo.
- Divergência entre contagem real de testes e relatórios QA: a documentação deve refletir os 14 arquivos/114 testes atuais.

### Task 1: Corrigir estado obsoleto no fechamento diário

**Arquivos:**
- Modificar: `src/UI/Screens/Company/hooks/useCompanyScreen.ts:973-1007`
- Testar: `src/__tests__/flow-16-daily-attribution-tenders-and-esg.test.tsx` ou novo caso no mesmo arquivo

**Interfaces:**
- Consome: `market.commercialInquiries` do estado Redux usado por `useCompanyScreen`.
- Produz: `handleEndDay` sempre deve construir `DayRecapData.commercialInquiries` com o valor correspondente à renderização atual.

- [x] **Passo 1: escrever o teste de regressão**

  Montar o hook/tela com uma lista inicial de sondagens, atualizar o estado de mercado para uma lista diferente e acionar o fechamento do expediente. Verificar que a ação `endDay` contém a segunda lista, não a inicial.

- [x] **Passo 2: executar somente o teste novo**

  Rodar:

  ```bash
  npx vitest run src/__tests__/flow-16-daily-attribution-tenders-and-esg.test.tsx --maxWorkers=1
  ```

  Resultado esperado antes da correção: falha ou demonstração do callback usando a lista antiga.

- [x] **Passo 3: aplicar a correção mínima**

  Incluir `market.commercialInquiries` na lista de dependências do `useCallback` de `handleEndDay`; não mover a lógica nem alterar o contrato de `DayRecapData`.

- [x] **Passo 4: validar a regressão**

  Reexecutar o comando do passo 2 e confirmar aprovação do caso novo e dos casos existentes do fluxo 16.

### Task 2: Tornar o Vitest confiável no comando documentado

**Arquivos:**
- Modificar: `vite.config.ts:21-29`
- Modificar: `package.json: scripts.test` somente se a configuração não bastar
- Testar: todos os arquivos em `src/__tests__/**/*.test.{ts,tsx}`
- Atualizar: `NEXT_STEPS.md: seção 3`

**Interfaces:**
- Consome: configuração atual do Vitest (`pool: 'threads'`, `maxWorkers: 3`).
- Produz: `npm test` executa 14 suites e 113 testes sem timeout de inicialização.

- [x] **Passo 1: reproduzir o comportamento baseline**

  Rodar duas vezes, sem executar Playwright em paralelo:

  ```bash
  npm test
  ```

  Registrar se ocorre timeout de worker. A execução serial conhecida como referência é `npm test -- --maxWorkers=1`.

- [x] **Passo 2: escolher a menor configuração estável**

  Ajustar `maxWorkers` para um valor compatível com o ambiente do projeto ou configurar o pool para reutilizar um worker quando necessário. Não aumentar timeouts para esconder falhas de teste; o objetivo é reduzir a pressão de inicialização.

- [x] **Passo 3: validar em duas modalidades**

  Rodar:

  ```bash
  npm test
  npm test -- --maxWorkers=1
  ```

  Resultado esperado: 14/14 suites e 113/113 testes aprovados nos dois comandos, ou registrar explicitamente a limitação ambiental caso o comando paralelo permaneça instável.

### Task 3: Remover a condição de corrida do primeiro teste visual

**Arquivos:**
- Modificar: `e2e/visual/01-main-menu.visual.spec.ts:5-16`
- Opcionalmente modificar: `playwright.config.ts` apenas se a correção local do teste não resolver

**Interfaces:**
- Consome: servidor Vite iniciado pelo `webServer` e menu principal renderizado em `/`.
- Produz: o teste inicial do menu espera uma condição semântica estável antes do screenshot.

- [x] **Passo 1: criar uma reprodução isolada**

  Rodar:

  ```bash
  npx playwright test e2e/visual/01-main-menu.visual.spec.ts --project=chromium-desktop
  ```

  Repetir ao menos três vezes se a falha intermitente reaparecer.

- [x] **Passo 2: substituir a espera frágil**

  Trocar `page.waitForSelector('text=PRESIDENTING')` por um locator semântico estável, por exemplo:

  ```ts
  await expect(page.getByRole('heading', { name: 'PRESIDENTING' })).toBeVisible();
  ```

  Manter a limpeza do `localStorage` antes do reload e aguardar `document.fonts.ready` antes do screenshot.

- [x] **Passo 3: validar o arquivo e a suíte completa**

  Rodar o arquivo isolado e depois:

  ```bash
  npm run test:visual
  ```

  Resultado esperado: 24/24 testes aprovados sem atualizar snapshots.

### Task 4: Tratar warnings de hooks sem alterar comportamento

**Arquivos:**
- Revisar: `src/GameEngine/Loop/gameLoop.ts:123`
- Revisar: `src/UI/Screens/MainMenu/hooks/useMainMenu.ts:20-22`
- Revisar: `src/UI/Screens/NewGameWizard/hooks/useNewGameWizard.ts:132-147`
- Revisar: `src/UI/Screens/Company/hooks/useCompanyScreen.ts:973-1007`
- Testar: suites relacionadas aos fluxos 1, 2–7, 8, 14, 16 e 19

**Interfaces:**
- Consome: regras atuais de ciclo de jogo, inicialização do menu e sincronização das configurações de mesas.
- Produz: lint sem warnings novos e sem regressão de comportamento.

- [x] **Passo 1: corrigir primeiro as dependências funcionais**

  Incluir `checkUrgentAlerts` nas dependências do effect somente se a função for estabilizada com `useCallback`; se isso causar recriação do intervalo, extrair a leitura do estado para dentro do callback do intervalo ou usar uma ref. Não inserir dependência cegamente.

- [x] **Passo 2: avaliar os `setState` em effects**

  Manter o effect do wizard apenas se ele for necessário para sincronizar `deskConfigs` com `desksToBuy`; caso contrário, derivar o valor durante render ou atualizar no handler que altera `desksToBuy`. Para `useMainMenu`, considerar inicialização lazy de `hasSaveGame` apenas se não quebrar o acesso ao `localStorage` nos testes/SSR.

- [x] **Passo 3: executar lint e testes relacionados**

  Rodar:

  ```bash
  npm run lint
  npx vitest run src/__tests__/flow-1-main-menu.test.tsx src/__tests__/flow-2-to-7-wizard.test.tsx src/__tests__/flow-8-day-cycle.test.tsx src/__tests__/flow-14-departure-and-rich-events.test.tsx src/__tests__/flow-16-daily-attribution-tenders-and-esg.test.tsx src/__tests__/flow-19-office-chaotic-events.test.tsx --maxWorkers=1
  ```

  Resultado esperado: zero warnings de hooks introduzidos pela alteração e todos os fluxos aprovados.

### Task 5: Atualizar os relatórios e o backlog

**Arquivos:**
- Modificar: `spec/qa/001-visual-and-flows-test-report.md`
- Modificar: `spec/qa/002-market-newspaper-and-visual-tests-report.md`
- Modificar: `NEXT_STEPS.md`
- Criar, se necessário: `spec/bugs/001-stale-day-recap-and-test-flakiness.md`

**Interfaces:**
- Consome: resultados finais das tarefas 1–4.
- Produz: documentação com contagens verificadas, limitações conhecidas e backlog explicitamente priorizado.

- [x] **Passo 1: atualizar números somente após os comandos finais**

  Registrar 14 suites/113 testes Vitest, 24 testes Playwright, resultado do build e resultado do lint. Não manter a afirmação anterior de 63 testes.

- [x] **Passo 2: registrar o bug e a causa raiz**

  Documentar o callback sem `market.commercialInquiries` como bug de captura de estado e a falha visual/worker como problema de estabilidade de execução, caso a correção de configuração seja aplicada.

- [x] **Passo 3: preservar o backlog de produto**

  Manter as seis frentes de `NEXT_STEPS.md` como backlog futuro, sem marcá-las como implementadas pela correção de qualidade.

## Validação final

- [x] `npm test`
- [x] `npm test -- --maxWorkers=1`
- [x] `npm run lint`
- [x] `npm run build`
- [x] `npm run test:visual`
- [x] `git diff --check`
- [x] Revisar `git diff` e confirmar que nenhuma alteração não relacionada foi incluída.

## Gaps conhecidos

- O plano não implementa as seis funcionalidades de produto do backlog; cada uma deve ganhar sua própria especificação/plan antes de codificação.
- A correção de warnings de `setState` em effects exige validação comportamental; se a mudança aumentar o escopo ou alterar UX, deve ser separada desta rodada.
