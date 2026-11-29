const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',
    args: ['--disable-dev-shm-usage', '--no-sandbox'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.voiceFixture = [];
      window.heardLocale = '';
      // This tests browser-event wiring. It does not test live audio recognition.
      window.SpeechRecognition = class {
        start() {
          window.heardLocale = this.lang;
          const transcript = window.voiceFixture.shift();
          this.onstart?.();
          queueMicrotask(() => {
            if (!transcript) {
              this.onerror?.({ error: 'no-speech' });
              return;
            }
            const result = Object.assign([{ transcript }], { isFinal: true });
            this.onresult?.({ results: [result] });
            this.onend?.();
          });
        }
        abort() {}
        stop() { this.onend?.(); }
      };
    });
    await page.goto('http://127.0.0.1:8080');
    assert.equal(await page.locator('#mic').isDisabled(), true);
    await page.locator('[data-lang=te]').click();
    assert.equal(await page.locator('#mic').innerText(), 'Tap to speak');
    assert.equal(await page.locator('#route-heading').innerText(), 'Your next-step card');
    for (const text of [
      'నేను బీటెక్ పూర్తి చేశాను. వరంగల్ ఎన్ ఐ టీ లో ఎంబీఏ చేయాలి.',
      'జనరల్', 'యాభై తొమ్మిది శాతం', 'క్యాట్ స్కోరు ఉంది',
      'నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు', 'కాదు, అరవై తొమ్మిది శాతం', 'అవును',
    ]) {
      await page.evaluate(value => window.voiceFixture.push(value), text);
      await page.locator('#mic').click();
      await page.waitForFunction(value => document.querySelector('#answer').value === value, text);
      await page.locator('#composer button').click();
    }
    assert.equal(await page.evaluate(() => window.heardLocale), 'te-IN');
    assert.equal(await page.locator('#result').getAttribute('data-state'), 'pass');
    assert.match(await page.locator('#result').innerText(), /69%.*60%/s);
    assert.match(await page.locator('#dialog').innerText(), /69 శాతం/);
    assert.equal(await page.locator('#result a').count(), 2);
    assert.match(await page.locator('#result a').last().getAttribute('href'), /admissions.nitw.ac.in/);
    assert.equal(await page.locator('#copy-card').isVisible(), true);
    assert.match(await page.locator('#result').innerText(), /provisional pass certificate/i);
    if (process.env.ALOKA_SCREENSHOT) await page.screenshot({path: process.env.ALOKA_SCREENSHOT, fullPage: true});
    const before = await page.locator('#facts').innerText();
    const priorTurns = await page.locator('.bubble.user').count();
    await page.locator('[data-lang=hi]').click();
    assert.equal(await page.locator('#facts').innerText(), before);
    assert.equal(await page.locator('.bubble.user').count(), priorTurns);
    assert.match(await page.locator('#dialog .bubble').last().innerText(), /प्रतिशत/);
    await page.locator('#slow').click();
    assert.equal(await page.locator('#slow').getAttribute('aria-pressed'), 'true');
    await page.locator('#reset').click();
    assert.equal(await page.locator('#result').getAttribute('data-state'), null);
    assert.equal(await page.locator('#copy-card').isVisible(), false);
    await page.setViewportSize({ width: 360, height: 780 });
    for (const reply of [
      'मेरा बीटेक हो गया है। एमबीए के लिए कैसे अप्लाई करूँ?',
      'उस्मानिया यूनिवर्सिटी 2026',
      'मेरी डिग्री अभी नहीं आई है। क्या मैं फिर भी अप्लाई कर सकता हूँ?',
    ]) {
      await page.evaluate(text => window.voiceFixture.push(text), reply);
      await page.locator('#mic').click();
      await page.waitForFunction(text => document.querySelector('#answer').value === text, reply);
      await page.locator('#composer button').click();
    }
    assert.equal(await page.evaluate(() => window.heardLocale), 'hi-IN');
    assert.match(await page.locator('#result').innerText(), /couldn’t verify/);
    assert.match(await page.locator('#result a').last().getAttribute('href'), /osmania/);
    assert.equal(await page.locator('#voice-dock').evaluate(el => getComputedStyle(el).position), 'fixed');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    assert.deepEqual(errors, []);
    console.log('PASS: Telugu speech-event fixture, marks correction, official result links, language switch, clear session and 360px layout.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
