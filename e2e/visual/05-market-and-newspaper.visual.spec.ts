import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';

test.describe('Testes Visuais: Mercado, Ações, Consultoria & Gazeta dos Negócios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, MOCK_OPERATIONAL_SAVEGAME);
    await page.reload();
    await page.click('button:has-text("CONTINUAR JOGO")');
    await page.waitForSelector('text=Presidenting Corp');
    await page.evaluate(() => document.fonts.ready);
  });

  test('a) deve renderizar o modal Gazeta dos Negócios com cotações, manchete e carteira', async ({ page }) => {
    // 1. Navega para a aba Mercado & Ações e compra ações para garantir carteira com cotas no jornal
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Nebula Tech');
    await page.locator('button:has-text("Comprar")').first().click();

    // 2. Abre a Gazeta dos Negócios
    await page.click('button:has-text("🗞️ Ler Gazeta dos Negócios")');
    await page.waitForSelector('text=Gazeta dos Negócios');
    await page.waitForSelector('text=Faria Lima Pixelada');
    await page.waitForSelector('text=Desempenho da Sua Carteira de Ações');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-modal-market-newspaper.png');
  });

  test('b) deve renderizar a aba Mercado & Ações com a sub-aba Bolsa de Valores e mesas de negociação', async ({ page }) => {
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Mercado Corporativo & Concorrentes');
    await page.waitForSelector('text=Nebula Tech');
    await page.waitForSelector('text=OmniCorp Varejo');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-market-stocks-and-competitors.png', {
      fullPage: true,
    });
  });

  test('c) deve renderizar a sub-aba de Consultorias Corporativas com contratos em andamento e seleção de consultores', async ({ page }) => {
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Mercado Corporativo & Concorrentes');

    // Alterna para a sub-aba de consultorias
    await page.click('button:has-text("Consultorias Corporativas")');
    await page.waitForSelector('text=Programa de Consultoria Externa B2B');
    await page.waitForSelector('text=Demandas e RFPs Abertas no Mercado');

    // Seleciona colaborador qualificado (Juliana Costa possui competência 75 >= 70)
    const select = page.locator('select').filter({ hasText: 'Juliana Costa' }).first();
    await select.selectOption('emp-2');
    await page.locator('button:has-text("Assinar Contrato de Consultoria"):not([disabled])').first().click();

    // Valida exibição do contrato ativo e status
    await page.waitForSelector('text=EM ANDAMENTO');
    await page.waitForSelector('text=Consultor Alocado: Juliana Costa');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-market-consulting-contracts.png', {
      fullPage: true,
    });
  });

  test('d) deve renderizar a sub-aba de Minha Carteira de Ações com extrato consolidado', async ({ page }) => {
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Nebula Tech');

    // Adquire ações para garantir extrato preenchido
    await page.locator('button:has-text("Comprar")').first().click();

    // Alterna para a sub-aba Minha Carteira
    await page.click('button:has-text("Minha Carteira")');
    await page.waitForSelector('text=Extrato Consolidado da Carteira de Ações');
    await page.waitForSelector('text=Posição: 10 ações');
    await page.waitForSelector('button:has-text("Vender Posição Total")');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-market-portfolio.png', {
      fullPage: true,
    });
  });

  test('e) deve renderizar a sub-aba de Licitações Públicas com editais abertos e requisitos', async ({ page }) => {
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Mercado Corporativo & Concorrentes');

    // Alterna para a sub-aba de licitações
    await page.click('button:has-text("Licitações Públicas")');
    await page.waitForSelector('text=Portal de Licitações & Editais Públicos');
    await page.waitForSelector('text=Editais Públicos Publicados');
    await page.waitForSelector('text=Prefeitura Municipal da Capital');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-market-tenders.png', {
      fullPage: true,
    });
  });

  test('f) deve renderizar a sub-aba de M&A & Takeover Hostil com governança corporativa e alvos acionários', async ({ page }) => {
    await page.click('button:has-text("Mercado & Ações")');
    await page.waitForSelector('text=Mercado Corporativo & Concorrentes');

    // Alterna para a sub-aba de M&A & Takeover Hostil
    await page.click('button:has-text("M&A & Takeover Hostil")');
    await page.waitForSelector('text=Painel de Governança, Fusões & Aquisições (M&A)');
    await page.waitForSelector('text=Controle Acionário & Alvos de Aquisição na Bolsa');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('05-market-takeover-and-ma.png', {
      fullPage: true,
    });
  });
});

