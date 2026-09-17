# PRD: Fase 1 (MVP) - Núcleo do Jogo, Loop de Tempo e Finanças Corporativas

- **ID da Feature**: `FEAT-001`
- **Nome do Projeto**: Presidenting
- **Responsável**: Principal Product Owner
- **Status**: Aprovado para Arquitetura
- **Versão**: 1.0.0
- **Data de Emissão**: 17/09/2026

---

## 1. Problema

Em simuladores corporativos tradicionais ("clickers"), a experiência do jogador costuma ser desprovida de riscos financeiros tangíveis e de consequências humanas autênticas. O jogador adquire melhorias sem atrito, contrata sem limites de capital de giro e lida com funcionários como números sem personalidade.

No **Presidenting**, o desafio central do jogador é simular a vida real de um Presidente de empresa no cenário brasileiro:
1. O negócio não começa com capital próprio milagroso, mas sim com um **empréstimo bancário obrigatório** com parcelas e juros a amortizar.
2. A contratação de colaboradores é restrita por fluxo de caixa (bloqueio imediato sob saldo negativo) e por infraestrutura física real (colaborador só assume o posto de trabalho se houver mesa/estação física desocupada e funcional).
3. A passagem de tempo contínua exige monitoramento atento, mas sem microgerenciamento exaustivo: o jogador precisa de **expediente configurável**, **delegação autônoma para líderes corporativos** e **alertas urgentes** quando crises explodem.
4. Os colaboradores possuem psicologia viva (Competência, Lealdade, Drama, Iniciativa) que alimenta um **motor narrativo procedural**, exigindo que o Presidente tome decisões por meio de respostas descritivas pré-formuladas com tons e consequências explícitas.

---

## 2. Objetivo

Estabelecer a espinha dorsal jogável do MVP de Presidenting integrando o loop contínuo de tempo, o modelo financeiro punitivo/realista e a camada de diálogo procedural descritiva.

### Métricas de Sucesso (Outcomes Mensuráveis)
- **Estabilidade do Loop**: Simulação de 30 dias contínuos de expediente (1 mês corporativo) sem travamentos, vazamentos de memória ou descompassos de relógio.
- **Integridade Contábil**: 100% das transações (amortização bancária, aluguel corporativo, folha CLT, matéria-prima e mobiliário) refletidas no Razão Financeiro e no fluxo de caixa sem divergência de centavos.
- **Rigor das Regras CLT/Infra**:
  - Taxa de 0% de contratações bem-sucedidas quando o caixa for menor que R$ 0,00.
  - Taxa de 100% de ociosidade/bloqueio funcional de novos contratados se não houver estação de trabalho alocada.
- **Engajamento Narrativo**: 100% dos diálogos procedurais gerados mapeando com precisão os 4 traços dos colaboradores e ofertando ao menos 3 escolhas descritivas pré-formuladas com impacto comprovado nas variáveis do jogo.

---

## 3. Usuários-alvo

- **Jogador Tycoon Estrategista**: Aprecia simulação econômica profunda, controle de fluxo de caixa, gestão de despesas fixas e desafios de solvência financeira sob pressão de dívida.
- **Jogador Focado em Narrativa & Humor Corporativo**: Valoriza interações com NPCs excêntricos, dramas de escritório, fofocas de corredor e as idiossincrasias do ambiente corporativo sob as leis trabalhistas brasileiras (CLT).

---

## 4. Fora de Escopo (Fase 1 - MVP)

O que **não** será implementado nesta Fase 1:
- Audiências completas em tribunal trabalhista e julgamento dinâmico com minijogo do Juiz IA (pertence à Fase 5);
- Compra e negociação de ações em bolsa de valores ou participações em concorrentes/fornecedores (pertence à Fase 6);
- Expansão física de múltiplos andares, compra de terrenos e frota de veículos (pertence à Fase 6);
- Módulo multiplayer, rede social corporativa e assédio de funcionários entre jogadores online (planejado para pós-lançamento);
- Customização estética aprofundada de avatares pixel art e skins de mobília (pertence à Fase 2);
- Demissão com justa causa judicializada e perícia externa (nesta Fase 1 contempla-se apenas demissão voluntária/sem justa causa básica e métrica de risco de contencioso).

