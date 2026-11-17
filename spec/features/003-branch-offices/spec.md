# Spec 003 — Criação de Novas Filiais (Expansão Multi-Unidade)

- **Feature ID**: `003-branch-offices`
- **Projeto**: Presidenting
- **Status**: Especificação Aprovada para Planejamento e Implementação
- **Documentos Relacionados**: `ADR-003-branch-offices.md`, `plan.md`, `tasks.md`

---

## 1. Contexto e Objetivo

No **Presidenting**, o jogador inicia em uma única Sede corporativa (`company.officeBuilding`), onde contrata colaboradores CLT, instala mesas de trabalho (`workstations`) e gerencia salas/anexos locais (`company.physicalUnits`). À medida que a empresa evolui de nível e consolida fluxo de caixa, o Presidente precisa expandir sua presença geográfica abrindo **Filiais Regionais** em outras cidades brasileiras.

Esta feature diferencia-se explicitamente de duas mecânicas já existentes:
1. **`company.physicalUnits` (Anexos da Sede)**: representam expansões físicas no mesmo endereço (ex.: "Sala 402 - Anexo B") dentro do teto de mesas da Sede.
2. **`market.competitors` (`takeoverStatus: 'subsidiary'`)**: representam concorrentes adquiridos na Bolsa B3-Pixel por controle acionário (>50,1%), gerando repasse passivo de holding.
3. **`company.branches` (Nova Feature — Filiais Regionais)**: representam unidades operacionais próprias da companhia em outras praças regionais, com aluguel/custo fixo diário, foco operacional configurável, gerência local alocável e indicadores próprios de saúde, moral, risco de caos e lucratividade.

---

## 2. Escopo

### Incluído
- Catálogo de praças regionais brasileiras com perfis econômicos distintos, afinidades por foco e humor corporativo satírico.
- Regras de desbloqueio por nível da empresa, limite máximo de filiais simultâneas por nível, validação de caixa positivo e investimento inicial (caução + mobília básica).
- Gestão individual de cada filial: foco operacional (`Produção`, `Vendas`, `P&D / Suporte`), alocação/transferência/remoção de Gerente responsável (`Coordenador`, `Supervisor`, `Gerente`, `Diretor`, `Vice-Presidente`), monitoramento de saúde, moral, caos, eficiência, receita e custo diário, e encerramento de filial.
- Integração com `financialEngine.ts` (crédito de receita, débito de custo fixo/aluguel diário e eventuais incidentes de caos, bônus operacionais de foco) e exibição no `DayRecapModal`.
- Isolamento seguro no `npcEngine.ts` e `buildEmployeeDayRecords` para que gerentes transferidos a filiais não sofram penalidade de "sem mesa na Sede" nem sejam rotulados como ociosos.
- Compatibilidade retroativa total com saves legados no `GameStorage` sem o campo `branches`.
- UI integrada dentro da aba `Escritório` (seletor de unidade / sub-aba `Filiais & Expansão`) sem adicionar novas abas à `TopNavigation`.

### Fora de Escopo (YAGNI)
- Planta baixa interativa por mesa individual dentro de cada filial (filiais operam com mobília básica inclusa e equipe regional abstraída sob comando do Gerente alocado).
- Contratação de colaboradores comuns diretamente presos a uma filial específica (apenas o líder responsável é alocado/transferido).
- Compra/venda de imóveis próprios de filiais ou operação multi-moeda.

---

## 3. Requisitos Funcionais

### RF-01 — Catálogo de Praças Regionais
O sistema deve disponibilizar um catálogo estático de 6 regiões brasileiras (`BRANCH_REGIONS_CATALOG`) para abertura de filiais, cada uma contendo:
- Identificador único, cidade, UF e apelido satírico corporativo.
- Nível mínimo da empresa exigido (`requiredCompanyLevel`).
- Investimento inicial discriminado em `depositCost` (caução imobiliária) + `furnitureCost` (mobília básica e enxoval de abertura) = `openingCost`.
- Custo fixo diário (`dailyFixedCost`, englobando aluguel regional, condomínio e operação básica).
- Receita diária base (`baseDailyRevenue`).
- Multiplicadores por foco operacional (`producao`, `vendas`, `pd_suporte`).
- Modificadores regionais de moral/caos/bônus passivo e texto descritivo satírico.

