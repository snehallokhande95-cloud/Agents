import { expect, Locator, Page } from '@playwright/test';

export interface SimilarCar {
  name: string;
  rating: number;
  ratingCount: number;
}

export class CarWalePage {
  readonly page: Page;
  readonly search: Locator;
  readonly searchResult: Locator;
  readonly variants: Locator;
  readonly variantTable: Locator;
  readonly specsNavigation: Locator;
  readonly specificationHeading: Locator;
  readonly fuelValue: Locator;
  readonly engineValue: Locator;
  readonly similarCarsTab: Locator;
  readonly similarCarsHeading: Locator;
  readonly similarCarsTable: Locator;
  readonly similarCarRows: Locator;
  readonly carNameHeading: Locator;
  readonly carPriceRange: Locator;

  constructor(page: Page) {
    this.page = page;
    this.search = page.getByPlaceholder('Search', { exact: true });
    this.searchResult = page.getByRole('listitem').filter({ hasText: /^Tata Punch$/ });
    this.variants = page.getByTitle('Punch Variants', { exact: true });
    this.variantTable = page.getByRole('table', { name: 'Tata Punch Variant Prices' });
    this.specsNavigation = page.locator('[title$=" Specs & Features"]');
    this.specificationHeading = page.getByRole('heading', { name: 'Specification', exact: true });
    this.fuelValue = page.locator('span').filter({ hasText: /^Fuel Type$/ }).locator('..').locator(':scope > span').last();
    this.engineValue = page.locator('span').filter({ hasText: /^Engine$/ }).locator('..').locator(':scope > span').last();
    this.similarCarsTab = page.locator('[title$=" Similar Cars"]');
    this.similarCarsHeading = page.getByRole('heading', { name: /with Similar Cars$/ });
    this.similarCarsTable = page.locator('table').filter({ has: page.getByRole('columnheader', { name: /User Rating/ }) });
    // The subject car's own row has no link, so only rows linking to other cars are kept.
    this.similarCarRows = this.similarCarsTable.locator('tbody tr').filter({ has: page.getByRole('link') });
    this.carNameHeading = page.getByRole('heading', { level: 1 });
    this.carPriceRange = page.locator('div').filter({ has: page.getByRole('link', { name: /On Road Price$/ }) }).locator('> span').first();
  }

  /** Search for Tata Punch and open the exact result. */
  async openTataPunch() {
    await this.page.goto('https://www.carwale.com/');
    await expect(this.search).toBeVisible({ timeout: 10000 });
    // fill() does not fire key events, so the suggestion list may not render.
    await this.search.pressSequentially('Tata Punch', { delay: 50 });
    await expect(this.search).toHaveValue('Tata Punch');
    await expect(this.searchResult).toBeVisible({ timeout: 10000 });
    await this.searchResult.click();
    await expect(this.page.getByRole('heading', { name: 'Tata Punch', exact: true, level: 1 })).toBeVisible({ timeout: 10000 });
  }

  /** Open the first variant listed on the model page. */
  async openFirstVariant(): Promise<string> {
    await this.variants.click();
    await expect(this.variantTable).toBeVisible({ timeout: 10000 });
    const firstVariant = this.variantTable.getByRole('link').first();
    const variantName = (await firstVariant.innerText()).trim();
    expect(variantName).not.toBe('');
    await firstVariant.click();
    await expect(this.page.getByRole('heading', { name: `Tata ${variantName}`, exact: true })).toBeVisible();
    return variantName;
  }

  /** Open specifications and return the displayed fuel and engine values. */
  async getSpecifications(): Promise<{ fuel: string; engine: string }> {
    await this.specsNavigation.click();
    await expect(this.specificationHeading).toBeVisible({ timeout: 10000 });
    await expect(this.fuelValue).toBeVisible();
    await expect(this.engineValue).toBeVisible();
    const fuel = (await this.fuelValue.innerText()).trim();
    const engine = (await this.engineValue.innerText()).trim();
    expect(fuel).not.toBe('');
    expect(engine).not.toBe('');
    return { fuel, engine };
  }

  /** Open the CarWale home page and confirm the search bar is usable. */
  async openHomePage() {
    await this.page.goto('https://www.carwale.com/');
    await expect(this.page).toHaveURL(/carwale\.com/);
    await expect(this.search).toBeVisible({ timeout: 10000 });
    await expect(this.search).toBeEnabled();
  }

  /** Type into the search bar key by key so suggestions render. */
  async searchFor(text: string) {
    await this.search.pressSequentially(text, { delay: 50 });
    await expect(this.search).toHaveValue(text);
  }

  /** Suggestion list entry for a car name. */
  searchSuggestion(name: string): Locator {
    return this.page.locator(`li[data-label="${name}"]`).first();
  }

  /** Open a car from the search suggestions. */
  async openSearchSuggestion(name: string) {
    const suggestion = this.searchSuggestion(name);
    await expect(suggestion).toBeVisible({ timeout: 10000 });
    await suggestion.click();
    await expect(this.carNameHeading).toHaveText(name, { timeout: 15000 });
  }

  /** Scroll to the Similar Cars comparison table. */
  async openSimilarCars() {
    await this.similarCarsTab.click();
    await expect(this.similarCarsHeading).toBeVisible({ timeout: 10000 });
    await expect(this.similarCarsTable).toBeVisible();
  }

  /** Read name, user rating and rating count of the first `count` similar cars. */
  async getSimilarCars(count: number): Promise<SimilarCar[]> {
    await expect(this.similarCarRows.nth(count - 1)).toBeVisible();
    const cars: SimilarCar[] = [];
    for (let i = 0; i < count; i++) {
      const row = this.similarCarRows.nth(i);
      const name = (await row.getByRole('link').first().innerText()).trim();
      const ratingText = await row.locator('td').filter({ hasText: /Ratings/ }).first().innerText();
      const match = ratingText.match(/([\d.]+)\s*\/\s*5[\s\S]*?([\d,]+)\s*Ratings/);
      expect(match, `User rating not found for ${name}`).not.toBeNull();
      cars.push({ name, rating: parseFloat(match![1]), ratingCount: parseInt(match![2].replace(/,/g, ''), 10) });
    }
    return cars;
  }

  /** Highest rating wins; ties are broken by the larger number of ratings. */
  pickBestRated(cars: SimilarCar[]): SimilarCar {
    return [...cars].sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount)[0];
  }

  /** Open a similar car from the comparison table by its link text. */
  async openSimilarCar(name: string) {
    const link = this.similarCarRows.getByRole('link', { name }).first();
    const href = await link.getAttribute('href');
    expect(href).toBeTruthy();
    await link.click();
    await expect(this.page).toHaveURL(new RegExp(`${href}$`), { timeout: 15000 });
    await expect(this.carNameHeading).toBeVisible();
  }

  /** Return the car name and ex-showroom price range shown on the car page. */
  async getCarNameAndPrice(): Promise<{ name: string; price: string }> {
    await expect(this.carNameHeading).toBeVisible();
    await expect(this.carPriceRange).toBeVisible({ timeout: 10000 });
    const name = (await this.carNameHeading.innerText()).trim();
    const price = (await this.carPriceRange.innerText()).trim();
    expect(name).not.toBe('');
    expect(price).toMatch(/^Rs\./);
    return { name, price };
  }
}