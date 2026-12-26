import { expect, Page } from '@playwright/test';

export class TemperaturaRdcPage {
  constructor(private readonly page: Page) {}

  async abrirEstacaoTemperaturaRdc() {
    await this.page.getByRole('button', { name: /temperatura rdc/i }).click();
  }

  async selecionarEquipamento(equipamento: string) {
    await this.page.getByRole('combobox').selectOption({ label: equipamento });
  }

  async informarTemperatura(valor: string) {
    await this.page.getByRole('spinbutton').fill(valor);
  }

  async validarConformeAoVivo() {
    await expect(this.page.getByText(/conforme/i).first()).toBeVisible();
  }

  async validarDesvioCriticoAoVivo(mensagem?: RegExp) {
    await expect(this.page.getByText(mensagem ?? /desvio/i).first()).toBeVisible();
  }

  async gravarAfericao(statusEsperado: string) {
    await this.page.getByRole('button', { name: /gravar|registrar/i }).click();
    await expect(this.page.getByText(new RegExp(statusEsperado, 'i')).first()).toBeVisible();
  }

  async validarRegistroNoHistorico(equipamento: string, temperatura: string, status: string) {
    const linha = this.page.getByRole('row', { name: new RegExp(equipamento, 'i') }).first();
    await expect(linha).toContainText(temperatura);
    await expect(linha).toContainText(new RegExp(status, 'i'));
  }
}