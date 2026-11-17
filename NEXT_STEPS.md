# 📋 Presidenting - Próximos Passos & Backlog de Desenvolvimento

> **Data de Atualização:** 17/11/2026
> **Status Atual:** MVP Fase 1 + Gestão Predial + Mercado/Bolsa/M&A + Jurídico TRT + Pesquisa de Clima + P&D/Patentes + Choques Macro + Áudio Chiptune + UX/Balanceamento 002 + Motor Social MVP + Expansão Multi-Unidade (Filiais Regionais).  
> **Qualidade:** 25 suítes Vitest (180 testes) • 29 testes visuais Playwright • 0 erros de lint (`oxlint`) • 0 erros de TypeScript (`npm run build`). Validações devem ser executadas sequencialmente para evitar contenção de recursos entre processos.

---

## 🏢 1. O Que Já Foi Implementado e Entregue

### 1.1 Menu Principal & Persistência de Savegame
- Menu inicial com opções de **Novo Jogo**, **Continuar Jogo** e **Manual do Presidente**.
- Sistema de persistência com validação de corrupção de dados (`GameStorage`) gravando e lendo do `localStorage`.

### 1.2 Onboarding / Wizard de Criação da Empresa (6 Etapas)
1. **Criador de Avatar do Presidente**: Customização estética completa (tom de pele, cabelo, barba/bigode, terno, gravata, óculos e humor).
2. **Sede Corporativa & Razão Social**: Escolha do prédio inicial e definição do nome da empresa.
3. **Catálogo & Canais de Venda**: Seleção do portfólio de produtos e canal (Loja Online vs. Loja Física).
4. **Mobiliário & Empréstimo Bancário**: Compra inicial de mesas com abatimento aritmético exato do saldo do empréstimo de R$ 50.000.
5. **Recrutamento CLT & Trava de Mesas**: Seleção de candidatos com disparo do modal retrô de shake (`InsufficientDesksModal`) ao tentar contratar além da capacidade física de mesas.
6. **Inauguração**: Tela de resumo executivo e transição para a presidência.

### 1.3 Visão do Escritório Virtual Pixel Art (`OfficeSimulationView`)
- **Sala da Diretoria**: Presidente com seu avatar customizado, humor dinâmico e mesa executiva.
- **Salão Operacional**: Estações de trabalho numeradas, colaboradores sentados em seus postos, balões de emote corporativo (`💡`, `☕`, `💬`, etc.), desgaste/quebra de equipamentos e botão de reparo.
- **Áreas de Convivência**: Copa/café, banheiros e hall de elevadores.

### 1.4 Rotina Matinal & Chegada Dinâmica dos NPCs
- **Fase de Planejamento (`planning`)**: O expediente começa antes para o Presidente planejar o dia com o escritório vazio.
- **Chegada dos NPCs**: Ao clicar em "▶ Iniciar Expediente", os funcionários saem do elevador, caminham e sentam em suas respectivas mesas com status operacional.

### 1.5 Gestão Predial, Reformas e Expansão Física (`OfficeRenovationModal`)
- **Catálogo de Imóveis**: Garagem, Casa Comercial, Galpão, Edifício Central e Andar na Av. Paulista.
- **Aluguel de Anexos/Salas Físicas**: Em prédios comerciais, o jogador aluga novas salas/apartamentos contíguos em vez de "construir salas fictícias".
- **Condomínio & Higiene**: Cobrança de taxa condominial, exigência de limpeza (faxineiro CLT ou serviço terceirizado) com penalidades e multas por descumprimento sanitário.
- **Upgrades de Conforto**: Ar-condicionado central, Café Gourmet, Isolamento acústico e Decoração executiva.
- **Mudança de Sede**: Logística de mudança com caução e frete corporativo.

### 1.6 Pagamento Diário de Salários CLT & Fechamento (`financialEngine`)
- Salários pagos diariamente na base de 22 dias úteis (`salary / 22`), debitados automaticamente no fim do expediente.
- Fechamento diário com `DayRecapModal` detalhando faturamento bruto, custos operacionais e lucro líquido.

### 1.7 Tela/Modal de Interação com Colaboradores (`EmployeeInteractionModal`)
- Ao clicar em qualquer funcionário no escritório ou no menu de RH, abre-se a tela de gestão com 4 abas:
  - **📊 Visão Geral**: Balão de pensamentos, barras de moral/energia/produtividade e competências psicológicas.
  - **🎯 Diretrizes Diárias**: Foco em Produção (+35%), Foco em Vendas (+40%), Descompressão na Copa, Capacitação (+5 Competência), Auxílio na Limpeza e Rotina Padrão.
  - **💬 Diálogos & Feedbacks**: Elogiar (+15 Moral, +5 Lealdade), Puxão de Orelha (-10 Moral, -15 Drama, interrompe slacking) e Pagar Café (+10 Moral, +15 Energia).
  - **💼 Carreira & Lotação**: Transferência de departamento, Promoção (+25% de salário) e Demissão CLT (com ou sem justa causa).

