const https = require('https');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PLAYERS_PATH = path.join(ROOT, 'players.json');
const REPO_STATS_PATH = path.join(ROOT, 'data', 'stats.json');
const STATS_PATH = process.env.VERCEL ? '/tmp/blg_stats.json' : REPO_STATS_PATH;

function loadPlayers() {
  return JSON.parse(fs.readFileSync(PLAYERS_PATH, 'utf8'));
}

function getDateKey(ts) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createEmptyPlayerStat() {
  return {
    totalSeconds: 0,
    sessionCount: 0,
    activeSession: null,
    lastLiveAt: null,
    lastTitle: '',
    dailySeconds: {},
    sessions: []
  };
}

function loadStats() {
  const players = loadPlayers();
  let stats = { lastCheckedAt: null, checkIntervalMinutes: 30, players: {} };
  const readPath = fs.existsSync(STATS_PATH) ? STATS_PATH : REPO_STATS_PATH;
  if (fs.existsSync(readPath)) {
    try {
      stats = JSON.parse(fs.readFileSync(readPath, 'utf8'));
    } catch (e) {
      stats = { lastCheckedAt: null, checkIntervalMinutes: 30, players: {} };
    }
  }
  if (!stats.players) stats.players = {};
  for (const p of players) {
    if (!stats.players[p.id]) {
      stats.players[p.id] = createEmptyPlayerStat();
    }
  }
  return stats;
}

function saveStats(stats) {
  fs.mkdirSync(path.dirname(STATS_PATH), { recursive: true });
  fs.writeFileSync(STATS_PATH, JSON.stringify(stats, null, 2), 'utf8');
}

function fetchBilibiliStatusByUids(uids) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ uids });
    const req = https.request(
      {
        hostname: 'api.live.bilibili.com',
        path: '/room/v1/Room/get_status_info_by_uids',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Referer': 'https://live.bilibili.com/'
        },
        timeout: 10000
      },
      (res) => {
        let chunks = '';
        res.on('data', (chunk) => (chunks += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(chunks);
            if (parsed.code !== 0) {
              return reject(new Error(`Bilibili API error: ${parsed.code} ${parsed.message}`));
            }
            resolve(parsed.data || {});
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Bilibili API request timeout'));
    });
    req.write(body);
    req.end();
  });
}

function addDurationToDaily(dailyMap, startMs, endMs) {
  if (!dailyMap) return;
  let cursor = startMs;
  while (cursor < endMs) {
    const d = new Date(cursor);
    const nextDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const segEnd = Math.min(endMs, nextDay);
    const secs = Math.max(0, Math.floor((segEnd - cursor) / 1000));
    const key = getDateKey(cursor);
    dailyMap[key] = (dailyMap[key] || 0) + secs;
    cursor = segEnd;
  }
}

function finalizeSession(pStat, endMs) {
  if (!pStat.activeSession) return;
  const s = pStat.activeSession;
  const effectiveEnd = Math.max(s.startTimeMs, endMs || s.lastSeenMs || Date.now());
  const durationSeconds = Math.max(0, Math.floor((effectiveEnd - s.startTimeMs) / 1000));
  pStat.totalSeconds += durationSeconds;
  addDurationToDaily(pStat.dailySeconds, s.startTimeMs, effectiveEnd);
  pStat.sessions.unshift({
    id: `sess_${s.startTimeMs}`,
    startTimeMs: s.startTimeMs,
    endTimeMs: effectiveEnd,
    durationSeconds,
    title: s.title || '无标题直播',
    manual: false
  });
  if (pStat.sessions.length > 50) {
    pStat.sessions = pStat.sessions.slice(0, 50);
  }
  pStat.lastLiveAt = effectiveEnd;
  pStat.activeSession = null;
}

