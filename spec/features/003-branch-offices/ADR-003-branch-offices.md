# ADR-003 — Decisões Arquiteturais: Filiais Regionais (Expansão Multi-Unidade)

- **Feature**: `003-branch-offices`
- **Projeto**: Presidenting
- **Status**: Aprovado para Implementação

---

## ADR-003.1 — Modelagem de Filiais no Redux e Fonte Única de Verdade da Gerência

### Contexto
Atualmente, `CompanyState` (`src/Core/Redux/slices/companySlice.ts`) possui `physicalUnits: OfficePhysicalUnit[]` para salas/anexos na Sede (resetado em `relocateOffice`) e `MarketState` (`src/Core/Redux/slices/marketSlice.ts`) possui `competitors` com `takeoverStatus: 'subsidiary'` para empresas controladas via Bolsa. Os colaboradores residem em `employeeSlice.ts` (`Employee[]`) com referência `workstationId` para mesas da Sede.

### Problema
Onde armazenar as novas Filiais Regionais e como vincular um Gerente/Coordenador/Supervisor responsável sem criar conflito com `relocateOffice`, sem misturar com M&A da bolsa e sem risco de dessincronização (split-brain) entre `companySlice` e `employeeSlice`?

### Alternativas consideradas
1. **Reutilizar `physicalUnits: OfficePhysicalUnit[]`** adicionando flag `isRegionalBranch` e `city`.
2. **Criar slice Redux separado `branchSlice.ts`** na raiz de `store.ts` com campo espelhado `assignedBranchId` dentro de `Employee`.
3. **Adicionar `branches: BranchOffice[]` em `CompanyState` (`companySlice.ts`)** mantendo `BranchOffice.managerEmployeeId` como fonte única de verdade (derivando lotação do colaborador via selector/lookup).

### Vantagens
- **Alternativa 1**: Menor quantidade de interfaces novas.
- **Alternativa 2**: Isolamento completo de arquivo de slice.
- **Alternativa 3**: Coesão de domínio (`branches` pertence à empresa junto com `officeBuilding`, `products`, `departments`, `patents`), não sofre efeito colateral de `relocateOffice` (mudar de sede não apaga filiais em outras cidades!), não cria novo reducer root (evitando acoplamento extra no `GameStorage.save/load` e em testes existentes que montam `store`), e elimina risco de split-brain ao manter `managerEmployeeId` apenas em `BranchOffice`.

### Desvantagens
- **Alternativa 1**: Alto risco de bugs — `relocateOffice` sobrescreve `physicalUnits` inteiro e `OfficeRenovationModal` soma `physicalUnits` como salas da Sede.
- **Alternativa 2**: Exige alterar `GameSaveState` com nova chave raiz, `useMainMenu`, todos os mocks de `RootState` em testes e sincronizar dois campos (`branch.managerEmployeeId` e `employee.assignedBranchId`) em toda mutação.
- **Alternativa 3**: `companySlice.ts` cresce em ~90 linhas e precisa de `extraReducers` ouvindo `fireEmployee` e `triggerIndirectTerminationLawsuit` de `employeeSlice.ts` (dependência unidirecional segura, já que `employeeSlice.ts` não importa `companySlice.ts`).

### Decisão
Adotar a **Alternativa 3**: modelar `branches: BranchOffice[]` dentro de `CompanyState` (`companySlice.ts`) mantendo `managerEmployeeId: string | null` como **Single Source of Truth**. Quando um líder é transferido da Sede para uma filial, sua mesa na Sede (`workstationId` e `desk.assignedEmployeeId`) é liberada; seu cargo, salário e vínculo CLT continuam intactos em `employeeSlice.ts`.

### Trade-offs
- Listagens que renderizam apenas `Employee` (como `EmployeeCard`) recebem opcionalmente um mapa derivado ou prop `branchLabel?: string` em vez de ler `emp.assignedBranchId` diretamente. Isso troca uma prop opcional na UI por garantia estrutural contra estado inconsistente entre dois slices.

### Impactos futuros
- Se no futuro uma filial passar a comportar múltiplos funcionários além do gerente, `BranchOffice` pode evoluir adicionando `assignedEmployeeIds?: string[]` mantendo o mesmo padrão de fonte única de verdade em `company.branches`.

---

## ADR-003.2 — Motor Puro de Filiais (`branchEngine.ts`), Fechamento Diário Idempotente e Isolamento de NPC

