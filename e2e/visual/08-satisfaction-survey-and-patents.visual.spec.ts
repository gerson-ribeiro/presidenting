import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';
import type { SatisfactionSurveyReport, PatentTech } from '../../src/Shared/Types';
import { PATENTS_CATALOG } from '../../src/Shared/Constants/patentsCatalog';

const MOCK_SURVEY: SatisfactionSurveyReport = {
  id: 'survey-visual-1',
  day: 3,
  averageRating: 3.5,
  totalResponses: 2,
  generalVerdict: 'Clima Tóxico & Alto Risco',
  responses: [
    {
      employeeId: 'emp-1',
      employeeName: 'Carlos Oliveira',
      avatarSeed: 12,
      role: 'assistente',
      department: 'Producao',
      rating: 2,
      category: 'computador',
      feedbackText: 'Meu computador de 4GB vive travando a cada renderização de produto!',
      suggestedImprovement: 'Adquira PCs com mais memória RAM para a equipe.',
      isRetaliated: false,
      isPunished: false,
    },
    {
      employeeId: 'emp-2',
      employeeName: 'Mariana Santos',
      avatarSeed: 34,
      role: 'analista',
      department: 'Vendas',
      rating: 5,
      category: 'ar_condicionado',
      feedbackText: 'A sala de vendas está insuportavelmente quente no turno da tarde.',
      suggestedImprovement: 'Instale Ar-Condicionado Central nas Reformas da Sede.',
      isRetaliated: false,
      isPunished: false,
    },
  ],
};

const MOCK_PATENTS: PatentTech[] = PATENTS_CATALOG.map((p, idx) => {
  if (idx === 0) {
    return { ...p, status: 'registered_inpi', registeredAtDay: 2 };
  }
  if (idx === 1) {
    return { ...p, status: 'researched' };
  }
  if (idx === 2) {
    return { ...p, status: 'in_progress', researchDaysProgress: 2 };
  }
  return p;
});

test.describe('Testes Visuais: Pesquisa de Satisfação & P&D Patentes INPI', () => {
  test.beforeEach(async ({ page }) => {
    const saveWithSurveyAndPatents = {
      ...MOCK_OPERATIONAL_SAVEGAME,
      company: {
        ...MOCK_OPERATIONAL_SAVEGAME.company,
        patents: MOCK_PATENTS,
        activeResearchId: 'patent_hardware_refrigeracao',
        totalRoyaltiesEarned: 1050,
        lastSatisfactionSurvey: MOCK_SURVEY,
      },
    };

    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, saveWithSurveyAndPatents);
    await page.reload();
    await page.click('button:has-text("Continuar Jogo Salvo")');
    await page.waitForSelector('text=Presidenting Corp');
    await page.evaluate(() => document.fonts.ready);
  });

  test('deve renderizar o modal de Pesquisa de Clima Organizacional (SatisfactionSurveyModal)', async ({ page }) => {
    await page.click('button:has-text("Equipe & RH")');
    await page.click('button:has-text("Clima & Cultura")');
    await page.waitForSelector('text=Pesquisa de Clima Organizacional & Satisfação Interna');
    await page.click('button:has-text("Abrir Pesquisa de Satisfação")');

    await page.waitForSelector('text=CLIMA TÓXICO & ALTO RISCO');
    await page.waitForSelector('text=Carlos Oliveira');
    await page.waitForSelector('text=Demitir');
    await page.waitForSelector('text=Mudar de Setor');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('div[role="dialog"]').or(page.locator('.fixed'))).toBeVisible();
    await expect(page).toHaveScreenshot('08-satisfaction-survey-modal.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a aba de P&D & Patentes INPI no Catálogo de Produtos', async ({ page }) => {
    await page.click('button:has-text("Produtos & Vendas")');
    await page.waitForSelector('text=P&D & Patentes INPI');
    await page.click('button:has-text("P&D & Patentes INPI")');

    await page.waitForSelector('text=Laboratório de P&D & Registro de Patentes no INPI');
    await page.waitForSelector('text=Projeto de P&D em Andamento:');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('08-rd-and-patents-tab.png', {
      fullPage: true,
    });
  });
});
