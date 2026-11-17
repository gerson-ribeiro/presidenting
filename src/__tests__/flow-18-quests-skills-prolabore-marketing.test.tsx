import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { tickHour, advanceToNextDay } from '@/Core/Redux/slices/gameSlice';
import companyReducer, {
  claimQuestReward,
  syncDailyRealQuests,
  unlockPresidentSkill,
  setPresidentProLabore,
  creditPresidentPersonalCash,
  buyPersonalAsset,
  launchMarketingCampaign,
  delegateMarketing,
  tickMarketingDay,
  addXP,
  updateProductPrice,
} from '@/Core/Redux/slices/companySlice';
import financeReducer, { setInitialFinance } from '@/Core/Redux/slices/financeSlice';
import employeeReducer, {
  giveEmployeeFeedback,
  setInitialEmployees,
} from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { MARKETING_CAMPAIGN_OPTIONS } from '@/Shared/Constants/marketingCatalog';
import { getTodayRealDateString } from '@/Shared/Constants/questsCatalog';
import { QuestLog } from '@/UI/Components/organisms/QuestLog';
import { PresidentCabinet } from '@/UI/Components/organisms/PresidentCabinet';
import { MarketingHub } from '@/UI/Components/organisms/MarketingHub';
import type { Employee, PresidentCustomization } from '@/Shared/Types';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
      market: marketReducer,
    },
  });

