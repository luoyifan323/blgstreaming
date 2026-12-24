const http = require('http');
const fs = require('fs');
const path = require('path');
const { checkAllPlayers, addManualRecord, deleteSession } = require('./bilibili');
const { syncDecemberReplays } = require('./sync_replays');

const PORT = process.env.PORT || 3456;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

let latestSnapshot = null;
let isChecking = false;

async function runCheck() {
  if (isChecking) return latestSnapshot;
  isChecking = true;
  try {
    latestSnapshot = await checkAllPlayers();
    const liveNames = latestSnapshot.players.filter((p) => p.isLive).map((p) => p.name);
    console.log(
      `[${new Date().toLocaleTimeString('zh-CN', { hour12: false })}] Checked BLG rooms | Live (${liveNames.length}): ${liveNames.join(', ') || 'None'}`
    );
    return latestSnapshot;
  } catch (err) {
    console.error('[Check Error]', err.message);
    return latestSnapshot;
  } finally {
    isChecking = false;
  }
}

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache'
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function requestHandler(req, res) {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  // API Routes
  if (pathname === '/api/status' && req.method === 'GET') {
    const force = urlObj.searchParams.get('force') === '1';
    if (!latestSnapshot || force) {
      await runCheck();
    }
    return sendJson(res, 200, latestSnapshot || { error: 'Initializing...' });
  }

  if (pathname === '/api/refresh' && req.method === 'POST') {
    const snap = await runCheck();
    return sendJson(res, 200, snap);
  }

  if (pathname === '/api/sync-replays' && req.method === 'POST') {
    try {
      const summary = await syncDecemberReplays();
      const snap = await runCheck();
      return sendJson(res, 200, { ok: true, summary, snapshot: snap });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/stats/manual' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      addManualRecord(body.playerId, body.durationMinutes, body.title, body.date);
      const snap = await runCheck();
      return sendJson(res, 200, { ok: true, snapshot: snap });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/stats/session' && req.method === 'DELETE') {
    try {
      const playerId = urlObj.searchParams.get('playerId');
      const sessionId = urlObj.searchParams.get('sessionId');
      deleteSession(playerId, sessionId);
      const snap = await runCheck();
      return sendJson(res, 200, { ok: true, snapshot: snap });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Static files
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(PUBLIC_DIR))) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer(requestHandler);

const HOST = process.env.RENDER ? '0.0.0.0' : '0.0.0.0';

server.listen(PORT, HOST, async () => {
  console.log(`BLG Live Space running at http://localhost:${PORT}`);
  await runCheck();
  // Poll every 60 seconds while server is running to track live duration accurately
  setInterval(runCheck, 60 * 1000);
});

// On local Windows, also listen on port 80 so http://blgstreaming.live works without a port number
if (!process.env.RENDER && process.platform === 'win32') {
  const server80 = http.createServer(requestHandler);
  server80.on('error', (err) => {
    console.log(`[Port 80] Skipped (${err.code}): use http://blgstreaming.live:${PORT}`);
  });
  server80.listen(80, '127.0.0.1', () => {
    console.log('BLG Live Space also running at http://blgstreaming.live');
  });
}
