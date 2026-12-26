const state = {
  snapshot: null,
  activeTab: 'watch',
  simMode: 'real', // 'real' | '1' | '2' | '3' | '4' | '5' | '6'
  pinnedIds: new Set(),
  hiddenLiveIds: new Set(), // live players the user chose to hide
  audioPlayerId: null, // null = all muted (default); playerId = only this room unmuted
  playerMode: 'activity', // 'activity' | 'lite'
  twoScreenVariant: 'side', // 'side' | 'stacked'
  threeScreenVariant: 'balanced', // 'balanced' | 'focus' | 'triple'
  expandedId: null,
  chartRange: 'dec', // 'dec' | 'all' | '7d'
  historyFilter: 'all',
  notifyEnabled: false,
  prevLiveIds: new Set(),
  renderedStreamKey: ''
};

// Helpers
function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function formatDurationShort(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function getLast7DaysKeys() {
  const keys = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    keys.push(`${y}-${m}-${day}`);
  }
  return keys;
}

function get7DaySeconds(player) {
  const keys = getLast7DaysKeys();
  const daily = (player.stats && player.stats.dailySeconds) || {};
  return keys.reduce((acc, k) => acc + (daily[k] || 0), 0);
}

function getDecemberSeconds(player) {
  const daily = (player.stats && player.stats.dailySeconds) || {};
  return Object.entries(daily)
    .filter(([k]) => /-12-/.test(k))
    .reduce((acc, [, v]) => acc + (v || 0), 0);
}

function showToast(message, avatar = '') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${avatar ? `<img src="${avatar}" alt="" />` : ''}<div>${message}</div>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    el.style.transition = 'all 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 4500);
}

function sendDesktopNotify(player) {
  if (!state.notifyEnabled || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(`BLG ${player.name} (${player.animalName}) 开播啦！`, {
      body: player.title || '点击进入直播间观看',
      icon: player.avatar
    });
  }
}

function getEmbedUrl(player, isUnmuted) {
  if (state.playerMode === 'activity') {
    const muteQuery = isUnmuted ? '&mute=0' : '&mute=1';
    return `https://www.bilibili.com/blackboard/live/live-activity-player.html?cid=${player.roomId}&quality=0${muteQuery}&rnd=${Date.now()}`;
  }
  return `https://live.bilibili.com/blanc/${player.roomId}?liteVersion=true${isUnmuted ? '' : '&mute=1'}`;
}

// Compute which streams should currently be displayed
function getDisplayedPlayers() {
  if (!state.snapshot || !state.snapshot.players) return [];
  const all = state.snapshot.players;

  if (state.simMode !== 'real') {
    const count = Number(state.simMode);
    return all.slice(0, count).map((p) => ({ ...p, _simulated: !p.isLive }));
  }

  return all.filter((p) => (p.isLive && !state.hiddenLiveIds.has(p.id)) || state.pinnedIds.has(p.id));
}

function togglePlayerDisplay(id) {
  if (!state.snapshot) return;
  const player = state.snapshot.players.find((p) => p.id === id);
  if (!player) return;

  state.simMode = 'real';
  updateSimButtons();

  if (player.isLive) {
    if (state.hiddenLiveIds.has(id)) {
      state.hiddenLiveIds.delete(id);
    } else {
      state.hiddenLiveIds.add(id);
      if (state.audioPlayerId === id) {
        state.audioPlayerId = null;
      }
    }
  } else {
    if (state.pinnedIds.has(id)) {
      state.pinnedIds.delete(id);
      if (state.audioPlayerId === id) {
        state.audioPlayerId = null;
      }
    } else {
      state.pinnedIds.add(id);
    }
  }
  renderAll(true);
}

