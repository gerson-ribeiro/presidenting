# Visão Geral e Roadmap: Presidenting

## 1. Conceito do Jogo
**Presidenting** é um simulador de gestão empresarial sandbox, focado em narrativa, tomada de decisões e vida executiva corporativa. O jogador assume o cargo de Presidente de uma empresa fundada a partir de um empréstimo bancário inicial (já começando endividado), navegando pelas complexidades de finanças, liderança de equipes, compras de equipamentos/mobiliário, expansão patrimonial, contratações e demissões regidas pela legislação trabalhista (CLT), e gerenciando o comportamento emergente de NPCs dotados de inteligência artificial própria.

---

## 2. Pilares de Design e Mecânicas Principais

### 2.1 Economia & Finanças Corporativas
- **Empréstimo Inicial & Dívida Ativa**: O jogador inicia com capital inicial oriundo de empréstimo bancário com parcelas e juros a amortizar.
- **Custos Fixos & Recorrentes**:
  - Aluguel do espaço corporativo;
  - Folha salarial e encargos;
  - Parcelas de financiamento / empréstimo bancário;
  - Manutenção de frota de automóveis e infraestrutura.
- **Custos Variáveis**:
  - Matéria-prima e fornecedores;
  - Aquisição de mobiliário, computadores e periféricos de escritório;
  - Custos judiciais / acordos trabalhistas e honorários advocatícios.
- **Portfólio de Produtos**:
  - Definição de produtos a produzir/vender;
  - Níveis de dificuldade por produto (trade-offs entre alto volume com margens baixas vs. baixo volume com margens altas);
  - Gestão de estoque e precificação.

### 2.2 Gestão de Pessoas (RH, CLT & Jurídico)
- **Contratação**:
  - Bloqueio se o saldo estiver negativo em caixa.
  - Exigência de infraestrutura física: o colaborador alocado só se apresenta fisicamente na empresa se possuir mesa/sala/posto de trabalho disponível (exceto funções externas/remotas).
  - Departamento de RH: Sem RH estruturado, o jogador recebe candidatos com maior variabilidade e menor qualificação.
- **Demissão (Modelo CLT)**:
  - Opções de dispensa: com justa causa vs. sem justa causa.
  - Em casos de justa causa: necessidade de designação de colaborador ou advogado para instruir o processo.
  - Risco de contencioso trabalhista: colaboradores demitidos ou desmotivados podem ajuizar reclamatórias trabalhistas.
  - Juiz IA: sistema autônomo com decisões baseadas em provas, moral do colaborador e qualidade da defesa, podendo determinar indenizações punitivas ou reintegração.

### 2.3 Simulação Comportamental de NPCs (IA Comportamental)
- **Estados & Ações Autônomas**:
  - Pausas fisiológicas (ir ao banheiro, café);
  - Solicitação de folgas ou reajustes salariais (orientados por mérito, inflação ou ambição pessoal);
  - Rede de intrigas e fofocas internas (inclusive a respeito do Presidente);
  - Iniciativa descalibrada: atuar fora do escopo funcional com risco de falha;
  - Progressão de carreira (aprendizado de competências, promoções de auxiliar até Vice-Presidente);
  - Feedback inter-colaboradores e supervisão hierárquica;
  - Incidentes operacionais: quebra acidental ou intencional de mobiliário e equipamentos;
  - Relacionamentos interpessoais (amizades, inimizades, romances corporativos).

### 2.4 Identidade Visual & Experiência
- Estética Pixel Art clássica com atmosfera corporativa bem humorada e satírica.
- Interface intuitiva com visão do escritório, indicadores em tempo real (painel financeiro, relógio corporativo, moral geral) e janelas de diálogo narrativo.

---

## 3. Roadmap de Implementação

| Fase | Foco | Entregáveis Chave |
|---|---|---|
| **Fase 0** | **Setup & Arquitetura** | Projeto React 19 / TS + Vite, Tailwind CSS + Styled Components, Redux Toolkit, estrutura Clean/Atomic conforme `Begin.md`. |
| **Fase 1** | **Core Game Engine & Finanças** | Loop de tempo (horas/dias), sistema de caixa, empréstimo inicial, balanço patrimonial, persistência local (`GameStorage`). |
| **Fase 2** | **Design System Pixel Art & Telas Base** | Componentes atômicos (Atoms, Molecules, Organisms), Template do Escritório e Tela Principal da Presidência (`CompanyScreen`). |
| **Fase 3** | **Sistema de RH & Pessoal (CLT)** | Entidades de colaboradores, postos de trabalho/mobília, fluxos de contratação e demissão, cálculo de verbas rescisórias. |
| **Fase 4** | **Motor de Comportamento dos NPCs (IA)** | Máquina de estados dos funcionários, rotinas de trabalho, fofocas, eventos de café/banheiro, incidentes e quebra de mobília. |
| **Fase 5** | **Jurídico & Juiz IA** | Tribunal trabalhista, audiências simuladas, petições e vereditos determinando indenizações ou reintegrações. |
| **Fase 6** | **Expansão de Negócios & Mercado** | Novos produtos, fornecedores, compra de ações, novos andares/obras de expansão e frota de veículos. |
