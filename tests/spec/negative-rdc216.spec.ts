import { expect, test } from '@playwright/test';
import { TemperaturaRdcPage } from '../pages/TemperaturaRdcPage';

const EQUIPMENT = {
  coldRoomProteins: 'Câmara Fria 01 (Proteínas)',
  hotBoxExpedition: 'Expedição Hot Box Transportada',
} as const;

const STATUS = {
  compliant: 'CONFORME RDC 216',
  criticalDeviation: 'DESVIO CRÍTICO',
  deviation: 'DESVIO',
} as const;

function getChefCredentials(): { email: string; password: string } {
  const email = process.env.CHEF_EMAIL?.trim();
  const password = process.env.CHEF_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Credenciais ausentes: defina CHEF_EMAIL e CHEF_PASSWORD no arquivo .env (local) ou nos Secrets do GitHub Actions (CI).'
    );
  }

  return { email, password };
}

test.describe('RDC 216 — Câmara Fria e Hot Box', () => {
  test.beforeEach(async ({ page }) => {
    const { email, password } = getChefCredentials();

    await page.goto('/');

    await page.getByPlaceholder('nome@empresa.com.br').fill(email);
    await page.getByPlaceholder('••••••••').fill(password);
    await page.getByRole('button', { name: /entrar no sistema/i }).click();

    await expect(page.getByText(/senha incorreta/i)).toBeHidden();
    await expect(page.getByRole('button', { name: /temperatura rdc/i })).toBeVisible();
  });

  test('Câmara Fria a 4,0 °C deve ser registrada como Conforme', async ({ page }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento(EQUIPMENT.coldRoomProteins);
    await rdcPage.informarTemperatura('4');
    await rdcPage.validarConformeAoVivo();
    await rdcPage.gravarAfericao(STATUS.compliant);
    await rdcPage.validarRegistroNoHistorico(
      EQUIPMENT.coldRoomProteins,
      '4,0',
      STATUS.compliant
    );
  });

  test('Câmara Fria a 8,0 °C deve sinalizar desvio crítico e gravar como Não Conforme/Desvio', async ({
    page,
  }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento(EQUIPMENT.coldRoomProteins);
    await rdcPage.informarTemperatura('8');
    await rdcPage.validarDesvioCriticoAoVivo(/acima do limite sanitário de 4 °c/i);
    await rdcPage.gravarAfericao(STATUS.criticalDeviation);
    await rdcPage.validarRegistroNoHistorico(
      EQUIPMENT.coldRoomProteins,
      '8,0',
      STATUS.deviation
    );
  });

  test('Hot Box abaixo de 65 °C deve sinalizar desvio na validação térmica', async ({ page }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento(EQUIPMENT.hotBoxExpedition);
    await rdcPage.informarTemperatura('59.9');
    await rdcPage.validarDesvioCriticoAoVivo(/abaixo de 65 °c/i);
    await rdcPage.gravarAfericao(STATUS.criticalDeviation);
    await rdcPage.validarRegistroNoHistorico(
      EQUIPMENT.hotBoxExpedition,
      '59,9',
      STATUS.deviation
    );
  });
});