function setAudioFocus(playerId) {
  const prevId = state.audioPlayerId;
  const nextId = prevId === playerId ? null : playerId;
  state.audioPlayerId = nextId;

  // Update only affected iframes without rebuilding untouched streams
  const wrapper = document.getElementById('stageWrapper');
  const affected = new Set([prevId, nextId].filter(Boolean));
  if (state.snapshot && wrapper) {
    for (const pid of affected) {
      const p = state.snapshot.players.find((x) => x.id === pid);
      const iframe = wrapper.querySelector(`[data-iframe="${pid}"]`);
      const tile = wrapper.querySelector(`.stream-tile[data-id="${pid}"]`);
      const audioBtn = wrapper.querySelector(`[data-audio="${pid}"]`);
      const unmuted = nextId === pid;
      if (p && iframe) {
        iframe.src = getEmbedUrl(p, unmuted);
      }
      if (tile) {
        tile.classList.toggle('has-audio', unmuted);
      }
      if (audioBtn) {
        audioBtn.classList.toggle('is-unmuted', unmuted);
        audioBtn.innerHTML = unmuted ? '🔊 有声' : '🔇 静音';
        audioBtn.title = unmuted ? '点击静音' : '点击开启此直播间声音（其他自动静音）';
      }
    }
  }

  renderSubbar();
  if (nextId && state.snapshot) {
    const p = state.snapshot.players.find((x) => x.id === nextId);
    showToast(`🔊 已切换 <strong>${p ? p.name : nextId}</strong> 为主声道（其他画面已静音；若浏览器拦截自动开声，轻点画面内喇叭即可）`, p ? p.avatar : '');
  } else {
    showToast('🔇 已全部静音');
  }
}

function renderTopRoster() {
  const el = document.getElementById('rosterPills');
  if (!state.snapshot) return;
  const players = state.snapshot.players;
  const liveCount = players.filter((p) => p.isLive).length;

  const badge = document.getElementById('liveCountBadge');
  badge.textContent = `${liveCount}/${players.length}`;
  badge.classList.toggle('has-live', liveCount > 0);

  el.innerHTML = players
    .map((p) => {
      const isShown = (p.isLive && !state.hiddenLiveIds.has(p.id)) || state.pinnedIds.has(p.id);
      const isHiddenLive = p.isLive && state.hiddenLiveIds.has(p.id);
      const cls = [
        'roster-pill',
        p.isLive ? 'is-live' : '',
        isShown ? 'is-pinned' : '',
        isHiddenLive ? 'is-muted-hide' : ''
      ]
        .filter(Boolean)
        .join(' ');
      const tip = p.isLive
        ? isHiddenLive
          ? `${p.name} 正在直播（已隐藏，点击重新加入画面）`
          : `${p.name} 正在直播（显示中，点击可隐藏此画面）`
        : `${p.name} 未开播，点击可强制打开预览`;
      return `
        <button class="${cls}" data-pin="${p.id}" title="${tip}">
          <img src="${p.avatar}" alt="${p.name}" />
          <span>${p.name}</span>
          <span class="pill-dot"></span>
        </button>
      `;
    })
    .join('');

  el.querySelectorAll('[data-pin]').forEach((btn) => {
    btn.addEventListener('click', () => togglePlayerDisplay(btn.dataset.pin));
  });
}

