import { test, expect } from './fixtures';
import { LandPricePage } from '../pages/app/LandPricePage';

test.describe('Buenos Aires land price app', () => {
  test('loads the official 2020 citywide land snapshot', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();

    await expect(await app.heading.resolved()).toBeVisible();
    await expect(await app.snapshot.resolved()).toContainText('Official land asking price');
    await expect(await app.snapshot.resolved()).toContainText('2020');
    await expect(await app.snapshot.resolved()).toContainText('10,301');
    await expect(healablePage.page.getByTestId('year-slider')).toHaveAttribute('max', '2020');
  });

  test('2026 land figures are visible with formatted source cards', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();

    await expect(await app.land2026.resolved()).toContainText('Tejido Urbano, January 2026');
    await expect(await app.land2026.resolved()).toContainText('$2,409');
    await expect(await app.land2026.resolved()).toContainText('Properati, November 2026');
    await expect(await app.land2026.resolved()).toContainText('$1,496');
    await expect(await app.contextCards.resolved()).toContainText('CABA mean');
    await expect(await app.contextCards.resolved()).toContainText('2,520');
    await expect(await app.contextCards.resolved()).toContainText('+117%');
    await expect(await app.contextCards.resolved()).not.toContainText('caba_mean_usd_per_m2');
  });

  test('the map color scale stays fixed when the year changes', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    const legend2020 = await (await app.legend.resolved()).innerText();
    await app.setYear(2001);
    const legend2001 = await (await app.legend.resolved()).innerText();
    expect(legend2001).toEqual(legend2020);
    await expect(await app.legend.resolved()).toContainText('$');
    await expect(await app.legend.resolved()).toContainText('Missing');
  });

  test('selecting a barrio updates the charts and comparison table', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    await app.selectBarrio('PALERMO');

    await expect(await app.selectionStatus.resolved()).toContainText('Palermo');
    await expect(await app.snapshot.resolved()).toContainText('Palermo');
    await expect(await app.compareTable.resolved()).toContainText('Palermo');
    await expect(healablePage.page.getByTestId('price-chart')).toBeVisible();
  });

  test('comparing two barrios keeps both series visible', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    await app.selectBarrio('PALERMO');
    await healablePage.page.getByTestId('compare-mode').check();
    await app.selectBarrio('BELGRANO');

    await expect(await app.selectionStatus.resolved()).toContainText('Palermo');
    await expect(await app.selectionStatus.resolved()).toContainText('Belgrano');
    await expect(await app.compareTable.resolved()).toContainText('Belgrano');
  });

  test('inflation switch changes the displayed dollar basis', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    const nominalText = await (await app.snapshot.resolved()).innerText();
    await app.showRealDollars();
    await expect(await app.snapshot.resolved()).toContainText('November 2026 dollars');
    const realText = await (await app.snapshot.resolved()).innerText();
    expect(realText).not.toEqual(nominalText);
  });

  test('apartment context stays labeled as a separate series', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    await app.showApartments();
    await expect(await app.snapshot.resolved()).toContainText('IDECBA 2-ambiente used apartments');
    await expect(healablePage.page.getByTestId('quarter-select')).toBeVisible();
    await expect(await app.contextCards.resolved()).toContainText('Fundación Tejido Urbano');
  });

  test('keyboard users can select a barrio from the list', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    const palermo = healablePage.page.getByTestId('barrio-PALERMO');
    await palermo.focus();
    await healablePage.page.keyboard.press('Enter');
    await expect(await app.selectionStatus.resolved()).toContainText('Palermo');
  });

  test('missing apartment values are shown as missing', async ({ healablePage }) => {
    const app = new LandPricePage(healablePage);
    await app.open();
    await app.showApartments();
    await app.selectBarrio('VILLA SOLDATI');
    await expect(await app.compareTable.resolved()).toContainText('Missing');
  });
});
