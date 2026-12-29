// Run against a production preview with Chrome installed. Each check starts in a fresh profile.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const origin = 'http://127.0.0.1:4301';
let context;
const errors = [];
try {
  await mkdir('tmp', { recursive: true });
  for (const width of [390, 1360]) {
    context = await chromium.launchPersistentContext('', {
      channel: 'chrome',
      headless: true,
      viewport: { width, height: 844 },
      isMobile: width < 500,
      hasTouch: width < 500,
      deviceScaleFactor: width < 500 ? 2 : 1,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    await page.addInitScript(() => {
      window.audioStats = { tones: 0, clips: 0 };
      for (const [type, counter] of [
        [OscillatorNode, 'tones'],
        [AudioBufferSourceNode, 'clips'],
      ]) {
        const start = type.prototype.start;
        type.prototype.start = function (...args) {
          window.audioStats[counter]++;
          return start.apply(this, args);
        };
      }
    });
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const text = (name) => page.getByText(name, { exact: true }).first();
    const click = (name) => text(name).click();
    const visible = async (name) =>
      text(name)
        .waitFor({ state: 'visible' })
        .catch(async (error) => {
          console.error(await page.locator('body').innerText(), errors);
          throw error;
        });
    const input = page.getByLabel('Spanish answer');
    const shot = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'Horizontal overflow on ' + name,
      );
      await page.screenshot({ path: 'tmp/' + name + '-' + width + '.png', fullPage: true });
    };
    await page.goto(origin);
    await visible('Ready offline');
    await shot('home');
    const client = await context.newCDPSession(page);
    const manifest = await client.send('Page.getAppManifest');
    assert.equal(manifest.errors.length, 0);
    assert.equal(JSON.parse(manifest.data).display, 'standalone');
    const issues = await client.send('Page.getInstallabilityErrors');
    assert.deepEqual(issues.installabilityErrors, []);
    await context.setOffline(true);
    await page.reload();
    await visible('Ready offline');
    if (width === 390) {
      const clips = await page.evaluate(async () => {
        const ctx = new AudioContext();
        const clips = await (await fetch('/audio/clips.json')).json();
        const packs = new Map();
        for (const [id, [path, start, end]] of Object.entries(clips)) {
          if (!packs.has(path)) packs.set(path, await (await fetch(path)).arrayBuffer());
          const decoded = await ctx.decodeAudioData(packs.get(path).slice(start, end));
          if (
            decoded.duration < 0.25 ||
            decoded.duration > 4 ||
            !decoded.getChannelData(0).some((sample) => Math.abs(sample) > 0.1)
          )
            throw Error('Bad clip ' + id);
        }
        await ctx.close();
        return Object.keys(clips).length;
      });
      assert.equal(clips, 1000);
    }
    const end = async () => {
      await click('End session');
      await page.getByRole('dialog').getByRole('button', { name: 'End session' }).click();
    };
    const button = (name) => page.getByRole('button', { name });
    await button(/^Seen /).click();
    await visible('No words seen yet');
    assert(await button('Start practice').isDisabled());
    await button(/^All words /).click();
    await click('Start practice');
    await input.waitFor();
    await visible('1 / 20');
    assert.equal(await page.locator('.listen').count(), 0);
    await page.waitForFunction(() => document.querySelector('.cue use')?.getBBox().width > 0);
    await click('Hide word');
    await visible('1 / 19');
    await page.reload();
    await visible('1 / 19');
    await end();
    await button(/^Hidden words/).click();
    await click('Restore');
    await visible('All words restored.');
    await page.getByRole('dialog').getByLabel('Close').click();
    await page.getByLabel('Settings and backups').click();
    const daily = page.getByLabel('New words per day');
    assert.equal(await daily.inputValue(), '10');
    await daily.fill('5');
    await daily.press('Enter');
    await page.reload();
    assert.equal(await daily.inputValue(), '5');
    await click('Practice');
    await click('Spaced repetition');
    await click('Start review');
    await visible('the bag');
    assert.equal(await button('Hide word').count(), 0);
    await shot('cue');
    assert(await input.evaluate((el) => el === document.activeElement));
    await input.pressSequentially('  LA  BOLSA ');
    await input.press('Enter');
    await visible('Correct');
    assert.equal(await page.getByText(/Next review/).count(), 0);
    await page.waitForFunction(
      () => window.audioStats.clips === 1 && window.audioStats.tones === 2,
    );
    await button('Replay pronunciation').click();
    await page.waitForFunction(() => window.audioStats.clips === 2);
    await page.reload();
    await visible('Correct');
    await page.keyboard.press('Enter');
    await visible('the head');
    await click('Hint');
    await visible('c');
    await page.reload();
    await visible('c');
    await input.fill('la cabeza');
    await click('Check answer');
    await visible('Correct with a hint');
    await click('Next');
    await visible('the bread');
    await input.fill('la pan');
    await click('Check answer');
    await visible('Incorrect');
    await shot('feedback');
    await click('Next');
    await visible('the key');
    await input.fill('la llave');
    await click('Check answer');
    await visible('Correct');
    await click('Next');
    await click('Reveal');
    await click('See results');
    await visible('2 of 5 correct without help');
    await click('Back to practice');
    await visible('All caught up');
    await click('Weakness training');
    await visible('the shirt');
    await click('Pause');
    await click('Resume');
    await visible('the shirt');
    await input.fill('la camisa');
    await click('Check answer');
    await visible('3 more days of unaided recall to leave training. Try again tomorrow.');
    await end();
    await page.getByLabel('Settings and backups').click();
    await page.getByRole('switch').first().waitFor();
    const size = page.getByLabel('Words per round');
    assert.equal(await size.inputValue(), '20');
    await size.fill('13');
    await size.press('Enter');
    for (const toggle of await page.getByRole('switch').all()) await toggle.uncheck();
    await page.getByRole('switch', { name: 'Night mode' }).check();
    await page.reload();
    await visible('Practice');
    await page.getByRole('switch').first().waitFor();
    assert.equal(await page.getByRole('switch', { checked: false }).count(), 3);
    assert.equal(await size.inputValue(), '13');
    assert(await page.locator('html').evaluate((el) => el.classList.contains('night')));
    await shot('settings');
    await click('Practice');
    await click('Numbers');
    await button(/Intermediate/).click();
    await shot('levels');
    await click('Start collection');
    const numbers = {
      eleven: 'once',
      twelve: 'doce',
      fifteen: 'quince',
      sixteen: 'dieciseis',
      'twenty-two': 'veintidos',
      thirty: 'treinta',
    };
    for (let i = 0; i < 6; i++) {
      await input.waitFor();
      assert.equal(await button('Hide word').count(), 0);
      await input.fill(numbers[await page.locator('h1').innerText()]);
      await click('Check answer');
      await visible('Correct');
      await click(i === 5 ? 'See results' : 'Next');
    }
    await visible('6 of 6 correct without help');
    assert.deepEqual(await page.evaluate(() => window.audioStats), { clips: 0, tones: 0 });
    await click('Another round');
    await click('Reveal');
    await button('Replay pronunciation').click();
    await page.waitForFunction(() => window.audioStats.clips === 1);
    await end();
    await click('Body parts');
    await button(/Advanced/).click();
    await click('Start collection');
    await input.waitFor();
    await end();
    await button(/^Seen 11$/).click();
    await click('Start practice');
    await input.waitFor();
    await end();
    await button(/^Unseen 989$/).click();
    await click('Start practice');
    await visible('1 / 13');
    assert.equal(
      await page
        .locator('.letters button')
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      'rgb(37, 69, 60)',
    );
    await input.fill('ao');
    await input.evaluate((el) => el.setSelectionRange(1, 1));
    await click('ñ');
    assert.equal(await input.inputValue(), 'año');
    await click('Reveal');
    await click('Add to Review');
    await visible('Queued for review');
    await click('Pause');
    await click('Progress');
    await visible('Recent answers');
    await shot('progress');
    await page.getByLabel('Settings and backups').click();
    const [file] = await Promise.all([page.waitForEvent('download'), click('Download JSON')]);
    const buffer = await readFile(await file.path());
    const saved = JSON.parse(buffer);
    assert.equal(saved.progress.attempts.length, 14);
    assert.deepEqual(saved.progress.settings, {
      checkAccents: false,
      sounds: false,
      autoplay: false,
      roundSize: 13,
      newPerDay: 5,
      nightMode: true,
    });
    assert.equal(saved.progress.session.focus, 'new');
    assert.equal(saved.progress.queued.length, 1);
    assert.equal(Object.keys(saved.progress.scheduled).length, 5);
    const upload = (buffer) =>
      page
        .locator('input[type=file]')
        .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer });
    await upload(Buffer.from('{"version":12}'));
    await visible('Invalid or unsupported Hola backup. Progress unchanged.');
    await click('Practice');
    await click('Resume');
    await click('Next');
    await click('Reveal');
    await click('Pause');
    await page.getByLabel('Settings and backups').click();
    await upload(buffer);
    await visible('Replace progress?');
    await shot('restore');
    await click('Replace progress');
    await visible('Progress restored.');
    await page.reload();
    await visible('14 answers · 5 scheduled cards');
    await click('Practice');
    await click('Resume');
    await visible('Queued for review');
    await context.close();
    console.log(
      width + 'px offline practice, installability, keyboard, reload and backup checks passed',
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await context?.close();
}
