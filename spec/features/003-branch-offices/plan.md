# Plan 003 — Arquitetura e Plano Técnico: Criação de Novas Filiais

- **Feature**: `003-branch-offices`
- **Spec**: `spec/features/003-branch-offices/spec.md`
- **ADRs**: `spec/features/003-branch-offices/ADR-003-branch-offices.md`
- **Convenções Obrigatórias**: `Begin.md`

---

## 1. Visão Geral da Arquitetura & Fluxos

```mermaid
flowchart TD
    UI_Template["CompanyScreenTemplate (activeTab === 'office')"]
    UI_Switcher["Molecule: OfficeUnitSwitcher ('hq' | 'branches')"]
    UI_Office["Organism: OfficeSimulationView (Sede)"]
    UI_BranchHub["Organism: BranchManagementHub"]
    UI_BranchCard["Molecule: BranchCard"]
    UI_Recap["Organism: DayRecapModal (Aba Filiais)"]

    Hook_Main["Hook: useCompanyScreen"]
    Hook_Branch["Hook: useBranchManagement"]

    Engine_Branch["GameEngine/Branches/branchEngine.ts (Puro)"]
    Engine_Fin["GameEngine/Economy/financialEngine.ts"]
    Engine_NPC["GameEngine/NPC/npcEngine.ts"]
    Storage["GameEngine/GameStorage/index.ts"]

    Slice_Company["Core/Redux/companySlice (branches: BranchOffice[])"]
    Slice_Employee["Core/Redux/employeeSlice (employees, lawsuits)"]
    Slice_Finance["Core/Redux/financeSlice (cash, history)"]
    Selectors["Core/Redux/selectors/branchSelectors.ts"]

    UI_Template --> UI_Switcher
    UI_Switcher --> UI_Office
    UI_Switcher --> UI_BranchHub
    UI_BranchHub --> UI_BranchCard
    UI_Template --> UI_Recap

    UI_Template --> Hook_Main
    Hook_Main --> Hook_Branch
    Hook_Branch --> Engine_Branch
    Hook_Branch --> Slice_Company
    Hook_Branch --> Slice_Employee
    Hook_Branch --> Slice_Finance

    Engine_Fin --> Engine_Branch
    Engine_Fin --> Slice_Company
    Engine_Fin --> Slice_Finance
    Engine_NPC --> Slice_Company
    Engine_NPC --> Slice_Employee

    Slice_Company -. "extraReducers: fireEmployee / indirectLawsuit" .-> Slice_Employee
    Hook_Main --> Storage
    UI_BranchHub --> Selectors
```

### Fluxo de Fechamento Diário Idempotente (18h ou Encerrar Expediente)

```mermaid
sequenceDiagram
    participant Loop as useGameLoop / handleEndDay
    participant Fin as financialEngine.ts
    participant BranchEng as branchEngine.ts (Puro)
    participant Redux as Redux Store (company / finance)
    participant Modal as DayRecapModal

    Loop->>Fin: processEndOfDayBranches(dispatch, state)
    Fin->>Fin: Checa hasBranchesSettledToday(state, day)
    alt Ainda não liquidado hoje
        loop Para cada BranchOffice em company.branches
            Fin->>BranchEng: calculateBranchDailyPerformance(branch, region, manager, shock, skills)
            BranchEng-->>Fin: BranchDailyCalculationResult (revenue, fixedCost, incidentCost, focusPerks, nextMetrics)
            Fin->>Redux: dispatch(addRevenue / addExpense)
            Fin->>Redux: dispatch(produceStock/consumeRawMaterials ou advancePatentResearchDay) [conforme foco]
        end
        Fin->>Redux: dispatch(settleBranchesDay({ day, results }))
    else Já liquidado hoje
        Fin-->>Loop: No-op (idempotência garantida)
    end
    Loop->>Fin: buildBranchDayRecords(freshState)
    Fin-->>Modal: DayRecapData com branchRecords[]
```

---

## 2. Mapa de Arquivos (Novos e Modificados)

### Arquivos a Criar
1. `src/Shared/Constants/branchCatalog.ts`
   - `BRANCH_REGIONS_CATALOG`, `BRANCH_FOCUS_METADATA`, `BRANCH_MANAGER_ELIGIBLE_ROLES`, constantes econômicas.
