import { test, expect } from './browser';

test.describe('site smoke', () => {
  test('home page renders core sections', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();

    await expect(page.locator('section#about')).toBeVisible();
    await expect(page.locator('section#experience')).toBeVisible();
    await expect(page.locator('section#projects')).toBeVisible();
    await expect(page.locator('section#education')).toBeVisible();
    await expect(page.locator('section#contact')).toBeVisible();
  });

  test('header navigation and language switcher work', async ({ page }) => {
    await page.goto('/');

    const mainNavLinks = page.locator('nav[aria-label="Main navigation"] a[data-section]');
    await expect(mainNavLinks).toHaveCount(5);

    const deSwitcher = page.locator('.lang-switcher a[lang="de"]');
    await expect(deSwitcher).toBeVisible();
    await deSwitcher.click();
    await expect(page).toHaveURL(/\/de\/?$/);

    const deNavLinks = page.locator('nav[aria-label="Hauptnavigation"] a[data-section]');
    await expect(deNavLinks).toHaveCount(5);
  });

  test('bio toggle expands and collapses', async ({ page }) => {
    await page.goto('/');

    const toggle = page.locator('.bio-toggle');
    const bioFull = page.locator('.bio-full');

    await expect(toggle).toBeVisible();
    await expect(bioFull).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(bioFull).toBeVisible();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(bioFull).toBeHidden();
  });

  test('experience toggle reveals hidden entries', async ({ page }) => {
    await page.goto('/');

    const toggle = page.locator('#experience-toggle');
    await expect(toggle).toBeVisible();

    const hiddenCount = await page.locator('.timeline-item[data-hidden="true"]').count();
    expect(hiddenCount).toBeGreaterThan(0);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.timeline-item[data-hidden="true"]')).toHaveCount(0);
  });

  test('audio summary reveal works', async ({ page }) => {
    await page.goto('/');

    const trigger = page.locator('.audio-summary-trigger');
    const player = page.locator('#audio-summary-player');

    await expect(trigger).toBeVisible();
    await expect(player).toBeHidden();

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(player).toBeVisible();
  });

  test('footer social links are present', async ({ page }) => {
    await page.goto('/');

    const footer = page.getByRole('contentinfo');
    await expect(footer).toBeVisible();
    await expect(footer.getByRole('link', { name: 'GitHub' })).toBeVisible();
    await expect(footer.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  });
});

for (const path of ['/', '/de/']) {
  test(`Microsoft skills show LVB experience on hover at ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    for (const name of ['Azure', 'Microsoft Power Platform', 'Power Apps', 'Power Automate', 'Copilot Studio', 'SharePoint', 'Azure CLI']) {
      const tag = page.locator(`#experience [data-skill="${name}"]`);
      await tag.hover();
      const tooltip = tag.getByRole('tooltip');
      await expect(tooltip).toBeVisible();
      await expect(tooltip.locator('.tooltip-category')).toHaveText('Microsoft');
      await expect(tooltip.locator('.star.filled')).toHaveCount(2);
      await expect(tooltip).toContainText('1 year of experience');
      await expect(tooltip).toContainText('Leipziger Verkehrsbetriebe (LVB)');
    }
  });
}

for (const path of ['/', '/de/']) {
  test(`unique IDs, accessible tooltips and responsive layout at ${path}`, async ({ page }) => {
    await page.goto(path);
    const issues = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
      const issues = ids.filter((id, index) => ids.indexOf(id) !== index);
      for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
        for (const element of document.querySelectorAll(`[${attr}]`)) {
          for (const id of element.getAttribute(attr)!.split(/\s+/)) {
            if (!document.getElementById(id)) issues.push(`${attr} missing ${id}`);
          }
        }
      }
      for (const tag of document.querySelectorAll('.skill-tag')) {
        const id = tag.getAttribute('aria-describedby');
        if (!id || tag.querySelector('[role="tooltip"]')?.id !== id) issues.push(tag.textContent ?? '');
      }
      for (const anchor of document.querySelectorAll('a[href^="#"]')) {
        const id = anchor.getAttribute('href')!.slice(1);
        if (!document.getElementById(id)) issues.push(`missing section ${id}`);
      }
      return issues;
    });
    expect(issues).toEqual([]);
    const tag = page.locator('#skills .skill-tag').first();
    await tag.focus();
    await expect(tag.getByRole('tooltip')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(tag.locator('.skill-tooltip')).toBeHidden();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}
