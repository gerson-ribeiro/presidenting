# MVP do Motor Social de Relacionamentos — Plano de Implementação

> **Para agentes:** usar `superpowers:subagent-driven-development` ou `superpowers:executing-plans` para executar este plano tarefa por tarefa. As etapas usam checkboxes e exigem TDD antes de cada mudança de produção.

**Objetivo:** adicionar relações persistentes, influência social na copa e três eventos sociais jogáveis sem criar uma nova tela ou quebrar os fluxos atuais.

**Arquitetura:** manter o domínio social separado em `src/GameEngine/Social/socialEngine.ts`, usando Redux para mutações simétricas e o fluxo existente de `OfficeEventModal` para decisões. O `gameLoop` apenas orquestrará o engine; regras de pontuação, elegibilidade e aleatoriedade ficarão testáveis fora do hook.

**Stack:** React 19, TypeScript 6, Redux Toolkit, Vitest 5, Playwright, Vite, oxlint.

**Spec:** `docs/superpowers/specs/2026-09-25-social-engine-mvp-design.md`.

## Restrições globais

- Reutilizar `OfficeEventModal` e o fluxo de `gameSlice`; não criar modal social paralelo.
- Preservar `Employee.relationshipIds` e a compatibilidade com saves/fixtures sem `relationshipScores`.
- Limitar scores a `[-100, 100]` e atributos de colaboradores a `[0, 100]`.
- Processar no máximo uma interação social por hora e no máximo um evento caótico/social por dia.
- Não adicionar IA generativa, painel de relações, panelinhas, áudio ou consequências jurídicas nesta entrega.
- Não alterar as seis frentes de backlog fora da Prioridade 1.
- Não atualizar snapshots para esconder regressões.
- Preservar alterações não relacionadas existentes no worktree.

## Review Focus

- Save antigo sem `relationshipScores`: carregar com mapa vazio sem perder `relationshipIds`; cobrir na Tarefa 1.
- Relação assimétrica ou relação consigo mesmo: rejeitar ou normalizar deterministicamente; cobrir na Tarefa 2.
- Limites de moral, energia, produtividade, drama e score: aplicar clamping em ambos os envolvidos; cobrir na Tarefa 2.
- Dois modais ativos ou expediente pausado: não processar interação/evento social; cobrir na Tarefa 3.
- Evento social com colaborador demitido: não criar contexto inválido nem quebrar resolução; cobrir na Tarefa 4.

## Mapa de arquivos

- Modificar `src/Shared/Types/index.ts`: tipos de relação, score e contexto/efeitos sociais.
- Modificar `src/Core/Redux/slices/employeeSlice.ts`: ações de inicialização, atualização simétrica e aplicação de efeitos direcionados.
- Criar `src/GameEngine/Social/socialEngine.ts`: seleção de pares, influência e sorteio de eventos sociais.
- Modificar `src/GameEngine/Loop/gameLoop.ts`: chamar o engine social no ponto definido da hora.
- Modificar `src/Shared/Constants/officeEventsCatalog.ts`: três eventos sociais com estrutura válida.
- Modificar `src/UI/Screens/Company/hooks/useCompanyScreen.ts`: resolver efeitos direcionados dos eventos sociais.
- Modificar `src/UI/Components/organisms/OfficeEventModal/index.tsx` somente se o contexto social precisar ser exibido sem alterar o layout existente.
- Modificar `src/GameEngine/GameStorage/index.ts` somente se a normalização de saves não puder ficar no reducer.
- Testar em `src/__tests__/flow-19-office-chaotic-events.test.tsx`, `src/__tests__/flow-10-game-storage.test.ts`, novo `src/__tests__/flow-20-social-engine.test.ts`, e testes visuais existentes.
- Atualizar `NEXT_STEPS.md` e criar `spec/qa/003-social-engine-mvp-report.md` após a validação final.

### Task 1: Modelar relações e compatibilidade de estado

**Arquivos:**
- Modificar: `src/Shared/Types/index.ts:219-240` e `src/Shared/Types/index.ts:405-427`
- Modificar: `src/Core/Redux/slices/employeeSlice.ts:1-80, 180-220`
- Modificar: `src/GameEngine/GameStorage/index.ts` somente se necessário para normalização
- Testar: `src/__tests__/flow-10-game-storage.test.ts`
- Criar: `src/__tests__/flow-20-social-engine.test.ts`

