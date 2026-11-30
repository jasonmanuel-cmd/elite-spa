const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {preview} = require('./local-preview.cjs');

(async () => {
  const server = preview();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
    const page = await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'no-preference'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#hero-film').currentTime > .15);
    const heroToggle = page.locator('[aria-controls="hero-film"]');
    await heroToggle.click();
    await page.waitForFunction(() => document.querySelector('#hero-film').paused);

    for (const [fraction,chapter] of [[.05,'01'],[.5,'02'],[.9,'03'],[.45,'02']]) {
      await page.locator('[data-experience-film]').evaluate((el,p) => {
        window.scrollTo({top:el.getBoundingClientRect().top+scrollY+p*(el.offsetHeight-innerHeight),behavior:'instant'});
      },fraction);
      await page.waitForFunction(value => document.querySelector('[data-film-index]').textContent===value,chapter);
    }
    await page.locator('#why').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#detail-film').currentTime > .15);
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForFunction(() => document.querySelector('#detail-film').paused);
    assert.ok(await page.locator('#hero-film').evaluate(v => v.paused));
    await heroToggle.click();
    await page.waitForFunction(() => !document.querySelector('#hero-film').paused);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(() => !document.querySelector('video source[src]') && !document.querySelector('.is-motion-enabled'));
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await page.locator('video source[src]').count(),0);
    await heroToggle.click();
    await page.waitForFunction(() => document.querySelector('#hero-film').currentTime > .15);

    await page.setViewportSize({width:1440,height:900});
    await page.route(/\/assets\/video\/.*\.(mp4|webm)$/, route => route.abort());
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#hero-film').networkState===HTMLMediaElement.NETWORK_NO_SOURCE);
    assert.ok(await page.locator('.hero .film-poster').evaluate(img => img.complete && img.naturalWidth>0));
    await page.locator('.hero [data-open-quote]').click();
    assert.equal(await page.locator('[data-quote-modal]').getAttribute('aria-hidden'),'false');
    assert.deepEqual(errors,[]);
    console.log('PASS desktop hero and showroom playback, pause/resume, forward/reverse chapters, reduced motion, mobile tap-to-play, failed media → poster and working quote.');
  } finally { await browser?.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