### Contexto
No código atual, `processHourlyEconomy` (`src/GameEngine/Economy/financialEngine.ts`) executa lógica de fechamento quando `hour === game.workshift.endHour`, mas `useGameLoop` (`src/GameEngine/Loop/gameLoop.ts`) pausa automaticamente ao atingir `endHour`, cabendo ao usuário clicar em `"Encerrar Expediente"` (`handleEndDay` em `useCompanyScreen.ts`). Além disso, `npcEngine.ts` (linha 105) penaliza em `-5 moral/hora` qualquer colaborador com `needsWorkstation && !workstationId`.

### Problema
1. Como garantir que regras de negócio de filiais sejam testáveis sem Redux/React?
2. Como garantir que receitas e aluguéis diários das filiais sejam contabilizados no caixa e no `DayRecapModal` exatamente uma vez por dia, seja via tick das 18h ou via `handleEndDay` manual?
3. Como evitar que o gerente transferido para uma filial seja punido como "sem mesa" no `npcEngine.ts` e contado como ocioso ou duplicado na Sede em `financialEngine.ts`?

### Alternativas consideradas
1. **Colocar cálculos de filiais diretamente dentro dos reducers de `companySlice.ts` e no `handleEndDay`**.
2. **Extrair motor puro `src/GameEngine/Branches/branchEngine.ts`** (funções puras com `rng` injetável) + orquestrador idempotente `processEndOfDayBranches(dispatch, state, rng)` em `financialEngine.ts` chamado tanto às `endHour` quanto (se pendente) no `handleEndDay` + guarda em `npcEngine.ts`.

### Vantagens
- **Alternativa 1**: Menos arquivos criados.
- **Alternativa 2**: Respeita Clean Architecture (`Begin.md`), permite TDD 100% determinístico em Vitest sem `store` ou timers para toda a matemática de eficiência/caos/receita, garante idempotência por `lastSettledDay` e impede efeitos colaterais no `npcEngine.ts`.

### Desvantagens
- **Alternativa 1**: Acopla lógica econômica e aleatoriedade dentro do reducer Redux (anti-padrão RTK) e dificulta testes.
- **Alternativa 2**: Exige um arquivo adicional `src/GameEngine/Branches/branchEngine.ts` e passagem consciente do parâmetro `rng` nos testes.

### Decisão
Adotar a **Alternativa 2**:
- Toda regra de validação e cálculo reside em `src/GameEngine/Branches/branchEngine.ts` como funções puras sem efeitos colaterais.
- `financialEngine.ts` expõe `processEndOfDayBranches(dispatch, state, rng)` com checagem `branch.lastSettledDay === currentDay` (idempotente), chamado no fechamento às `workshift.endHour` e como garantia antes de consolidar `DayRecapData` em `handleEndDay`.
- `processHourlyEconomy` e `buildEmployeeDayRecords` ignoram gerentes alocados em filiais ativas para produção/vendas da Sede e exibem resumo apropriado no recap de colaboradores.
- `npcEngine.ts` verifica se `emp` gerencia uma filial ativa (`company.branches.some(...)`), pulando penalidade de mesa na Sede e quebra de estação da Sede.

### Trade-offs
- Alterações manuais pequenas e cirúrgicas em `financialEngine.ts` e `npcEngine.ts` são necessárias para conscientizá-los sobre gerentes em filiais, evitando regressões sutis em moral e dupla atribuição de vendas.

### Impactos futuros
- Permite evoluir eventos específicos por região ou metas trimestrais por filial puramente dentro de `branchEngine.ts`, mantendo UI e reducers enxutos.

---

## ADR-003.3 — Integração de UI sob a Aba `Escritório` sem Poluir `TopNavigation`

### Contexto
A `TopNavigation` (`src/UI/Components/organisms/TopNavigation/index.tsx`) já possui 8 abas principais + botão da Gazeta (`TabBar`), tornando a barra horizontal saturada em resoluções menores. Por outro lado, o hook `useCompanyScreen.ts` já possui 2.343 linhas.

### Problema
Onde posicionar a interface de criação e gestão de filiais sem degradar a `TopNavigation` e sem agravar o acoplamento monolítico de `useCompanyScreen.ts`?

### Alternativas consideradas
1. **Adicionar 9ª aba `"Filiais"` na `TopNavigation`** e colocar todos os callbacks diretamente em `useCompanyScreen.ts`.
2. **Inserir apenas um botão discreto dentro de `OfficeRenovationModal`** ("Mudar de Sede / Abrir Filial").
3. **Adicionar seletor de unidade (`OfficeUnitSwitcher`) no topo da aba `Escritório` (`activeTab === 'office'`)** alternando entre `🏢 Sede Principal` (`OfficeSimulationView`) e `🗺️ Filiais & Expansão` (`BranchManagementHub`), extraindo a lógica para um sub-hook `useBranchManagement.ts` composto por `useCompanyScreen.ts`.