function renderSubbar() {
  if (!state.snapshot) return;
  const livePlayers = state.snapshot.players.filter((p) => p.isLive);
  const dot = document.getElementById('globalStatusDot');
  const summary = document.getElementById('statusSummary');
  const lastChecked = document.getElementById('lastCheckedText');
  const layoutControls = document.getElementById('layoutControls');

  dot.classList.toggle('live', livePlayers.length > 0);
  if (livePlayers.length > 0) {
    summary.textContent = `当前 ${livePlayers.length} 人正在直播：${livePlayers.map((p) => p.name).join('、')}`;
  } else if (state.simMode !== 'real') {
    summary.textContent = `布局预览模式（模拟 ${state.simMode} 人开播） · 真实状态：当前无人开播`;
  } else {
    summary.textContent = `当前 ${state.snapshot.players.length} 位选手均未开播（待机中）`;
  }

  lastChecked.textContent = `上次检查: ${new Date(state.snapshot.checkedAt).toLocaleTimeString('zh-CN', { hour12: false })}`;

  const displayed = getDisplayedPlayers();
  const controlsParts = [];

  // Quick live-player selector bar when 1+ players are live
  if (livePlayers.length > 0 && state.simMode === 'real') {
    const chips = livePlayers
      .map((p) => {
        const active = !state.hiddenLiveIds.has(p.id);
        return `<button class="live-select-chip ${active ? 'active' : ''}" data-toggle-live="${p.id}" title="${active ? '点击隐藏' : '点击显示'}">${active ? '✓' : '+'} ${p.name}</button>`;
      })
      .join('');
    controlsParts.push(`<span class="ctrl-label">选看:</span>${chips}`);
    if (state.hiddenLiveIds.size > 0) {
      controlsParts.push(`<button class="layout-chip" data-show-all-live="1">全选直播</button>`);
    }
  }

  // Global audio status / mute-all button when streams are open
  if (displayed.length > 0) {
    const audioPlayer = state.audioPlayerId
      ? state.snapshot.players.find((p) => p.id === state.audioPlayerId)
      : null;
    if (audioPlayer) {
      controlsParts.push(
        `<button class="layout-chip audio-active-chip" data-mute-all="1" title="点击全部静音">🔊 ${audioPlayer.name} · 全部静音</button>`
      );
    } else {
      controlsParts.push(`<span class="audio-muted-hint">🔇 默认静音（点画面 🔇 开启单路声音）</span>`);
    }
  }

  if (displayed.length === 2) {
    controlsParts.push(`
      <button class="layout-chip ${state.twoScreenVariant === 'side' ? 'active' : ''}" data-two="side">左右双屏</button>
      <button class="layout-chip ${state.twoScreenVariant === 'stacked' ? 'active' : ''}" data-two="stacked">上下双屏</button>
    `);
  } else if (displayed.length === 3) {
    controlsParts.push(`
      <button class="layout-chip ${state.threeScreenVariant === 'balanced' ? 'active' : ''}" data-three="balanced">上2下1</button>
      <button class="layout-chip ${state.threeScreenVariant === 'focus' ? 'active' : ''}" data-three="focus">1大2小</button>
      <button class="layout-chip ${state.threeScreenVariant === 'triple' ? 'active' : ''}" data-three="triple">三列并排</button>
    `);
  }

  layoutControls.innerHTML = controlsParts.join('');

  layoutControls.querySelectorAll('[data-toggle-live]').forEach((b) =>
    b.addEventListener('click', () => togglePlayerDisplay(b.dataset.toggleLive))
  );
  layoutControls.querySelectorAll('[data-show-all-live]').forEach((b) =>
    b.addEventListener('click', () => {
      state.hiddenLiveIds.clear();
      renderAll(true);
    })
  );
  layoutControls.querySelectorAll('[data-mute-all]').forEach((b) =>
    b.addEventListener('click', () => setAudioFocus(null))
  );
  layoutControls.querySelectorAll('[data-two]').forEach((b) =>
    b.addEventListener('click', () => {
      state.twoScreenVariant = b.dataset.two;
      applyGridClasses();
      renderSubbar();
    })
  );
  layoutControls.querySelectorAll('[data-three]').forEach((b) =>
    b.addEventListener('click', () => {
      state.threeScreenVariant = b.dataset.three;
      applyGridClasses();
      renderSubbar();
    })
  );
}

