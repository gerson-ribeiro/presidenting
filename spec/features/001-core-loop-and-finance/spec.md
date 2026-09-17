# Especificação: Fase 1 (MVP) - Núcleo do Jogo, Loop de Tempo e Finanças

- **Feature**: `001-core-loop-and-finance`
- **Referência**: PRD em `/spec/features/001-core-loop-and-finance-prd.md`
- **Status**: Aprovado

---

## 1. Escopo Funcional
1. **Loop de Tempo (Startup Simulator)**:
   - Velocidades: 0 (Pausa), 1x (2500ms), 2x (1200ms), 3x (500ms).
   - Expediente corporativo configurável pelo jogador (ex: 08:00 às 18:00 ou 09:00 às 17:00).
   - Salto Noturno automático ao término do expediente com salvamento de estado em `GameStorage`.
2. **Delegação de Gestão**:
   - Ativação de diretrizes automáticas por departamento ao possuir líderes (Coordenador, Supervisor, Gerente, Diretor, VP):
     - Auto-reposição de estoque se < 20% e saldo > 0;
     - Gestão de pausas de bem-estar (encaminhamento para café se energia < 20%);
     - Prevenção de acidentes e quebra de mobília.
3. **Alertas Urgentes**:
   - Interrupção modal imediata (congelando velocidade para 0) em insolvência (< R$ 0,00), quebra crítica, vencimento de dívida sem caixa ou demissão grave.
4. **Finanças Punitivas & Legislação CLT**:
   - Empréstimo inicial obrigatório de R$ 50.000 em caixa, com amortização de 36x R$ 2.450 a 3,5% a.m. (saldo devedor R$ 88.200).
   - Aluguel corporativo de R$ 3.500 no dia 1 do mês.
   - Folha de pagamento CLT no dia 5 do mês com encargos (30%).
   - Bloqueio rígido de admissão com saldo devedor/negativo em caixa.
   - Vínculo físico obrigatório com estação de trabalho desocupada e funcional.
5. **Motor Narrativo Procedural (Opção A)**:
   - Eventos dinâmicos modulados por: Competência, Lealdade, Drama e Iniciativa.
   - Janela de diálogo com 2 a 4 respostas descritivas pré-formuladas com tom executivo (`[Diplomático]`, `[Autoritário]`, `[Pragmático]`, `[Empático]`) e consequências explícitas.
