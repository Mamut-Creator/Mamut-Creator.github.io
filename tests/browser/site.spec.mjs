import { test, expect } from '@playwright/test';

test('archive combines accent-insensitive search, filters and keyboard shortcut', async ({ page }) => {
  await page.goto('./');
  const search = page.getByRole('searchbox');
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await search.fill('enumeracion');
  await expect(page.locator('.entry').filter({ hasText: 'Nexus' })).toBeVisible();
  await search.fill('Nexus');
  await expect(page.locator('.entry:visible')).toHaveCount(1);
  await page.getByRole('button', { name: 'Media', exact: true }).click();
  await expect(page.locator('.entry:visible')).toHaveCount(0);
  await expect(page.locator('#empty')).toBeVisible();
  await page.getByRole('button', { name: 'Fácil', exact: true }).click();
  await expect(page.locator('.entry:visible')).toHaveCount(1);
  await expect(page.locator('[data-search-status]')).toHaveText('1 máquina encontrada');
});

test('image viewer navigates, zooms, closes with Escape and restores focus', async ({ page }) => {
  await page.goto('./writeups/nexus/');
  const opener = page.locator('.image-open').first();
  await opener.click();
  const viewer = page.getByRole('dialog', { name: 'Visor de capturas' });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('[data-previous]')).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  await expect(viewer.locator('.viewer-position')).toHaveText(/^2 \/ /);
  await viewer.getByRole('button', { name: 'Ampliar', exact: true }).click();
  await expect(viewer).toHaveClass(/is-zoomed/);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(opener).toBeFocused();
});

test('copy button copies the code without terminal labels', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./writeups/nexus/');
  const terminal = page.locator('.code-terminal').first();
  const code = await terminal.locator('code').textContent();
  await terminal.getByRole('button', { name: 'Copiar código' }).click();
  await expect(terminal.getByRole('button', { name: 'Código copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
});

test('carousel scrolling follows the system motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  // Widen the track contents to exercise the next
  // control without adding invented articles to the production collection.
  await page.locator('.machine-track').evaluate(track => {
    const card = track.querySelector('.machine-card');
    for (let count = 0; count < 6; count++) track.append(card.cloneNode(true));
    track.scrollBy = options => { track.dataset.scrollBehavior = options.behavior; };
    window.dispatchEvent(new Event('resize'));
  });
  // Keyboard navigation uses the same slide function as the arrow buttons.
  await page.locator('.machine-track').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.machine-track')).toHaveAttribute('data-scroll-behavior', 'instant');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.machine-track').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.machine-track')).toHaveAttribute('data-scroll-behavior', 'smooth');
});

test('article index, metadata and layout work at the project viewport', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./writeups/nexus/');
  await expect(page.locator('.code-rain')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/writeups\/nexus\/$/);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  expect(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@type']).toBe('TechArticle');
  const last = page.locator('[data-article-index] a').last();
  await last.click();
  await expect.poll(async () => Math.abs(await page.locator('#aprendizajes').evaluate(node => node.getBoundingClientRect().top) - 30)).toBeLessThan(20);
  await expect(last).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/#aprendizajes$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('screenshots reserve their aspect ratio before images load', async ({ page }) => {
  const pending = [];
  await page.route(/\.webp(?:\?|$)/, route => { pending.push(route); });
  try {
    await page.goto('./writeups/nexus/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.image-open').first()).toBeAttached();
    const dimensions = await page.locator('.prose img').evaluateAll(images => images.map(image => ({
      width: image.getBoundingClientRect().width,
      height: image.getBoundingClientRect().height,
      ratio: Number(image.getAttribute('height')) / Number(image.getAttribute('width')),
    })));
    expect(dimensions.length).toBeGreaterThan(0);
    for (const image of dimensions) expect(Math.abs(image.height - image.width * image.ratio)).toBeLessThan(2);
  } finally {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await Promise.all(pending.map(route => route.abort().catch(() => {})));
  }
});

test('portfolio animation runs by default and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Jorge Romero' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explorar casos' })).toHaveAttribute('href', '#coleccion');
  await expect(page.locator('.case-link').first()).toBeInViewport({ ratio: 0.25 });
  await expect(page.getByRole('button', { name: /animaciones/i })).toHaveCount(0);
  const signal = page.locator('.name-signal');
  await expect.poll(() => signal.evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('name-sweep');
  const initialTransform = await signal.evaluate(node => getComputedStyle(node, '::after').transform);
  await expect.poll(() => signal.evaluate(node => getComputedStyle(node, '::after').transform)).not.toBe(initialTransform);
  await expect(page.locator('.terminal-feed').first()).not.toHaveCSS('animation-name', 'none');
  await expect(page.locator('.terminal-feed').first()).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.terminal-feed').first()).toHaveCSS('animation-name', 'none');
  await expect.poll(() => signal.evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('none');
});
