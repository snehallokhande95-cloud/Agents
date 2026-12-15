import { test } from '@playwright/test';
import { CarWalePage } from '../pages/CarWale/carWalePage';

test('capture fuel and engine details for the first Tata Punch variant', async ({ page }) => {
  test.setTimeout(90000);
  const carWale = new CarWalePage(page);

  await carWale.openTataPunch();
  const variant = await carWale.openFirstVariant();
  const { fuel, engine } = await carWale.getSpecifications();

  console.log(`Variant: ${variant}\nFuel Type: ${fuel}\nEngine: ${engine}`);
});