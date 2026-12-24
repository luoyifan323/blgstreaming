const https = require('https');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PLAYERS_PATH = path.join(ROOT, 'players.json');
const REPO_STATS_PATH = path.join(ROOT, 'data', 'stats.json');
const STATS_PATH = process.env.VERCEL ? '/tmp/blg_stats.json' : REPO_STATS_PATH;

function fetchJson(urlPath) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.bilibili.com',
        path: urlPath,
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Referer': 'https://space.bilibili.com/',
          'Cookie': 'buvid3=11111111-2222-3333-4444-555555555555infoc'
        },
        timeout: 10000
      },
      (res) => {
        let chunks = '';
        res.on('data', (c) => (chunks += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(chunks));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('Request timeout')));
    req.end();
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getDateKey(ts) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatHms(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h}h ${m}m ${s}s`;
}

// Parse date from title like "2025年12月20日19点场" or fallback to pubdate
function extractReplayStartMs(archive) {
  const title = archive.title || '';
  // Match patterns like "2025年12月20日19点场" or "12月20日"
  const fullMatch = title.match(/(20\d{2})年(\d{1,2})月(\d{1,2})日(?:(\d{1,2})点)?/);
  if (fullMatch) {
    const [, y, mo, d, h] = fullMatch;
    return new Date(Number(y), Number(mo) - 1, Number(d), Number(h || 20), 0, 0).getTime();
  }
  const pubMs = (archive.pubdate || 0) * 1000;
  const durMs = (archive.duration || 0) * 1000;
  return Math.max(0, pubMs - durMs);
}

async function fetchPlayerSeriesArchives(uid, seriesId, maxPages = 4) {
  const all = [];
  for (let pn = 1; pn <= maxPages; pn++) {
    const res = await fetchJson(
      `/x/series/archives?mid=${uid}&series_id=${seriesId}&only_normal=true&sort=desc&pn=${pn}&ps=50`
    );
    if (res.code !== 0 || !res.data || !res.data.archives) break;
    const list = res.data.archives;
    all.push(...list);
    if (list.length < 50) break;
    await sleep(250);
  }
  return all;
}

async function syncDecemberReplays() {
  const players = JSON.parse(fs.readFileSync(PLAYERS_PATH, 'utf8'));
  let stats = { lastCheckedAt: Date.now(), checkIntervalMinutes: 30, players: {} };
  if (fs.existsSync(STATS_PATH)) {
    try {
      stats = JSON.parse(fs.readFileSync(STATS_PATH, 'utf8'));
    } catch (_) {}
  }
  if (!stats.players) stats.players = {};

  // First fetch archives for all 4 players to determine the latest December year present
  const archivesByPlayer = {};
  let latestDecYear = null;

  for (const p of players) {
    if (!p.seriesId) continue;
    const arcs = await fetchPlayerSeriesArchives(p.uid, p.seriesId, 4);
    archivesByPlayer[p.id] = arcs;
    for (const a of arcs) {
      const startMs = extractReplayStartMs(a);
      const d = new Date(startMs);
      if (d.getMonth() === 11) {
        if (!latestDecYear || d.getFullYear() > latestDecYear) {
          latestDecYear = d.getFullYear();
        }
      }
    }
    await sleep(250);
  }

  const targetYear = latestDecYear || new Date().getFullYear();
  const summary = { targetYear, targetMonth: 12, players: {} };

  for (const p of players) {
    const arcs = archivesByPlayer[p.id] || [];
    const decArcs = arcs.filter((a) => {
      const startMs = extractReplayStartMs(a);
      const d = new Date(startMs);
      return d.getFullYear() === targetYear && d.getMonth() === 11;
    });

    const pStat = stats.players[p.id] || {
      totalSeconds: 0,
      sessionCount: 0,
      activeSession: null,
      lastLiveAt: null,
      lastTitle: '',
      dailySeconds: {},
      sessions: []
    };

    // Keep any non-replay sessions (live auto-tracked or manual), replace replay sessions cleanly
    const existingNonReplay = (pStat.sessions || []).filter((s) => !String(s.id).startsWith('replay_'));

    const replaySessions = decArcs.map((a) => {
      const dur = Number(a.duration || 0);
      const startMs = extractReplayStartMs(a);
      const endMs = startMs + dur * 1000;
      return {
        id: `replay_${a.bvid}`,
        bvid: a.bvid,
        url: `https://www.bilibili.com/video/${a.bvid}`,
        startTimeMs: startMs,
        endTimeMs: endMs,
        durationSeconds: dur,
        title: a.title || '直播回放',
        manual: false,
        source: 'replay'
      };
    });

    const mergedSessions = [...replaySessions, ...existingNonReplay].sort(
      (a, b) => b.startTimeMs - a.startTimeMs
    );

    // Recalculate totals & dailySeconds cleanly from mergedSessions
    let totalSeconds = 0;
    const dailySeconds = {};
    let lastLiveAt = pStat.lastLiveAt || null;

    for (const s of mergedSessions) {
      totalSeconds += s.durationSeconds || 0;
      const key = getDateKey(s.startTimeMs);
      dailySeconds[key] = (dailySeconds[key] || 0) + (s.durationSeconds || 0);
      if (!lastLiveAt || s.endTimeMs > lastLiveAt) {
        lastLiveAt = s.endTimeMs;
      }
    }

    pStat.sessions = mergedSessions.slice(0, 100);
    pStat.totalSeconds = totalSeconds;
    pStat.sessionCount = mergedSessions.length;
    pStat.dailySeconds = dailySeconds;
    pStat.lastLiveAt = lastLiveAt;
    stats.players[p.id] = pStat;

    const decSeconds = replaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    summary.players[p.id] = {
      name: p.name,
      animalName: p.animalName,
      seriesId: p.seriesId,
      decReplayCount: replaySessions.length,
      decTotalSeconds: decSeconds,
      decFormatted: formatHms(decSeconds),
      decHours: Number((decSeconds / 3600).toFixed(2)),
      sampleTitles: replaySessions.slice(0, 3).map((s) => `${getDateKey(s.startTimeMs)} | ${formatHms(s.durationSeconds)} | ${s.title}`)
    };
  }

  stats.replaySyncedAt = Date.now();
  stats.replayTargetYear = targetYear;
  fs.mkdirSync(path.dirname(STATS_PATH), { recursive: true });
  fs.writeFileSync(STATS_PATH, JSON.stringify(stats, null, 2), 'utf8');

  return summary;
}

if (require.main === module) {
  syncDecemberReplays()
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { syncDecemberReplays };
