const { app, BrowserWindow, ipcMain, shell, globalShortcut, Notification, powerMonitor } = require('electron');
const { exec } = require('child_process');
const os      = require('os');
const path    = require('path');
const crypto  = require('crypto');
const express = require('express');
const fetch   = require('node-fetch');
const Store   = require('electron-store');
const openBrowser = require('open');
const { autoUpdater } = require('electron-updater');

// Appen het tidligere «Mitt Dashboard». Behold "name" og "appId" i package.json og nøkkelen under:
// de bestemmer hvor dataene ligger, og at gamle installasjoner blir oppdatert i stedet for å få en ny app ved siden av.

const store = new Store({ encryptionKey: 'mitt-dashboard-secret' });

let mainWindow;
let authServer;
const AUTH_PORT = 8888;

// Client ID er offentlig. Innloggingen bruker PKCE, så appen trenger ingen Client Secret:
// en skrivebordsapp kan ikke holde på en hemmelighet, fordi alle som installerer den får hele koden.
const SPOTIFY_CLIENT_ID     = '26fa4f783c97471b8201d539b5b0748d';
const SPOTIFY_REDIRECT      = `http://127.0.0.1:${AUTH_PORT}/callback`;
const SPOTIFY_AUTH_METHOD   = 'pkce';
const SPOTIFY_SCOPES = [
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'playlist-read-private',
  'playlist-read-collaborative',
  'streaming',
].join(' ');

/* ═══════════════════════════════════════════════════════════════
   WINDOW
═══════════════════════════════════════════════════════════════ */
function createWindow() {
  const bounds = store.get('windowBounds', { width: 420, height: 680 });

  mainWindow = new BrowserWindow({
    width:       bounds.width  || 420,
    height:      bounds.height || 680,
    x:           bounds.x,
    y:           bounds.y,
    icon:        path.join(__dirname, 'icon.ico'),
    resizable:   false,
    alwaysOnTop: true,
    frame:       false,
    transparent: false,
    webPreferences: {
      preload:          path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration:  false,
      sandbox:          true,
    },
    backgroundColor: '#101113',
    show:        false, // vises når siden er tegnet, så det ikke blinker
    titleBarStyle:   'hidden',
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());

  const saveBounds = () => {
    if (mainWindow && !mainWindow.isDestroyed())
      store.set('windowBounds', mainWindow.getBounds());
  };
  mainWindow.on('moved',  saveBounds);
  mainWindow.on('resize', saveBounds);
  mainWindow.on('close',  saveBounds);
}

/* ═══════════════════════════════════════════════════════════════
   STARTUP
═══════════════════════════════════════════════════════════════ */
/* ── Auto-updater setup ─────────────────────────────────────── */
// Log update events to console — remove in production if desired
autoUpdater.autoDownload    = true;   // download silently in background
autoUpdater.autoInstallOnAppQuit = true; // install when user quits

autoUpdater.on('update-available', (info) => {
  mainWindow?.webContents.send('update-status', {
    status: 'available', version: info.version,
  });
});

autoUpdater.on('update-downloaded', (info) => {
  mainWindow?.webContents.send('update-status', {
    status: 'downloaded', version: info.version,
  });
});

autoUpdater.on('error', (err) => {
  // Silently ignore — updater errors shouldn't crash the app
  console.log('[updater] error:', err?.message ?? err);
});

ipcMain.handle('update-install-now', () => {
  autoUpdater.quitAndInstall(false, true);
});

app.whenReady().then(() => {
  startAuthServer();
  createWindow();

  globalShortcut.register('CommandOrControl+Shift+D', () => {
    if (!mainWindow) return;
    mainWindow.isVisible() ? mainWindow.hide() : (mainWindow.show(), mainWindow.focus());
  });

  // Check for updates 3 seconds after startup (give window time to load)
  setTimeout(() => autoUpdater.checkForUpdatesAndNotify(), 3000);
});

app.on('will-quit',         () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { authServer?.close(); app.quit(); });

/* ═══════════════════════════════════════════════════════════════
   SPOTIFY AUTH SERVER
═══════════════════════════════════════════════════════════════ */
// PKCE: én ny, tilfeldig kode per innlogging. Den holdes bare i minnet og sendes først
// når innloggingen fullføres. Spotify får bare en SHA-256-hash av den i starten.
let pendingAuth = null; // { verifier, state }

const base64url = buf => buf.toString('base64url');
const newCodeVerifier  = () => base64url(crypto.randomBytes(64));
const codeChallengeFor = v  => base64url(crypto.createHash('sha256').update(v).digest());

function clearSpotifyTokens() {
  store.delete('spotify_access_token');
  store.delete('spotify_refresh_token');
  store.delete('spotify_expires_at');
  store.delete('spotify_auth_method');
}

// Innlogginger fra før PKCE ble laget med Client Secret og kan ikke fornyes uten den.
// Fjern dem, så viser appen «Logg inn»-knappen og du logger inn på nytt én gang.
if (store.get('spotify_refresh_token') && store.get('spotify_auth_method') !== SPOTIFY_AUTH_METHOD) {
  clearSpotifyTokens();
}

function startAuthServer() {
  const srv = express();

  srv.get('/callback', async (req, res) => {
    const { code, state, error } = req.query;
    const auth = pendingAuth;
    pendingAuth = null; // hver kode kan bare brukes én gang

    if (error) { res.send('Innloggingen ble avbrutt: ' + String(error)); return; }
    if (!code) { res.send('Feil: ingen kode.'); return; }
    if (!auth || state !== auth.state) {
      res.send('Feil: innloggingen stemmer ikke. Trykk «Logg inn» i Nowdot og prøv igjen.');
      return;
    }

    try {
      const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type:    'authorization_code',
          code,
          redirect_uri:  SPOTIFY_REDIRECT,
          client_id:     SPOTIFY_CLIENT_ID,
          code_verifier: auth.verifier,
        }).toString(),
      });
      const data = await tokenRes.json();

      if (data.access_token) {
        store.set('spotify_access_token',  data.access_token);
        store.set('spotify_refresh_token', data.refresh_token);
        store.set('spotify_expires_at',    Date.now() + data.expires_in * 1000);
        store.set('spotify_auth_method',   SPOTIFY_AUTH_METHOD);
        mainWindow?.webContents.send('spotify-authed');
        res.send(`<html><body style="background:#101113;color:#F5F5F6;font-family:sans-serif;
          display:flex;align-items:center;justify-content:center;height:100vh;margin:0;
          flex-direction:column;gap:12px">
          <span style="font-size:48px">✓</span><h2>Spotify tilkoblet!</h2>
          <p style="color:#A0A2A9">Du kan lukke dette vinduet.</p></body></html>`);
      } else {
        res.send('Innloggingsfeil: ' + JSON.stringify(data));
      }
    } catch (e) { res.send('Serverfeil: ' + e.message); }
  });

  authServer = srv.listen(AUTH_PORT);
}

