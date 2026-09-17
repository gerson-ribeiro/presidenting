# Especificação: 002 - Onboarding da Presidência, Ciclo Diário e Escritório Vivo

- **Feature**: `002-onboarding-and-visual-office`
- **Data**: 17/09/2026
- **Status**: Em Planejamento / Aguardando Aprovação

---

## 1. Problema e Motivação
A versão inicial da Fase 1 iniciava o jogador diretamente no meio do expediente sem preparação ou contexto de fundação, gerando sobrecarga cognitiva. Além disso, a visão do escritório era predominantemente textual em cards, sem a imersão de um ambiente corporativo pixel art visualmente vivo com funcionários operando, e sem o controle manual do ciclo de início e término de cada jornada de trabalho.

---

## 2. Requisitos da Feature

### 2.1 Menu Principal & Gerenciamento de Saves
- Opções: "Novo Jogo", "Continuar Jogo" (se houver save válido no `GameStorage`), e "Manual do Presidente".
- Opção de reiniciar partida apagando save prévio após confirmação.

### 2.2 Wizard de Criação da Empresa (Passo a Passo)
1. **Escolha da Sede Corporativa**: Catálogo com aluguel mensal, capacidade máxima de mesas e prestígio (Garagem, Sala Comercial ou Andar na Av. Paulista).
2. **Produtos e Canal de Venda**: Escolha do canal inicial (*Online / E-commerce* com custos de servidor/marketing vs *Loja Física* com custos de locação de vitrine/ponto comercial).
3. **Mobiliário & Infraestrutura Inicial**: Aquisição das primeiras mesas operacionais ou confortáveis debitadas do empréstimo de R$ 50.000.
4. **Recrutamento Inicial**: Escolha dos primeiros colaboradores com fotos/avatares pixel art individuais.
5. **Inauguração Oficial**: Apuração do saldo inicial remanescente e transição para o jogo.

### 2.3 Controle do Ciclo de Expediente (Iniciar / Terminar Dia)
- **Fase de Planejamento (Manhã)**: Simulação pausada. O jogador confere relatórios, finanças, aloca mesas e aperta **"▶ Iniciar Dia"**.
- **Fase de Operação**: Expediente em andamento com velocidade ajustável (1x, 2x, 3x).
- **Fase de Fechamento**: Ao bater o horário de saída ou ao clicar em **"⏹ Terminar Dia"**, o jogo congela e abre o modal de fechamento diário (**Day Recap**) apresentando receitas, custos operacionais e resultado líquido antes do salto para o próximo dia.

### 2.4 Avatares Pixel Art Individuais (`PixelAvatar`)
- Gerador procedural de rostos baseado em `avatarSeed` cobrindo tons de pele, cabelos, óculos, roupas executivas e expressões de humor.
- Exibição de foto do colaborador em todos os modais, cards e diálogos narrativos.

### 2.5 Escritório Vivo Interativo (`OfficeSimulationView`)
- Representação gráfica do escritório com separação de salas (Presidência, Operações, Copa e Banheiro).
- Sprites/avatares dos colaboradores trabalhando nas mesas, na copa ou no banheiro, com balões de emote flutuantes (`💬`, `☕`, `💡`, `💤`, `⚠️`).
