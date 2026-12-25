import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('switch, dress, and export a transparent avatar on a narrow screen', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const preview = page.getByRole('img');
  await expect(preview).toHaveAccessibleName(/Pucca wearing Classic/);
  await page.getByRole('button', { name: 'Moon ninja' }).click();
  await page.getByRole('button', { name: 'Garu' }).click();
  await expect(preview).toHaveAccessibleName(/Garu wearing Classic/);
  await page.getByRole('button', { name: 'Extras' }).click();
  await page.getByRole('button', { name: 'Gold star' }).click();
  await page.getByRole('button', { name: 'Backdrops' }).click();
  await page.getByRole('button', { name: 'Transparent' }).click();
  await expect(preview).toHaveAccessibleName(/Garu wearing Classic; accessory: Gold star; backdrop: Transparent/);
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('garu-avatar.png');
  const url = `data:image/png;base64,${(await readFile(await file.path())).toString('base64')}`;
  const actual = await page.evaluate(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return { width: image.width, height: image.height, corner: ctx.getImageData(0, 0, 1, 1).data[3], face: ctx.getImageData(255, 230, 1, 1).data[3] };
  }, url);
  expect(actual).toEqual({ width: 512, height: 512, corner: 0, face: 255 });
  await page.getByRole('button', { name: 'Reset look' }).click();
  await expect(preview).toHaveAccessibleName(/Garu wearing Classic; accessory: None; backdrop: Strawberry milk/);
  await page.getByRole('button', { name: 'Pucca' }).click();
  await expect(preview).toHaveAccessibleName(/Pucca wearing Moon ninja/);
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('activate surprise by keyboard on desktop', async ({ page }) => {
  await page.goto('/');
  const surprise = page.getByRole('button', { name: /Surprise me/ });
  await surprise.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('img')).not.toHaveAccessibleName(/Pucca wearing Classic/);
});