/* ═══════════════════════════════════════════════════════════════
   SPOTIFY TOKEN HELPERS
═══════════════════════════════════════════════════════════════ */
async function refreshSpotifyToken() {
  const rt = store.get('spotify_refresh_token');
  if (!rt) return null;
  try {
    const res  = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type:    'refresh_token',
        refresh_token: rt,
        client_id:     SPOTIFY_CLIENT_ID,
      }).toString(),
    });
    const data = await res.json();
    if (data.access_token) {
      store.set('spotify_access_token', data.access_token);
      store.set('spotify_expires_at',   Date.now() + data.expires_in * 1000);
      // Med PKCE gir Spotify et nytt refresh token hver gang; det gamle slutter da å virke.
      if (data.refresh_token) store.set('spotify_refresh_token', data.refresh_token);
      return data.access_token;
    }
    // Utløpt eller tilbakekalt innlogging: logg ut, så du får «Logg inn»-knappen ved neste start.
    if (data.error === 'invalid_grant') clearSpotifyTokens();
  } catch {}
  return null;
}

async function getToken() {
  if (Date.now() > store.get('spotify_expires_at', 0) - 60000)
    return refreshSpotifyToken();
  return store.get('spotify_access_token') ?? null;
}

// Thin wrapper: PUT/POST to Spotify Web API, returns raw Response
async function spotifyPut(path, body = null) {
  const token = await getToken(); if (!token) return null;
  const opts = { method: 'PUT', headers: { Authorization: `Bearer ${token}` } };
  if (body !== null) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  return fetch(`https://api.spotify.com/v1${path}`, opts);
}
async function spotifyPost(path) {
  const token = await getToken(); if (!token) return null;
  return fetch(`https://api.spotify.com/v1${path}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` },
  });
}
async function spotifyGet(path) {
  const token = await getToken(); if (!token) return null;
  return fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/* ═══════════════════════════════════════════════════════════════
   IPC — WINDOW
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('window-close',    () => app.quit());
ipcMain.handle('window-minimize', () => mainWindow?.minimize());
ipcMain.on(    'reload-app',      () => mainWindow?.reload());

/* ═══════════════════════════════════════════════════════════════
   IPC — BUILT-IN APP SHORTCUTS
═══════════════════════════════════════════════════════════════ */
ipcMain.on('open-discord', () =>
  exec('start "" "%LOCALAPPDATA%\\Discord\\Update.exe" --processStart Discord.exe', { shell: true }));
ipcMain.on('open-chrome',  () =>
  exec('start "" "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"', { shell: true }));
ipcMain.on('open-spotify', () => exec('start spotify:', { shell: true }));
ipcMain.on('open-youtube', () => shell.openExternal('https://youtube.com'));
ipcMain.on('open-google',  () => shell.openExternal('https://google.com'));

/* ═══════════════════════════════════════════════════════════════
   IPC — CUSTOM SHORTCUTS
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('shortcuts-get',  ()     => store.get('custom_shortcuts', []));
ipcMain.handle('shortcuts-save', (_, s) => { store.set('custom_shortcuts', s); return true; });
ipcMain.handle('shortcut-launch', (_, sc) => {
  if (!sc) return;
  if (sc.url)       shell.openExternal(sc.url);
  else if (sc.path) exec(`start "" "${sc.path}"`, { shell: true });
});

/* ═══════════════════════════════════════════════════════════════
   IPC — TO-DO & NOTES
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('todos-get',  ()     => store.get('todos', []));
ipcMain.handle('todos-save', (_, t) => { store.set('todos', t); return true; });
ipcMain.handle('notes-get',  ()     => store.get('notes', ''));
ipcMain.handle('notes-save', (_, n) => { store.set('notes', n); return true; });

/* ═══════════════════════════════════════════════════════════════
   IPC — WEATHER  (Open-Meteo, gratis og uten API-nøkkel)
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('weather-by-coords', async (_, { lat, lon }) => {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,` +
      `precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset` +
      `&timezone=auto&forecast_days=7`;
    // node-fetch v2 uses { timeout } option, not AbortController signal
    const res = await fetch(url, { timeout: 8000 });
    if (!res.ok) return { error: `HTTP ${res.status}` };
    return await res.json();
  } catch (e) { return { error: e.message }; }
});

ipcMain.handle('weather-geocode', async (_, query) => {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=no`,
      { timeout: 6000 }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.results ?? [];
  } catch { return []; }
});

/* ═══════════════════════════════════════════════════════════════
   IPC — SYSTEM INFO
═══════════════════════════════════════════════════════════════ */
// Windows har ikke os.loadavg() (den gir alltid 0). Regn heller ut hvor stor del av tiden
// kjernene har jobbet siden forrige måling.
const cpuTimes = () => os.cpus().reduce((sum, { times }) => {
  const total = Object.values(times).reduce((a, b) => a + b, 0);
  return { idle: sum.idle + times.idle, total: sum.total + total };
}, { idle: 0, total: 0 });
let cpuPrev = cpuTimes(), cpuPct = 0;
function cpuUsage() {
  const now = cpuTimes(), total = now.total - cpuPrev.total;
  if (total > 0) {
    cpuPct = Math.max(0, Math.min(100, Math.round((1 - (now.idle - cpuPrev.idle) / total) * 100)));
    cpuPrev = now;
  }
  return cpuPct;
}

ipcMain.handle('system-info', () => {
  const cpus      = os.cpus();
  const totalMem  = os.totalmem();
  const freeMem   = os.freemem();
  const memPct    = Math.round(((totalMem - freeMem) / totalMem) * 100);
  return {
    cpuPct:     cpuUsage(),
    cpuModel:   cpus[0]?.model?.split('@')[0]?.trim() ?? 'CPU',
    memPct,
    memUsedGB:  ((totalMem - freeMem) / 1e9).toFixed(1),
    memTotalGB: (totalMem / 1e9).toFixed(1),
    platform:   os.platform(),
    uptime:     Math.floor(os.uptime() / 3600),
  };
});

/* ═══════════════════════════════════════════════════════════════
   IPC — NOTIFICATIONS
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('notify', (_, { title, body }) => {
  if (Notification.isSupported()) new Notification({ title, body, silent: false }).show();
});

/* ═══════════════════════════════════════════════════════════════
   IPC — SPOTIFY AUTH
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('spotify-login', () => {
  const verifier = newCodeVerifier();
  const state    = base64url(crypto.randomBytes(16));
  pendingAuth = { verifier, state };

  const params = new URLSearchParams({
    client_id:             SPOTIFY_CLIENT_ID,
    response_type:         'code',
    redirect_uri:          SPOTIFY_REDIRECT,
    scope:                 SPOTIFY_SCOPES,
    code_challenge_method: 'S256',
    code_challenge:        codeChallengeFor(verifier),
    state,
  });
  openBrowser(`https://accounts.spotify.com/authorize?${params}`);
});

ipcMain.handle('spotify-logout', () => {
  clearSpotifyTokens();
  return true;
});

ipcMain.handle('spotify-is-authed', () =>
  !!(store.get('spotify_access_token') && store.get('spotify_refresh_token'))
);

/* ═══════════════════════════════════════════════════════════════
   IPC — SPOTIFY PLAYBACK
═══════════════════════════════════════════════════════════════ */
ipcMain.handle('spotify-get-playback', async () => {
  try {
    const res = await spotifyGet('/me/player');
    if (!res)            return null;
    if (res.status===204) return { nothing_playing: true };
    if (!res.ok)          return null;
    return await res.json();
  } catch { return { offline: true }; }
});

ipcMain.handle('spotify-play-pause', async (_, playing) => {
  try { await spotifyPut(`/me/player/${playing ? 'pause' : 'play'}`); } catch {}
});

ipcMain.handle('spotify-next', async () => {
  try { await spotifyPost('/me/player/next'); } catch {}
});

ipcMain.handle('spotify-prev', async () => {
  try { await spotifyPost('/me/player/previous'); } catch {}
});

ipcMain.handle('spotify-set-volume', async (_, vol) => {
  const v = Math.max(0, Math.min(100, Math.round(Number(vol))));
  try { await spotifyPut(`/me/player/volume?volume_percent=${v}`); } catch {}
});

ipcMain.handle('spotify-seek', async (_, ms) => {
  try { await spotifyPut(`/me/player/seek?position_ms=${Math.round(ms)}`); } catch {}
});

/* ── Shuffle ─────────────────────────────────────────────────── */
// state: boolean — true = on, false = off
ipcMain.handle('spotify-shuffle', async (_, state) => {
  try {
    await spotifyPut(`/me/player/shuffle?state=${Boolean(state)}`);
    return { ok: true };
  } catch (e) { return { error: e.message }; }
});

/* ── Repeat ──────────────────────────────────────────────────── */
// mode: 'off' | 'context' | 'track'
ipcMain.handle('spotify-repeat', async (_, mode) => {
  const valid = ['off', 'context', 'track'];
  if (!valid.includes(mode)) return { error: 'invalid_mode' };
  try {
    await spotifyPut(`/me/player/repeat?state=${mode}`);
    return { ok: true };
  } catch (e) { return { error: e.message }; }
});

/* ── Albumomslag ─────────────────────────────────────────────── */
// UI-et trenger pikslene i omslaget for å finne fargen. Bilder fra en annen
// opprinnelse kan ikke leses fra et canvas, så main henter dem og sender en data-URL.
const artCache = new Map();
ipcMain.handle('spotify-art', async (_, url) => {
  if (typeof url !== 'string' || !/^https:\/\/i\.scdn\.co\/image\/[a-f0-9]+$/i.test(url)) return null;
  if (artCache.has(url)) return artCache.get(url);
  try {
    const res = await fetch(url, { timeout: 6000 });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !/^image\/(jpeg|png|webp)$/.test(type)) return null;
    const buf = await res.buffer();
    if (buf.length > 2 * 1024 * 1024) return null;
    const dataUrl = `data:${type};base64,${buf.toString('base64')}`;
    if (artCache.size > 30) artCache.delete(artCache.keys().next().value);
    artCache.set(url, dataUrl);
    return dataUrl;
  } catch { return null; }
});

/* ── Playlists ───────────────────────────────────────────────── */
ipcMain.handle('spotify-get-playlists', async () => {
  try {
    const res = await spotifyGet('/me/playlists?limit=40');
    if (!res?.ok) return null;
    return await res.json();
  } catch { return null; }
});

/* ── Play context (playlist/album URI) ───────────────────────── */
ipcMain.handle('spotify-play-context', async (_, uri) => {
  try {
    const res = await spotifyPut('/me/player/play', uri ? { context_uri: uri } : {});
    if (!res) return { error: 'not_authed' };
    if (res.status === 403) return { error: 'premium_required' };
    if (res.status === 404) return { error: 'no_device' };
    return { ok: true };
  } catch { return { error: 'network' }; }
});
