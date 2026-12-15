import { expect, test } from '@playwright/test';
import { CarWalePage } from '../pages/CarWale/carWalePage';

test('compare Kia Sonet similar cars and capture the best rated car details', async ({ page }) => {
  test.setTimeout(120000);
  const carWale = new CarWalePage(page);

  await test.step('Navigate to CarWale home page and locate the search bar', async () => {
    await carWale.openHomePage();
  });

  await test.step('Enter Kia Sonet in the search field', async () => {
    await carWale.searchFor('Kia Sonet');
  });

  await test.step('Verify Kia Sonet appears in search results', async () => {
    await expect(carWale.searchSuggestion('Kia Sonet')).toBeVisible({ timeout: 10000 });
  });

  await test.step('Open Kia Sonet from search results', async () => {
    await carWale.openSearchSuggestion('Kia Sonet');
    await expect(page).toHaveURL(/\/kia-cars\/sonet\//);
  });

  await test.step('Navigate to the Similar Cars section', async () => {
    await carWale.openSimilarCars();
  });

  const bestCar = await test.step('Compare User Rating of the first 5 similar cars', async () => {
    const cars = await carWale.getSimilarCars(5);
    expect(cars).toHaveLength(5);
    console.table(cars);
    const best = carWale.pickBestRated(cars);
    console.log(`Best rated: ${best.name} (${best.rating}/5, ${best.ratingCount} ratings)`);
    return best;
  });

  await test.step('Open the car with the best User Rating', async () => {
    await carWale.openSimilarCar(bestCar.name);
  });

  await test.step('Locate and print car name and price details', async () => {
    const { name, price } = await carWale.getCarNameAndPrice();
    console.log(`Car Name: ${name}\nPrice: ${price}`);
    expect(name).toBeTruthy();
  });
});
