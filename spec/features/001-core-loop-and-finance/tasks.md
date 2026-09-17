# Tasks: 001-core-loop-and-finance

Todas as tarefas são ordenadas por dependência técnica e rastreáveis ao `plan.md` e `spec.md`.

---

## Bloco 1: Modelagem e Redux Store
- [x] `TASK-1.1`: Atualizar `src/Shared/Types/index.ts` com as tipagens de `WorkshiftSettings`, `DelegationDirective`, `UrgentAlert`, `ActiveDialogue` e `DialogueChoice`.
- [x] `TASK-1.2`: Atualizar `src/Core/Redux/slices/gameSlice.ts` para suportar horário de expediente configurável (`workshift`), alertas urgentes ativos (`activeUrgentAlert`) e diálogos narrativos ativos (`activeDialogue`).
- [x] `TASK-1.3`: Atualizar `src/Core/Redux/slices/companySlice.ts` para armazenar as diretrizes de delegação ativas por departamento e cargos de liderança.
- [x] `TASK-1.4`: Atualizar `src/Core/Redux/slices/financeSlice.ts` com validação de débito automático de aluguel e amortização no dia 1 e salários CLT no dia 5.

---

## Bloco 2: Game Engine e Regras de Negócio
- [x] `TASK-2.1`: Refatorar `src/GameEngine/Loop/gameLoop.ts` para respeitar o expediente configurável (`workshift.startHour` até `workshift.endHour`), executando o Salto Noturno para o início do próximo dia útil e disparando autosave no `GameStorage`.
- [x] `TASK-2.2`: Criar `src/GameEngine/Delegation/delegationEngine.ts` para processar a execução horária autônoma das diretrizes delegadas a Coordenadores, Supervisores e Gerentes (reposição de matéria-prima, pausas e supervisão).
- [x] `TASK-2.3`: Criar `src/GameEngine/Dialogue/proceduralDialogue.ts` com gerador de eventos e diálogos narrativos baseados nos 4 traços (Competência, Lealdade, Drama, Iniciativa) e gerando 2 a 4 escolhas descritivas pré-formuladas com tons executivos.
- [x] `TASK-2.4`: Integrar o gatilho de Alertas Urgentes em `src/GameEngine/Loop/gameLoop.ts` para pausar o tempo (speed = 0) sob insolvência de caixa (< R$ 0), quebras críticas ou demissão de colaboradores chave.

---

## Bloco 3: Componentes Atômicos da UI (Atomic Design)
- [x] `TASK-3.1`: Criar componente atômico `PixelModal` (`src/UI/Components/atom/PixelModal/index.tsx` e `style.ts`) com backdrop escuro, bordas pixeladas e controle de foco.
- [x] `TASK-3.2`: Criar componente molecular `WorkshiftConfig` (`src/UI/Components/molecules/WorkshiftConfig/index.tsx` e `style.ts`) para ajuste dos horários de expediente.
- [x] `TASK-3.3`: Criar organismo `UrgentAlertModal` (`src/UI/Components/organisms/UrgentAlertModal/index.tsx` e `style.ts`) para interrupção de emergência e tomada de decisão do Presidente.
- [x] `TASK-3.4`: Criar organismo `DialogueModal` (`src/UI/Components/organisms/DialogueModal/index.tsx` e `style.ts`) para exibição do diálogo procedural com botões descritivos e badges de consequência.
- [x] `TASK-3.5`: Atualizar organismo `StaffManagement` com aba/seção de Delegação de Diretrizes para Líderes (Coordenador a VP).

---

## Bloco 4: Integração na Tela Principal e Validação
- [x] `TASK-4.1`: Atualizar o hook `src/UI/Screens/Company/hooks/useCompanyScreen.ts` para orquestrar as novas ações (responder diálogo narrativo, resolver alerta urgente, alterar horário de expediente e configurar delegação).
- [x] `TASK-4.2`: Atualizar `src/UI/Screens/Company/templates/index.tsx` para renderizar o `UrgentAlertModal` e `DialogueModal` quando acionados.
- [x] `TASK-4.3`: Executar build do projeto (`npm run build`) e validar integridade funcional sem erros de compilação ou linter.