**Regiões do Catálogo Inicial**:
1. **Campinas (SP)** — *"Vale do Silício do Interior & Café com Leite"* (Nível 2+, Foco forte em P&D/Suporte).
2. **Belo Horizonte (MG)** — *"Hub Mineiro do 'Trem' & Relacionamento B2B"* (Nível 2+, Foco forte em Vendas, decaimento reduzido de moral).
3. **Curitiba (PR)** — *"República da Planilha & Clima Cinzento"* (Nível 3+, Foco forte em Produção, menor geração de caos).
4. **Recife (PE)** — *"Porto Digital do Frevo & SLA Relâmpago"* (Nível 3+, Foco máximo em P&D/Suporte e estabilidade tecnológica).
5. **Porto Alegre (RS)** — *"Centro Logístico do Chimarrão & Processos"* (Nível 4+, Produção pesada e vendas consistentes).
6. **Rio de Janeiro (RJ)** — *"Escritório Vista Mar & Networking de Alto Calão"* (Nível 4+, Maior potencial bruto de Vendas, aluguel elevado e maior risco de caos sem gerente).

### RF-02 — Requisitos de Desbloqueio e Limite por Nível
O Presidente só pode abrir uma nova filial quando todas as condições forem verdadeiras:
1. Nível da empresa >= 2 (`company.level >= 2`) e >= `region.requiredCompanyLevel`.
2. Quantidade de filiais ativas < limite permitido pelo nível atual:
   - Nível 1: `0` filiais
   - Nível 2: `1` filial
   - Nível 3: `2` filiais
   - Nível 4: `3` filiais
   - Nível N (>= 5): `Math.min(BRANCH_REGIONS_CATALOG.length, N - 1)` filiais
3. Não existir outra filial ativa na mesma região (`regionId`).
4. Saldo em caixa positivo (`finance.cash > 0`) e suficiente para cobrir o investimento inicial integral (`finance.cash >= region.openingCost`).

### RF-03 — Abertura e Investimento Inicial da Filial
Ao confirmar a abertura de uma filial:
- Debitar do caixa `region.depositCost` na categoria `'aluguel'` (`[Filial <Cidade>] Caução imobiliária de abertura`) e `region.furnitureCost` na categoria `'equipamentos'` (`[Filial <Cidade>] Mobília básica e infraestrutura inicial`).
- Criar o registro em `company.branches` com: `health: 100`, `morale: 80`, `chaosLevel: 10`, `daysOpen: 0`, `status: 'active'`, `focus` selecionado (padrão sugerido conforme afinidade da praça) e `managerEmployeeId` (opcional na abertura).
- Se um gerente inicial elegível for escolhido na abertura, executar sua transferência imediata (liberando eventual mesa na Sede).
- Conceder `+120 XP` (`addXP`) e `+5` de reputação corporativa (`updateReputation`).
- Emitir notificação de sucesso e tocar SFX `ka_ching`.

### RF-04 — Gestão do Foco Operacional da Filial
O Presidente pode alterar a qualquer momento (fora de estados bloqueados, com efeito no próximo fechamento diário) o foco operacional de cada filial entre:
1. **`producao` (Produção)**:
   - Multiplicador de receita regional de manufatura (`0.95x` base * afinidade regional).
   - Se houver estoque suficiente de matéria-prima (`company.rawMaterials`), produz unidades extras de produtos ativos do catálogo proporcionais à eficiência da unidade (consumindo matéria-prima proporcional e respeitando cap diário seguro).
