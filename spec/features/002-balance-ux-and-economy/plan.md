# Plano de Implementação: 002 Balanceamento, UX e Economia

## 1. Arquitetura e Camadas
As mudanças respeitarão a estrutura:
- **GameEngine (Redux Slices/Thunks):** Núcleo das regras. Onde faremos as travas de estoque, dedução diária às 18h e ocultação de variáveis.
- **UI / Hooks:** Adaptadores de lógica e estado. Criação de `useHelpMode`, refatoração de `useEmployee` e `useEconomy`.
- **UI / Components & Screens:** Atualização restrita de visual e Atomic Design.

## 2. Detalhamento Técnico

### 2.1. GameEngine (Domínio)
- **Time/Tick Engine:** Modificar o loop do jogo para escutar o momento `18:00`. Quando acionado, despachar thunk `processDailyPayroll`, varrendo o array de funcionários, calculando e deduzindo `salary / 22`.
- **Economy Slice:** 
  - Adicionar restrição: `produceBatch` requer `state.hr.productionStaff > 0`.
  - Deduzir `state.economy.stock` em vendas. Travar vendas se estoque = 0.
  - Permitir `buyPersonalItem(price, usePjCash)`. Se `usePjCash = true`, reduzir `state.hr.globalMorale`.
- **Skill Tree:** Atualizar a tabela base de configuração (`initialState` ou JSON), dobrando `xpCost` dos níveis 2 e 3.
- **Events/Narrative:** Alterar a interface `OptionData`. Os componentes enviarão apenas o `optionId`. O Reducer aplicará o impacto.

### 2.2. Adaptadores (Hooks)
- Criar `Hooks/useHelpMode.ts` exportando `isHelpActive`, `toggleHelp()`, e `HelpPopoverData`.
- Expandir `Hooks/useEmployeeManagement.ts` para agregar todas as funções (promover, demitir, feedback) consumidas pelo `EmployeeInteractionModal`.

### 2.3. UI / Components
- **Atoms/Molecules:**
  - Atualizar `StepBadge` removendo as strings estáticas ou tratando via REGEX no render, ou limpando diretamente o mock `stepsList`.
  - Componente `HelpInspector`: Botão flutuante que altera via contexto/Redux a flag global css `cursor-help`.
  - Adicionar `PromotionRoleSelector` dentro do modal existente.
- **Organisms/Templates:**
  - **EmployeeInteractionModal:** Remodelagem para centralizar tabs (Status, Promoção, Demissão).
  - **OfficeSimulationView/templates:** Injetar botões absolutos ancorados na engine isométrica: `[+ Estação]`, `[+ Melhoria]`.
  - **TopNavigation:** Refatorar abas, consolidando "Missions" e "Gabinete". Converter cards de aviso em ícones (Badges).
  - **ProductCatalog:** Novo modal de CRUD de produto com cálculo dinâmico de margem (`(salePrice - cost) / salePrice`).
