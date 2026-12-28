import { test as base, expect } from '@playwright/test';
export type { Page } from '@playwright/test';

export { expect };
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    // Keep third-party analytics out of automated visits.
    await page.route('https://static.cloudflareinsights.com/**', route =>
      route.fulfill({ contentType: 'application/javascript', body: '' })
    );
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', response => {
      if (response.status() >= 400 && new URL(response.url()).origin === new URL(page.url()).origin) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    await use(page);
    expect(errors).toEqual([]);
  }
});
