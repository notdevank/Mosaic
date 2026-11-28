import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

function waitForServer(url, timeoutMs = 5000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {}
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`Timed out waiting for ${url}`));
      }
      setTimeout(attempt, 100);
    };
    attempt();
  });
}

test('sync-server persists snapshots across restarts and enforces bearer auth', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-sync-'));
  const syncFile = path.join(tmpDir, 'sync.json');
  const port = 3399;
  const token = 'test-secret-token';
  const serverPath = path.resolve(process.cwd(), 'server/sync-server.cjs');

  const startChild = () =>
    spawn(process.execPath, [serverPath], {
      env: {
        ...process.env,
        PORT: String(port),
        HOST: '127.0.0.1',
        SECRET_TOKEN: token,
        MOSAIC_SYNC_FILE: syncFile,
      },
      stdio: 'pipe',
    });

  let proc = startChild();
  try {
    await waitForServer(`http://127.0.0.1:${port}/health`);

    const health = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
    assert.equal(health.status, 'online');
    assert.equal(health.persisted, true);
    assert.equal(health.hasState, false);

    // Rejects missing auth
    const unauth = await fetch(`http://127.0.0.1:${port}/api/sync`);
    assert.equal(unauth.status, 401);

    // Rejects invalid schema
    const badBody = await fetch(`http://127.0.0.1:${port}/api/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ wrong: true }),
    });
    assert.equal(badBody.status, 400);

    // Accepts valid state snapshot
    const payload = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      client: 'Sync Test',
      data: { state: { tasks: [{ id: 't-1', title: 'Synced task' }] } },
    };
    const postRes = await fetch(`http://127.0.0.1:${port}/api/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    assert.equal(postRes.status, 200);
    const postJson = await postRes.json();
    assert.equal(postJson.success, true);
    assert.equal(postJson.data.state.tasks[0].title, 'Synced task');
  } finally {
    proc.kill('SIGTERM');
    await new Promise((r) => proc.once('exit', r));
  }

  // Restart server and confirm persisted snapshot reloads from disk
  proc = startChild();
  try {
    await waitForServer(`http://127.0.0.1:${port}/health`);
    const health2 = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
    assert.equal(health2.hasState, true);

    const getRes = await fetch(`http://127.0.0.1:${port}/api/sync`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(getRes.status, 200);
    const getJson = await getRes.json();
    assert.equal(getJson.data.state.tasks[0].title, 'Synced task');
  } finally {
    proc.kill('SIGTERM');
    await new Promise((r) => proc.once('exit', r));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