---

## 5. Linguagem Ubíqua (Glossário de Domínio)

- **Expediente Corporativo**: Janela horária diária contínua em que a empresa opera e os colaboradores exercem suas atividades (ex: 08:00 às 17:00 ou 08:00 às 18:00).
- **Salto Noturno**: Transição automática que avança o relógio do término do expediente diretamente para a abertura do dia seguinte, executando apuração diária e salvamento de estado.
- **Empréstimo Bancário Inicial**: Contrato financeiro compulsório firmado no primeiro segundo de jogo (R$ 50.000,00 creditados com obrigação de 36 parcelas mensais de R$ 2.450,00 a 3,5% a.m.).
- **Estação de Trabalho (Workstation)**: Mobiliário físico composto por mesa e equipamentos de escritório obrigatórios para a execução de tarefas intelectuais/administrativas.
- **Liderança Corporativa**: Cargos a partir de Coordenador (Coordenador, Supervisor, Gerente, Diretor, Vice-Presidente) habilitados a receber diretrizes e gerenciar tarefas autonomamente.
- **Alerta Urgente**: Interrupção modal compulsória que congela a passagem do tempo frente a um evento corporativo grave exigindo resolução imediata do Presidente.
- **Diálogo Procedural**: Conversa gerada dinamicamente com base na matriz de traços de personalidade (Competência, Lealdade, Drama, Iniciativa) do colaborador.
- **Resposta Descritiva Pré-Formulada**: Opção de escolha estruturada com tom executivo e consequência mensurável apresentada ao jogador sem digitação manual.

---

## 6. Requisitos Funcionais Numerados

### Loop de Tempo e Controle Operacional
- **RF001 - Controle de Velocidade e Pausa**: O sistema deve permitir alternar a velocidade do tempo de simulação entre 4 estados:
  - `0`: Pausa (tempo congelado, nenhuma hora avança, transações não ocorrem).
  - `1`: Normal (velocidade padrão: 1 hora de jogo = 2.500 ms reais).
  - `2`: Rápido (1 hora de jogo = 1.200 ms reais).
  - `3`: Ultra (1 hora de jogo = 500 ms reais).
- **RF002 - Expediente Corporativo Configurável**:
  - O jogador deve poder configurar o horário de início (mínimo 06:00, máximo 10:00) e o horário de término (mínimo 16:00, máximo 22:00) do expediente regular. Padrão inicial: 08:00 às 18:00.
  - Ao atingir o horário de encerramento do expediente, a simulação deve disparar o Salto Noturno para o horário inicial do próximo dia útil (totalDays += 1, day += 1, com virada de mês a cada 30 dias).
  - O sistema deve persistir automaticamente o estado completo do jogo (`GameStorage`) no exato momento do Salto Noturno.
- **RF003 - Sistema de Alertas Urgentes com Interrupção**:
  - O sistema deve monitorar gatilhos críticos de urgência:
    1. Saldo de caixa atingindo valor negativo (< R$ 0,00);
    2. Vencimento de parcela de empréstimo bancário com saldo insuficiente;
    3. Quebra de estação de trabalho ocupada por colaborador crítico;
    4. Pedido de demissão imediata ou conflito gravíssimo envolvendo colaboradora/colaborador chave.
  - Ao disparar um gatilho de urgência, a velocidade do jogo deve ser forçada imediatamente para `0` (Pausa), abrindo um modal de Alerta Urgente em primeiro plano, com destaque visual (borda vermelha/alerta pixel art sonoro ou visual).
  - O jogo só retoma a passagem de tempo após o jogador escolher uma das ações do modal ou dispensar explicitamente o alerta.
  - Deve ser respeitada a API de Notificações do ambiente caso o app esteja minimizado/em aba secundária e o usuário tenha concedido permissão.
