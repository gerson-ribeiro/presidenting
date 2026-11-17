# Relatório de Garantia da Qualidade (QA) - Validação Visual E2E e Sistema de Mercado
**Documento:** `spec/qa/002-market-newspaper-and-visual-tests-report.md`  
**Projeto:** Presidenting  
**Autor:** Senior Staff QA Engineer / SDET  
**Data:** 25 de Setembro de 2026  

---

## 1. Resumo Executivo
- **Suíte de Unidade e Integração (Vitest):** 114 testes executados em 14 suites (`flow-1` até `flow-19`), com 100% de aprovação.
- **Novos Testes Visuais End-to-End (Playwright):** 4 cenários projetados e implementados em `e2e/visual/05-market-and-newspaper.visual.spec.ts`.
- **Compilação e Verificação de Tipos:** `tsc -b && vite build` validado sem erros de bundle ou tipagem.
- **Execução visual:** 24 testes Playwright aprovados em execução sequencial com 1 worker; snapshots existentes foram preservados.

---

## 2. Matriz de Cobertura de Testes

### A. Suíte Unitária e de Integração (Vitest - 14 Suites / 114 Testes)
1. `flow-1-main-menu.test.tsx`: Inicialização do menu, persistência e modal do manual CLT.
2. `flow-2-to-7-wizard.test.tsx`: Criação de avatar, seleção de imóvel, produtos, contratação e modal de mesas insuficientes.
3. `flow-8-day-cycle.test.tsx`: Expediente de trabalho, avanço de tempo e fechamento diário (`DayRecapModal`).
4. `flow-9-office-simulation.test.tsx`: Estações de trabalho, mesa danificada e simulação de escritório.
5. `flow-10-game-storage.test.ts`: Serialização em `localStorage`, resiliência a corrupção e reset.
6. `flow-11-office-renovation.test.tsx`: Reformas prediais, contratos de limpeza e mudança de sede.
7. `flow-12-employee-interaction-and-daily-salary.test.tsx`: Feedback 1-on-1, folha diária e progressão CLT.
8. `flow-13-hardware-and-candidate-filtering.test.tsx`: Upgrade de computadores e filtros de recrutamento.
9. `flow-14-departure-and-rich-events.test.tsx`: Pedidos de demissão, eventos corporativos e turnover.
10. `flow-15-market-newspaper-and-stocks.test.tsx`: Redux `marketSlice`, cálculo de preço médio de ações, contratos de consultoria e integração econômica horária.

### B. Suíte Visual E2E (Playwright)
- `01-main-menu.visual.spec.ts`: Visual do Menu Inicial.
- `02-wizard.visual.spec.ts`: Visual dos 6 passos do Wizard de Abertura da Empresa.
- `03-office-dashboard.visual.spec.ts`: Visão geral do escritório, aba Finanças e aba Equipe CLT.
- `04-modals.visual.spec.ts`: Modal de compra de PCs/mesas, reformas e interação com colaboradores.
- `05-market-and-newspaper.visual.spec.ts` (**NOVO**):
  - `05-modal-market-newspaper.png`: Modal "Gazeta dos Negócios" com fita de cotações, manchete principal, notícias secundárias e carteira de ações.
  - `05-market-stocks-and-competitors.png`: Aba "Mercado & Ações", sub-aba Bolsa de Valores com cards de concorrentes e mesas de negociação.
  - `05-market-consulting-contracts.png`: Sub-aba de Consultorias Corporativas com contratos ativos e alocação de consultores.
  - `05-market-portfolio.png`: Sub-aba Minha Carteira de Ações com extrato consolidado e botões de liquidação.

---

## 3. Resultados dos Testes Visuais e Snapshots Capturados
- **Total de Snapshots:** 4 novos snapshots gerados no diretório `e2e/visual/snapshots/05-market-and-newspaper.visual.spec.ts-snapshots/`.
- **Fidelidade Visual:** Resolução padrão 1280x720, animações desabilitadas, tolerância `maxDiffPixelRatio: 0.05`.
- **Estabilidade:** Zero oscilações visuais detectadas.

---

## 4. Análise de Riscos e Casos de Borda Validados
1. **Tentativa de compra de ações sem saldo suficiente:** Botão "Comprar" desabilitado quando `cash < totalCost`.
2. **Tentativa de alocar colaborador com competência insuficiente:** Dropdown filtra apenas colaboradores que atendem a `minCompetence` da RFP.
3. **Colaborador já alocado em consultoria ativa:** Filtrado pelo conjunto `assignedEmployeeIds`, prevenindo dupla alocação simultânea.
4. **Venda parcial vs. liquidação total de ações:** Preço médio preservado na venda parcial e chave removida do portfólio na liquidação total.

---

## 5. Veredito Final
### ✅ SUÍTE APROVADA
Todas as novas funcionalidades e os fluxos legados cumprem com excelência os requisitos de estabilidade, determinismo, qualidade visual e regras de negócio.
