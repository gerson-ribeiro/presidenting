# Relatório de Garantia da Qualidade (QA) - Validação Visual e de Fluxos de Interação
**Documento:** `spec/qa/001-visual-and-flows-test-report.md`  
**Projeto:** Presidenting  
**Autor:** Senior Staff QA Engineer / SDET  
**Data:** 25 de Setembro de 2026

---

## 1. Resumo Executivo
- **Total de Fluxos Validados:** 19 fluxos completos de interação e regras de negócio.
- **Total de Testes Automatizados:** 114 testes Vitest aprovados em 14 suites, incluindo a regressão de sondagens comerciais no fechamento diário.
- **Métricas de Cobertura Alvo:**
  - Telas e templates (`MainMenu`, `NewGameWizard`, `CompanyScreen`): 100% dos fluxos de transição.
  - Componentes críticos (`InsufficientDesksModal`, `DayRecapModal`, `OfficeSimulationView`): 100% dos estados observáveis.
  - Módulo de persistência (`GameStorage`): 100% dos métodos e casos de falha.
- **Execução:** aprovada com `npm test` e `npm test -- --maxWorkers=1`; as verificações devem ser executadas sequencialmente para evitar contenção de recursos.

---

## 2. Casos Cobertos por Fluxo

### Fluxo 1: Menu Principal (`MainMenu`)
- Renderização inicial do título "PRESIDENTING", subtítulo e disclaimer legal CLT.
- Botão "Continuar Jogo" desabilitado quando `GameStorage.hasSave() === false`.
- Botão "Continuar Jogo" habilitado quando há savegame válido, restaurando estado de Redux e alternando para `game_dashboard`.
- Navegação de "Novo Jogo" alterando `screenMode` para `'new_game_wizard'`.
- Abertura e fechamento do modal "Manual do Presidente" com as diretrizes trabalhistas e financeiras.
- Confirmação e cancelamento da exclusão de dados com `window.confirm` e limpeza de storage.

### Fluxo 2: Wizard Etapa 1 - Criador de Personagem (Presidente)
- Validação do crachá do Presidente e campos de customização (cabelo, tom de pele, barba, terno, gravata, óculos e expressão).
- Bloqueio estrito de avanço via `alert()` caso o nome do Presidente esteja vazio ou contenha apenas espaços.

### Fluxo 3: Wizard Etapa 2 - Sede Corporativa & Razão Social
- Seleção de imóveis corporativos (Garagem, Sala no Centro, Andar Paulista) e atualização de custos e limites de mesas.
- Bloqueio de avanço com Razão Social vazia.
- Reatividade de humor do avatar do presidente (otimista/happy na Paulista, apreensivo/stressed na Garagem).

### Fluxo 4: Wizard Etapa 3 - Catálogo & Canal de Vendas
- Seleção de produtos do portfólio inicial.
- Regra de negócio: obrigatoriedade de manter ao menos 1 produto ativo; tentativa de desmarcar o último produto selecionado é impedida.
- Alternância entre canal "Vendas Online (E-Commerce)" e "Loja Física & Showroom".

### Fluxo 5: Wizard Etapa 4 - Mobília & Dedução de Empréstimo
- Incremento e decremento de mesas compradas (mínimo 1, máximo limitado pelo prédio escolhido).
- Cálculo aritmético exato do saldo em caixa: `R$ 50.000 - caução do imóvel - (mesas * R$ 800)`.

### Fluxo 6: Wizard Etapa 5 - Recrutamento & Modal de Shake CLT
- Seleção de candidatos com dados de salário CLT, departamento e habilidades.
- **REGRA CRÍTICA CLT:** Ao tentar selecionar mais colaboradores do que a quantidade de mesas compradas, o modal `InsufficientDesksModal` é acionado imediatamente, com avatar do presidente em pânico ("EM PÂNICO"), fundo escurecido e bloqueio da seleção do candidato excedentário.

### Fluxo 7: Wizard Etapa 6 - Inauguração & Setup Redux
- Resumo estrutural e financeiro da abertura.
- Disparo de "Cortar a Faixa & Inaugurar Empresa": criação de estações no Redux, vínculo de colaboradores às mesas, inicialização do caixa com o saldo deduzido, avanço para o Dia 2 e redirecionamento para `game_dashboard`.

### Fluxo 8: Ciclo Diário de Expediente & Fechamento (`DayRecapModal`)
- Inicialização do dia em `dayPhase: 'planning'` com tempo pausado (`speed: 0`).
- Disparo de "▶ Iniciar Expediente" transitando para `dayPhase: 'working'` e `speed: 1`.
- Disparo de "⏹ Encerrar Expediente" calculando receita do dia, despesas operacionais e resultado líquido.
- Abertura de `DayRecapModal` exibindo badge dinâmico de `LUCRO DIÁRIO` ou `PREJUÍZO DIÁRIO`.
- Disparo de "☀️ Avançar para o Próximo Dia" incrementando dia, resetando contadores diários e retornando ao planejamento matinal.

### Fluxo 9: Escritório Vivo & Avatares (`OfficeSimulationView`)
- Renderização da Sala da Diretoria com avatar do Presidente customizado e nível da empresa.
- Renderização das mesas ocupadas com avatar dos colaboradores, barra de moral e emotes dinâmicos de status (`💡` trabalhando, `☕` café, `🚽` banheiro, `💬` fofoca, `😴` enrolando, `⚠️` incidente).
- Renderização de mesa danificada com efeito de fumaça, badge `DANIFICADO` e acionamento de reparo via clique.
- Monitoramento de áreas de descompressão (Copa e Sanitários).

### Fluxo 10: Persistência de Savegame (`GameStorage`)
- Testes unitários de serialização em `localStorage`.
- Tratamento resiliente de JSON corrompido sem propagação de erro fatal.
- Purga completa do save via `clear()`.

---

## 3. Casos de Borda Validados
1. **Nome com espaços em branco:** Bloqueado via `.trim()` no Wizard.
2. **Desmarcação do último produto:** Impedida por validação de tamanho mínimo de array (`prev.length <= 1`).
3. **Redução de mesas abaixo de 1:** Botão `-` desabilitado quando `desksToBuy === 1`.
4. **Capacidade máxima do prédio:** Botão `+` desabilitado ao atingir `maxDesks`.
5. **Tentativa de contratação sem mesa:** Disparo garantido do modal de alerta sem inclusão do candidato no Redux.
6. **Savegame corrompido no navegador:** `GameStorage.load()` captura o erro do `JSON.parse` e retorna `null` de forma resiliente.

---

## 4. Correções de Inconsistências Realizadas
- **BUG-QA-001:** Custo de conserto da mesa padronizado em R$ 150 em `useCompanyScreen.ts` e `OfficeSimulationView`.
- **BUG-QA-002:** Custo de aquisição de nova mesa padronizado em R$ 800 em `useCompanyScreen.ts`, `OfficeSimulationView` e `NewGameWizard`.

---

## 5. Veredito Final

### ✅ SUÍTE APROVADA (114/114 TESTES PASSANDO)

A suíte cobre os fluxos visuais, interações de Redux e regras de negócio validadas até o fluxo 19. O bug de captura de sondagens comerciais no fechamento diário foi coberto por teste de regressão.