- **RF004 - Delegação de Gestão a Cargos de Liderança**:
  - O sistema deve permitir ao jogador delegar diretrizes automáticas por departamento caso exista ao menos um colaborador alocado nos seguintes cargos de liderança:
    - Coordenador
    - Supervisor
    - Gerente
    - Diretor
    - Vice-Presidente
  - Diretrizes suportadas na Fase 1:
    - `Auto-Reposição de Matéria-Prima`: Se o estoque atingir menos de 20% do lote ideal, o líder de Produção autoriza compra automática se houver caixa.
    - `Gestão de Bem-Estar e Pausas`: O líder de RH ou Produção envia colaboradores com energia menor que 20% para a copa/café autonomamente.
    - `Supervisão de Erros`: Reduz a probabilidade de falhas e quebra acidental de equipamentos com base na Competência do líder.
  - A eficácia e taxa de acerto da ação delegada deve ser calculada pela fórmula:
    $$\text{Taxa de Sucesso} = (\text{Competência} \times 0.6) + (\text{Lealdade} \times 0.4)\%$$

### Finanças Corporativas e Legislação CLT
- **RF005 - Empréstimo Bancário Inicial Obrigatório**:
  - Toda nova empresa deve iniciar obrigatoriamente com o status devedor de um Empréstimo Bancário Corporativo:
    - Principal creditado em caixa: R$ 50.000,00.
    - Taxa de juros mensal: 3,5% ao mês.
    - Amortização: 36 parcelas mensais fixas de R$ 2.450,00.
    - Saldo devedor total acumulado inicial: R$ 88.200,00.
  - No dia 1 de cada mês (ou dia de aniversário do contrato), o sistema deve debitar automaticamente a parcela mensal do caixa e atualizar o número de parcelas restantes e o saldo devedor.
- **RF006 - Estrutura de Custos Fixos e Variáveis**:
  - `Aluguel Mensal`: Débito automático de R$ 3.500,00 no dia 1 de cada mês corporativo.
  - `Folha de Pagamento CLT`: Débito dos salários contratuais de todos os colaboradores ativos no dia 5 de cada mês corporativo, adicionado de 30% referente a provisões e encargos sociais CLT (INSS patronal/FGTS simplificado).
  - `Matéria-Prima`: Débito imediato em caixa a cada lote adquirido para produção de produtos.
  - `Aquisição de Mobiliário`: Débito imediato correspondente ao valor da estação de trabalho no momento da compra.
- **RF007 - Bloqueio Rígido de Contratação sob Saldo Negativo**:
  - Caso o saldo de caixa seja menor que R$ 0,00, a ação/botão de contratar qualquer candidato deve ser estritamente bloqueada.
  - A interface deve exibir uma indicação explicativa: *"Contratação Bloqueada: Empresa sem capital de giro positivo."*
- **RF008 - Alocação Física Obrigatória na Estação de Trabalho**:
  - Todo colaborador que possua a exigência funcional `needsWorkstation: true` só poderá produzir se houver uma estação de trabalho associada e em perfeito estado (`isBroken: false`).
  - Um colaborador contratado sem mesa vinculada fica com status `slacking` (ocioso) e produtividade igual a 0, gerando custo salarial sem retorno produtivo.
  - Se a mesa ocupada pelo funcionário quebrar (`isBroken: true`), o colaborador deve interromper a atividade imediatamente, alternando para status `incident` até que o jogador (ou líder delegado) pague pelo conserto.
