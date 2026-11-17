# ADR 002: Ocultação de Metadados e Centralização Econômica no GameEngine

**Contexto:** 
Atualmente, as escolhas apresentadas ao jogador exibem os impactos exatos (+X Moral, -Y Caixa) antes da tomada de decisão, o que quebra a imersão. Além disso, as verificações econômicas (vendas sem estoque) não são validadas de maneira estrita na camada de dados, permitindo exploits. As interações do escritório também estão espalhadas, degradando a UX.

**Problema:**
Como projetar a arquitetura de estado e os componentes visuais para que:
1. As validações econômicas sejam imutáveis e protegidas contra exploits.
2. A UI se adapte dinamicamente às habilidades do jogador (ex: mostrar ou esconder impactos) sem acoplar regras de negócio nos componentes React.

**Alternativas consideradas:**
1. *Validação nos Componentes UI:* Simples de implementar, mas viola a separação de conceitos do `Begin.md` e espalha lógicas de estoque pelos componentes.
2. *Validação Total em Thunks/Middlewares do Redux Toolkit:* Concentra a lógica de validação de dependências (estoque, RH, orçamento) estritamente no GameEngine, antes de alterar os Slices. Os componentes apenas enviam intents (ações).

**Decisão:**
Optamos pela Alternativa 2. A arquitetura delegará o cálculo final de todas as ações corporativas aos Reducers/Thunks. Os componentes de UI (Templates) não receberão os metadados de resultados, apenas os receberão condicionalmente do seletor Redux caso a skill "Intuição de Gestor" esteja ativa. Toda validação de saldo e estoque deve acontecer via seletores no fluxo assíncrono do GameEngine antes da consolidação do tick do jogo.

**Trade-offs:**
- *Vantagem:* Testabilidade isolada das regras econômicas e escalabilidade.
- *Desvantagem:* Maior boilerplate na comunicação entre componentes visuais de evento e o estado do motor do jogo, exigindo readequação das interfaces de estado.