2. `src/GameEngine/Branches/branchEngine.ts`
   - Lógica pura e determinística de validação, eficiência, receita, caos, incidentes, encerramento e resumo diário.
3. `src/Core/Redux/selectors/branchSelectors.ts`
   - Selectors memoizados (`selectBranches`, `selectMaxBranchesAllowed`, `selectBranchesDailyFixedCost`, `selectBranchSalesDemandBonusPct`, `selectEmployeeManagedBranchMap`).
4. `src/UI/Components/molecules/OfficeUnitSwitcher/index.tsx` & `style.ts`
   - Seletor retrô pixel art `🏢 Sede Principal` / `🗺️ Filiais & Expansão`.
5. `src/UI/Components/molecules/BranchCard/index.tsx` & `style.ts`
   - Card de gestão individual da filial (status, foco, gerente, saúde/moral/caos, financeiro, encerramento).
6. `src/UI/Components/organisms/BranchManagementHub/index.tsx` & `style.ts`
   - Painel completo de filiais ativas + catálogo de abertura de novas praças regionais.
7. `src/UI/Screens/Company/hooks/useBranchManagement.ts`
   - Hook especializado de ações de filial (abrir, trocar foco, alocar/transferir/recolher gerente, fechar filial).
8. Suítes de teste em `src/__tests__/`:
   - `src/__tests__/branchEngine.test.ts`
   - `src/__tests__/branchSlicesAndStorage.test.ts`
   - `src/__tests__/branchFinancialAndNpcIntegration.test.ts`
   - `src/__tests__/branchManagementUI.test.tsx`

### Arquivos a Modificar (Cirurgicamente)
1. `src/Shared/Types/index.ts` — adicionar tipos de filial e `branchRecords?: BranchDayRecord[]` em `DayRecapData`.
2. `src/Core/Redux/slices/companySlice.ts` — adicionar `branches: BranchOffice[]`, reducers de filial, `extraReducers` de demissão, reset em `setupNewCompany` e normalização em `loadCompanyState`.
3. `src/Core/Redux/slices/employeeSlice.ts` — adicionar reducer `setEmployeeWorkstation` e normalização defensiva em `loadEmployeeState`.
4. `src/GameEngine/GameStorage/index.ts` — adicionar `migrateSaveState` na leitura de saves legados.
5. `src/GameEngine/Economy/financialEngine.ts` — integrar `processEndOfDayBranches`, `buildBranchDayRecords`, ajuste em `buildEmployeeDayRecords` e exclusão de gerente de filial dos loops de Sede (`processHourlyEconomy`).
6. `src/GameEngine/NPC/npcEngine.ts` — isentar gerente alocado em filial da penalidade de "sem mesa na Sede" e de quebra de workstation da Sede.
7. `src/UI/Screens/Company/hooks/useCompanyScreen.ts` — compor `useBranchManagement`, chamar `processEndOfDayBranches` no `handleEndDay` antes de consolidar `DayRecapData`, incluir `branchRecords`.
8. `src/UI/Screens/Company/templates/index.tsx` — integrar `OfficeUnitSwitcher` e `BranchManagementHub` dentro da aba `'office'`, passar props opcionais para `DayRecapModal`, `StaffManagement`, `EmployeeInteractionModal`, `FinancialLedger`.
9. `src/UI/Components/organisms/DayRecapModal/index.tsx` & `style.ts` — exibir resumo no Balanço Geral e aba `Filiais`.
10. `src/UI/Components/molecules/EmployeeCard/index.tsx` & `src/UI/Components/organisms/StaffManagement/index.tsx` — badge `📍 Filial <Cidade>` para gerentes lotados em filial.
11. `src/UI/Components/organisms/EmployeeInteractionModal/index.tsx` — exibição de lotação atual + seletor de transferência/recolhimento de filial na aba `Carreira & Lotação` para cargos elegíveis.
12. `src/UI/Components/organisms/FinancialLedger/index.tsx` — exibir sub-linha opcional do custo diário fixo das filiais ativas.

---

## 3. Contratos e Tipos (`src/Shared/Types/index.ts` e `branchCatalog.ts`)