### Vantagens
- **Alternativa 1**: Descoberta direta no topo, porém polui a `TopNavigation` (violando requisito explícito) e infla `useCompanyScreen.ts`.
- **Alternativa 2**: Não altera layout principal, mas esconde uma mecânica core de expansão dentro de um modal secundário já com 4 abas (`obras`, `limpeza`, `conforto`, `mudanca`).
- **Alternativa 3**: Mantém `TopNavigation` intacta, alinha-se ao padrão de sub-abas já usado em `ProductCatalog`, `CompetitorMarket`, `StaffManagement` e `PresidentCabinet`, dá protagonismo visual pixel art às filiais na mesma tela de infraestrutura corporativa (`Escritório`) e modulariza as regras de UI em `useBranchManagement.ts` respeitando `Begin.md` (`hooks` + `<Nome>/index.tsx` + `<Nome>/style.ts`).

### Desvantagens
- **Alternativa 3**: Jogador precisa clicar em `Escritório` para acessar `Filiais & Expansão` (mitigado por badge indicativa de status/alerta de crise no botão `🗺️ Filiais & Expansão`).

### Decisão
Adotar a **Alternativa 3**: `OfficeUnitSwitcher` (molecule) no topo da aba `'office'` em `CompanyScreenTemplate`, alternando entre `OfficeSimulationView` e `BranchManagementHub` (organism composto por `BranchCard` molecules), orquestrado por `useBranchManagement.ts`.

### Trade-offs
- `CompanyScreenTemplate` mantém estado simples de sub-visão (`'hq' | 'branches'`) no `useBranchManagement`, sem adicionar estado transitório de navegação no Redux global (`gameSlice`), aplicando YAGNI.

### Impactos futuros
- Se surgirem outras visões espaciais (ex.: Centro de Distribuição / Fábrica Dedicada), o mesmo `OfficeUnitSwitcher` comporta novas pílulas sem tocar na `TopNavigation`.

---

## ADR-003.4 — Compatibilidade Retroativa de Saves (`GameStorage`)

### Contexto
`GameStorage` (`src/GameEngine/GameStorage/index.ts`) persiste o estado completo no `localStorage` sob a chave `presidenting_savegame_v1` (`version: 1`). Saves já gravados pelos jogadores não possuem `company.branches` nem `recapData.branchRecords`.

### Problema
Como garantir que saves existentes continuem carregando sem falhas (`undefined.map`, `NaN`, estados inconsistentes) e que novos jogos não herdem filiais de partidas anteriores?

### Alternativas consideradas
1. **Alterar `STORAGE_KEY` para `presidenting_savegame_v2`** (invalidando saves antigos).
2. **Manter `STORAGE_KEY = 'presidenting_savegame_v1'` e implementar normalização defensiva dupla**: em `GameStorage.load()` (`migrateSaveState`) e nos reducers `loadCompanyState` / `setupNewCompany`.

### Vantagens
- **Alternativa 1**: Simplicidade imediata, porém apaga o progresso de todos os jogadores existentes.
- **Alternativa 2**: Preserva 100% dos saves antigos, garante invariantes estruturais (array `branches` válido, campos numéricos clamped, sanitização contra saves corrompidos) e não exige código complexo de versionamento em múltiplos estágios.

### Desvantagens
- **Alternativa 2**: Exige pequena função pura `normalizeLoadedCompanyState` / `migrateSaveState` testada especificamente para payload legado.

### Decisão
Adotar a **Alternativa 2**: manter `STORAGE_KEY = 'presidenting_savegame_v1'`, aplicar migração/normalização pura em `GameStorage.load()`, reforçar fallback em `companySlice.loadCompanyState` (`branches: Array.isArray(...) ? ... : []`), zerar explicitamente `state.branches = []` em `setupNewCompany`, e tratar `branchRecords?: BranchDayRecord[]` como opcional no `DayRecapModal`.

### Trade-offs
- Mantemos `version: 1` (ou compatível com `version >= 1`) com normalização por shape (defensive schema defaulting), mais simples e resiliente do que cadeias rígidas de migração por número de versão para um schema local client-side.

### Impactos futuros
- Novas propriedades futuras em `BranchOffice` ou `CompanyState` seguem exatamente o mesmo padrão de default na normalização de `loadCompanyState` e `migrateSaveState`.
```

---
