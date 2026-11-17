# Especificação: 002 Balanceamento, UX e Economia

## 1. Visão Geral
Esta feature visa refinar o equilíbrio econômico do jogo (regras de produção, custos fixos diários, modo de dificuldade), organizar a experiência do usuário (UX) despoluindo a interface e centralizando ações de gestão, e aumentar o realismo ocultando consequências imediatas (spoilers) das decisões do jogador.

## 2. Requisitos Funcionais e Critérios de Aceite

### 2.1. Correção Visual do Wizard
- **Comportamento:** A numeração automática no componente `StepBadge` não deve duplicar os números informados na lista de passos.
- **Critério de Aceite:** O array `stepsList` deve conter apenas os nomes das etapas (ex: "Criar Presidente", "Dificuldade"), deixando a numeração a cargo exclusivo da UI.

### 2.2. Rigor Econômico e Dificuldade
- **Comportamento:** A produção e venda dependem de capacidade real e estoque.
- **Critérios de Aceite:**
  - A ação de fabricar produtos (em lote ou por hora) deve ser bloqueada caso não haja colaboradores alocados no setor de Produção (ou contrato ativo de fábrica terceirizada).
  - Vendas horárias deduzem estoque. Se o estoque chegar a zero, as vendas param.
  - Sondagens comerciais (Contratos B2B) validam se há estoque atual ou capacidade técnica de produção antes da assinatura.
  - No modo `musk_must_die`, as margens de tolerância para falhas e custos são reduzidas significativamente.

### 2.3. UX de Colaboradores e Help Interativo
- **Comportamento:** O gerenciamento do funcionário deve ocorrer em um ponto único, e o jogador deve ter acesso a explicações interativas da UI.
- **Critérios de Aceite:**
  - O `EmployeeInteractionModal` deve concentrar: delegação de tarefas, liderança (delegatedRole), mesa/posição, feedbacks, promoção e demissão.
  - Implementar um Botão de Ajuda ("❓ Modo Ajuda") fixo no rodapé. Quando ativado, o cursor altera para `help` e cliques em elementos da tela exibem popovers descritivos em vez da ação normal.

### 2.4. Promoção de Cargos e Bloqueio Orçamentário
- **Comportamento:** O jogador pode promover funcionários seguindo uma hierarquia, desde que haja orçamento.
- **Critérios de Aceite:**
  - O modal de colaborador deve abrir um seletor no botão 'Promover', exibindo a progressão (Estagiário -> ... -> VP) e os novos salários.
  - A promoção é bloqueada se o caixa for insuficiente ou se o nível da empresa não suportar o cargo.

### 2.5. Upgrades no Escritório In-game
- **Comportamento:** A compra de melhorias e estações ocorre diretamente na simulação 2D/Isométrica.
- **Critério de Aceite:** Na tela `OfficeSimulationView`, exibir botões contextualizados como `[+ Alugar Estação]` (no salão) e `[+ Instalar Melhoria]` (na copa), acionando o fluxo de compras sem depender de menus complexos.

### 2.6. Despoluição de Telas e Cards Globais
- **Comportamento:** Menos poluição visual no dashboard principal.
- **Critério de Aceite:**
  - Mover cards de "Horário de Expediente" e "Diário de Ocorrências" para a aba 'Equipe & RH'.
  - Converter alertas de crise e planejamento matinal em badges/botões compactos no `TopNavigation`.

### 2.7. Liquidação Diária de Custos
- **Comportamento:** O custo fixo de salários é cobrado diariamente.
- **Critério de Aceite:** Às 18:00 (no relógio in-game), o sistema deduz o valor da diária (salário / 22) de todos os funcionários ativos, gerando um registro financeiro consolidado no extrato.

### 2.8. Pesquisa de Clima Realista
- **Comportamento:** A pesquisa de clima exige infraestrutura de RH, e decisões perigosas não têm aviso prévio.
- **Critério de Aceite:**
  - O botão de pesquisa de clima fica inativo/bloqueado se houver 0 funcionários no RH.
  - Alterar textos de botões com spoilers para ações diretas (ex: "Mudar de Setor", "Demitir Colaborador"), sem confirmar as consequências antecipadamente.

### 2.9. Captação de Currículos
- **Comportamento:** O botão de recarregar candidatos deve funcionar e fornecer feedback.
- **Critério de Aceite:** Ao acionar "Novos Currículos", o estado no `StaffManagement` é atualizado populando o banco de candidatos, disparando um áudio sutil de sucesso e notificação visual.

### 2.10. Criação de Novos Produtos
- **Comportamento:** O jogador pode customizar a esteira de produtos.
- **Critério de Aceite:** No `ProductCatalog`, adicionar um formulário contendo Nome, Categoria, Insumos, Preço de Venda. A UI deve apresentar o cálculo da margem de lucro em tempo real.

### 2.11 e 12. Unificação do Gabinete e Balanceamento de XP
- **Comportamento:** Reduzir abas principais e tornar a progressão mais desafiadora.
- **Critério de Aceite:**
  - Agrupar 'Missões' e 'Gabinete' em 'Gabinete & Metas'.
  - Multiplicar os custos/requisitos de XP para desbloqueio de habilidades executivas nos Tiers 2 e 3.

### 2.13. Gastos Pessoais com Caixa PJ
- **Comportamento:** Confusão patrimonial tem impactos mecânicos no jogo.
- **Critério de Aceite:** Permitir compra de bens de consumo pessoal usando saldo PJ. Ao fazer isso, a moral da equipe cai e registra-se uma chance oculta de denúncia trabalhista/fiscal.

### 2.14. Remoção de Feedback Antecipado (Spoilers)
- **Comportamento:** Resultados de escolhas narrativas são misteriosos por padrão.
- **Critério de Aceite:** Remover os labels numéricos (ex: `+15 Moral`) das opções de diálogo e eventos. Esses labels só devem ser renderizados se a variável de estado `hasSkill(ManagerIntuition)` for `true`.
