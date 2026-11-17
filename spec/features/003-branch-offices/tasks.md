# Tasks 003 — Criação de Novas Filiais (Plano Sequencial TDD)

- **Feature**: `003-branch-offices`
- **Referências**: `spec.md`, `ADR-003-branch-offices.md`, `plan.md`
- **Comando de Testes**: `npm test` (`vitest run`) | **Lint**: `npm run lint` (`oxlint`) | **Build**: `npm run build` (`tsc -b && vite build`)

---

## Fase 1 — Contratos Compartilhados & Catálogo Regional

### Task 1: Definir tipos de Filiais Regionais em `src/Shared/Types/index.ts`
- **Depende de**: —
- **Rastreabilidade**: `spec.md` (RF-01..RF-08), `plan.md` (§3)
- **Escopo**: Adicionar `BranchOperationalFocus`, `BranchStatus`, `BranchRegionOption`, `BranchOffice`, `BranchDayRecord`, `BranchActionValidation` e campo opcional `branchRecords?: BranchDayRecord[]` em `DayRecapData`.
- **Verificação**: `npm run build` sem erros de tipo nos arquivos existentes.

### Task 2: Criar catálogo regional e constantes em `src/Shared/Constants/branchCatalog.ts`
- **Depende de**: Task 1
- **Rastreabilidade**: `spec.md` (RF-01, RF-04, RF-05), `plan.md` (§3)
- **Escopo**: Criar `BRANCH_REGIONS_CATALOG` (Campinas, Belo Horizonte, Curitiba, Recife, Porto Alegre, Rio de Janeiro), `BRANCH_FOCUS_METADATA`, `BRANCH_MANAGER_ELIGIBLE_ROLES` (`coordenador` a `vice_presidente`) e constantes econômicas de abertura/distrato/bônus.
- **Verificação**: Valores econômicos e campos obrigatórios consistentes (`openingCost === depositCost + furnitureCost`).

---

## Fase 2 — Motor Puro de Domínio (TDD)

### Task 3: Escrever testes unitários do motor puro (`src/__tests__/branchEngine.test.ts`) [RED]
- **Depende de**: Task 2
- **Rastreabilidade**: `spec.md` (RF-02..RF-07, RN-01..RN-05), `ADR-003.2`
- **Casos de teste obrigatórios**:
  1. `getMaxBranchesForLevel`: Nível 1 -> 0; Nível 2 -> 1; Nível 3 -> 2; Nível 7+ -> teto do catálogo.
  2. `canOpenBranch`: bloqueia nível < 2, nível < `requiredCompanyLevel`, limite do nível atingido, cidade duplicada, caixa `<= 0` e caixa `< openingCost`.
  3. `canAssignBranchManager`: aceita `coordenador`/`supervisor`/`gerente`/`diretor`/`vice_presidente`; rejeita `estagiario`/`auxiliar`/`assistente`/`analista` e colaborador em consultoria externa ativa.
  4. `calculateBranchDailyPerformance`: eficiência alta + redução de caos com gerente competente; eficiência reduzida (<= 45%), subida de caos e degradação de moral/saúde sem gerente; disparo determinístico de incidente de caos com `rng` injetado (`chaosLevel >= 60`).
  5. Diferenciação entre focos (`producao`, `vendas`, `pd_suporte`) e aplicação de `MacroeconomicShock` e `skill_oratoria_vendas`.
  6. `calculateBranchClosurePenalty` e `calculateBranchesSalesDemandMultiplier` (cap em +24%).
- **Verificação**: Testes falham inicialmente (Red).

### Task 4: Implementar `src/GameEngine/Branches/branchEngine.ts` [GREEN]
- **Depende de**: Task 3
- **Rastreabilidade**: `plan.md` (§4), `ADR-003.2`
- **Escopo**: Implementar todas as funções puras previstas no `plan.md` com clamping `[0, 100]` e injeção opcional de `rng`.
- **Verificação**: `npx vitest run src/__tests__/branchEngine.test.ts` 100% verde.

---

## Fase 3 — Redux Slices, Selectors & Retrocompatibilidade `GameStorage` (TDD)

### Task 5: Escrever testes de Redux e `GameStorage` (`src/__tests__/branchSlicesAndStorage.test.ts`) [RED]
- **Depende de**: Task 4
- **Rastreabilidade**: `spec.md` (RF-05, RF-09), `ADR-003.1`, `ADR-003.4`
- **Casos de teste obrigatórios**:
  1. `companySlice`: `openBranch`, `closeBranch`, `setBranchFocus`, `assignBranchManager` (transfere de Filial A para B limpando A), `settleBranchesDay` (ignora liquidação repetida no mesmo `day`).
  2. `extraReducers`: `fireEmployee` e `triggerIndirectTerminationLawsuit` limpam `managerEmployeeId = null` na filial afetada.
  3. `setupNewCompany`: reseta `branches = []` mesmo se havia filiais na partida anterior.
  4. `loadCompanyState` & `GameStorage.load()`: save v1 legado sem `branches` retorna `branches: []` e valores clamped válidos; `employeeSlice.setEmployeeWorkstation` atualiza mesa corretamente.
  5. `branchSelectors`: cálculo correto de custo fixo diário, bônus de vendas e mapa `employeeId -> BranchOffice`.
