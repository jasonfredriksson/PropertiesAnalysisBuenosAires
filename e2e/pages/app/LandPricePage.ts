import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';

export class LandPricePage extends BasePage {
  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  get heading() {
    return this.healablePage.getByRole('heading', { name: 'Land asking prices, barrio by barrio' });
  }

  get nominalBasis() {
    return this.healablePage.getByTestId('basis-nominal');
  }

  get realBasis() {
    return this.healablePage.getByTestId('basis-real');
  }

  get landSeries() {
    return this.healablePage.getByTestId('series-land');
  }

  get apartmentSeries() {
    return this.healablePage.getByTestId('series-apartments');
  }

  get yearSlider() {
    return this.healablePage.getByTestId('year-slider');
  }

  get barrioSearch() {
    return this.healablePage.getByTestId('barrio-search');
  }

  get selectionStatus() {
    return this.healablePage.getByTestId('selection-status');
  }

  get snapshot() {
    return this.healablePage.getByTestId('snapshot');
  }

  get compareTable() {
    return this.healablePage.getByTestId('compare-table');
  }

  get clearSelection() {
    return this.healablePage.getByTestId('clear-selection');
  }

  get contextCards() {
    return this.healablePage.getByTestId('context-cards');
  }

  get land2026() {
    return this.healablePage.getByTestId('land-2026');
  }

  get legend() {
    return this.healablePage.getByTestId('legend');
  }

  async open() {
    await this.navigateTo('/');
    await this.page.getByTestId('barrio-list').waitFor({ state: 'visible' });
  }

  barrioButton(barrioId: string) {
    return this.healablePage.getByTestId(`barrio-${barrioId}`);
  }

  async selectBarrio(barrioId: string) {
    await this.barrioButton(barrioId).click();
  }

  async addBarrio(barrioId: string) {
    await this.page.getByTestId('compare-mode').check();
    await this.selectBarrio(barrioId);
  }

  async showRealDollars() {
    await this.realBasis.click();
  }

  async showApartments() {
    await this.apartmentSeries.click();
  }

  async setYear(year: number) {
    await this.page.getByTestId('year-slider').fill(String(year));
  }
}
