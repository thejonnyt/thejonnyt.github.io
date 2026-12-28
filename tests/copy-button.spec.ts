import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from './browser';
import { readFileSync } from 'node:fs';
import type { Portfolio } from '../src/utils/portfolio';
import type { Language } from '../src/utils/language';

function readSection<T>(section: string, language: Language): T {
  const name = language === 'en' ? 'data.json' : 'data.de.json';
  return JSON.parse(readFileSync(`src/content/${section}/${name}`, 'utf8'));
}

function expectedContent(language: Language) {
  const misc = readSection<{
    programs: Portfolio['programs'];
    awards: Portfolio['awards'];
    'Freelance & Pro Bono': Portfolio['freelance'];
  }>('misc', language);
  return {
    profile: readSection<Portfolio['profile']>('intro', language),
    experience: readSection<Portfolio['experience']>('experience', language),
    publications: readSection<Portfolio['publications']>('publications', language),
    skillsDatabase: JSON.parse(readFileSync('src/content/skillsDatabase.json', 'utf8')) as Portfolio['skillsDatabase'],
    programs: misc.programs,
    awards: misc.awards,
    freelance: misc['Freelance & Pro Bono']
  };
}

declare global {
  interface Window {
    __clipboardWrites: string[];
  }
}

async function installClipboardStub(page: Page) {
  await page.addInitScript(() => {
    window.__clipboardWrites = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => { window.__clipboardWrites.push(text); }
      },
      configurable: true
    });
  });
}

async function copyFrom(page: Page, selector: string) {
  await page.evaluate(() => { window.__clipboardWrites = []; });
  await page.locator(selector).click();
  const writes = await page.evaluate(() => window.__clipboardWrites);
  expect(writes).toHaveLength(1);
  return JSON.parse(writes[0]);
}

const header = '#header-cv-copy-resume-btn';
const carousel = '[data-magnetic-carousel] [data-card="copy"]';
const footer = '#footer-cv-copy-resume-btn';
const mobile = { width: 390, height: 844 };

for (const language of ['en', 'de'] as const) {
  const path = language === 'en' ? '/' : '/de/';
  test(`all copy buttons export the same detailed ${language} CV`, async ({ page }) => {
    await installClipboardStub(page);
    await page.goto(path);
    await expect(page.locator('#cv-json')).toHaveCount(1);

    const data = expectedContent(language);
    const json = await copyFrom(page, header);
    expect(json.meta).toMatchObject({ format: 'machine-readable-cv-json', language, version: '1.3' });
    expect(json.profile.name).toBe(data.profile.name);
    expect(json.profile.title).toBe(data.profile.title);
    expect(json.experience).toHaveLength(data.experience.length);
    for (const role of data.experience) {
      expect(json.experience).toContainEqual(expect.objectContaining({
        id: role.id, position: role.position, technologies: role.technologies,
        achievements: role.achievements
      }));
    }
    expect(json.papers).toEqual(data.publications.map(({ year, citations }) => ({ year, citations })));
    expect(json.programs).toHaveLength(data.programs.length);
    expect(json.awards).toHaveLength(data.awards.length);
    expect(json.freelance).toHaveLength(data.freelance.length);
    expect(JSON.stringify(json)).not.toMatch(/\{\{|autocoverletter|autism|adhd|adhs|\basd\b|\bados\b|65%|82%/i);
    const expectedSkills = Object.entries(data.skillsDatabase.skills)
      .map(([name, skill]) => `${name}(${skill.yearsOfExperience})`);
    expect(json.skills.totalCount).toBe(expectedSkills.length);
    expect(json.skills.order.flatMap((level: string) => json.skills[level]).sort()).toEqual(expectedSkills.sort());
    expect(await copyFrom(page, carousel)).toEqual(json);
    await page.setViewportSize(mobile);
    expect(await copyFrom(page, footer)).toEqual(json);
  });

  test(`all downloads at ${path} return the English PDF`, async ({ page }) => {
    await page.goto(path);
    const filename = 'Johannes_Tauscher_CV.pdf';
    const expected = await readFile(`public/files/${filename}`);
    expect(expected.subarray(0, 5).toString()).toBe('%PDF-');
    for (const selector of ['#header-cv-download-pdf-btn', '[data-card="download"]', '#footer-cv-download-pdf-btn']) {
      if (selector.startsWith('#footer')) await page.setViewportSize(mobile);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator(selector).click()
      ]);
      expect(download.suggestedFilename()).toBe(filename);
      expect((await readFile(await download.path())).equals(expected)).toBe(true);
    }
  });
}

test('copy follows language switches without stale data or duplicate actions', async ({ page }) => {
  await installClipboardStub(page);
  await page.goto('/');
  for (const language of ['de', 'en'] as const) {
    await page.locator(`.lang-switcher a[lang="${language}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const json = await copyFrom(page, header);
    expect(json.meta.language).toBe(language);
    expect(json.profile.title).toBe(expectedContent(language).profile.title);
  }
});

test('a blocked clipboard offers the same CV for manual copying', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto('/');
  await page.locator(header).click();
  const dialog = page.getByRole('dialog');
  const field = dialog.getByRole('textbox');
  await expect(field).toBeFocused();
  const selected = await field.evaluate((el: HTMLTextAreaElement) =>
    el.value.slice(el.selectionStart, el.selectionEnd)
  );
  expect(selected).toBe(await page.locator('#cv-json').textContent());
  await dialog.getByRole('button').click();
  await expect(dialog).toBeHidden();
});