- **Verificação**: Testes falham inicialmente (Red).

### Task 6: Atualizar `companySlice.ts`, `employeeSlice.ts` e criar `src/Core/Redux/selectors/branchSelectors.ts` [GREEN]
- **Depende de**: Task 5
- **Rastreabilidade**: `plan.md` (§5), `ADR-003.1`
- **Escopo**: Implementar `branches` e novos reducers/extraReducers em `companySlice.ts`, `setEmployeeWorkstation` em `employeeSlice.ts` e selectors memoizados em `branchSelectors.ts`.
- **Verificação**: Testes de slices e selectors passam.

### Task 7: Implementar normalização retroativa em `src/GameEngine/GameStorage/index.ts` [GREEN]
- **Depende de**: Task 5
- **Rastreabilidade**: `spec.md` (RF-09), `ADR-003.4`
- **Escopo**: Adicionar `migrateSaveState` puro chamado em `GameStorage.load()`, mantendo `STORAGE_KEY = 'presidenting_savegame_v1'`.
- **Verificação**: `npx vitest run src/__tests__/branchSlicesAndStorage.test.ts` 100% verde.

### Task 8: Verificar integração no `useMainMenu.ts` (se necessário ajuste de tipagem)
- **Depende de**: Task 7
- **Rastreabilidade**: `plan.md` (§2)
- **Escopo**: Confirmar que `handleContinueGame` carrega saves sem `branches` passando pelos estados normalizados sem exceções.
- **Verificação**: `npm run build` sem erros.

---

## Fase 4 — Integração `financialEngine.ts` & `npcEngine.ts` (TDD)

### Task 9: Escrever testes de integração econômica e NPC (`src/__tests__/branchFinancialAndNpcIntegration.test.ts`) [RED]
- **Depende de**: Task 6
- **Rastreabilidade**: `spec.md` (RF-04, RF-05, RF-06, RF-08), `ADR-003.2`
- **Casos de teste obrigatórios**:
  1. `processEndOfDayBranches`: credita receita e debita aluguel/custo fixo diário no `financeSlice`; registra `[Filial <Cidade>]` no `history`.
  2. **Idempotência**: chamar `processEndOfDayBranches` duas vezes no mesmo `day` (ex.: às 18h e no `handleEndDay`) não duplica lançamentos nem `daysOpen`.
  3. Foco `'producao'` produz unidades em `products` consumindo `rawMaterials`; foco `'pd_suporte'` contribui com `advancePatentResearchDay` / reputação.
  4. Sem gerente e com caos disparando incidente (`rng` fixo), debita despesa extraordinária e emite notificação de alerta.
  5. `buildEmployeeDayRecords`: gerente de filial não aparece como `"Ocioso(a)"` e exibe resumo da filial gerenciada.
  6. `processHourlyNPCs`: gerente em filial sem `workstationId` na Sede NÃO perde `-5` de moral nem quebra estação da Sede.
- **Verificação**: Testes falham inicialmente (Red).

### Task 10: Integrar `processEndOfDayBranches` e ajustes de gerente em `src/GameEngine/Economy/financialEngine.ts` [GREEN]
- **Depende de**: Task 9
- **Rastreabilidade**: `plan.md` (§6)
- **Escopo**: Implementar `processEndOfDayBranches`, aplicar multiplicador comercial de filiais, filtrar gerentes de filiais da produção/venda da Sede, atualizar `buildEmployeeDayRecords` e chamar no bloco `hour === game.workshift.endHour`.
- **Verificação**: Parte financeira dos testes da Task 9 passa.

### Task 11: Proteger gerente de filial em `src/GameEngine/NPC/npcEngine.ts` [GREEN]
- **Depende de**: Task 9
- **Rastreabilidade**: `plan.md` (§6), `ADR-003.2`
- **Escopo**: Detectar `managedBranch` em `processHourlyNPCs`, pular penalidade de falta de mesa na Sede e quebra de workstation da Sede, e usar pensamentos contextuais de gestão regional.
- **Verificação**: `npx vitest run src/__tests__/branchFinancialAndNpcIntegration.test.ts` 100% verde.

---

## Fase 5 — Interface Pixel Art, Hooks e Modais (TDD)