2. **`vendas` (Vendas)**:
   - Maior multiplicador de receita direta (`1.35x` base * afinidade regional).
   - Concede bônus global de demanda comercial na Sede (`+8%` por filial em foco Vendas em operação saudável, limitado a `+24%` total).
3. **`pd_suporte` (P&D / Suporte)**:
   - Multiplicador de receita de serviços/SLA (`0.75x` base * afinidade regional).
   - Acelera pesquisa de patente ativa (`company.activeResearchId`) com progresso adicional de `+1` dia ao completar ciclos de alta eficiência (ou reduz risco de quebra de máquinas na Sede e recupera `+1` de reputação a cada 3 dias de operação estável).

### RF-05 — Alocação e Transferência de Gerente Responsável
- Apenas colaboradores ativos com cargo na faixa de liderança (`coordenador`, `supervisor`, `gerente`, `diretor`, `vice_presidente`) podem ser designados como gerente local de uma filial.
- Colaboradores em contrato ativo de consultoria externa B2B (`market.activeConsulting`) não podem assumir simultaneamente gerência de filial.
- Um mesmo colaborador não pode gerenciar duas filiais simultaneamente; ao transferi-lo para a Filial B, sua alocação na Filial A é automaticamente encerrada (`managerEmployeeId = null`).
- Ao transferir um colaborador da Sede para uma filial:
  - Sua mesa na Sede (`workstationId`) deve ser desocupada e disponibilizada para novas contratações/alocações.
  - Durante o expediente, `npcEngine` e `financialEngine` devem tratá-lo como alocado em filial (sem penalidade de "sem mesa" e sem contagem dupla nas linhas de produção/vendas da Sede).
- O Presidente pode **recolher (desalocar)** o gerente de volta à Sede:
  - Se houver mesa livre e funcional na Sede, o colaborador ocupa automaticamente a primeira vaga disponível; caso contrário, retorna com `workstationId: null`.
- Se o gerente alocado a uma filial for demitido (`fireEmployee`), sofrer rescisão indireta (`triggerIndirectTerminationLawsuit`) ou pedir demissão por baixa moral, o campo `managerEmployeeId` da filial afetada deve ser limpo automaticamente (`null`).

### RF-06 — Operação Sem Gerente Local, Saúde, Moral e Caos
Quando uma filial opera **sem gerente local** (`managerEmployeeId === null`) ou com gerente ausente por atestado (`status === 'absent'`):
- Sua eficiência operacional sofre queda severa (eficiência base cai para `0.45`, podendo cair até `0.25` conforme o caos cresce).
- O índice `chaosLevel` sobe diariamente (`+18` a `+25` pontos, modulado pelo perfil regional).
- `morale` e `health` degradam diariamente (`-8` moral e `-6` saúde por dia).
- Ao atingir `chaosLevel >= 60`, há risco progressivo de **Incidente Regional Caótico** no fechamento (ex.: despesas extraordinárias satíricas de `B$ 180` a `B$ 480`, perda adicional de saúde/moral e alerta ao Presidente).
- Quando `health < 30` ou `chaosLevel >= 75`, o `status` da filial muda para `'crisis'`.

Quando uma filial opera **com gerente ativo**:
- Eficiência escala conforme competência (`skills.competence`) e cargo do gerente, além da saúde e moral da unidade.
- `chaosLevel` reduz diariamente (`-12` a `-22` pontos conforme competência/lealdade).
- `health` e `morale` recuperam gradualmente (`+3` a `+6` pontos/dia), restaurando `status: 'active'` ao sair da faixa crítica.

### RF-07 — Fechamento / Encerramento de Filial
O Presidente pode encerrar uma filial ativa a qualquer momento mediante confirmação:
- Cobra multa contratual de distrato imobiliário equivalente a `5` diárias fixas da filial (`dailyFixedCost * 5`), caso haja saldo; se o caixa estiver crítico, permite encerramento emergencial registrando o passivo no extrato/caixa sem travar o jogador em soft-lock.
- Remove a filial de `company.branches` (ou marca encerrada e remove da lista ativa).
- Retorna o gerente alocado (se houver) para a Sede, tentando alocar em mesa livre.