function applyGridClasses() {
  const grid = document.getElementById('streamGrid');
  if (!grid) return;
  const count = Number(grid.dataset.count || 0);
  grid.className = `stream-grid layout-${count}`;
  if (count === 2 && state.twoScreenVariant === 'stacked') {
    grid.classList.add('stacked');
  }
  if (count === 3 && state.threeScreenVariant === 'focus') {
    grid.classList.add('focus-mode');
  }
  if (count === 3 && state.threeScreenVariant === 'triple') {
    grid.classList.add('triple-col');
  }
  if (state.expandedId) {
    grid.classList.add('has-expanded');
    grid.querySelectorAll('.stream-tile').forEach((tile) => {
      tile.classList.toggle('is-expanded', tile.dataset.id === state.expandedId);
    });
  } else {
    grid.querySelectorAll('.stream-tile').forEach((t) => t.classList.remove('is-expanded'));
  }
}

function renderWatchStage(forceRebuild = false) {
  const wrapper = document.getElementById('stageWrapper');
  if (!state.snapshot) return;

  const displayed = getDisplayedPlayers();
  const streamKey = `${displayed.map((p) => `${p.id}:${p.isLive}:${p._simulated ? 1 : 0}`).join('|')}|mode:${state.playerMode}`;

  if (!forceRebuild && streamKey === state.renderedStreamKey) {
    // Only update live timers & titles without reloading iframes
    displayed.forEach((p) => {
      const titleEl = wrapper.querySelector(`[data-title-id="${p.id}"]`);
      if (titleEl) titleEl.textContent = p.title || '直播中';
    });
    return;
  }

  state.renderedStreamKey = streamKey;
  state.expandedId = null;

  if (displayed.length === 0) {
    wrapper.innerHTML = `
      <div class="standby-lounge">
        <div class="standby-header">
          <h2>🐾 BLG 动物园待机厅</h2>
          <p>当前 ${state.snapshot.players.length} 位选手都在休息中 · 任意选手开播将自动按 1全屏 / 2双屏 / 3三屏 / 4宫格 / 5-6多屏 智能展开</p>
        </div>
        <div class="standby-grid">
          ${state.snapshot.players
            .map(
              (p) => `
            <div class="standby-card">
              <div class="standby-avatar-wrap">
                <img src="${p.avatar}" alt="${p.name}" />
              </div>
              <div class="standby-name">${p.name}</div>
              <div class="standby-animal">${p.animalName} · 房间 ${p.roomId}</div>
              <div class="standby-title" title="${p.title}">${p.title || '暂无标题'}</div>
              <div class="standby-actions">
                <button class="btn-mini" data-open-pin="${p.id}">打开画面</button>
                <a class="btn-mini" href="${p.liveUrl}" target="_blank" rel="noopener">去B站 ↗</a>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="standby-footer">
          <button class="btn-demo" data-demo="1">预览 1人全屏</button>
          <button class="btn-demo" data-demo="2">预览 2人双屏</button>
          <button class="btn-demo" data-demo="3">预览 3人三屏</button>
          <button class="btn-demo" data-demo="4">预览 4人四宫格</button>
          <button class="btn-demo" data-demo="6">预览 6人六宫格</button>
        </div>
      </div>
    `;

    wrapper.querySelectorAll('[data-open-pin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pinnedIds.add(btn.dataset.openPin);
        renderAll(true);
      });
    });
    wrapper.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.simMode = btn.dataset.demo;
        updateSimButtons();
        renderAll(true);
      });
    });
    return;
  }

  wrapper.innerHTML = `
    <div class="stream-grid layout-${displayed.length}" id="streamGrid" data-count="${displayed.length}">
      ${displayed
        .map((p) => {
          const isUnmuted = state.audioPlayerId === p.id;
          const iframeUrl = getEmbedUrl(p, isUnmuted);
          return `
            <div class="stream-tile ${p.isLive ? 'is-live-tile' : ''} ${isUnmuted ? 'has-audio' : ''}" data-id="${p.id}">
              <div class="tile-header">
                <div class="tile-info">
                  <img class="tile-avatar" src="${p.avatar}" alt="${p.name}" />
                  <span class="tile-name">${p.name}</span>
                  <span class="tile-badge ${p.isLive ? 'live' : 'sim'}">${p.isLive ? 'LIVE' : '预览'}</span>
                  <span class="tile-title" data-title-id="${p.id}" title="${p.title}">${p.title || ''}</span>
                </div>
                <div class="tile-controls">
                  ${p.isLive ? `<span class="tile-timer" data-live-timer="${p.id}">${formatClock(p.stats.currentSessionSeconds)}</span>` : ''}
                  <button class="tile-btn audio-btn ${isUnmuted ? 'is-unmuted' : ''}" data-audio="${p.id}" title="${isUnmuted ? '点击静音' : '点击开启此直播间声音（其他自动静音）'}">${isUnmuted ? '🔊 有声' : '🔇 静音'}</button>
                  ${displayed.length > 1 ? `<button class="tile-btn" data-expand="${p.id}" title="放大单看 / 还原多屏">⛶</button>` : ''}
                  <button class="tile-btn" data-reload="${p.id}" title="重载该直播间">↻</button>
                  <a class="tile-btn" href="${p.liveUrl}" target="_blank" rel="noopener" title="在B站新标签页打开">B站 ↗</a>
                  ${state.simMode === 'real' ? `<button class="tile-btn" data-hide-tile="${p.id}" title="暂时隐藏该直播间（可随时在上方重新勾选）">✕</button>` : ''}
                </div>
              </div>
              <div class="tile-player">
                <iframe
                  data-iframe="${p.id}"
                  src="${iframeUrl}"
                  allowfullscreen="true"
                  allow="autoplay *; fullscreen *; encrypted-media *"
                  referrerpolicy="no-referrer"
                ></iframe>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  applyGridClasses();

  wrapper.querySelectorAll('[data-audio]').forEach((btn) => {
    btn.addEventListener('click', () => setAudioFocus(btn.dataset.audio));
  });

  wrapper.querySelectorAll('[data-expand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.expand;
      state.expandedId = state.expandedId === id ? null : id;
      applyGridClasses();
    });
  });

  wrapper.querySelectorAll('[data-reload]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iframe = wrapper.querySelector(`[data-iframe="${btn.dataset.reload}"]`);
      if (iframe) iframe.src = iframe.src;
    });
  });

  wrapper.querySelectorAll('[data-hide-tile]').forEach((btn) => {
    btn.addEventListener('click', () => togglePlayerDisplay(btn.dataset.hideTile));
  });
}

// ==================== STATS RENDERING ====================
function renderStatsPage() {
  if (!state.snapshot) return;
  const players = state.snapshot.players;
  const todayKey = getLast7DaysKeys()[6];

  const todaySec = players.reduce((s, p) => s + ((p.stats.dailySeconds && p.stats.dailySeconds[todayKey]) || 0), 0);
  document.getElementById('statTodayTotal').textContent = formatDurationShort(todaySec);

  // MVP (by December total)
  const sortedByDec = [...players].sort((a, b) => getDecemberSeconds(b) - getDecemberSeconds(a));
  const mvp = sortedByDec[0];
  const mvpSec = mvp ? getDecemberSeconds(mvp) : 0;
  const mvpBox = document.getElementById('statMvpBox');
  if (mvp && mvpSec > 0) {
    mvpBox.innerHTML = `
      <img src="${mvp.avatar}" alt="${mvp.name}" />
      <div>
        <div style="font-size:17px;font-weight:800;">${mvp.name} · ${mvp.animalName}</div>
        <div style="font-size:12px;color:var(--blg-pink-deep);font-weight:700;">12月累计 ${formatDurationShort(mvpSec)}</div>
      </div>
    `;
  } else {
    mvpBox.innerHTML = `<span style="font-size:15px;color:var(--text-muted);">等待首位开播选手 🐾</span>`;
  }

  // Mascot Bar Chart
  const chartData = players.map((p) => ({
    player: p,
    seconds:
      state.chartRange === 'dec'
        ? getDecemberSeconds(p)
        : state.chartRange === '7d'
        ? get7DaySeconds(p)
        : p.stats.totalSeconds
  }));
  const maxSec = Math.max(...chartData.map((d) => d.seconds), 1);
  const rankOrder = [...chartData].sort((a, b) => b.seconds - a.seconds).map((d) => d.player.id);
  const rankIcons = ['👑', '🥈', '🥉', '🐾', '🐾', '🐾'];

  const chartEl = document.getElementById('mascotChart');
  chartEl.innerHTML = chartData
    .map(({ player: p, seconds }) => {
      const pct = seconds > 0 ? Math.max(14, Math.round((seconds / maxSec) * 100)) : 12;
      const barPx = Math.round((pct / 100) * 145);
      const rankIdx = rankOrder.indexOf(p.id);
      const crown = seconds > 0 ? rankIcons[rankIdx] : '💤';
      return `
        <div class="chart-col" style="--col-accent:${p.accentColor};--col-soft:${p.accentSoft};">
          <div class="chart-mascot-head">
            <span class="rank-crown">${crown}</span>
            <img class="chart-mascot-img" src="${p.avatar}" alt="${p.name}" />
            <span class="chart-duration-pill">${formatDurationShort(seconds)}</span>
          </div>
          <div class="chart-bar-track" style="height:${barPx}px;"></div>
          <div class="chart-col-label">
            <div class="chart-col-name">${p.name}</div>
            <div class="chart-col-animal">${p.animalName}</div>
          </div>
        </div>
      `;
    })
    .join('');

  // 4 Mascot Cards
  const last7Keys = getLast7DaysKeys();
  const cardsEl = document.getElementById('mascotCardsGrid');
  cardsEl.innerHTML = players
    .map((p) => {
      const daily = p.stats.dailySeconds || {};
      const dayVals = last7Keys.map((k) => daily[k] || 0);
      const dayMax = Math.max(...dayVals, 1);
      return `
        <div class="mascot-card ${p.isLive ? 'is-live' : ''}">
          <div class="mascot-card-banner">
            <img src="${p.avatar}" alt="${p.name}" />
            <span class="banner-status ${p.isLive ? 'live' : ''}">${p.isLive ? '🔴 直播中' : '💤 休息中'}</span>
            <span class="banner-animal-tag">${p.animalName}</span>
          </div>
          <div class="mascot-card-body">
            <div class="mascot-title-row">
              <h3>${p.name}</h3>
              <span class="mascot-realname">${p.realName}</span>
            </div>
            <div class="stat-kv-grid">
              <div class="stat-kv">
                <span>12月直播时长</span>
                <strong>${formatDurationShort(getDecemberSeconds(p))}</strong>
              </div>
              <div class="stat-kv">
                <span>本次直播</span>
                <strong data-card-timer="${p.id}">${p.isLive ? formatClock(p.stats.currentSessionSeconds) : '--:--:--'}</strong>
              </div>
              <div class="stat-kv">
                <span>近 7 天</span>
                <strong>${formatDurationShort(get7DaySeconds(p))}</strong>
              </div>
              <div class="stat-kv">
                <span>12月场次</span>
                <strong>${p.stats.sessionCount} 场</strong>
              </div>
            </div>
            <div>
              <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px;">近 7 天开播活跃度</div>
              <div class="mini-7d">
                ${dayVals
                  .map((v, idx) => {
                    const h = v > 0 ? Math.max(20, Math.round((v / dayMax) * 100)) : 12;
                    return `<div class="mini-day" style="height:${h}%;background:${v > 0 ? p.accentColor : 'rgba(255,255,255,0.08)'};" title="${last7Keys[idx]}: ${formatDurationShort(v)}"></div>`;
                  })
                  .join('')}
              </div>
            </div>
            <div class="mascot-card-footer">
              <button class="btn-mini" data-quick-add="${p.id}">➕ 补录</button>
              <a class="btn-mini" href="${p.liveUrl}" target="_blank" rel="noopener">直播间 ↗</a>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  cardsEl.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => openManualModal(btn.dataset.quickAdd));
  });

  // History Timeline
  const allSessions = [];
  for (const p of players) {
    if (state.historyFilter !== 'all' && state.historyFilter !== p.id) continue;
    for (const s of p.stats.sessions || []) {
      allSessions.push({ ...s, player: p });
    }
  }
  allSessions.sort((a, b) => b.startTimeMs - a.startTimeMs);

  const historyEl = document.getElementById('historyList');
  if (allSessions.length === 0) {
    historyEl.innerHTML = `<div class="history-empty">还没有开播记录哦 🐾 选手开播时会自动计时记录，你也可以点击上方「补录历史开播时长」添加记录~</div>`;
  } else {
    historyEl.innerHTML = allSessions
      .slice(0, 30)
      .map((s) => {
        const startStr = new Date(s.startTimeMs).toLocaleString('zh-CN', { hour12: false });
        return `
          <div class="history-item">
            <div class="history-item-left">
              <img src="${s.player.avatar}" alt="${s.player.name}" />
              <div class="history-meta">
                <div class="history-title">${s.player.name} (${s.player.animalName}) · ${s.title}</div>
                <div class="history-sub">${startStr} ${s.manual ? '· 手动补录' : '· 自动追踪'}</div>
              </div>
            </div>
            <div class="history-right">
              <span class="history-dur">${formatDuration(s.durationSeconds)}</span>
              ${s.url ? `<a class="btn-mini" href="${s.url}" target="_blank" rel="noopener">看回放 ↗</a>` : ''}
              <button class="btn-del" data-del-player="${s.player.id}" data-del-id="${s.id}">删除</button>
            </div>
          </div>
        `;
      })
      .join('');

    historyEl.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.delPlayer;
        const sid = btn.dataset.delId;
        const res = await fetch(`/api/stats/session?playerId=${encodeURIComponent(pid)}&sessionId=${encodeURIComponent(sid)}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          const data = await res.json();
          state.snapshot = data.snapshot;
          renderAll(false);
          showToast('已删除该条开播记录');
        }
      });
    });
  }
}

function renderAll(forceWatchRebuild = false) {
  renderTopRoster();
  renderSubbar();
  renderWatchStage(forceWatchRebuild);
  renderStatsPage();
}

function updateSimButtons() {
  document.querySelectorAll('.sim-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.sim === state.simMode);
  });
}

function openManualModal(defaultPlayerId) {
  const modal = document.getElementById('manualModal');
  if (defaultPlayerId) {
    document.getElementById('manualPlayer').value = defaultPlayerId;
  }
  document.getElementById('manualDate').value = getLast7DaysKeys()[6];
  modal.classList.remove('hidden');
}

function closeManualModal() {
  document.getElementById('manualModal').classList.add('hidden');
}

async function fetchStatus(force = false) {
  try {
    const res = await fetch(force ? '/api/refresh' : '/api/status', {
      method: force ? 'POST' : 'GET'
    });
    const data = await res.json();
    if (!data || !data.players) return;

    // Detect newly live players for toast + desktop alert
    const currentLive = new Set(data.players.filter((p) => p.isLive).map((p) => p.id));
    if (state.snapshot) {
      for (const p of data.players) {
        if (p.isLive && !state.prevLiveIds.has(p.id)) {
          showToast(`🔴 <strong>${p.name} (${p.animalName})</strong> 开播啦！${p.title}`, p.avatar);
          sendDesktopNotify(p);
        }
      }
    }
    state.prevLiveIds = currentLive;
    state.snapshot = data;
    renderAll(false);
  } catch (err) {
    console.error('Status fetch failed:', err);
  }
}

// Tick live timers every second
setInterval(() => {
  if (!state.snapshot) return;
  const now = Date.now();
  for (const p of state.snapshot.players) {
    if (p.isLive && p.stats.activeSessionStartMs) {
      const secs = Math.max(0, Math.floor((now - p.stats.activeSessionStartMs) / 1000));
      const t1 = document.querySelector(`[data-live-timer="${p.id}"]`);
      if (t1) t1.textContent = formatClock(secs);
      const t2 = document.querySelector(`[data-card-timer="${p.id}"]`);
      if (t2) t2.textContent = formatClock(secs);
    }
  }
}, 1000);

// Bind UI Events
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('viewWatch').classList.toggle('active', state.activeTab === 'watch');
    document.getElementById('viewStats').classList.toggle('active', state.activeTab === 'stats');
  });
});

document.querySelectorAll('.sim-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.simMode = btn.dataset.sim;
    updateSimButtons();
    renderAll(true);
  });
});

document.getElementById('btnPlayerMode').addEventListener('click', () => {
  state.playerMode = state.playerMode === 'activity' ? 'lite' : 'activity';
  document.getElementById('playerModeText').textContent = state.playerMode === 'activity' ? '纯净流' : '极简房';
  renderWatchStage(true);
  showToast(`已切换为 B站${state.playerMode === 'activity' ? '纯净播放器' : '极简直播间'}`);
});

document.getElementById('btnNotify').addEventListener('click', async () => {
  const btn = document.getElementById('btnNotify');
  if (!('Notification' in window)) {
    showToast('当前浏览器不支持桌面通知');
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    state.notifyEnabled = !state.notifyEnabled;
    btn.classList.toggle('active', state.notifyEnabled);
    showToast(state.notifyEnabled ? '🔔 已开启开播桌面提醒' : '已关闭桌面提醒');
  } else {
    showToast('请在浏览器设置中允许通知权限');
  }
});

document.getElementById('btnRefresh').addEventListener('click', async () => {
  await fetchStatus(true);
  showToast('已同步 B 站最新开播状态');
});

document.querySelectorAll('.range-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.chartRange = btn.dataset.range;
    document.querySelectorAll('.range-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderStatsPage();
  });
});

document.querySelectorAll('.filter-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.historyFilter = btn.dataset.player;
    document.querySelectorAll('.filter-chip').forEach((b) => b.classList.toggle('active', b === btn));
    renderStatsPage();
  });
});

document.getElementById('btnOpenManualModal').addEventListener('click', () => openManualModal());
document.getElementById('btnSyncReplays').addEventListener('click', async () => {
  const btn = document.getElementById('btnSyncReplays');
  btn.disabled = true;
  btn.textContent = '⏳ 同步中...';
  try {
    const res = await fetch('/api/sync-replays', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.ok) {
      state.snapshot = data.snapshot;
      renderAll(false);
      showToast('✅ 已同步 6 位选手 B 站 12 月最新直播回放！');
    } else {
      showToast(`❌ 同步失败：${data.error || '未知错误'}`);
    }
  } catch (e) {
    showToast('❌ 同步请求失败');
  } finally {
    btn.disabled = false;
    btn.textContent = '🔄 同步B站12月回放';
  }
});
document.getElementById('btnCloseModal').addEventListener('click', closeManualModal);
document.getElementById('btnCancelModal').addEventListener('click', closeManualModal);

document.getElementById('manualForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    playerId: document.getElementById('manualPlayer').value,
    durationMinutes: Number(document.getElementById('manualMinutes').value),
    date: document.getElementById('manualDate').value,
    title: document.getElementById('manualTitle').value.trim()
  };
  const res = await fetch('/api/stats/manual', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (res.ok && data.ok) {
    state.snapshot = data.snapshot;
    closeManualModal();
    document.getElementById('manualTitle').value = '';
    renderAll(false);
    showToast('✅ 已保存开播时长记录');
  } else {
    showToast(`❌ ${data.error || '保存失败'}`);
  }
});

// Init & Auto Refresh every 60s
fetchStatus(false);
setInterval(() => fetchStatus(false), 60 * 1000);
