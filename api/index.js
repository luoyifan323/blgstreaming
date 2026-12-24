const { checkAllPlayers, addManualRecord, deleteSession } = require('../bilibili');
const { syncDecemberReplays } = require('../sync_replays');

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const urlObj = new URL(req.url, 'https://blgstreaming.vercel.app');
  const pathname = urlObj.pathname;

  try {
    if (pathname === '/api/status' && req.method === 'GET') {
      const snap = await checkAllPlayers();
      return res.status(200).json(snap);
    }

    if (pathname === '/api/refresh' && req.method === 'POST') {
      const snap = await checkAllPlayers();
      return res.status(200).json(snap);
    }

    if (pathname === '/api/sync-replays' && req.method === 'POST') {
      const summary = await syncDecemberReplays();
      const snap = await checkAllPlayers();
      return res.status(200).json({ ok: true, summary, snapshot: snap });
    }

    if (pathname === '/api/stats/manual' && req.method === 'POST') {
      const body = await readJsonBody(req);
      addManualRecord(body.playerId, body.durationMinutes, body.title, body.date);
      const snap = await checkAllPlayers();
      return res.status(200).json({ ok: true, snapshot: snap });
    }

    if (pathname === '/api/stats/session' && req.method === 'DELETE') {
      const playerId = urlObj.searchParams.get('playerId');
      const sessionId = urlObj.searchParams.get('sessionId');
      deleteSession(playerId, sessionId);
      const snap = await checkAllPlayers();
      return res.status(200).json({ ok: true, snapshot: snap });
    }

    return res.status(404).json({ error: 'Not Found' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