- **RF009 - Catálogo e Gestão de Estações de Trabalho**:
  - O jogador deve poder adquirir estações de trabalho de 3 categorias:
    - `Básica` (R$ 800,00): Risco de quebra de 5% por dia útil; sem bônus de moral.
    - `Confortável` (R$ 2.200,00): Risco de quebra de 2% por dia útil; +5 de moral contínua.
    - `Executiva` (R$ 5.500,00): Risco de quebra de 0,5% por dia útil; +15 de moral contínua.
  - Custo de conserto de mesa quebrada: 25% do valor de compra da mesa correspondente.

### Motor de Diálogos e Narrativa Procedural (Opção A)
- **RF010 - Motor Procedural Baseado em Traços Psicológicos**:
  - O sistema deve gerar eventos e conversas espontâneas acionados durante o expediente, modulados pelos 4 traços do colaborador:
    1. `Competência (1-100)`: Determina se os questionamentos são técnicos, otimizações de processo ou erros operacionais.
    2. `Lealdade (1-100)`: Regula a sinceridade, tolerância a pressões e disposição a trabalhar em condições adversas sem reclamar.
    3. `Drama (1-100)`: Modula queixas interpessoais, intrigas com colegas, boatos e pedidos emocionais de atenção.
    4. `Ambição / Iniciativa (1-100)`: Dispara solicitações de promoção, aumentos salariais, projetos paralelos audaciosos ou atitudes fora do escopo.
- **RF011 - Respostas Descritivas Pré-Formuladas**:
  - Cada diálogo disparado pelo motor deve oferecer ao Presidente entre 2 e 4 opções de resposta totalmente descritivas e pré-formuladas, sem necessidade de digitação.
  - Cada opção de resposta deve explicitar:
    - O **Tom Executivo** (ex: `[Diplomático]`, `[Autoritário]`, `[Pragmático/Financeiro]`, `[Empático]`);
    - O **Texto da Declaração** com vocabulário corporativo crível;
    - A **Consequência Imediata Estimada** visível via tooltip ou badge (ex: *"+10 Moral, -R$ 500 em caixa"*, *"-15 Lealdade, +5 Produtividade"*, *"Risco de Demissão +20%"*).
  - A escolha do jogador aplica imediatamente o impacto nas propriedades do colaborador e/ou nas finanças da empresa.

---

## 7. User Stories e Critérios de Aceite (Gherkin)

### US001: Controle de Velocidade e Pausa do Expediente
**Como** Presidente da empresa,  
**Quero** pausar e controlar a velocidade do expediente entre 1x, 2x e 3x,  
**Para** tomar decisões com calma em momentos críticos ou acelerar a rotina quando a operação estiver estável.

```gherkin
Cenário: Pausar o jogo durante o expediente
  Dado que o expediente corporativo está em andamento na velocidade "1x"
  Quando o jogador clica no botão "Pausa" ou aciona a barra de espaço
  Então a velocidade do jogo deve ser alterada para "0"
  E o relógio de horas corporativas deve parar de avançar
  E nenhum evento automático de produção ou consumo deve ser processado

Cenário: Acelerar a velocidade para 3x
  Dado que o jogo está em execução
  Quando o jogador seleciona a velocidade "3x"
  Então o intervalo entre cada hora simulada deve ser ajustado para 500 milissegundos
  E a interface deve refletir o estado visual "3x" selecionado
```

---

### US002: Configuração de Horário de Expediente
**Como** Presidente da empresa,  
**Quero** configurar os horários de início e término do expediente da minha empresa,  
**Para** adequar a jornada operacional à minha estratégia de produtividade e custo.

```gherkin
Cenário: Alterar horário de expediente para 09h às 17h
  Dado que o horário atual da empresa está configurado de 08:00 às 18:00
  Quando o jogador acessa as configurações e define início às "09:00" e término às "17:00"
  Então o novo expediente passa a vigorar a partir do próximo dia útil
  E quando o relógio atingir "17:00", o expediente encerra imediatamente
  E o jogo executa o Salto Noturno saltando para "09:00" do dia seguinte
  E o estado da empresa é persistido com sucesso no GameStorage
```

---