### Novos Tipos em `src/Shared/Types/index.ts`
```ts
export type BranchOperationalFocus = 'producao' | 'vendas' | 'pd_suporte';

export type BranchStatus = 'active' | 'crisis';

export interface BranchRegionOption {
  id: string;
  city: string;
  state: string;
  nickname: string;
  description: string;
  humorousFlavor: string;
  requiredCompanyLevel: number;
  depositCost: number;
  furnitureCost: number;
  openingCost: number;
  dailyFixedCost: number;
  baseDailyRevenue: number;
  suggestedFocus: BranchOperationalFocus;
  focusMultipliers: Record<BranchOperationalFocus, number>;
  moraleDecayModifier: number; // Ex: 0.7 em BH (-30% decaimento), 1.0 padrão
  chaosGainModifier: number;   // Ex: 0.75 em Curitiba, 1.15 no RJ
  icon: string;
}

export interface BranchOffice {
  id: string;
  regionId: string;
  name: string;
  city: string;
  state: string;
  focus: BranchOperationalFocus;
  managerEmployeeId: string | null;
  health: number;            // 0 - 100
  morale: number;            // 0 - 100
  chaosLevel: number;        // 0 - 100
  dailyFixedCost: number;
  lastDayRevenue: number;
  lastDayExpense: number;
  lastDayProfit: number;
  lastDayEfficiency: number; // percentual 0 - 150
  daysOpen: number;
  openedAtDay: number;
  lastSettledDay: number;    // 0 se nunca liquidada; garante idempotência diária
  status: BranchStatus;
  lastIncidentSummary?: string;
}

export interface BranchDayRecord {
  branchId: string;
  branchName: string;
  city: string;
  state: string;
  focus: BranchOperationalFocus;
  managerName: string | null;
  revenue: number;
  fixedCost: number;
  incidentCost: number;
  netProfit: number;
  efficiencyPct: number;
  health: number;
  morale: number;
  chaosLevel: number;
  status: BranchStatus;
  incidentSummary?: string;
}

export interface BranchActionValidation {
  valid: boolean;
  reason?: string;
}
```

Extensão retrocompatível em `DayRecapData`:
```ts
export interface DayRecapData {
  // ...campos existentes inalterados
  branchRecords?: BranchDayRecord[];
}
```

### Constantes em `src/Shared/Constants/branchCatalog.ts`
- `BRANCH_MANAGER_ELIGIBLE_ROLES: EmployeeRole[] = ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente']`
- `BRANCH_OPENING_XP_REWARD = 120`
- `BRANCH_OPENING_REPUTATION_BONUS = 5`
- `BRANCH_CLOSURE_PENALTY_DAYS = 5`
- `MAX_BRANCH_SALES_DEMAND_BONUS_PCT = 24`
- `BRANCH_SALES_BONUS_PER_ACTIVE_UNIT_PCT = 8`
- `BRANCH_FOCUS_METADATA: Record<BranchOperationalFocus, { label: string; badgeColor: string; revenueMultiplier: number; perkSummary: string; icon: string }>`
- `BRANCH_REGIONS_CATALOG: BranchRegionOption[]` (6 regiões descritas em `spec.md`).

---

## 4. Camada de Domínio (`src/GameEngine/Branches/branchEngine.ts`)

### Assinaturas Principais (100% Puras)
1. `getMaxBranchesForLevel(level: number): number`
   - `if (level < 2) return 0;`
   - `return Math.min(BRANCH_REGIONS_CATALOG.length, level - 1);`
2. `canOpenBranch({ companyLevel, cash, branches, region }): BranchActionValidation`
   - Verifica `companyLevel >= 2`, `companyLevel >= region.requiredCompanyLevel`, `branches.length < getMaxBranchesForLevel(companyLevel)`, `!branches.some(b => b.regionId === region.id)`, `cash > 0 && cash >= region.openingCost`.
3. `canAssignBranchManager({ employee, targetBranchId, branches, activeConsulting }): BranchActionValidation`
   - Verifica `BRANCH_MANAGER_ELIGIBLE_ROLES.includes(employee.role)` e ausência em `activeConsulting`.
4. `calculateBranchClosurePenalty(branch: BranchOffice): number`
   - Retorna `branch.dailyFixedCost * BRANCH_CLOSURE_PENALTY_DAYS`.
