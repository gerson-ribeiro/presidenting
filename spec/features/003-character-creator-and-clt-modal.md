# Spec: Customização do Presidente & Modal de Alerta com Shake

## 1. Visão Geral
Este documento define as especificações técnicas para:
1. **Criação e Customização do Avatar do Presidente**:
   - Etapa preliminar no onboarding (antes de escolher o nome da empresa).
   - O jogador personaliza o visual do seu personagem (pele, estilo de cabelo, barba/bigode, terno, gravata, óculos e nome pessoal).
   - **Reatividade Emocional**: O avatar reage visualmente (expressões de confiança, estresse/choque com suor escorrendo, ou sorriso/satisfação) conforme as informações na tela, decisões financeiras e alertas.
2. **Modal CLT de Capacidade Insuficiente de Mesas com Animação de Shake**:
   - Substituição de qualquer `window.alert` por modal nativo no padrão visual do jogo (`PixelModal`).
   - Fundo escurecido com backdrop blur.
   - Animação de tremor (*shake*) chamativa para destacar o impedimento legal de admitir colaboradores sem estações de trabalho físicas.

---

## 2. Requisitos Funcionais

### RF001: Modelagem do Presidente (`PresidentCustomization`)
- Tipagem contendo:
  - `name`: Nome do Presidente (ex: "Roberto Albuquerque").
  - `skinToneIndex`: 0 a 4 (tons de pele variados).
  - `hairColorIndex`: 0 a 4 (preto, castanho, loiro, ruivo, grisalho).
  - `hairStyle`: `'short' | 'executive' | 'slick' | 'long' | 'bald'`.
  - `facialHair`: `'none' | 'mustache' | 'beard' | 'goatee'`.
  - `suitColorIndex`: 0 a 4 (preto, azul, cinza, vinho, bege).
  - `tieColorIndex`: 0 a 4 (vermelha, azul, dourada, verde, rosa).
  - `glasses`: `'none' | 'square' | 'metal' | 'round'`.
  - `mood`: `'normal' | 'happy' | 'stressed' | 'tired'`.

### RF002: Etapa 1 do Wizard - Criador de Personagem
- Localizada como o primeiro passo ao iniciar Novo Jogo.
- Pré-visualização em tempo real do avatar em tamanho ampliado (96x96 ou 128x128).
- Seletores de opções visuais com feedback imediato.
- Campo de input para o Nome do Presidente.

### RF003: Reatividade de Expressão do Avatar nas Telas
- Na tela do Wizard:
  - Escolha de escritório modesto (Garagem) -> Expressão reflexiva/pensativa.
  - Escolha de escritório de luxo (Paulista) -> Expressão confiante/sorridente.
  - Tentativa de contratação além do limite -> Expressão chocada/estressada com gota de suor.
  - Inauguração -> Expressão de comemoração radiante.
- No Dashboard do Jogo:
  - O avatar customizado do jogador é exibido na Sala da Diretoria Executiva.
  - Exibição no TopNavigation ao lado do nome da empresa e nível corporativo.
  - Humor do avatar varia com o fluxo de caixa (positivo = sorridente; negativo/dívida = estressado).

### RF004: Modal de Alerta com Efeito Shake
- Quando o jogador tenta contratar um candidato e `selectedCandidates >= desksToBuy`:
  - Não disparar popup do navegador (`window.alert`).
  - Abrir modal temático com borda vermelha e título `"INFRAESTRUTURA INSUFICIENTE (CLT)"`.
  - O container do modal executa a animação CSS `@keyframes shake` de 0.5s.
  - Exibe o avatar do presidente assustado/estressado avisando sobre a falta de mesas.
  - Botão `"Entendido, vou adquirir mais mesas"` para fechar.