### US003: Alerta Urgente em Situação Crítica
**Como** Presidente da empresa,  
**Quero** ser interrompido com um alerta proeminente em situações de crise grave,  
**Para** agir imediatamente antes que a empresa sofra prejuízos irreparáveis.

```gherkin
Cenário: Interrupção por saldo negativo iminente
  Dado que o jogo está rodando em velocidade "2x"
  Quando uma cobrança de despesa faz o caixa cair para "-R$ 1.200,00"
  Então o jogo deve pausar automaticamente a velocidade para "0"
  E um modal destacado de "Alerta Urgente: Insolvência de Caixa" deve ser exibido em primeiro plano
  E o jogador é apresentado às opções emergenciais para conter o rombo
  E o tempo de simulação não avança até que o jogador interaja com o modal
```

---

### US004: Amortização Obrigatória do Empréstimo Inicial
**Como** instituição bancária credora,  
**Quero** debitar a parcela mensal do empréstimo corporativo no primeiro dia de cada mês,  
**Para** garantir a amortização do crédito concedido na fundação da empresa.

```gherkin
Cenário: Pagamento de parcela mensal regular
  Dado que o jogador possui um empréstimo ativo com 36 parcelas de "R$ 2.450,00"
  E o saldo em caixa é de "R$ 12.000,00"
  Quando o relógio da simulação atinge o dia 1 do mês às 08:00
  Então o valor de "R$ 2.450,00" é debitado do saldo em caixa
  E o número de parcelas restantes é reduzido para 35
  E o saldo devedor total é diminuído em "R$ 2.450,00"
  E um registro contábil de despesa na categoria "banco" é inserido no extrato financeiro

Cenário: Saldo insuficiente no dia da parcela bancária
  Dado que o jogador possui saldo em caixa de apenas "R$ 500,00"
  Quando ocorre a virada para o dia 1 do mês
  Então o valor integral da parcela é debitado deixando o saldo em "-R$ 1.950,00"
  E um Alerta Urgente é disparado com advertência de cheque especial bancário
```

---

### US005: Bloqueio de Contratação sob Saldo Negativo
**Como** Presidente da empresa,  
**Quero** que o sistema impeça novas admissões quando meu caixa estiver no vermelho,  
**Para** respeitar a regra prudencial de negócios e evitar insolvência irresponsável.

```gherkin
Cenário: Tentativa de contratação com saldo negativo
  Dado que o saldo da conta corrente corporativa é de "-R$ 350,00"
  Quando o jogador navega até a lista de candidatos a emprego
  Então os botões de "Contratar" devem estar desabilitados
  E ao passar o mouse sobre o botão deve ser exibida a mensagem "Impossível contratar: caixa no vermelho"
  E nenhum novo colaborador pode ser adicionado ao quadro
```

---

### US006: Alocação Física Obrigatória na Estação de Trabalho
**Como** colaborador contratado,  
**Quero** ter uma mesa de trabalho montada e funcional antes de começar a operar,  
**Para** poder executar minhas funções com conforto e segurança ergonômica.

```gherkin
Cenário: Contratação sem mesa disponível
  Dado que todas as estações de trabalho existentes na empresa já estão ocupadas
  Quando o jogador contrata um novo Analista com "needsWorkstation: true"
  Então o colaborador é admitido com workstationId nulo
  E o seu status permanece como "slacking" (ocioso)
  E sua produtividade diária gerada é de 0 unidades
  E sua moral sofre penalidade diária de -5 pontos por desorganização

Cenário: Colaborador assume o posto após compra de mesa
  Dado que o colaborador está ocioso aguardando uma mesa
  Quando o jogador adquire uma nova "Estação de Trabalho Confortável" e a vincula ao colaborador
  Então o status do colaborador é atualizado para "working"
  E sua produtividade é restaurada conforme suas competências
  E o sprite do colaborador passa a ser renderizado na mesa designada
```

---