### RF-08 — Integração Financeira Diária e `DayRecapModal`
- No fechamento de expediente (às `workshift.endHour` no `financialEngine.ts` e garantido via guarda de idempotência em `handleEndDay`):
  - Para cada filial em `company.branches`:
    - Calcula desempenho diário via `branchEngine`.
    - Credita receita operacional da filial (`addRevenue`, categoria `'vendas'`, descrição `[Filial <Cidade>] Receita Operacional (<Foco>)`).
    - Debita custo fixo diário/aluguel da filial (`addExpense`, categoria `'aluguel'`, descrição `[Filial <Cidade>] Aluguel & Custo Fixo Diário`).
    - Se houver incidente de caos com custo, debita (`addExpense`, categoria `'outros'`, descrição `[Filial <Cidade>] Incidente Operacional: <Motivo>`).
    - Atualiza métricas persistidas na filial (`lastDayRevenue`, `lastDayExpense`, `lastDayProfit`, `lastDayEfficiency`, `health`, `morale`, `chaosLevel`, `daysOpen`, `lastSettledDay`).
- A execução deve ser **estritamente idempotente por `day`** (`lastSettledDay === currentDay` impede dupla cobrança/crédito no mesmo dia).
- `DayRecapData` deve incluir `branchRecords?: BranchDayRecord[]`, exibidos no `DayRecapModal` (resumo rápido no `Balanço Geral` + aba `Filiais (N)` com detalhamento por unidade).

### RF-09 — Compatibilidade Retroativa (`GameStorage`)
- Saves legados salvos na chave `presidenting_savegame_v1` que não possuam `company.branches` (ou possuam objetos parciais) devem carregar sem erros em `GameStorage.load()`, `useMainMenu.handleContinueGame()`, `companySlice.loadCompanyState()` e `employeeSlice.loadEmployeeState()`.
- Ausência de `branches` deve inicializar `company.branches = []`.
- `setupNewCompany` (início de Novo Jogo) deve zerar `company.branches = []`.

### RF-10 — Interface Sem Poluir a `TopNavigation`
- A barra superior `TopNavigation` (`TabBar`) **não** deve receber novos botões de aba.
- A aba `Escritório` (`activeTab === 'office'`) deve exibir um seletor de unidade compacto (`OfficeUnitSwitcher`) alternando entre:
  - `🏢 Sede Principal` (`OfficeSimulationView` preservada).
  - `🗺️ Filiais & Expansão (N/Limite)` (`BranchManagementHub`).
- `StaffManagement` / `EmployeeCard` e `EmployeeInteractionModal` devem indicar quando um colaborador está lotado como gerente em uma filial (`📍 Filial <Cidade>`), permitindo transferência/recolhimento direto.

---

## 4. Regras de Negócio Explícitas

- **RN-01 (Limites de Clamping)**: `health`, `morale` e `chaosLevel` da filial são sempre mantidos no intervalo `[0, 100]`.
- **RN-02 (Fórmula de Eficiência Diária)**:
  - Sem gerente ativo (ou gerente `absent`): `baseEfficiency = Math.max(0.25, 0.45 - (chaosLevel >= 60 ? 0.15 : 0))`.
  - Com gerente ativo: `roleBonus` = `0.0` (`coordenador`/`supervisor`), `+0.08` (`gerente`), `+0.14` (`diretor`/`vice_presidente`); `baseEfficiency = 0.72 + (competence / 100) * 0.45 + roleBonus`.
  - Modulador de estado da unidade: `stateFactor = (0.65 + (health / 100) * 0.35) * (0.70 + (morale / 100) * 0.30)`.
  - Modulador macroeconômico (se `activeMacroShock` ativo): aplica `productionMultiplier` (foco `producao`) ou `salesDemandMultiplier` (foco `vendas`).
  - `finalEfficiency = clamp(baseEfficiency * stateFactor * macroMultiplier, 0.20, 1.50)`.
