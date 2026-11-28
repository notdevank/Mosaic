import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_PATH = process.env.CHROME_PATH || '/opt/helium-browser-bin/chrome';
const PREVIEW_PORT = 4173;
const CDP_PORT = 9223;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;
const CAPTURE_SCREENSHOTS = process.argv.includes('--capture-screenshots');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.exceptions = [];
    this.consoleErrors = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params?.exceptionDetails?.exception?.description || msg.params?.exceptionDetails?.text || 'Uncaught exception';
        this.exceptions.push(desc);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        this.consoleErrors.push(text);
      }
    });
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('DOM.enable');
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const res = await this.send('Runtime.evaluate', {
      expression: `(async () => { ${expr} })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }

  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
  }

  async screenshot(filePath) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
  }

  close() {
    this.ws.close();
  }
}

async function run() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Browser binary not found at ${CHROME_PATH}`);
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-e2e-'));
  const preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT)], {
    cwd: process.cwd(),
    stdio: 'pipe',
  });
  await waitForHttp(BASE_URL);

  const browser = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      BASE_URL,
    ],
    { stdio: 'pipe' }
  );

  let client;
  try {
    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    assert.ok(pageTarget?.webSocketDebuggerUrl, 'Expected CDP page target');

    client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();
    await client.setViewport(1440, 900, false);

    for (let i = 0; i < 60; i++) {
      const ready = await client.eval(`return location.href.startsWith(${JSON.stringify(BASE_URL)}) && Boolean(document.querySelector('input[placeholder="e.g. Devank"]'));`);
      if (ready) break;
      await sleep(200);
    }

    // 1. Onboarding modal
    await client.eval(`
      const input = document.querySelector('input[placeholder="e.g. Devank"]');
      if (!input) throw new Error('UserSetupModal input missing. URL=' + location.href + ' HTML=' + document.body.innerHTML.slice(0, 300));
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Devank');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const submitBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('Enter Mosaic'));
      if (!submitBtn) throw new Error('Enter Mosaic button missing');
      submitBtn.click();
    `);
    await sleep(500);

    const homeText = await client.eval(`return document.body.innerText;`);
    assert.ok(homeText.includes('Devank.'), 'Home greeting should include Devank');

    // 2. Quick-add NL task on Home ("Read 20 pages") and verify 20 is kept in title
    await client.eval(`
      const input = document.querySelector('input[placeholder="Add a task for today..."]');
      if (!input) throw new Error('Home quick task input missing');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Read 20 pages');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.form.requestSubmit();
    `);
    await sleep(250);
    const afterTaskText = await client.eval(`return document.body.innerText;`);
    assert.ok(afterTaskText.includes('Read 20 pages'), 'Task title should preserve 20');

    const navTo = async (label) => {
      await client.eval(`
        const btn = Array.from(document.querySelectorAll('aside nav button, aside button')).find((b) => b.textContent?.trim().startsWith(${JSON.stringify(label)}));
        if (!btn) throw new Error('Sidebar nav button not found: ' + ${JSON.stringify(label)});
        btn.click();
      `);
      await sleep(550);
    };

    if (CAPTURE_SCREENSHOTS) {
      await client.screenshot(path.resolve(process.cwd(), 'public/screenshots/dashboard.png'));
    }

    // 3. Focus Studio: start timer, check header pill on Tasks, finish & log
    await navTo('Focus');
    await client.eval(`
      const startBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('Start Session'));
      if (!startBtn) throw new Error('Start Session button missing. Body: ' + document.body.innerText.slice(0, 200));
      startBtn.click();
    `);
    await sleep(400);

    await navTo('Tasks');
    let tasksHeaderHtml = '';
    for (let i = 0; i < 20; i++) {
      tasksHeaderHtml = await client.eval(`return document.querySelector('header')?.innerHTML || '';`);
      if (tasksHeaderHtml.includes('Open Focus Studio')) break;
      await sleep(150);
    }
    assert.ok(
      tasksHeaderHtml.includes('Open Focus Studio'),
      `Header FocusHeaderPill should appear while focus timer runs. Header: ${tasksHeaderHtml} | Exceptions: ${client.exceptions.join('; ')} | Body: ${await client.eval('return document.body.innerText.slice(0, 300)')}`
    );

    await navTo('Focus');
    await client.eval(`
      const finishBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('Finish'));
      if (!finishBtn) throw new Error('Finish & Log button missing. Body: ' + document.body.innerText.slice(0, 400));
      finishBtn.click();
    `);
    await sleep(250);
    const focusBody = await client.eval(`return document.body.innerText;`);
    assert.ok(focusBody.includes('1 recent'), 'Completed focus block should appear in recent logged sessions');

    if (CAPTURE_SCREENSHOTS) {
      await client.screenshot(path.resolve(process.cwd(), 'public/screenshots/focus.png'));
    }

    // 4. Journal: Split + Read mode markdown checkbox rendering check
    await navTo('Journal');
    await client.eval(`
      const ta = document.querySelector('textarea');
      if (!ta) throw new Error('Journal textarea missing');
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, '# Ship Notes\\n- [x] Build desktop\\n- [ ] Market Mosaic');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await sleep(150);
    await client.eval(`
      const readBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Read');
      if (!readBtn) throw new Error('Journal Read button missing');
      readBtn.click();
    `);
    await sleep(200);
    const journalReadHtml = await client.eval(`return document.querySelector('.prose')?.innerHTML || '';`);
    assert.ok(journalReadHtml.includes('✓') && journalReadHtml.includes('class="flex items-center'), 'Markdown checkbox should render with valid class attr');

    if (CAPTURE_SCREENSHOTS) {
      await client.screenshot(path.resolve(process.cwd(), 'public/screenshots/journal.png'));
    }

    // 5. Visit remaining core views & capture fresh screenshots if requested
    const viewsToVisit = [
      ['Calendar', 'calendar.png'],
      ['Habits', 'habits.png'],
      ['Life Heatmap', 'heatmap.png'],
      ['Today', 'daily-log.png'],
      ['Plan vs Reality', null],
      ['Gym', 'gym.png'],
      ['Academics', null],
      ['Diet & Nutrition', null],
      ['Communication', null],
      ['Reviews', null],
    ];

    for (const [label, shotName] of viewsToVisit) {
      await navTo(label);
      if (CAPTURE_SCREENSHOTS && shotName) {
        await client.screenshot(path.resolve(process.cwd(), 'public/screenshots', shotName));
      }
    }

    // 6. Settings tabs & Dark mode toggle
    await navTo('Settings');
    await client.eval(`
      const syncTab = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('Multi-Device Sync'));
      if (!syncTab) throw new Error('Multi-Device Sync settings tab missing');
      syncTab.click();
    `);
    await sleep(150);
    const syncText = await client.eval(`return document.body.innerText;`);
    assert.ok(syncText.includes('Sync Provider'), 'Sync settings panel should render');

    // Toggle dark theme via header button
    await client.eval(`
      const btn = document.querySelector('button[aria-label="Toggle light or dark theme"]');
      if (!btn) throw new Error('Theme toggle missing');
      btn.click();
    `);
    await sleep(200);
    const isDarkActive = await client.eval(`return document.documentElement.classList.contains('dark');`);
    assert.equal(isDarkActive, true, 'Dark class should be enabled after toggling theme');
    if (CAPTURE_SCREENSHOTS) {
      await client.screenshot(path.resolve(process.cwd(), 'public/screenshots/settings.png'));
    }
    // Switch back to light theme
    await client.eval(`document.querySelector('button[aria-label="Toggle light or dark theme"]').click();`);
    await sleep(150);

    // 7. Global Search (Ctrl+K) quick task creation
    await client.eval(`
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    `);
    await sleep(250);
    const searchOpen = await client.eval(`return Boolean(document.querySelector('input[placeholder*="Search tasks"]'));`);
    assert.equal(searchOpen, true, 'Cmd/Ctrl+K should open GlobalSearchModal');
    await client.eval(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
    await sleep(150);

    // 8. Mobile responsiveness check (390x844)
    await client.setViewport(390, 844, true);
    await navTo('Home');
    await sleep(250);
    const overflow = await client.eval(`return document.documentElement.scrollWidth > window.innerWidth;`);
    assert.equal(overflow, false, 'Mobile viewport should have zero horizontal overflow');

    assert.deepEqual(client.exceptions, [], `Uncaught exceptions: ${client.exceptions.join('; ')}`);
    assert.deepEqual(client.consoleErrors, [], `Console errors: ${client.consoleErrors.join('; ')}`);

    console.log('E2E browser suite passed across desktop (1440x900) and mobile (390x844) with 0 console/runtime errors.');
  } finally {
    if (client) client.close();
    preview.kill('SIGTERM');
    browser.kill('SIGTERM');
    await Promise.all([
      new Promise((resolve) => {
        if (preview.exitCode !== null) return resolve();
        preview.once('exit', resolve);
        setTimeout(resolve, 1000);
      }),
      new Promise((resolve) => {
        if (browser.exitCode !== null) return resolve();
        browser.once('exit', resolve);
        setTimeout(resolve, 1000);
      }),
    ]);
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
