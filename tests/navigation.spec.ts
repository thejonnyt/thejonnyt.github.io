import { test, expect } from './browser';

test('language switches retire old backgrounds and keep the new audio controls working', async ({ page }) => {
  await page.goto('/');
  const detachedDraws = await page.evaluateHandle(() => {
    const draws = { detached: 0, active: 0 };
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.id === 'interactive-bg') {
        if (this.canvas.isConnected) draws.active++;
        else draws.detached++;
      }
      clear.apply(this, args);
    };
    return draws;
  });

  for (const language of ['de', 'en']) {
    await page.locator(`.lang-switcher a[lang="${language}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const summary = page.locator('[data-audio-player="summary"] source');
    await expect(summary).toHaveAttribute('type', 'audio/mp4');
    await expect(summary).toHaveAttribute('src', language === 'de' ? /Brückenbauer/ : /CTO/);
  }

  const draws = await detachedDraws.evaluate(async counts => {
    counts.active = 0;
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 80, clientY: 80 }));
    await new Promise(requestAnimationFrame);
    return counts;
  });
  expect(draws).toEqual({ active: 1, detached: 0 });

  const podcast = page.locator('[data-audio-player="podcast"]');
  const player = podcast.locator('audio');
  const toggle = podcast.locator('.play-pause-btn');
  await toggle.click();
  await expect.poll(() => player.evaluate(audio => (audio as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  await toggle.click();
  await expect(player).toHaveJSProperty('paused', true);
});