### US007: Delegação de Gestão por Líderes Hierárquicos
**Como** Presidente da empresa,  
**Quero** delegar diretrizes de operação aos meus Coordenadores, Supervisores e Gerentes,  
**Para** automatizar compras rotineiras e foco operacional sem microgerenciamento.

```gherkin
Cenário: Delegação de auto-reposição de estoque com Gerente competente
  Dado que a empresa tem um "Gerente de Produção" com Competência 85 e Lealdade 90
  E o jogador ativou a diretriz "Auto-Reposição de Matéria-Prima"
  Quando o estoque de matéria-prima atinge o nível de corte de 15%
  Então o Gerente de Produção executa a ordem de compra de novo lote autonomamente
  E o valor da compra é debitado do caixa com notificação informativa ao Presidente
  E o estoque de matéria-prima é restabelecido sem intervenção manual do jogador
```

---

### US008: Interação Narrativa Procedural com Respostas Pré-Formuladas Descritivas
**Como** Presidente da empresa,  
**Quero** responder às demandas dos colaboradores escolhendo entre opções pré-formuladas descritivas com tom e consequências explícitas,  
**Para** guiar os rumos culturais e financeiros da empresa de forma imersiva e sem ambiguidade.

```gherkin
Cenário: Colaborador com traço alto de Drama faz reclamação no expediente
  Dado que o colaborador possui Drama igual a 80 e Moral igual a 45
  Quando o motor procedural dispara o evento narrativo "Fofoca na Cafeteira"
  Então a janela de diálogo exibe a queixa do funcionário em estilo corporativo
  E apresenta 3 opções de resposta descritivas pré-formuladas:
    | Tom | Texto Descritivo | Consequência |
    | [Empático] | "Compreendo sua frustração. Vá tomar um café e conversar com o RH." | -R$ 0, +10 Moral, -1h Produtividade |
    | [Autoritário] | "Estamos aqui para entregar resultados, não para fofocas. Volte ao trabalho." | -15 Moral, +5 Produtividade, +Risco Demissão |
    | [Pragmático] | "Se há conflito de processos, registre por e-mail com fatos concretos." | +5 Competência, -5 Moral |
  Quando o jogador seleciona a opção "[Empático]"
  Então o colaborador ganha +10 pontos de Moral imediatamente
  E seu status temporário muda para "coffee" por 1 hora
```

---

## 8. Backlog Priorizado (MoSCoW & RICE)

| ID | Item do Backlog | MoSCoW | Alcance (R) | Impacto (I) | Confiança (C) | Esforço (E) | RICE Score | Dependências |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **US001** | Loop Contínuo de Tempo e Controle de Velocidade (Pausa, 1x, 2x, 3x) | **Must** | 100 | 3.0 | 100% | 2 | **150.0** | Nenhuma |
| **US002** | Expediente Configurável e Salto Noturno com Autosave | **Must** | 100 | 2.5 | 95% | 2 | **118.7** | US001 |
| **US004** | Empréstimo Bancário Inicial Obrigatório e Amortização Mensal | **Must** | 100 | 3.0 | 100% | 2 | **150.0** | US001 |
| **US005** | Bloqueio de Contratação sob Saldo Negativo em Caixa | **Must** | 100 | 2.5 | 100% | 1 | **250.0** | US004 |
| **US006** | Vínculo Físico Obrigatório de Estação de Trabalho para Operação | **Must** | 90 | 2.5 | 95% | 2 | **106.8** | US005 |
| **US008** | Motor Procedural de Diálogos com Opções Pré-Formuladas Descritivas (Opção A) | **Must** | 90 | 3.0 | 90% | 3 | **81.0** | US001 |
| **US003** | Sistema de Alerta Urgente com Interrupção Modal em Crises | **Should** | 80 | 2.5 | 90% | 2 | **90.0** | US001, US004 |
| **US007** | Delegação de Gestão a Cargos de Liderança (Coordenador a VP) | **Should** | 70 | 2.0 | 85% | 2 | **59.5** | US006, US008 |
| **US009** | Catálogo de Mobiliário com Níveis de Qualidade e Desgaste | **Should** | 75 | 1.5 | 90% | 2 | **50.6** | US006 |
| **US010** | Extrato Financeiro Gráfico Detalhado e Projeção de Fluxo | **Could** | 60 | 1.0 | 85% | 2 | **25.5** | US004 |
| **US011** | Notificações do Navegador (Web Notification API) para Alertas | **Could** | 40 | 1.0 | 75% | 1 | **30.0** | US003 |