### Task 12: Escrever testes de componentes e hook (`src/__tests__/branchManagementUI.test.tsx`) [RED]
- **Depende de**: Task 11
- **Rastreabilidade**: `spec.md` (RF-01..RF-10), `ADR-003.3`
- **Casos de teste obrigatórios**:
  1. `TopNavigation` não recebe nenhuma aba extra; `OfficeUnitSwitcher` alterna entre `Sede Principal` e `Filiais & Expansão`.
  2. `BranchManagementHub`: bloqueia abertura no Nível 1; permite abrir no Nível 2 com caixa suficiente; exibe cards de filiais ativas com mudança de foco, alocação/recolhimento de gerente elegível (excluindo estagiário/auxiliar) e encerramento.
  3. `DayRecapModal`: exibe aba `Filiais` e resumo no `Balanço Geral` quando `branchRecords` está preenchido, e continua funcionando normalmente quando `branchRecords` está ausente (saves antigos).
  4. `StaffManagement` / `EmployeeCard`: exibe indicação `📍 Filial <Cidade>` quando o colaborador gerencia uma filial.
- **Verificação**: Testes falham inicialmente (Red).

### Task 13: Criar molecules `OfficeUnitSwitcher` e `BranchCard` (`index.tsx` + `style.ts`) [GREEN]
- **Depende de**: Task 12
- **Rastreabilidade**: `Begin.md` (Atomic Design, `<Nome>/index.tsx` + `style.ts`), `plan.md` (§7)
- **Escopo**: Criar ambos os componentes seguindo estética Pixel Art (`PixelBadge`, `PixelButton`, `styled-components` + Tailwind).

### Task 14: Criar organism `BranchManagementHub` (`index.tsx` + `style.ts`) [GREEN]
- **Depende de**: Task 13
- **Rastreabilidade**: `plan.md` (§7)
- **Escopo**: Painel consolidado de filiais ativas + catálogo regional de abertura com preview de custos/bônus e seletor opcional de gerente inicial.

### Task 15: Criar hook `src/UI/Screens/Company/hooks/useBranchManagement.ts` e integrar em `useCompanyScreen.ts` [GREEN]
- **Depende de**: Task 14
- **Rastreabilidade**: `ADR-003.3`, `plan.md` (§7)
- **Escopo**: Implementar ações de abrir, trocar foco, alocar/transferir/recolher gerente (com gestão de mesa livre na Sede) e encerrar filial; integrar `processEndOfDayBranches` e `branchRecords` no `handleEndDay` de `useCompanyScreen.ts`.

### Task 16: Integrar `OfficeUnitSwitcher` e `BranchManagementHub` em `src/UI/Screens/Company/templates/index.tsx` [GREEN]
- **Depende de**: Task 15
- **Rastreabilidade**: `spec.md` (RF-10), `ADR-003.3`
- **Escopo**: Na aba `activeTab === 'office'`, renderizar `OfficeUnitSwitcher` acima de `OfficeSimulationView` / `BranchManagementHub`; passar props de filiais para `DayRecapModal`, `StaffManagement`, `EmployeeInteractionModal` e `FinancialLedger`.

### Task 17: Atualizar `DayRecapModal` (`index.tsx` + `style.ts`) para fechamento de filiais [GREEN]
- **Depende de**: Task 16
- **Rastreabilidade**: `spec.md` (RF-08)
- **Escopo**: Exibir bloco de resumo de filiais no `Balanço Geral` e aba dedicada `🗺️ Filiais` listando `BranchDayRecord[]`.

### Task 18: Atualizar `StaffManagement`, `EmployeeCard`, `EmployeeInteractionModal` e `FinancialLedger` [GREEN]
- **Depende de**: Task 16
- **Rastreabilidade**: `spec.md` (RF-05, RF-10), `plan.md` (§2, §7)
- **Escopo**: Mostrar badge `📍 Filial <Cidade>` para gerentes alocados, permitir transferência/recolhimento de líderes na aba `Carreira & Lotação` do `EmployeeInteractionModal` e mostrar sub-info de custo fixo diário de filiais no `FinancialLedger`.
- **Verificação**: `npx vitest run src/__tests__/branchManagementUI.test.tsx` 100% verde.

---

## Fase 6 — Verificação Global & Regressão

### Task 19: Revisão de consistência, lint e tipagem estrita
- **Depende de**: Task 18
- **Escopo**: Verificar conformidade com `Begin.md` (nenhuma lógica pesada em templates, nenhum componente fora de `<Nome>/index.tsx` + `style.ts`, nenhuma aba adicionada em `TopNavigation`).
- **Comandos**: `npm run lint && npm run build`.

### Task 20: Executar suíte completa de testes e validar regressão
- **Depende de**: Task 19
- **Comandos**: `npm test` (todos os testes novos e existentes verdes) e validação manual/Playwright opcional de fluxo completo (Sede -> Nível 2 -> Abrir Filial -> Alocar Gerente -> Fechar Dia -> `DayRecapModal` -> Salvar/Recarregar save legado).
