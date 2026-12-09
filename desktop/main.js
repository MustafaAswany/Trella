// تريلا — نسخة الكمبيوتر (ويندوز وماك)
// اللعبة نفسها بتتحدّث لوحدها: البرنامج بيشوف آخر نسخة على GitHub Pages، ينزّلها ويشغّلها.
const { app, BrowserWindow, protocol, net, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const AdmZip = require('adm-zip');

let REMOTE = '';
try { REMOTE = JSON.parse(fs.readFileSync(path.join(__dirname, 'remote.json'), 'utf8')).base || ''; } catch (e) { }
const BUNDLED = path.join(__dirname, 'www');
const DATA = () => path.join(app.getPath('userData'), 'game');
const verOf = (dir) => { try { return String(JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')).version); } catch (e) { return ''; } };
const num = (v) => (/^\d+$/.test(v) ? +v : -1);
function activeDir() {
  const d = DATA(); const a = num(verOf(d)), b = num(verOf(BUNDLED));
  return fs.existsSync(path.join(d, 'index.html')) && a >= b ? d : BUNDLED;
}

protocol.registerSchemesAsPrivileged([{ scheme: 'trella', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

let win = null, busy = false;
async function checkUpdate() {
  if (busy || !REMOTE) return; busy = true;
  try {
    const r = await net.fetch(REMOTE + 'version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const remote = String((await r.json()).version);
    const cur = verOf(activeDir());
    if (num(remote) <= num(cur)) return;
    const z = await net.fetch(REMOTE + 'bundle.zip?t=' + Date.now(), { cache: 'no-store' });
    if (!z.ok) return;
    const buf = Buffer.from(await z.arrayBuffer());
    const tmp = DATA() + '-new';
    fs.rmSync(tmp, { recursive: true, force: true });
    new AdmZip(buf).extractAllTo(tmp, true);
    if (verOf(tmp) !== remote) return;
    fs.rmSync(DATA(), { recursive: true, force: true });
    fs.renameSync(tmp, DATA());
    // نستنى اللاعب يخلص المرحلة اللي هو فيها وبعدين نعيد التحميل
    if (win) win.webContents.executeJavaScript(`(function w(){ if (!window.DG || DG.idle()) location.reload(); else setTimeout(w, 1500); })()`).catch(() => { });
  } catch (e) { /* مفيش نت — نكمل بالنسخة الحالية */ } finally { busy = false; }
}

app.whenReady().then(() => {
  protocol.handle('trella', (req) => {
    const u = new URL(req.url); let p = decodeURIComponent(u.pathname); if (p === '/' || !p) p = '/index.html';
    const base = activeDir(); const f = path.normalize(path.join(base, p));
    if (!f.startsWith(base) || !fs.existsSync(f)) return new Response('not found', { status: 404 });
    return new Response(fs.readFileSync(f), { headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
  });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'windowMenu' }]) : null);
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 760, minHeight: 360, backgroundColor: '#1E2230', title: 'تريلا: يا أسطى', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'), webPreferences: { contextIsolation: true, sandbox: true } });
  win.loadURL('trella://game/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.key === 'Enter' && i.alt))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  checkUpdate(); setInterval(checkUpdate, 20 * 60 * 1000);
  win.on('focus', checkUpdate);
});
app.on('window-all-closed', () => app.quit());
