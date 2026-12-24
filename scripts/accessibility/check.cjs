// Run after ./scripts/build. Use only built files and stub both form services.
const assert = require('node:assert/strict');
const { readdirSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const site = join(__dirname, '../../_site');
const pages = readdirSync(site).filter(file => file.endsWith('.html'));
const review = new Set();

async function scan(page, label) {
  const { violations, incomplete, overflow } = await page.evaluate(async () => {
    const { violations, incomplete } = await axe.run();
    return {
      violations: violations.map(v => [v.id, v.nodes.map(n => n.target)]),
      incomplete: incomplete.map(v => v.id),
      overflow: document.documentElement.scrollWidth > innerWidth
    };
  });
  for (const id of incomplete) review.add(id);
  if (violations.length || overflow) {
    console.error(label, { violations, overflow });
    process.exitCode = 1;
  }
}

async function check(page) {
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => { throw error; });
  await page.context().setOffline(true);
  await page.context().route(/^https?:/, route => route.abort());
  const open = async file => {
    await page.goto(pathToFileURL(join(site, file)).href);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  };
  const press = key => page.keyboard.press(key);
  const focused = selector => page.waitForSelector(selector + ':focus', { state: 'attached' });

  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const file of pages) {
      await open(file);
      await scan(page, file + ' at ' + width);
    }
    console.log('Scanned', pages.length, 'pages at', width, 'CSS pixels.');
  }

  await open('index.html');
  await press('Tab');
  await focused('.skip-link');
  await press('Enter');
  await focused('main');
  assert.ok(await page.locator('video').evaluate(video => video.paused));
  assert.equal(await page.innerText('.opening-control'), 'Play video');
  await page.focus('.menu-toggle');
  await press('Enter');
  await press('Tab');
  await focused('.navlinks a');
  await scan(page, 'open menu');
  await press('Escape');
  await focused('.menu-toggle');

  await page.focus('.opening-actions .btn');
  await press('Enter');
  await focused('#mce-EMAIL');
  await press('Enter');
  await focused('#mce-EMAIL[aria-invalid=true]');
  await scan(page, 'invalid signup');
  let signupUnavailable = false;
  await page.route('https://*.list-manage.com/**', route => {
    if (signupUnavailable) return route.abort();
    const callback = new URL(route.request().url()).searchParams.get('c');
    assert.match(callback, /^mcCallback\d+$/);
    return route.fulfill({ contentType: 'text/javascript', body: callback + '({"result":"success"})' });
  });
  await page.fill('#mce-EMAIL', 'test@example.com');
  await press('Enter');
  await page.getByText(/You’re on the list/).waitFor();
  await press('Escape');
  await focused('.opening-actions .btn');

  signupUnavailable = true;
  await page.fill('#mce-EMAIL', 'test@example.com');
  await press('Enter');
  await page.getByRole('button', { name: 'Continue on Mailchimp (new tab)' }).waitFor();

  await page.focus('#drawBtn');
  await press('Space');
  await page.locator('#card-status').filter({ hasText: 'inside jokes' }).waitFor({ state: 'attached' });
  await page.focus('#card');
  await press('Space');
  await page.locator('#card-status').filter({ hasText: 'learning to accept' }).waitFor({ state: 'attached' });
  const next = page.getByRole('button', { name: 'Next story' });
  await next.press('Enter');
  await page.getByText('2 of 3').waitFor();
  await next.press('Enter');
  await page.getByText('3 of 3').waitFor();
  await focused('.story-controls button[aria-disabled=true]');
  await page.locator('.packaging > summary').press('Enter');
  await page.locator('.guide summary').press('Enter');
  await scan(page, 'card and printed guide');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await page.click('.opening-actions .btn');
  assert.ok(await page.locator('dialog').evaluate(d => d.scrollWidth <= d.clientWidth));
  await press('Escape');
  await scan(page, 'enlarged text');

  await open('blog.html');
  await page.fill('#filter', 'zzzzzzzz');
  await page.getByText(/No stories found/).waitFor();
  await press('Tab');
  await press('Enter');
  await focused('#filter');
  assert.equal(await page.inputValue('#filter'), '');

  await open('questions-for-queer-couples-before-moving-in.html');
  await page.locator('#comments button').press('Enter');
  await focused('#c-name[aria-invalid=true]');
  await scan(page, 'invalid comment');
  let commentUnavailable = true;
  await page.route('https://formspree.io/**', route => route.fulfill({
    status: commentUnavailable ? 503 : 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    json: { ok: !commentUnavailable }
  }));
  await page.fill('#c-name', 'Test');
  await page.fill('#c-text', 'Example');
  await page.locator('#comments button').press('Enter');
  await page.getByText(/Your comment did not send/).waitFor();
  assert.equal(await page.inputValue('#c-text'), 'Example');
  commentUnavailable = false;
  await page.locator('#comments button').press('Enter');
  await focused('#comment-status');
  assert.match(await page.innerText('#comment-status'), /Thank you/);
}

(async () => {
  const browser = await chromium.launch();
  try {
    await check(await browser.newPage({ reducedMotion: 'reduce' }));
    console.log('Interactive checks complete. Review manually:', [...review].join(', '));
  } finally {
    await browser.close();
  }
})();
