# Plano de Arquitetura: 001-core-loop-and-finance

## 1. Visão Geral da Arquitetura
O sistema segue a arquitetura Clean/Hexagonal adaptada ao ecossistema React + TypeScript, em conformidade estrita com o `Begin.md`:

```text
/src
  ├── Core/
  │    ├── Redux/
  │    │    ├── slices/
  │    │    │    ├── gameSlice.ts        # Tempo, velocidade, expediente, alertas urgentes, diálogos ativos
  │    │    │    ├── companySlice.ts     # Estações de trabalho, catálogo de produtos, lideranças e diretrizes
  │    │    │    ├── financeSlice.ts     # Caixa, empréstimo inicial, aluguel, folha CLT, razão contábil
  │    │    │    └── employeeSlice.ts    # Roster CLT, candidatos, traços psicológicos e estados
  │    │    └── store.ts
  │    └── Hooks/
  │         └── useRedux.ts
  ├── GameEngine/
  │    ├── Loop/
  │    │    ├── gameLoop.ts              # Driver de ticks com velocidade e salto noturno
  │    │    └── workshiftManager.ts      # Cálculo de início/fim de expediente configurável
  │    ├── Economy/
  │    │    └── financialEngine.ts       # Cálculos contábeis, produção horária e juros bancários
  │    ├── Delegation/
  │    │    └── delegationEngine.ts      # Execução autônoma de diretrizes por líderes
  │    ├── Dialogue/
  │    │    └── proceduralDialogue.ts    # Geração procedural de conflitos e opções pré-formuladas
  │    ├── NPC/
  │    │    └── npcEngine.ts             # Máquina de estados comportamental e desgaste de estações
  │    └── GameStorage/
  │         └── index.ts                 # Serialização e autosave local
  ├── UI/
  │    ├── Components/
  │    │    ├── atom/
  │    │    │    ├── PixelButton/
  │    │    │    ├── PixelBadge/
  │    │    │    ├── PixelCard/
  │    │    │    └── PixelModal/
  │    │    ├── molecules/
  │    │    │    ├── MoneyDisplay/
  │    │    │    ├── TimeController/
  │    │    │    ├── EmployeeCard/
  │    │    │    └── WorkshiftConfig/
  │    │    └── organisms/
  │    │         ├── TopNavigation/
  │    │         ├── OfficeView/
  │    │         ├── FinancialLedger/
  │    │         ├── StaffManagement/
  │    │         ├── ProductCatalog/
  │    │         ├── UrgentAlertModal/
  │    │         └── DialogueModal/
  │    └── Screens/
  │         └── Company/
  │              ├── hooks/
  │              │    └── useCompanyScreen.ts
  │              └── templates/
  │                   ├── index.tsx
  │                   └── style.ts
  └── Shared/
       ├── Types/index.ts
       └── Utils/formatters.ts
```

---

## 2. Modelagem de Dados e Contratos TypeScript

### 2.1 Configuração de Expediente
```ts
export interface WorkshiftSettings {
  startHour: number; // Ex: 8 ou 9
  endHour: number;   // Ex: 17 ou 18
}
```

### 2.2 Diretrizes de Liderança
```ts
export type DelegationDirective =
  | 'auto_restock'      // Compra matéria-prima se estoque < 20%
  | 'wellness_breaks'   // Envia funcionário exausto para café
  | 'error_supervision';// Reduz quebra de mobília

export interface DepartmentDelegation {
  department: DepartmentType;
  assignedLeaderId: string | null;
  activeDirectives: DelegationDirective[];
}
```

### 2.3 Alertas Urgentes
```ts
export interface UrgentAlert {
  id: string;
  type: 'insolvency' | 'debt_due' | 'critical_break' | 'key_quitting';
  title: string;
  description: string;
  actions: Array<{
    id: string;
    label: string;
    tone: 'emergency' | 'neutral';
    executePayload: any;
  }>;
}
```

### 2.4 Diálogos Narrativos Pré-Formulados
```ts
export type ExecutiveTone = '[Diplomático]' | '[Autoritário]' | '[Pragmático]' | '[Empático]';

export interface DialogueChoice {
  id: string;
  tone: ExecutiveTone;
  text: string;
  consequenceSummary: string;
  effects: {
    moraleDelta?: number;
    productivityDelta?: number;
    loyaltyDelta?: number;
    cashDelta?: number;
    statusOverride?: EmployeeStatus;
  };
}

export interface ActiveDialogue {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  avatarSeed: number;
  triggerTrait: 'competence' | 'loyalty' | 'drama' | 'initiative';
  situationText: string;
  choices: DialogueChoice[];
}
```

---

## 3. Padrões de Implementação
- **Componentes**: Todos seguem o padrão obrigatório com Function Component em `index.tsx` e estilização isolada em `style.ts` (styled-components + Tailwind).
- **Separação de Regras**: Nenhuma tela ou componente manipula o estado do jogo diretamente. Toda a orquestração reside em `useCompanyScreen.ts` e no `GameEngine`.
- **Acessibilidade**: Atributos semânticos e suporte a teclado (ESC para fechar modais, Space para alternar Pausa/Play).