async function checkAllPlayers() {
  const players = loadPlayers();
  const stats = loadStats();
  const now = Date.now();
  const uids = players.map((p) => p.uid);

  let rawMap = {};
  let apiError = null;
  try {
    rawMap = await fetchBilibiliStatusByUids(uids);
  } catch (err) {
    apiError = err.message;
  }

  const results = [];
  const newlyLive = [];

  for (const player of players) {
    const info = rawMap[String(player.uid)] || null;
    const pStat = stats.players[player.id] || createEmptyPlayerStat();
    stats.players[player.id] = pStat;

    const liveStatus = info ? Number(info.live_status) : (pStat.activeSession ? 1 : 0);
    const isLive = liveStatus === 1;
    const roomId = (info && info.room_id) ? info.room_id : player.roomId;
    const title = (info && info.title) ? info.title : (pStat.lastTitle || '休息中');
    const cover = (info && (info.cover_from_user || info.keyframe)) ? (info.cover_from_user || info.keyframe) : '';
    const face = (info && info.face) ? info.face : '';
    const online = (info && info.online) ? Number(info.online) : 0;
    const areaName = (info && info.area_v2_name) ? info.area_v2_name : '无畏契约';
    const liveTimeSec = (info && info.live_time) ? Number(info.live_time) : 0;

    if (info) {
      if (isLive) {
        const startMs = liveTimeSec > 0 ? liveTimeSec * 1000 : now;
        if (!pStat.activeSession) {
          pStat.activeSession = {
            startTimeMs: startMs,
            lastSeenMs: now,
            title,
            roomId
          };
          pStat.sessionCount += 1;
          newlyLive.push({
            id: player.id,
            name: player.name,
            animalName: player.animalName,
            roomId,
            title,
            startTimeMs: startMs
          });
        } else {
          // If Bilibili reports a brand new live_time (> 2 min diff), finalize old and start new
          if (liveTimeSec > 0 && Math.abs(pStat.activeSession.startTimeMs - startMs) > 120000) {
            finalizeSession(pStat, pStat.activeSession.lastSeenMs);
            pStat.activeSession = {
              startTimeMs: startMs,
              lastSeenMs: now,
              title,
              roomId
            };
            pStat.sessionCount += 1;
            newlyLive.push({
              id: player.id,
              name: player.name,
              animalName: player.animalName,
              roomId,
              title,
              startTimeMs: startMs
            });
          } else {
            pStat.activeSession.lastSeenMs = now;
            pStat.activeSession.title = title;
          }
        }
        pStat.lastTitle = title;
        pStat.lastLiveAt = now;
      } else {
        if (pStat.activeSession) {
          finalizeSession(pStat, now);
        }
        if (title) pStat.lastTitle = title;
      }
    }

    const currentSessionSeconds = pStat.activeSession
      ? Math.max(0, Math.floor((now - pStat.activeSession.startTimeMs) / 1000))
      : 0;

    // Build dailySeconds including ongoing session
    const mergedDaily = { ...(pStat.dailySeconds || {}) };
    if (pStat.activeSession) {
      addDurationToDaily(mergedDaily, pStat.activeSession.startTimeMs, now);
    }

    results.push({
      ...player,
      roomId,
      liveStatus,
      isLive,
      title,
      cover,
      face,
      online,
      areaName,
      liveUrl: `https://live.bilibili.com/${roomId}`,
      embedPlayerUrl: `https://www.bilibili.com/blackboard/live/live-activity-player.html?cid=${roomId}&quality=0`,
      embedLiteUrl: `https://live.bilibili.com/blanc/${roomId}?liteVersion=true`,
      stats: {
        totalSeconds: pStat.totalSeconds + currentSessionSeconds,
        storedSeconds: pStat.totalSeconds,
        currentSessionSeconds,
        sessionCount: pStat.sessionCount,
        activeSessionStartMs: pStat.activeSession ? pStat.activeSession.startTimeMs : null,
        lastLiveAt: pStat.lastLiveAt,
        dailySeconds: mergedDaily,
        sessions: pStat.sessions.slice(0, 20)
      }
    });
  }

  stats.lastCheckedAt = now;
  saveStats(stats);

  return {
    checkedAt: now,
    apiError,
    liveCount: results.filter((r) => r.isLive).length,
    newlyLive,
    players: results
  };
}

function addManualRecord(playerId, durationMinutes, title, dateStr) {
  const stats = loadStats();
  if (!stats.players[playerId]) {
    throw new Error(`Unknown player: ${playerId}`);
  }
  const mins = Number(durationMinutes);
  if (!Number.isFinite(mins) || mins <= 0 || mins > 1440) {
    throw new Error('时长必须在 1 到 1440 分钟之间');
  }
  const secs = Math.round(mins * 60);
  const endMs = dateStr ? new Date(`${dateStr}T22:00:00`).getTime() : Date.now();
  const startMs = endMs - secs * 1000;
  const pStat = stats.players[playerId];
  pStat.totalSeconds += secs;
  pStat.sessionCount += 1;
  addDurationToDaily(pStat.dailySeconds, startMs, endMs);
  pStat.sessions.unshift({
    id: `manual_${Date.now()}`,
    startTimeMs: startMs,
    endTimeMs: endMs,
    durationSeconds: secs,
    title: title || '手动补录直播',
    manual: true
  });
  if (!pStat.lastLiveAt || endMs > pStat.lastLiveAt) {
    pStat.lastLiveAt = endMs;
  }
  saveStats(stats);
  return stats;
}

function deleteSession(playerId, sessionId) {
  const stats = loadStats();
  const pStat = stats.players[playerId];
  if (!pStat) throw new Error(`Unknown player: ${playerId}`);
  const idx = pStat.sessions.findIndex((s) => s.id === sessionId);
  if (idx === -1) throw new Error('未找到该记录');
  const [removed] = pStat.sessions.splice(idx, 1);
  pStat.totalSeconds = Math.max(0, pStat.totalSeconds - (removed.durationSeconds || 0));
  pStat.sessionCount = Math.max(0, pStat.sessionCount - 1);
  // Rebuild dailySeconds from remaining sessions
  pStat.dailySeconds = {};
  for (const s of pStat.sessions) {
    addDurationToDaily(pStat.dailySeconds, s.startTimeMs, s.endTimeMs);
  }
  saveStats(stats);
  return stats;
}

module.exports = {
  loadPlayers,
  loadStats,
  checkAllPlayers,
  addManualRecord,
  deleteSession
};
