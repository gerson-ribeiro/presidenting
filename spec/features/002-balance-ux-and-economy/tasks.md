# Lista de Tarefas (Tasks)

## Fase 1: GameEngine & Regras de Negócio (Redux)
- [x] 1.1 Atualizar `timeSlice` e loop do relógio para emitir evento `DAILY_PAYROLL_TICK` às 18:00.
- [x] 1.2 Implementar reducer/thunk de pagamento diário de salários (calculando salário / 22) e deduzindo do caixa.
- [x] 1.3 Atualizar `economySlice` para travar `produceBatch` caso contagem de RH no setor de Produção seja 0.
- [x] 1.4 Atualizar lógica de sondagens comerciais para rejeitar contratos se estoque ou capacidade forem insuficientes.
- [x] 1.5 Reduzir os multiplicadores de margem e caixa inicial caso dificuldade seja `musk_must_die`.
- [x] 1.6 Implementar compra pessoal com caixa da empresa e seu respectivo debuff em `globalMorale`.
- [x] 1.7 Atualizar a estrutura de dados de Eventos/Diálogos para suportar o condicional `hasSkill(ManagerIntuition)` para renderização dos impactos das escolhas.
- [x] 1.8 Rebalancear árvore de habilidades executivas, aumentando `xpCost` nos Tiers 2 e 3.

## Fase 2: Adaptadores & Hooks
- [x] 2.1 Criar `useHelpMode` hook e o contexto correspondente para lidar com estados de tooltip/popover interativos no mapa.
- [x] 2.2 Refatorar `useEmployeeManagement` unificando as actions de demitir, promover, transferir de mesa e dar feedback.
- [x] 2.3 Atualizar action de `replenishCandidates` para processar novos NPCs no store e disparar side-effect de áudio.

## Fase 3: UI Atoms & Molecules
- [x] 3.1 Limpar as strings de `stepsList` no escopo do `NewGameWizard/templates/index.tsx` para não haver numeração duplicada.
- [x] 3.2 Criar botão "❓ Modo Ajuda" no footer que altera o cursor do mouse e habilita a captura de eventos de clique para os popovers.
- [x] 3.3 Construir `PromotionRoleSelector`, exibindo escada corporativa e bloqueando opções baseadas no saldo de caixa e nível da empresa.
- [x] 3.4 Transformar o banner de crise macroeconômica e planejamento em badges compactos.

## Fase 4: UI Organisms & Templates
- [x] 4.1 Consolidar abas "Missões" e "Gabinete" em uma única entrada no `TopNavigation`.
- [x] 4.2 Mover cards de "Horário de Expediente" e "Diário" para a tela "Equipe & RH".
- [x] 4.3 Refatorar `EmployeeInteractionModal` para comportar a nova estrutura centralizada usando as tabs de gestão.
- [x] 4.4 Adicionar botões in-canvas (flutuantes sobre as áreas 2D) de `[+ Alugar Estação]` e `[+ Instalar Melhoria]` em `OfficeSimulationView`.
- [x] 4.5 Adicionar aba/botão "Criar Produto" no `ProductCatalog` com formulário e cálculo dinâmico de margem em tela.
- [x] 4.6 Remover labels e opções textuais de spoilers (ex: "+15 Moral") dos botões de escolhas em modais narrativos (aplicar lógica `hasSkill`).
