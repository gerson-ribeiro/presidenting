import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';
import type { Lawsuit } from '../../src/Shared/Types';

const MOCK_LEGAL_LAWSUIT: Lawsuit = {
  id: 'lawsuit-visual-1',
  employeeId: 'emp-reclamante-vis',
  employeeName: 'Juliana Costa',
  dismissalType: 'justa_causa',
  claimCategory: 'reversao_justa_causa',
  reason: 'Fui sumariamente demitida sem justa causa comprovada após reclamar de horas extras.',
  claimedAmount: 24000,
  assignedLawyerId: 'external',
  lawyerType: 'external',
  lawyerCost: 1200,
  status: 'hearing',
  filedAtDay: 2,
  exEmployeeSnapshot: {
    id: 'emp-reclamante-vis',
    name: 'Juliana Costa',
    avatarSeed: 55,
    salary: 3000,
    role: 'analista',
    department: 'Vendas',
    skills: { competence: 75, loyalty: 35, drama: 60, initiative: 50 },
  },
};

test.describe('Testes Visuais: Contencioso Trabalhista & Audiência TRT', () => {
  test.beforeEach(async ({ page }) => {
    const saveWithLawsuit = {
      ...MOCK_OPERATIONAL_SAVEGAME,
      employees: {
        ...MOCK_OPERATIONAL_SAVEGAME.employees,
        lawsuits: [MOCK_LEGAL_LAWSUIT],
      },
    };

    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, saveWithLawsuit);
    await page.reload();
    await page.click('button:has-text("Continuar Jogo Salvo")');
    await page.waitForSelector('text=Presidenting Corp');
    await page.evaluate(() => document.fonts.ready);
  });

  test('deve renderizar a aba de Jurídico CLT com métricas de passivo e card do processo', async ({ page }) => {
    await page.click('button:has-text("Jurídico CLT")');
    await page.waitForSelector('text=Contencioso Trabalhista');
    await page.waitForSelector('text=Processo TRT: Juliana Costa');
    await page.waitForSelector('text=Ação Anulatória com Reversão de Justa Causa');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('07-legal-department-dashboard.png', {
      fullPage: true,
    });
  });

  test('deve abrir e renderizar o modal da Audiência no TRT (CourtHearingModal) com Juiz IA e partes', async ({ page }) => {
    await page.click('button:has-text("Jurídico CLT")');
    await page.waitForSelector('text=Abrir Audiência TRT');
    await page.click('button:has-text("Abrir Audiência TRT")');

    await page.waitForSelector('text=AUDIÊNCIA TRT - JULIANA COSTA');
    await page.waitForSelector('text=Juiz do Trabalho IA');
    await page.waitForSelector('text=TENTATIVA DE ACORDO');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('div[role="dialog"]').or(page.locator('.fixed'))).toBeVisible();
    await expect(page).toHaveScreenshot('07-court-hearing-modal.png', {
      fullPage: true,
    });
  });
});