**Interfaces produzidas:**

```ts
export type RelationshipKind = 'amigo' | 'rival' | 'romance' | 'neutro';

export interface Employee {
  relationshipIds: Record<string, RelationshipKind>;
  relationshipScores?: Record<string, number>;
}

export interface OfficeEventSocialContext {
  actorEmployeeId: string;
  targetEmployeeId?: string;
  relationshipKind?: RelationshipKind;
}
```

- [ ] **Passo 1: escrever teste de compatibilidade de save antigo**

  Carregar um `EmployeeState` com colaboradores contendo `relationshipIds`, mas sem `relationshipScores`; verificar que o estado carregado permanece válido e que o primeiro cálculo social trata scores ausentes como `0`.

- [ ] **Passo 2: executar o teste e confirmar RED**

  Rodar:

  ```bash
  npx vitest run src/__tests__/flow-10-game-storage.test.ts src/__tests__/flow-20-social-engine.test.ts --maxWorkers=1
  ```

  Esperado: o caso novo falha porque o tipo/normalização de score ainda não existe.

- [ ] **Passo 3: implementar os tipos e normalização mínima**

  Adicionar `RelationshipKind` e `relationshipScores?`, substituir os literais duplicados existentes pelo alias e garantir que `loadEmployeeState` preencha `relationshipScores: {}` quando a propriedade estiver ausente, sem recriar relações já existentes.

- [ ] **Passo 4: validar compatibilidade**

  Reexecutar o comando do passo 2 e confirmar que saves antigos e atuais passam.

### Task 2: Criar reducers para relações simétricas e efeitos sociais

**Arquivos:**
- Modificar: `src/Core/Redux/slices/employeeSlice.ts:80-180, 220-385`
- Testar: `src/__tests__/flow-20-social-engine.test.ts`

**Interfaces produzidas:**

```ts
updateEmployeeRelationship(payload: {
  employeeId: string;
  otherEmployeeId: string;
  scoreDelta?: number;
  relationshipKind?: RelationshipKind;
});

applySocialInteraction(payload: {
  employeeIds: [string, string];
  moraleDelta?: number;
  energyDelta?: number;
  productivityDelta?: number;
  dramaDelta?: number;
  scoreDelta: number;
  thought: string;
});

applySocialEventEffects(payload: {
  actorEmployeeId: string;
  targetEmployeeId?: string;
  moraleDelta?: number;
  energyDelta?: number;
  productivityDelta?: number;
  dramaDelta?: number;
  relationshipScoreDelta?: number;
  relationshipKind?: RelationshipKind;
  thought: string;
});
```

- [ ] **Passo 1: escrever testes RED para simetria e limites**

  Cobrir: atualização de João→Maria atualiza Maria→João; relação consigo mesmo não altera estado; score é limitado a `[-100, 100]`; `score: 34 + 2` classifica ambos como `amigo`; efeitos em moral/energia/produtividade/drama são limitados a `[0, 100]`.

- [ ] **Passo 2: rodar os testes novos**

  ```bash
  npx vitest run src/__tests__/flow-20-social-engine.test.ts --maxWorkers=1
  ```

  Esperado: RED nas actions ainda inexistentes.

- [ ] **Passo 3: implementar reducers puros dentro do `employeeSlice`**

  Criar helpers locais para clamping e classificação. Cada action deve localizar os dois colaboradores, ignorar IDs inválidos ou iguais e gravar tipo/score simetricamente. `applySocialInteraction` deve atualizar somente os dois IDs recebidos e definir `currentThought` em ambos.

- [ ] **Passo 4: validar reducers**

  Reexecutar o arquivo de testes e confirmar GREEN sem alterar os reducers de eventos existentes.

### Task 3: Implementar o engine social horário

**Arquivos:**
- Criar: `src/GameEngine/Social/socialEngine.ts`
- Modificar: `src/GameEngine/Loop/gameLoop.ts:1-135`
- Testar: `src/__tests__/flow-20-social-engine.test.ts`

**Interfaces produzidas:**

```ts
export const processHourlySocial = (
  dispatch: AppDispatch,
  state: RootState,
  random?: () => number
): void;

export const checkSocialEvents = (
  dispatch: AppDispatch,
  state: RootState,
  random?: () => number
): void;
```