5. `calculateBranchDailyPerformance({ branch, region, manager, macroShock, unlockedSkills, rng = Math.random }): BranchDailyCalculationResult`
   - Determina se há gerente ativo (`manager !== null && manager.status !== 'absent'`).
   - Calcula `efficiency`, `dailyRevenue`, `fixedCost = branch.dailyFixedCost`, evolução de `nextChaosLevel`, `nextMorale`, `nextHealth`, `nextStatus` (`health < 30 || nextChaosLevel >= 75 ? 'crisis' : 'active'`).
   - Quando sem gerente ativo e `nextChaosLevel >= 60`: calcula probabilidade de incidente regional (`Math.min(0.65, (nextChaosLevel - 45) / 100) * region.chaosGainModifier`); se `rng() < prob`, seleciona incidente cômico regional determinístico a partir de `rng()`, aplicando `incidentCost` (`180` a `480`) e queda extra de moral/saúde.
   - Calcula `focusEffects`:
     - `producao`: `extraProductionUnits` (calculado proporcionalmente à eficiência, limitado a `2..12` unidades).
     - `pd_suporte`: `advancePatentBonus: boolean` (se eficiência >= 90% e `daysOpen % 2 === 1`), `reputationBonus: number` (`+1` a cada 3 dias estáveis).
6. `calculateBranchesSalesDemandMultiplier(branches: BranchOffice[]): number`
   - Soma `+8%` por filial em foco `'vendas'` com `status === 'active'` e `health >= 40`, limitado a `+24%` (`1.24`).
7. `buildBranchDayRecords(branches: BranchOffice[], employees: Employee[]): BranchDayRecord[]`
   - Converte o estado pós-liquidação das filiais para exibição no `DayRecapModal`.

---

## 5. Camada Redux (`companySlice.ts`, `employeeSlice.ts`, `branchSelectors.ts`)

### `companySlice.ts`
- `CompanyState` ganha `branches: BranchOffice[]` (default `[]` em `initialState`).
- Reducers novos:
  - `openBranch(state, action: PayloadAction<{ branch: BranchOffice }>)`: valida duplicidade/limite defensivamente no reducer e insere em `state.branches`.
  - `closeBranch(state, action: PayloadAction<{ branchId: string }>)`: remove filial pelo `id`.
  - `setBranchFocus(state, action: PayloadAction<{ branchId: string; focus: BranchOperationalFocus }>)`: atualiza `focus`.
  - `assignBranchManager(state, action: PayloadAction<{ branchId: string; employeeId: string | null }>)`: garante unicidade limpando `employeeId` de qualquer outra filial antes de atribuir à filial alvo.
  - `settleBranchesDay(state, action: PayloadAction<{ day: number; results: Array<{ branchId: string; revenue: number; expense: number; efficiencyPct: number; health: number; morale: number; chaosLevel: number; status: BranchStatus; incidentSummary?: string }> }>)`: atualiza métricas e `lastSettledDay = day` (ignora se `branch.lastSettledDay === day`).
- `extraReducers`:
  - `builder.addCase(fireEmployee, ...)` e `builder.addCase(triggerIndirectTerminationLawsuit, ...)`: limpa `managerEmployeeId = null` de qualquer filial gerenciada pelo colaborador desligado.
- `setupNewCompany`: inclui `state.branches = []`.
- `loadCompanyState`: normaliza `branches: Array.isArray(action.payload?.branches) ? action.payload.branches.map(normalizeBranch) : []`.

### `employeeSlice.ts`
- Novo reducer `setEmployeeWorkstation(state, action: PayloadAction<{ employeeId: string; workstationId: string | null }>)`: atualiza `emp.workstationId` na transferência/retorno.
- `loadEmployeeState`: normaliza defensivamente caso `employees` ou subcampos venham incompletos.

### `src/Core/Redux/selectors/branchSelectors.ts`
- `selectBranches = (state: RootState) => state.company.branches || []`
- `selectMaxBranchesAllowed = createSelector([state => state.company.level], getMaxBranchesForLevel)`
- `selectBranchesDailyFixedCost = createSelector([selectBranches], ...)`
- `selectBranchSalesDemandMultiplier = createSelector([selectBranches], calculateBranchesSalesDemandMultiplier)`
- `selectEmployeeManagedBranchMap = createSelector([selectBranches], ...)` -> `Record<string, BranchOffice>`.

---

## 6. Integração com `financialEngine.ts`, `npcEngine.ts` e `GameStorage`