---

## 9. Definition of Ready (DoR) e Definition of Done (DoD)

### Definition of Ready (DoR)
Uma User Story só ingressará no ciclo de arquitetura e implementação quando atender integralmente:
- [x] Regra de negócio livre de ambiguidades e aprovada pelo Product Owner;
- [x] Critérios de aceite em formato Gherkin cobrindo cenários felizes e de exceção;
- [x] Modelos de dados e tipos TypeScript (`src/Shared/Types/index.ts`) devidamente mapeados;
- [x] Dependências técnicas e impactos em outros slices Redux mapeados;
- [x] Complexidade estimada e prioridade RICE/MoSCoW acordada.

### Definition of Done (DoD)
Uma User Story só será considerada concluída quando:
- [ ] Critérios de aceite Gherkin validados com testes unitários e de integração automatizados;
- [ ] Separação estrita entre lógica e visão respeitada (Hooks desacoplados de templates/componentes);
- [ ] Padrão de componentes respeitado (`ScreenComponent/index.tsx` e `style.ts` em Atomic Design);
- [ ] Regras contábeis testadas com precisão matemática sem erros de arredondamento de ponto flutuante;
- [ ] Código revisado pelos agentes `revisor`, `qa` e `cyber-sec` sem pendências impeditivas;
- [ ] Persistência testada: recarregar a aba ou reiniciar restaura o estado sem perda de integridade.

---

## 10. Matriz de Riscos, Dependências e Mitigações

| Risco Identificado | Severidade | Probabilidade | Estratégia de Mitigação |
|---|:---:|:---:|---|
| **Deriva de Precisão de Timers**: `setInterval` do React perder cadência quando a aba do navegador fica em segundo plano. | Alta | Média | Utilizar delta de tempo (`performance.now()`) no tick do engine ou sincronização pelo relógio real para recalcular horas decorridas se houver throttling. |
| **Espirais de Falência Prematura**: O jogador não conseguir pagar as parcelas bancárias de R$ 2.450 nos primeiros 3 meses e travar o jogo. | Alta | Alta | Balancear a margem e o lote inicial de Canecas Corporativas (produto fácil) para garantir giro de caixa mínimo suficiente para cobrir custos iniciais caso o jogador aja com prudência. |
| **Overhead de Diálogos Repetitivos**: O motor procedural gerar opções narrativas que cansem o jogador por repetição. | Média | Média | Estruturar matriz procedural com templates modulares combinando variáveis de traços + contexto da empresa (caixa baixo, atraso de produção, mobília quebrada). |
| **Arredondamento de Centavos no Redux**: Operações repetidas de float acumularem imperfeições monetárias. | Média | Baixa | Padronizar formatação monetária com truncamento ou representação em centavos inteiros nos reducers do Redux. |

---

## 11. Próximos Passos Recomendados

1. **Repassar o PRD ao Arquiteto de Software (`arquiteto-back`)**:
   - Desenhar o `plan.md` da Fase 1 detalhando o contrato dos reducers (`gameSlice`, `financeSlice`, `employeeSlice`), hooks de simulação (`useGameLoop`, `useFinancialEngine`, `useProceduralDialogue`) e o módulo `GameStorage`.
2. **Elaborar as Tasks de Engenharia (`tasks.md`)**:
   - Fatiar as User Stories `US001` a `US008` em tarefas atômicas de implementação para frontend e engine.