Constantes obrigatórias:

```ts
const SOCIAL_EFFECTS = {
  amigo: { moraleDelta: 2, energyDelta: 1, scoreDelta: 2 },
  rival: { moraleDelta: -3, dramaDelta: 2, scoreDelta: -2 },
  romance: { moraleDelta: 2, productivityDelta: -1, scoreDelta: 1 },
};
```

- [ ] **Passo 1: escrever testes RED do motor**

  Criar estados mínimos com dois colaboradores em `coffee`/`gossiping` e testar: pausa/planning bloqueia; alert/dialogue/event bloqueia; amigo aplica efeitos uma vez; rival aplica efeitos uma vez; pares neutros não recebem efeito direto; apenas um par é processado por chamada.

- [ ] **Passo 2: executar testes RED**

  ```bash
  npx vitest run src/__tests__/flow-20-social-engine.test.ts --maxWorkers=1
  ```

  Esperado: falha porque `socialEngine.ts` e o processamento horário ainda não existem.

- [ ] **Passo 3: implementar seleção determinística**

  Filtrar colaboradores ativos nos estados `coffee` ou `gossiping`, ordenar por `employee.id`, escolher o primeiro par elegível e chamar `applySocialInteraction`. Usar `random ?? Math.random` somente para a chance de evolução/evento; os testes passarão uma função constante.

- [ ] **Passo 4: integrar no loop**

  Em `gameLoop.ts`, chamar `processHourlySocial(dispatch, currentState)` depois de `processHourlyNPCs` e antes de `tickHour`, além de `checkSocialEvents(dispatch, currentState)` no mesmo ponto. Não criar outro timer.

- [ ] **Passo 5: validar engine e integração**

  Reexecutar o arquivo novo e os fluxos 8, 14 e 19. Esperado: todos passam e nenhum evento existente perde o bloqueio por modal ativo.

### Task 4: Adicionar catálogo e resolução dos eventos sociais

**Arquivos:**
- Modificar: `src/Shared/Constants/officeEventsCatalog.ts`
- Modificar: `src/Shared/Types/index.ts:405-427`
- Modificar: `src/UI/Screens/Company/hooks/useCompanyScreen.ts:814-903`
- Modificar: `src/Core/Redux/slices/gameSlice.ts:101-113` somente se histórico precisar armazenar envolvidos
- Testar: `src/__tests__/flow-19-office-chaotic-events.test.tsx`
- Testar: `src/__tests__/flow-20-social-engine.test.ts`

**Interfaces:**

```ts
export interface OfficeEventEffects {
  // campos atuais preservados
  relationshipScoreDelta?: number;
  relationshipKind?: RelationshipKind;
  targetEmployeeMoraleDelta?: number;
  targetEmployeeEnergyDelta?: number;
  targetEmployeeProductivityDelta?: number;
  targetEmployeeDramaDelta?: number;
}

export interface OfficeEvent {
  // campos atuais preservados
  socialContext?: OfficeEventSocialContext;
}
```

- [ ] **Passo 1: escrever testes RED do catálogo**

  Verificar três IDs únicos, duas ou mais escolhas por evento, `socialContext` válido e escolhas contendo efeitos sociais explícitos.

- [ ] **Passo 2: implementar os três eventos**

  Adicionar `evento_conflito_cafeteira`, `evento_almoco_desaparecido` e `evento_fofoca_promocao` com texto em português, categoria `equipe` ou `cotidiano`, severidade `low`/`medium`, e escolhas de neutralização, favorecimento e omissão.

- [ ] **Passo 3: escrever teste RED de resolução direcionada**

  Abrir um evento social com ator/alvo e verificar que resolver uma escolha altera somente os envolvidos e a relação indicada, sem aplicar os deltas direcionados ao time inteiro.

- [ ] **Passo 4: implementar a resolução no hook existente**

  Em `handleResolveOfficeEvent`, preservar custos/efeitos gerais e, quando `activeEvt.socialContext` existir, despachar `applySocialEventEffects` com os IDs e os deltas direcionados. Se o alvo não existir mais, aplicar somente efeitos gerais e ainda fechar o modal com segurança.

