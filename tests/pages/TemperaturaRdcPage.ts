import { expect, Locator, Page } from '@playwright/test';

export class TemperaturaRdcPage {
  private readonly stationButton: Locator;
  private readonly temperatureInput: Locator;
  private readonly saveButton: Locator;

  constructor(private readonly page: Page) {
    this.stationButton = page.getByRole('button', { name: /temperatura rdc/i });
    this.temperatureInput = page.getByLabel('Temperatura em graus Celsius');
    this.saveButton = page.getByRole('button', { name: /gravar registro sanitário/i });
  }

  async abrirEstacaoTemperaturaRdc() {
    await this.stationButton.click();
    await expect(this.temperatureInput).toBeVisible();
  }

  async selecionarEquipamento(equipamento: string) {
    await this.page
      .locator('button', { has: this.page.getByText(equipamento, { exact: true }) })
      .first()
      .click();
  }

  async informarTemperatura(valor: string) {
    await this.temperatureInput.fill(valor);
  }

  async validarConformeAoVivo() {
    await expect(this.page.getByText('CONFORME RDC 216').first()).toBeVisible();
  }

  async validarDesvioCriticoAoVivo(mensagem?: RegExp) {
    await expect(this.page.getByText(/desvio crítico — fora da faixa/i)).toBeVisible();
    if (mensagem) {
      await expect(this.page.getByText(mensagem).first()).toBeVisible();
    }
  }

  async gravarAfericao(statusEsperado: string) {
    await this.saveButton.click();
    await expect(
      this.page.getByText(new RegExp(`Aferição salva:.*${escapeRegExp(statusEsperado)}`, 'i'))
    ).toBeVisible();
  }

  async validarRegistroNoHistorico(equipamento: string, temperatura: string, status: string) {
    const card = this.page
      .locator('div.rounded-xl.border', { hasText: equipamento })
      .filter({ hasText: `${temperatura} °C` })
      .filter({ hasText: new RegExp(`\\b${escapeRegExp(status)}\\b`, 'i') })
      .first();

    await expect(card).toBeVisible();
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}