- **RN-03 (Receita Diária da Filial)**:
  - `focusMultiplier`: `producao = 0.95`, `vendas = 1.35`, `pd_suporte = 0.75`.
  - `regionAffinity = region.focusMultipliers[branch.focus]`.
  - `skillBonus`: se `skill_oratoria_vendas` desbloqueada e foco `'vendas'`, `+15%`.
  - `dailyRevenue = Math.round(region.baseDailyRevenue * focusMultiplier * regionAffinity * finalEfficiency * skillBonus)`.
- **RN-04 (Folha Salarial do Gerente)**: O salário CLT do gerente continua sendo pago normalmente na folha diária consolidada da companhia (`processEndOfDaySalariesAndTaxes`), evitando dupla dedução no extrato.
- **RN-05 (Interação com Gerente Demitido)**: Qualquer demissão de colaborador remove automaticamente seu vínculo como `managerEmployeeId` na filial correspondente.

---

## 5. Critérios de Aceite

1. **Bloqueio de Nível**: Dado empresa Nível 1, quando o Presidente acessa `Escritório -> Filiais & Expansão`, então o sistema informa que filiais desbloqueiam no Nível 2 e impede abertura de unidades.
2. **Abertura Válida**: Dado empresa Nível 2 com `cash = B$ 20.000` e `0` filiais, quando abre filial em Campinas (`B$ 8.500`), então o caixa reduz para `B$ 11.500`, 2 registros financeiros (`aluguel` e `equipamentos`) são criados, empresa ganha `+120 XP` e `+5 Reputação`, e Campinas aparece como filial ativa.
3. **Bloqueio de Duplicidade / Limite / Caixa**: Dado empresa Nível 2 com 1 filial aberta (limite 1), quando tenta abrir segunda filial, então a operação é bloqueada com justificativa clara; idem se `cash <= 0` ou cidade já aberta.
4. **Alocação de Gerente & Mesa na Sede**: Dado um Gerente sentado na `desk-3` da Sede, quando é alocado à filial de Campinas, então `desk-3.assignedEmployeeId` torna-se `null`, o gerente não perde moral por "sem mesa" no `npcEngine`, e a eficiência de Campinas sobe com redução de `chaosLevel`.
5. **Ausência de Gerente & Caos**: Dado uma filial sem gerente por 3 dias consecutivos no fechamento, então sua eficiência cai (<= 45%), `chaosLevel` sobe acima de 60, moral/saúde caem, e incidentes regionais podem gerar despesas extras e status `'crisis'`.
6. **Focos Operacionais**: Quando o Presidente alterna foco para `Vendas`, `Produção` ou `P&D/Suporte`, o próximo fechamento aplica multiplicadores e benefícios distintos do respectivo foco.
7. **Idempotência Financeira e `DayRecapModal`**: No fechamento do dia, receitas e custos fixos das filiais são lançados uma única vez no `finance.history` e exibidos corretamente no `DayRecapModal` (aba `Filiais` e resumo de `Balanço Geral`).
8. **Demissão de Gerente**: Se o gerente alocado em Curitiba for demitido em `StaffManagement`, `Curitiba.managerEmployeeId` torna-se `null` imediatamente.
9. **Save Antigo (`GameStorage`)**: Ao carregar JSON v1 sem campo `branches`, o jogo inicializa `company.branches = []` e executa normalmente sem erros no console ou na renderização.
10. **TopNavigation Limpa**: A `TopNavigation` mantém exatamente as mesmas abas atuais; toda a navegação de filiais ocorre dentro de `Escritório` (e badges/ações integradas nas telas existentes).
```

---