- [ ] **Passo 5: validar eventos existentes e sociais**

  Rodar os testes do fluxo 19 e o arquivo social; confirmar que o histórico diário continua registrando `eventId`/`choiceId` e que nenhum snapshot antigo muda sem necessidade.

### Task 5: Inicializar relações em contratação, inauguração e carregamento

**Arquivos:**
- Modificar: `src/Core/Redux/slices/employeeSlice.ts:80-100, 180-220, 385-405`
- Modificar: `src/UI/Screens/NewGameWizard/hooks/useNewGameWizard.ts:343-430` somente se a inauguração precisar normalizar candidatos
- Testar: `src/__tests__/flow-2-to-7-wizard.test.tsx`
- Testar: `src/__tests__/flow-10-game-storage.test.ts`
- Testar: `src/__tests__/flow-20-social-engine.test.ts`

- [ ] **Passo 1: escrever testes RED de inicialização**

  Verificar que a inauguração cria mapas neutros entre colaboradores iniciais, que uma contratação posterior adiciona a relação nos dois lados e que um save antigo sem scores continua carregável.

- [ ] **Passo 2: implementar normalização idempotente**

  Criar helper `ensureEmployeeRelationshipMaps(employees: Employee[]): Employee[]` que preserva relações existentes, adiciona pares ausentes como `neutro`/`0`, remove auto-referências e possa ser chamado em `setInitialEmployees`, `hireEmployee` e `loadEmployeeState` sem duplicar dados.

- [ ] **Passo 3: validar os fluxos de contratação e save**

  Rodar os três arquivos indicados; confirmar que a seleção de candidatos, inauguração, contratação, demissão e carregamento permanecem iguais fora dos mapas sociais.

### Task 6: Observabilidade, QA e documentação

**Arquivos:**
- Modificar: `src/UI/Components/organisms/OfficeEventModal/index.tsx` somente para exibir ator/alvo quando `socialContext` existir
- Criar: `e2e/visual/07-social-office-events.visual.spec.ts` se a tela social tiver uma variação visual relevante
- Criar: `spec/qa/003-social-engine-mvp-report.md`
- Modificar: `NEXT_STEPS.md`
- Testar: `src/__tests__/flow-20-social-engine.test.ts`

- [ ] **Passo 1: escrever teste de renderização**

  Renderizar um evento social com nomes de ator/alvo e verificar que a narrativa continua legível e que escolhas existentes continuam acionáveis.

- [ ] **Passo 2: implementar apenas observabilidade necessária**

  Exibir uma linha opcional como `Envolvidos: João ↔ Maria` no modal existente, sem criar tela de relações. Se o contexto já estiver suficientemente claro pela narrativa, manter o componente sem alteração.

- [ ] **Passo 3: executar validação completa**

  Rodar sequencialmente:

  ```bash
  npm test
  npm test -- --maxWorkers=1
  npm run lint
  npm run build
  npm run test:visual
  git diff --check
  ```

  Esperado: 100% dos testes atuais mais os testes sociais aprovados, zero erros de build e nenhum novo warning de hook.

- [ ] **Passo 4: registrar resultados**

  Documentar contagens reais, eventos implementados, compatibilidade de save e qualquer warning preexistente. Atualizar `NEXT_STEPS.md` para marcar somente a parte entregue da Prioridade 1, mantendo relações avançadas/panelinhas como pendentes.

## Definition of Done

- [ ] AC-01 a AC-08 cobertos por testes automatizados.
- [ ] Testes Vitest atuais e novos passam sem regressões.
- [ ] Três eventos sociais aparecem no fluxo existente de eventos.
- [ ] Relações e scores sobrevivem a save/load.
- [ ] Build, lint, Playwright visual e `git diff --check` passam.
- [ ] Relatório QA e backlog atualizados.

## Gaps e decisões abertas

- O score inicial dos pares novos será `0`/`neutro`; a evolução para amizade/rivalidade ocorrerá por interações, não por sorteio na inauguração.
- A conversão explícita para `romance` só será usada por um evento social do catálogo; não haverá algoritmo de romance automático no MVP.
- Se a execução de eventos direcionados exigir mais campos do que `OfficeEventEffects`, a implementação deve preferir uma action social específica em vez de espalhar lógica pelo componente visual.