1. **`financialEngine.ts`**:
   - Em `processHourlyEconomy`:
     - No filtro de `productionWorkers` e `salesWorkers`, excluir colaboradores presentes em `managedBranchEmployeeIds` (evita gerar produção/venda duplicada na Sede enquanto gerenciam uma filial).
     - No bloco de demanda de vendas (linha 317), multiplicar por `calculateBranchesSalesDemandMultiplier(company.branches || [])`.
     - No bloco `if (hour === game.workshift.endHour)`, chamar `processEndOfDayBranches(dispatch, state)`.
   - `processEndOfDayBranches(dispatch, state, rng = Math.random)`:
     - Filtra `branchesToSettle = (state.company.branches || []).filter(b => b.lastSettledDay !== day)`. Se vazio, retorna imediatamente (idempotência).
     - Para cada filial pendente, calcula via `calculateBranchDailyPerformance`, despacha `addRevenue` (receita operacional), `addExpense` (custo fixo diário/aluguel), `addExpense` (incidente de caos, se houver), aplica perks de foco (`produceStock` + `consumeRawMaterials` para `producao`, `advancePatentResearchDay` / `updateReputation` para `pd_suporte`), notifica crises/incidentes e despacha `settleBranchesDay` ao final.
   - Em `buildEmployeeDayRecords`:
     - Se colaborador gerencia uma filial ativa, `activitySummary` exibe `"Gerenciando a Filial <Cidade> (<UF>) • Foco: <Foco>."` em vez de `"Ocioso(a)"`.
2. **`npcEngine.ts`**:
   - Em `processHourlyNPCs`:
     - Verifica `const managedBranch = (company.branches || []).find(b => b.managerEmployeeId === emp.id);`.
     - Se `managedBranch`: ignora bloco `if (emp.needsWorkstation && !emp.workstationId)` e ignora quebra de mobília da Sede; mantém transições normais de trabalho/pausa/drama com pensamento contextual da filial.
3. **`GameStorage/index.ts`**:
   - `migrateSaveState(raw: GameSaveState): GameSaveState`: garante `company.branches = Array.isArray(company.branches) ? company.branches : []`, normalizando valores numéricos `health`, `morale`, `chaosLevel` e `lastSettledDay`.

---

## 7. Camada UI & Hooks (`src/UI/`)

1. **`useBranchManagement.ts`**:
   - Encapsula `activeOfficeSubView` (`'hq' | 'branches'`), `handleOpenBranch`, `handleChangeBranchFocus`, `handleAssignBranchManager`, `handleCloseBranch`.
   - Executa validações de `branchEngine`, despacha gastos de abertura/multa, libera/reatribui mesas na Sede via `assignWorkstation` + `setEmployeeWorkstation`, dispara `soundEngine.play(...)`, `addNotification`, `confetti` (opcional na abertura) e `persistGame()`.
2. **`useCompanyScreen.ts`**:
   - Compõe `useBranchManagement({ persistGame })`.
   - No `handleEndDay`: antes de ler `finance.todayRevenue` / `finance.todayExpenses` e `DayRecapData`, invoca `processEndOfDayBranches(dispatch, store.getState())` (que só liquida se ainda não foi liquidado às 18h) e lê `const latestState = store.getState()` para montar `recapData` com `branchRecords: buildBranchDayRecords(...)`.
3. **Componentes Pixel Art (`<Nome>/index.tsx` + `<Nome>/style.ts`)**:
   - `OfficeUnitSwitcher`: 2 botões estilizados com contador e badge de alerta se alguma filial estiver sem gerente ou em crise.
   - `BranchManagementHub`:
     - Header com KPIs da rede multi-unidade (Unidades `X/Y`, Receita Último Dia, Custo Fixo Diário, Lucro Líquido da Rede, Bônus de Vendas ativo).
     - Seção "Filiais em Operação" (`BranchCard`s).
     - Seção "Expandir para Novas Praças" (grid com as 6 cidades, status de desbloqueio por nível/caixa, breakdown Caução + Mobília Básica, selector de gerente inicial opcional, botão `Abrir Filial`).
   - `DayRecapModal`: exibe card compacto de resultado das filiais no `Balanço Geral` (quando `branchRecords.length > 0`) e nova sub-aba `🗺️ Filiais (${branchRecords.length})`.
   - `StaffManagement`, `EmployeeCard`, `EmployeeInteractionModal`, `FinancialLedger`: indicação visual limpa de lotação em filial e atalho para transferir/recolher líderes elegíveis.
```

---
