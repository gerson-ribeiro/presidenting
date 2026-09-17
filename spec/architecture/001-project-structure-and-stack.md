# Arquitetura e Estrutura Técnica: Presidenting

## 1. Stack Tecnológica
- **Linguagem**: TypeScript
- **Framework Web**: React 19 / 18 + Vite (bundler veloz com HMR)
- **Estilização**: Tailwind CSS v3 / v4 + Styled-components (conforme prescrito no `Begin.md`)
- **Gerenciamento de Estado**: Redux Toolkit (com React-Redux) para o estado global do jogo
- **Persistência**: `GameStorage` (abstração sobre LocalStorage / IndexedDB para save games locais e autosave)
- **Design Visual**: Pixel Art retro styling (fontes como 'Press Start 2P' / 'VT323', estética retrô de escritório corporativo dos anos 90/2000)

---

## 2. Padrões Arquiteturais e Diretrizes de Código

### 2.1 Separação de Regras e Views (Hooks)
- Componentes e Telas não devem conter regras de negócio complexas acopladas diretamente no JSX/render.
- Toda regra de orquestração de tela deve residir em hooks dedicados em `<ScreenName>/hooks/`.

### 2.2 Atomic Design Estruturado (5 Níveis)
- **Atoms**: Elementos indivisíveis (Button, PixelInput, Badge, Icon, Typography).
- **Molecules**: Combinação de átomos (StatCard, EmployeeAvatarBadge, MoneyIndicator, AlertNotice).
- **Organisms**: Blocos funcionais complexos (HeaderBar, FinancialLedger, EmployeeList, DialogModal, OfficeIsometricView).
- **Templates**: Estruturas de página e layouts (CompanyDashboardTemplate, CourtroomTemplate, StoreCatalogTemplate).
- **Pages / Screens**: Instâncias concretas dos templates integradas com os hooks de tela (`Screens/<ScreenName>`).

### 2.3 Convenção de Componentes
Todo React Component deve obedecer estritamente à estrutura:
```text
<NomeDoComponente>/
  ├── index.tsx      # Function Component exportado
  └── style.ts       # styled-components e integrações com Tailwind
```

### 2.4 Árvore de Diretórios `/src`
```text
/src
  ├── Core/
  │    ├── Redux/            # Store, slices (game, finance, employees, company)
  │    ├── Hooks/            # Hooks utilitários globais, timers, input handlers
  │    └── Connectors/       # Contratos de API, drivers de persistência externa
  ├── UI/
  │    ├── Assets/           # Sprites, sons, fontes pixel art
  │    ├── Components/       # Atomic Design
  │    │    ├── atom/
  │    │    ├── molecules/
  │    │    └── organisms/
  │    └── Screens/          # Telas completas do jogo
  │         └── <ScreenName>/
  │              ├── templates/
  │              └── hooks/
  ├── GameEngine/
  │    ├── GameStorage/      # Serialização e save/load game
  │    ├── Loop/             # Ticks do jogo (horas de trabalho, dias, fechamento de mês)
  │    ├── Economy/          # Cálculo de juros, depreciação, custos fixos, margens
  │    ├── NPC/              # Máquina de estados e motor de comportamento dos funcionários
  │    └── Legal/            # Motor de ações trabalhistas CLT e juiz IA
  └── Shared/
       ├── Types/            # Definições TypeScript compartilhadas
       └── Utils/            # Formatadores monetários (BRL/USD), geradores de ID, datas
```

### 2.5 Diretório de Especificações (`spec/<tipo>`)
Documentações, ADRs, PRDs e especificações de features e bugs ficam na raiz do projeto:
```text
/spec/
  ├── features/
  ├── architecture/
  ├── bugs/
  └── analises/
```
