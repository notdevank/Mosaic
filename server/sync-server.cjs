/**
 * Mosaic Life OS — Standalone Native Node.js Sync Server
 * Zero External Dependencies (Runs with standard Node.js runtime)
 *
 * Launch locally or on a cloud server:
 *   node server/sync-server.cjs
 *
 * Environment variables:
 *   PORT = 3002 (default)
 *   HOST = 0.0.0.0 (default)
 *   SECRET_TOKEN = 'mosaic-secret-key-123' (default)
 *   MOSAIC_SYNC_FILE = path to JSON snapshot file (optional, defaults to .mosaic-sync-store.json next to script; set 'memory' to disable disk persistence)
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const PORT = Number(process.env.PORT || 3002);
const HOST = process.env.HOST || '0.0.0.0';
const SECRET_TOKEN = process.env.SECRET_TOKEN || 'mosaic-secret-key-123';
const SYNC_FILE_ENV = process.env.MOSAIC_SYNC_FILE;
const SYNC_FILE =
  SYNC_FILE_ENV === 'memory'
    ? null
    : SYNC_FILE_ENV || path.join(__dirname, '.mosaic-sync-store.json');

let currentState = null;
let lastSyncTimestamp = new Date().toISOString();

function loadPersistedSnapshot() {
  if (!SYNC_FILE) return;
  try {
    if (fs.existsSync(SYNC_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SYNC_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        currentState = parsed.data ?? null;
        if (parsed.lastSyncTimestamp) {
          lastSyncTimestamp = parsed.lastSyncTimestamp;
        }
      }
    }
  } catch (err) {
    console.warn('[SyncServer] Could not load persisted snapshot:', err.message);
  }
}

function savePersistedSnapshot() {
  if (!SYNC_FILE) return;
  try {
    const tmpPath = `${SYNC_FILE}.tmp`;
    fs.writeFileSync(
      tmpPath,
      JSON.stringify({ lastSyncTimestamp, data: currentState }, null, 2),
      'utf8'
    );
    fs.renameSync(tmpPath, SYNC_FILE);
  } catch (err) {
    console.warn('[SyncServer] Could not persist snapshot:', err.message);
  }
}

loadPersistedSnapshot();

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'online',
        app: 'Mosaic Sync Server',
        lastSyncedAt: lastSyncTimestamp,
        hasState: Boolean(currentState),
        persisted: Boolean(SYNC_FILE),
      })
    );
    return;
  }

  if (req.url === '/api/sync') {
    const authHeader = req.headers['authorization'];
    if (SECRET_TOKEN && authHeader !== `Bearer ${SECRET_TOKEN}`) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized. Invalid secret token.' }));
      return;
    }

    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          if (payload && payload.data) {
            currentState = payload.data;
            lastSyncTimestamp = new Date().toISOString();
            savePersistedSnapshot();
            console.log(
              `[SyncServer] Received state update at ${lastSyncTimestamp} from client: ${payload.client || 'unknown'}`
            );

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                success: true,
                timestamp: lastSyncTimestamp,
                data: currentState,
              })
            );
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({ error: 'Invalid payload schema. Missing data field.' })
            );
          }
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'JSON parse error' }));
        }
      });
    } else if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          success: true,
          timestamp: lastSyncTimestamp,
          data: currentState,
        })
      );
    } else {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log('=======================================================');
    console.log(`Mosaic Sync Server listening on http://${HOST}:${PORT}`);
    console.log(`   HTTP Endpoint : http://localhost:${PORT}/api/sync`);
    console.log(`   Health Check  : http://localhost:${PORT}/health`);
    console.log(`   Persistence   : ${SYNC_FILE || 'in-memory only'}`);
    console.log('=======================================================');
  });
}

module.exports = { server };
