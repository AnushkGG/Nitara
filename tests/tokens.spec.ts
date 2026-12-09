import { test, expect } from '@playwright/test';

test.describe('Foundations & Tokens', () => {
  test('Asserts key computed styles and tokens against audit data', async ({ page }) => {
    await page.goto('/');

    const bodyBg = await page.evaluate(() => {
      return window.getComputedStyle(document.body).backgroundColor;
    });
    // Ivory theme background (#f4efe6)
    expect(bodyBg).toBe('rgb(244, 239, 230)');

    const bodyColor = await page.evaluate(() => {
      return window.getComputedStyle(document.body).color;
    });
    // Primary text (#2a2620)
    expect(bodyColor).toBe('rgb(42, 38, 32)');

    const wordmarkFont = await page.evaluate(() => {
      const el = document.querySelector('.word') || document.querySelector('.brand') || document.body;
      return el ? window.getComputedStyle(el).fontFamily : '';
    });
    expect(wordmarkFont.toLowerCase()).toMatch(/cormorant garamond|manrope/);

    const ctaBg = await page.evaluate(() => {
      const el = document.querySelector('.nav .cta');
      return el ? window.getComputedStyle(el).backgroundColor : '';
    });
    // Antique brass accent (#7d693b)
    expect(ctaBg).toBe('rgb(125, 105, 59)');
  });
});
