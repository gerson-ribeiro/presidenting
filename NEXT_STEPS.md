# 📋 Presidenting - Próximos Passos & Backlog de Desenvolvimento

> **Data de Atualização:** 18/09/2026  
> **Status Atual:** MVP Fase 1 Concluído + Gestão Predial & Reformas + Rotina Matinal/Chegada dos NPCs + Pagamento Diário CLT + Modal Interativo de Gestão de Funcionários.  
> **Qualidade:** 42/42 testes automatizados passando (Vitest) • 0 erros de compilação TypeScript (`npm run build`).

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
- [ ] **Afinidade Interpessoal**:
  - Matriz de relacionamentos entre colaboradores (`amigo`, `rival`, `romance`, `neutro`).
  - Funcionários sentados próximos ou que se encontram na copa influenciam o humor uns dos outros.
- [ ] **Fofocas sobre a Diretoria / Presidente**:
  - Colaboradores com traço alto de `drama` espalham boatos sobre decisões da empresa, atrasos de pagamento ou favoritismo em promoções.
  - Formação de "panelinhas" que afetam a moral do departamento.
- [ ] **Eventos de Copa e Conflitos**:
  - Mini-eventos procedurais: alguém furtou o almoço na geladeira, discussão na máquina de café, romance proibido na firma.

### 📌 Prioridade 2: Departamento Jurídico & Juiz IA (Reclamatórias Trabalhistas)
- [ ] **Gatilhos de Processo Trabalhista**:
  - Funcionários demitidos sem justa causa com moral baixa ou funcionários submetidos a condições precárias (sujeira extrema, falta de ar-condicionado, excesso de advertências) ajuízam ações na Justiça do Trabalho.
- [ ] **Tribunal & Juiz IA Procedural**:
  - Simulação de audiência trabalhista com o Juiz IA analisando as provas da empresa vs. relato do colaborador.
  - Atribuição de advogado do departamento jurídico da empresa para preparar a contestação.
  - Decisões judiciais: acordo homologado, improcedência da ação ou condenação em indenizações pesadas / reintegração com estabilidade.

### 📌 Prioridade 3: Gestão de Frota Corporativa & Logística
- [ ] **Aquisição de Veículos**:
  - Compra de carros populares / furgões para a equipe de vendas e logística (melhorando alcance da Loja Física).
  - Carro executivo oficial para o Presidente (aumentando prestígio e moral executivo).
- [ ] **Custos Automotivos**:
  - Combustível mensal, seguro veicular, manutenção mecânica e IPVA.
  - Incidentes com a frota (multas de trânsito, acidentes leves).

### 📌 Prioridade 4: Mercado Financeiro, Investidores & Abertura de Capital
- [ ] **Rodadas de Captação**:
  - Pitch de negócios para investidores-anjo e fundos de venture capital em troca de participação societária (equity).
- [ ] **Bolsa de Valores & IPO**:
  - Abertura de capital da empresa no mercado acionário após atingir patamares de faturamento.
  - Flutuação do valor das ações com base no lucro trimestral e reputação corporativa.
- [ ] **Investimento em Empresas Concorrentes**:
  - Comprar fatias de empresas rivais para receber dividendos ou realizar aquisições hostis.

### 📌 Prioridade 5: Fisco, Tributação & Auditorias da Receita Federal
- [ ] **Regimes Tributários**:
  - Simples Nacional, Lucro Presumido e Lucro Real com regras simplificadas de impostos corporativos.
- [ ] **Eventos de Malha Fina & Fiscalização**:
  - Risco de autuação fiscal por sonegação ou erros contábeis sem um departamento Financeiro estruturado.

### 📌 Prioridade 6: Áudio Retrô Chiptune & Imersão Sonora
- [ ] Trilha sonora temática corporativa em 8-bit / 16-bit com variações de tempo (música animada no horário comercial, música calma na fase de planejamento).
- [ ] Efeitos sonoros chiptune para:
  - Carimbo de admissão/demissão.
  - Toque de telefone fixo corporativo.
  - Moedas e som de caixa registradora ao fechar vendas.
  - Clique de teclado e impressora matricial.
  - Porta do elevador abrindo para a chegada matinal dos funcionários.

---

## 🛠️ 3. Como Rodar e Testar o Projeto

```bash
# Entrar no diretório do projeto
cd /home/gerson/sources/personal/presidenting

# Executar suite completa de testes automatizados (42 testes)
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