---

## 🚀 2. Próximos Passos Recomendados (Backlog para Próximas Sessões)

### 📌 Prioridade 1: Motor Social de Relacionamentos & Rede de Fofocas dos NPCs
- [x] **Afinidade Interpessoal (MVP):**
  - Matriz simétrica de relacionamentos entre colaboradores (`amigo`, `rival`, `romance`, `neutro`) com `relationshipScores` (`[-100, 100]`) e influência horária na copa (`socialEngine.ts`).
  - Eventos sociais jogáveis integrados ao `OfficeEventModal` (`evento_conflito_cafeteira`, `evento_almoco_desaparecido`, `evento_fofoca_promocao`).
- [ ] **Fofocas sobre a Diretoria / Presidente & Panelinhas (Fase 2):**
  - Colaboradores com traço alto de `drama` espalham boatos sobre decisões da empresa, atrasos de pagamento ou favoritismo em promoções.
  - Formação de "panelinhas" que afetam a moral do departamento.

### 📌 Prioridade 2: Departamento Jurídico & Juiz IA (Reclamatórias Trabalhistas) — ✅ Entregue (`flow-21`)
- [x] **Gatilhos de Processo Trabalhista & Audiência TRT (`CourtHearingModal`):**
  - Ajuizamento de ações trabalhistas, escolha de advogado e simulação de audiência com Juiz IA, propostas de acordo e sentença.

### 📌 Prioridade 3: Expansão Multi-Unidade (Criação de Novas Filiais) & Frota Corporativa
- [x] **Criação de Novas Filiais (`003-branch-offices`):**
  - Abertura de filiais regionais (6 cidades) com gestão de foco (`Produção`, `Vendas`, `P&D/Suporte`), alocação/recolhimento de gerente, dinâmica de caos e fechamento diário idempotente integrado ao `DayRecapModal`.
- [ ] **Aquisição de Veículos & Custos Automotivos:**
  - Compra de carros populares / furgões para vendas e logística, carro executivo para o Presidente, combustível, seguro e IPVA.

### 📌 Prioridade 4: Mercado Financeiro, Investidores & Abertura de Capital
- [x] **Bolsa de Valores, Ações de Concorrentes & M&A (`flow-15`, `flow-24`):**
  - Negociação de ações na B3-Pixel, Gazeta dos Negócios, takeover hostil e fusões.
- [ ] **Rodadas de Captação & IPO Próprio:**
  - Pitch de negócios para investidores-anjo/VC em troca de equity e abertura de capital (IPO) da própria empresa.

### 📌 Prioridade 5: Fisco, Tributação & Choques Macroeconômicos
- [x] **Choques Macroeconômicos (`flow-25`):**
  - Eventos macroeconômicos com impacto em insumos, demanda e crédito.
- [ ] **Regimes Tributários & Malha Fina:**
  - Simples Nacional, Lucro Presumido e Lucro Real com fiscalizações da Receita Federal.

### 📌 Prioridade 6: Áudio Retrô Chiptune & Imersão Sonora — ✅ Entregue (`flow-26`)
- [x] Trilha sonora temática corporativa em 8-bit (`soundEngine.ts`) com controles de Mudo/SFX/BGM e efeitos sonoros chiptune.

---

## 🛠️ 3. Como Rodar e Testar o Projeto

```bash
# Entrar no diretório do projeto
cd /home/gerson/sources/personal/presidenting

# Executar suite completa de testes automatizados (114 testes)
npm test

# Executar build de produção para checagem estrita de tipos
npm run build

# Iniciar servidor de desenvolvimento local
npm run dev
```

---

## 🏛️ 4. Regras de Arquitetura a Manter
- **Begin.md**:
  - Componentes sempre com estrutura estrita: `<Componente>/index.tsx` e `<Componente>/style.ts`.
  - Separação de responsabilidades: Lógica de negócio e estado Redux concentrados em `src/Core/Redux/`, `src/GameEngine/` e nos hooks dedicados em `src/UI/Screens/<Tela>/hooks/`.
  - Estética Pixel Art corporativa com tipografia retro (`Press Start 2P`, `Silkscreen`, `VT323`).
- **Pré-Push Review**:
  - Antes de qualquer `git push`, acionar a skill `/pre-push-review` para validação de código, segurança e testes.
