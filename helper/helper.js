// Galaxy Defender helper
// Connects to your TikTok LIVE and sends chats, likes, gifts, follows and shares
// to the game page at http://localhost:21214
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 21214;
const SETTINGS = path.join(DIR, 'settings.json');

// ---------- username ----------
function loadSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); } catch { return {}; } }
async function askUsername() {
  const saved = loadSettings().username;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const hint = saved ? ` (press Enter for @${saved})` : '';
  let name = (await rl.question(`\nType your TikTok username${hint}: `)).trim();
  rl.close();
  if (!name) name = saved || '';
  name = name.replace(/^.*tiktok\.com\/@?/i, '').replace(/^@/, '').replace(/\/.*$/, '').trim();
  if (!name) { console.log('No username typed. Close this window and try again.'); process.exit(1); }
  fs.writeFileSync(SETTINGS, JSON.stringify({ username: name }, null, 2));
  return name;
}

// ---------- game page + websocket ----------
const server = http.createServer((req, res) => {
  const file = req.url === '/' || req.url.startsWith('/?') ? 'game.html' : req.url === '/sfx.js' ? 'sfx.js' : null;
  if (!file) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(path.join(DIR, file)));
});
const wss = new WebSocketServer({ server });
let lastStatus = { event: 'status', data: { text: 'Starting…', live: false } };
function send(obj) { const s = JSON.stringify(obj); for (const c of wss.clients) if (c.readyState === 1) c.send(s); }
function status(text, live = false) { lastStatus = { event: 'status', data: { text, live } }; send(lastStatus); console.log(text); }
wss.on('connection', c => c.send(JSON.stringify(lastStatus)));

server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.log(`\nThe helper is already running in another window. Close the other one first.`);
  else console.log(e);
  process.exit(1);
});

// ---------- turn TikTok events into simple game events ----------
// first picture address inside a TikTok image (the field name differs between library versions)
const firstUrl = i => (i?.urlList || i?.url_list || i?.urls || i?.url || [])[0] || '';
function who(d) {
  const u = d.user || d;
  return {
    uniqueId: u.displayId || u.uniqueId || String(u.id || u.userId || 'viewer'),
    nickname: u.nickname || u.displayId || u.uniqueId || 'viewer',
    profilePictureUrl: firstUrl(u.avatarThumb) || firstUrl(u.avatarMedium) || firstUrl(u.profilePicture) || u.profilePictureUrl || '',
  };
}
function hookEvents(conn) {
  conn.on(WebcastEvent.CHAT, d => send({ event: 'chat', data: { ...who(d), comment: d.content || d.comment || '' } }));
  conn.on(WebcastEvent.LIKE, d => send({ event: 'like', data: { ...who(d), likeCount: d.count || d.likeCount || 1 } }));
  conn.on(WebcastEvent.FOLLOW, d => send({ event: 'follow', data: who(d) }));
  conn.on(WebcastEvent.SHARE, d => send({ event: 'share', data: who(d) }));
  conn.on(WebcastEvent.GIFT, d => {
    const g = d.giftDetails || d.gift || {};
    const x = d.extendedGiftInfo || {};
    const giftType = g.type ?? g.giftType ?? d.giftType ?? x.type;
    const repeatEnd = !!(d.repeatEnd ?? g.repeatEnd);
    if (giftType === 1 && !repeatEnd) return; // combo still going, wait for the end
    send({ event: 'gift', data: {
      ...who(d),
      giftName: g.name || g.giftName || x.name || d.giftName || 'Gift',
      diamondCount: g.diamondCount || x.diamond_count || d.diamondCount || 1,
      giftPictureUrl: firstUrl(g.image) || firstUrl(g.giftImage) || firstUrl(x.image) || firstUrl(g.icon),
      repeatCount: d.repeatCount || 1,
      repeatEnd: true,
      giftType: 2, // already finished here, so the game counts it right away
    } });
  });
}

// ---------- connect, and keep trying ----------
async function run(username) {
  let conn = null, retryTimer = null;
  const retry = (secs) => { clearTimeout(retryTimer); retryTimer = setTimeout(go, secs * 1000); };
  async function go() {
    conn = new TikTokLiveConnection(username, { enableExtendedGiftInfo: true });
    hookEvents(conn);
    conn.on(ControlEvent.DISCONNECTED, () => { status('Lost connection to your LIVE. Trying again in 15 seconds…'); retry(15); });
    conn.on(WebcastEvent.STREAM_END, () => { status('Your LIVE ended. Waiting for you to go LIVE again…'); retry(30); });
    status(`Connecting to @${username}'s LIVE…`);
    try {
      await conn.connect();
      status(`Connected to @${username}'s LIVE ✓  Viewers can play now!`, true);
    } catch (e) {
      const msg = String(e?.message || e);
      if (/offline|not.*live|UserOffline/i.test(msg + (e?.name || ''))) status(`@${username} is not LIVE yet. Checking again in 30 seconds…`);
      else { console.log('  (details: ' + msg.split('\n')[0].slice(0, 200) + ')'); status(`Couldn't reach @${username}'s LIVE yet. Trying again in 30 seconds…`); }
      retry(30);
    }
  }
  go();
}

const username = await askUsername();
server.listen(PORT, '127.0.0.1', () => {
  console.log('\n==============================================');
  console.log('  GALAXY DEFENDER helper is running');
  console.log(`  Game link for LIVE Studio:  http://localhost:${PORT}/`);
  console.log(`  Test buttons:               http://localhost:${PORT}/?test`);
  console.log('  Keep this window open while you are LIVE.');
  console.log('==============================================\n');
  run(username);
});
