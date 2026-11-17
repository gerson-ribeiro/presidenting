import { test, expect } from '@playwright/test';

test.describe('Testes Visuais: New Game Wizard (Criação da Empresa)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
  });

  test('deve renderizar a Etapa 1: Customização do Presidente', async ({ page }) => {
    await page.click('button:has-text("NOVO JOGO")');
    await page.waitForSelector('text=PLANO DE NEGÓCIOS & CRIAÇÃO DO PRESIDENTE');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('02-wizard-step-1-president.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a Etapa 2 e 3: Dificuldade e Sede Corporativa', async ({ page }) => {
    await page.click('button:has-text("NOVO JOGO")');
    await page.waitForSelector('text=PLANO DE NEGÓCIOS & CRIAÇÃO DO PRESIDENTE');

    // Preenche nome obrigatório
    await page.fill('input[type="text"]', 'Dr. Victor Silveira');
    await page.click('button:has-text("Próxima Etapa")');

    // Passo 2: Dificuldade
    await page.waitForSelector('text=ESCOLHA O NÍVEL DE DIFICULDADE');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-2-difficulty.png', {
      fullPage: true,
    });

    // Passo 3: Sede Corporativa
    await page.click('button:has-text("Próxima Etapa")');
    await page.waitForSelector('text=SEDE CORPORATIVA');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-3-office.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a Etapa 4 e 5: Produtos e Mobília/Computadores', async ({ page }) => {
    await page.click('button:has-text("NOVO JOGO")');
    await page.waitForSelector('text=PLANO DE NEGÓCIOS & CRIAÇÃO DO PRESIDENTE');
    await page.fill('input[type="text"]', 'Dr. Victor Silveira');
    await page.click('button:has-text("Próxima Etapa")'); // Step 2 (Dificuldade)
    await page.waitForSelector('text=ESCOLHA O NÍVEL DE DIFICULDADE');
    await page.click('button:has-text("Próxima Etapa")'); // Step 3 (Sede)
    await page.waitForSelector('text=SEDE CORPORATIVA');
    await page.click('button:has-text("Próxima Etapa")'); // Step 4 (Produtos)

    // Passo 4: Produtos & Canais
    await page.waitForSelector('text=SELECIONE OS PRODUTOS INICIAIS DO CATÁLOGO:');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-4-products.png', {
      fullPage: true,
    });

    // Passo 5: Presets Prontos (Notebooks e PCs)
    await page.click('button:has-text("Próxima Etapa")'); // Step 5
    await page.waitForSelector('text=COMPRA DE ESTAÇÕES DE TRABALHO');
    await page.waitForSelector('button:has-text("1. Catálogo de Modelos Prontos")');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-5-presets.png', {
      fullPage: true,
    });

    // Alterna para PC Customizado
    await page.click('button:has-text("2. Montar Máquina Personalizada")');
    await page.waitForSelector('text=SISTEMA OPERACIONAL (SO):');
    await expect(page).toHaveScreenshot('02-wizard-step-5-custom-hardware.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a Etapa 6 e 7: Equipe CLT e Resumo', async ({ page }) => {
    await page.click('button:has-text("NOVO JOGO")');
    await page.waitForSelector('text=PLANO DE NEGÓCIOS & CRIAÇÃO DO PRESIDENTE');
    await page.fill('input[type="text"]', 'Dr. Victor Silveira');
    await page.click('button:has-text("Próxima Etapa")'); // Step 2 (Dificuldade)
    await page.waitForSelector('text=ESCOLHA O NÍVEL DE DIFICULDADE');
    await page.click('button:has-text("Próxima Etapa")'); // Step 3 (Sede)
    await page.waitForSelector('text=SEDE CORPORATIVA');
    await page.click('button:has-text("Próxima Etapa")'); // Step 4 (Produtos)
    await page.waitForSelector('text=SELECIONE OS PRODUTOS INICIAIS DO CATÁLOGO:');
    await page.click('button:has-text("Próxima Etapa")'); // Step 5 (Mobília)
    await page.waitForSelector('text=COMPRA DE ESTAÇÕES DE TRABALHO');
    await page.click('button:has-text("Próxima Etapa")'); // Step 6 (Equipe)

    // Passo 6: Equipe CLT com Filtros e Badges de Experiência
    await page.waitForSelector('text=RECRUTAMENTO DA EQUIPE INICIAL CLT:');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-6-candidates.png', {
      fullPage: true,
    });

    // Avança para o Resumo
    await page.click('button:has-text("Próxima Etapa")');

    // Passo 7: Resumo da Abertura
    await page.waitForSelector('text=TUDO PRONTO PARA A INAUGURAÇÃO!');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('02-wizard-step-7-summary.png', {
      fullPage: true,
    });
  });
});