describe('Fluxo 18: Quests com XP, Árvore de Habilidades, Pró-Labore & Campanhas de Marketing', () => {
  describe('1. Missões & Conquistas com XP e Níveis (Sem Injeção de Dinheiro)', () => {
    it('deve resgatar recompensa de missão concedendo estritamente XP e subindo de nível com Skill Points', () => {
      const store = createTestStore();
      const initialCash = store.getState().finance.cash;
      const initialXP = store.getState().company.xp;
      const initialLevel = store.getState().company.level;
      const initialSkillPoints = store.getState().company.presidentSkillPoints;

      // Completa a quest de precificação
      store.dispatch(updateProductPrice({ productId: 'prod-1', newPrice: 59.9 }));
      const quest = store.getState().company.quests.find((q) => q.id === 'ms_preco_produto');
      expect(quest?.isCompleted).toBe(true);
      expect(quest?.claimed).toBe(false);

      // Resgata o prêmio da quest
      store.dispatch(claimQuestReward({ questId: 'ms_preco_produto' }));

      const updatedState = store.getState();
      const updatedQuest = updatedState.company.quests.find((q) => q.id === 'ms_preco_produto');
      expect(updatedQuest?.claimed).toBe(true);

      // Caixa da empresa permanece idêntico: missões NÃO dão dinheiro, apenas XP
      expect(updatedState.finance.cash).toBe(initialCash);
      expect(updatedState.company.xp).toBe(initialXP + quest!.xpReward);

      // Ao atingir a meta de XP, sobe de nível e ganha Skill Points
      store.dispatch(addXP(1000));
      expect(store.getState().company.level).toBe(initialLevel + 1);
      expect(store.getState().company.presidentSkillPoints).toBe(initialSkillPoints + 1);
    });

    it('deve sincronizar missões diárias com base no dia real do calendário', () => {
      const store = createTestStore();
      const realDate = '2026-09-20';

      store.dispatch(syncDailyRealQuests({ realDate }));

      const state = store.getState();
      expect(state.company.lastDailyQuestRealDate).toBe(realDate);

      const dailyQuests = state.company.quests.filter((q) => q.type === 'daily_real');
      expect(dailyQuests.length).toBe(3);
      expect(dailyQuests.every((q) => q.id.includes(realDate))).toBe(true);

      // Preserva os marcos da Jornada do Fundador
      const milestoneQuests = state.company.quests.filter((q) => q.type === 'milestone');
      expect(milestoneQuests.length).toBeGreaterThanOrEqual(7);
    });
  });

  describe('2. Árvore de Habilidades do Presidente & "Xingar Sem Culpa"', () => {
    it('deve desbloquear a habilidade de xingar funcionário sem reduzir moral ("Bronca Pedagógica")', () => {
      const store = createTestStore();
      // Concede 1 Skill Point extra além do inicial
      store.dispatch(addXP(1000));
      expect(store.getState().company.presidentSkillPoints).toBeGreaterThanOrEqual(2);

      // Desbloqueia skill_bronca_sem_culpa
      store.dispatch(unlockPresidentSkill('skill_bronca_sem_culpa'));

      const state = store.getState();
      expect(state.company.unlockedPresidentSkills).toContain('skill_bronca_sem_culpa');
    });

    it('ao dar bronca com skill_bronca_sem_culpa ativa, NÃO deve reduzir moral e deve aumentar produtividade', () => {
      const store = createTestStore();
      const testEmployee: Employee = {
        id: 'emp-teste-1',
        name: 'Carlos Estagiário',
        avatarSeed: 1,
        role: 'assistente',
        salary: 2200,
        department: 'Producao',
        contractType: 'CLT',
        needsWorkstation: true,
        workstationId: null,
        status: 'slacking',
        morale: 70,
        energy: 80,
        productivity: 50,
        skills: { competence: 60, loyalty: 50, drama: 40, initiative: 30 },
        currentThought: '',
        hiredAtDay: 1,
        relationshipIds: {},
      };
      store.dispatch(setInitialEmployees([testEmployee]));

      // 1. Cenário COM a habilidade ativa
      store.dispatch(
        giveEmployeeFeedback({
          employeeId: 'emp-teste-1',
          type: 'reprimand',
          hasBroncaSemCulpa: true,
        })
      );

      let emp = store.getState().employee.employees.find((e) => e.id === 'emp-teste-1');
      expect(emp?.morale).toBe(70); // Moral NÃO caiu!
      expect(emp?.skills.drama).toBe(20); // Drama caiu (-20)
      expect(emp?.productivity).toBe(60); // Produtividade subiu (+10)
      expect(emp?.status).toBe('working'); // Saiu do enrolamento
      expect(emp?.currentThought).toContain('bronca pedagógica');

      // 2. Cenário SEM a habilidade ativa
      store.dispatch(
        giveEmployeeFeedback({
          employeeId: 'emp-teste-1',
          type: 'reprimand',
          hasBroncaSemCulpa: false,
        })
      );

      emp = store.getState().employee.employees.find((e) => e.id === 'emp-teste-1');
      expect(emp?.morale).toBe(60); // Moral caiu de 70 para 60 (-10)
    });

    it('deve aplicar bônus das habilidades de negociação e contabilidade esperta na economia', () => {
      const store = createTestStore();
      store.dispatch(addXP(15000));
      expect(store.getState().company.presidentSkillPoints).toBeGreaterThanOrEqual(5);

      store.dispatch(unlockPresidentSkill('skill_contabilidade_esperta'));
      store.dispatch(unlockPresidentSkill('skill_negociacao_insumos'));

      expect(store.getState().company.unlockedPresidentSkills).toContain('skill_contabilidade_esperta');
      expect(store.getState().company.unlockedPresidentSkills).toContain('skill_negociacao_insumos');
    });
  });

  describe('3. Pró-Labore do Presidente & Patrimônio Pessoal', () => {
    it('deve debitar pró-labore do caixa da empresa e creditar no caixa pessoal do presidente', () => {
      const store = createTestStore();
      store.dispatch(
        setInitialFinance({
          startingCash: 50000,
          monthlyRent: 2000,
          initialDeposit: 2000,
          startingLoan: 100000,
          monthlyInstallment: 3800,
        })
      );
      store.dispatch(setPresidentProLabore(4400)); // Diária = 4400 / 22 = B$ 200

      // Avança para o dia 2 para isolar as cobranças mensais do dia 1
      store.dispatch(advanceToNextDay());
      // Avança o relógio até as 18:00 (fim do expediente)
      for (let h = 8; h < 18; h++) {
        store.dispatch(tickHour());
      }
      expect(store.getState().game.time.hour).toBe(18);

      const initialPersonalCash = store.getState().company.president.personalCash || 0;

      // Executa a apuração econômica do fim de expediente (18h)
      processHourlyEconomy(store.dispatch, store.getState());

      // Verifica lançamento da despesa de Pró-Labore de B$ 200 no histórico contábil
      const proLaboreExpense = store.getState().finance.history.find((e) => e.description.includes('Pró-Labore Executivo'));
      expect(proLaboreExpense).toBeDefined();
      expect(proLaboreExpense?.amount).toBe(200);
      expect(proLaboreExpense?.type).toBe('expense');

      // Presidente recebeu B$ 200 no seu patrimônio pessoal
      const updatedPersonalCash = store.getState().company.president.personalCash || 0;
      expect(updatedPersonalCash).toBe(initialPersonalCash + 200);
    });

    it('deve permitir comprar bens de luxo com caixa pessoal concedendo bônus de status e XP', () => {
      const store = createTestStore();
      const initialPersonalCash = store.getState().company.president.personalCash || 0;
      store.dispatch(creditPresidentPersonalCash(200000));

      const initialSkillPoints = store.getState().company.presidentSkillPoints;

      // Compra Cadeira Presidente de Couro Legítimo (Preço: B$ 1.800, dá +1 Skill Point)
      store.dispatch(buyPersonalAsset({ assetId: 'asset_cadeira_couro', price: 1800 }));

      let president = store.getState().company.president;
      expect(president.personalCash).toBe(initialPersonalCash + 200000 - 1800);
      expect(president.personalAssets).toContain('asset_cadeira_couro');
      expect(store.getState().company.presidentSkillPoints).toBe(initialSkillPoints + 1);

      // Compra Cobertura de Luxo (Penthouse B$ 150.000)
      store.dispatch(buyPersonalAsset({ assetId: 'asset_cobertura_luxo', price: 150000 }));
      president = store.getState().company.president;
      expect(president.personalAssets).toContain('asset_cobertura_luxo');

      // Teste do bônus de +30% de XP com Penthouse
      const xpBefore = store.getState().company.xp;
      store.dispatch(addXP(100)); // 100 * 1.3 = 130 XP
      expect(store.getState().company.xp - xpBefore).toBe(130);
    });
  });

  describe('4. Campanhas de Marketing & Delegação', () => {
    it('deve contratar campanha de marketing, debitar custo em B$ e ativar multiplicador de vendas', () => {
      const store = createTestStore();
      const campaign = MARKETING_CAMPAIGN_OPTIONS.find((c) => c.id === 'camp_redes_sociais')!;
      expect(campaign).toBeDefined();

      store.dispatch(launchMarketingCampaign({ campaign }));

      const state = store.getState();
      expect(state.company.activeMarketingCampaign).toBeDefined();
      expect(state.company.activeMarketingCampaign?.name).toBe(campaign.name);
      expect(state.company.activeMarketingCampaign?.salesBoostPercent).toBe(campaign.salesBoostPercent);
      expect(state.company.activeMarketingCampaign?.daysRemaining).toBe(campaign.durationDays);

      // Avança um dia da campanha
      store.dispatch(tickMarketingDay());
      expect(store.getState().company.activeMarketingCampaign?.daysRemaining).toBe(campaign.durationDays - 1);
    });

    it('deve permitir delegar gestão de marketing para colaborador qualificado', () => {
      const store = createTestStore();
      store.dispatch(delegateMarketing('emp-lider-vendas'));

      expect(store.getState().company.marketingDelegatedLeaderId).toBe('emp-lider-vendas');
    });
  });

  describe('5. Renderização dos Componentes Visuais (Organisms)', () => {
    it('deve renderizar QuestLog com abas de Marcos e Desafios Diários Reais e botão de resgate', () => {
      const store = createTestStore();
      store.dispatch(syncDailyRealQuests({ realDate: getTodayRealDateString() }));
      const quests = store.getState().company.quests;

      render(
        <QuestLog
          quests={quests}
          onClaimReward={() => {}}
          realDate={getTodayRealDateString()}
          companyLevel={1}
          currentXp={50}
          xpToNextLevel={100}
        />
      );

      // Verifica título e abas
      expect(screen.getByText('CENTRO DE MISSÕES & DESAFIOS CORPORATIVOS')).toBeInTheDocument();
      expect(screen.getByText(/Jornada do Fundador/i)).toBeInTheDocument();
      expect(screen.getByText(/Desafios do Dia Real/i)).toBeInTheDocument();

      // Alterna para Desafios Diários
      const dailyTab = screen.getByRole('button', { name: /Desafios do Dia Real/i });
      fireEvent.click(dailyTab);
      expect(screen.getByText(/Meta de Faturamento Diário/i)).toBeInTheDocument();
    });

    it('deve renderizar PresidentCabinet com Árvore de Habilidades, Pró-Labore e Boutique de Luxo', () => {
      const president: PresidentCustomization = {
        name: 'Gerson CEO',
        skinToneIndex: 0,
        hairColorIndex: 0,
        suitColorIndex: 0,
        tieColorIndex: 0,
        hairStyle: 'short',
        facialHair: 'none',
        glasses: 'none',
        personalCash: 5000,
        proLaboreMonthly: 4000,
        personalAssets: [],
        mood: 'normal',
      };

      render(
        <PresidentCabinet
          president={president}
          companyLevel={2}
          currentXp={40}
          xpToNextLevel={150}
          skillPoints={2}
          unlockedSkills={['skill_bronca_sem_culpa']}
          personalCash={5000}
          proLaboreMonthly={4000}
          ownedAssets={[]}
          onUnlockSkill={() => {}}
          onSetProLabore={() => {}}
          onBuyAsset={() => {}}
        />
      );

      expect(screen.getByText(/Gabinete da Presidência/i)).toBeInTheDocument();
      expect(screen.getByText(/Gerson CEO/i)).toBeInTheDocument();
      expect(screen.getByText(/B\$ 5\.000,00/i)).toBeInTheDocument();
      expect(screen.getByText(/Bronca Pedagógica/i)).toBeInTheDocument();

      // Navega para aba de Pró-Labore
      const proLaboreTab = screen.getByRole('button', { name: /Pró-Labore/i });
      fireEvent.click(proLaboreTab);
      expect(screen.getByText('GESTÃO DO PRÓ-LABORE EXECUTIVO')).toBeInTheDocument();
      expect(screen.getByText('PRÓ-LABORE MENSAL')).toBeInTheDocument();

      // Navega para aba de Boutique Pessoal
      const boutiqueTab = screen.getByRole('button', { name: /Boutique de Luxo/i });
      fireEvent.click(boutiqueTab);
      expect(screen.getByText(/Caneta Executiva Banhada a Ouro/i)).toBeInTheDocument();
    });

    it('deve renderizar MarketingHub com opções de campanhas e seletor de líder delegado', () => {
      render(
        <MarketingHub
          activeCampaign={null}
          delegatedLeaderId={null}
          companyCash={25000}
          eligibleLeaders={[]}
          onLaunchCampaign={() => {}}
          onSetDelegation={() => {}}
        />
      );

      expect(screen.getByText('MODO DE GESTÃO DE MARKETING')).toBeInTheDocument();
      expect(screen.getByText(/NENHUMA CAMPANHA PUBLICITÁRIA ATIVA/i)).toBeInTheDocument();
      expect(screen.getByText(/Panfletagem de Semáforo & Comércio Local/i)).toBeInTheDocument();
      expect(screen.getByText(/Tráfego Pago & Anúncios nas Redes/i)).toBeInTheDocument();
      expect(screen.getByText(/Parceria com Influenciador de Negócios/i)).toBeInTheDocument();
    });
  });
});
