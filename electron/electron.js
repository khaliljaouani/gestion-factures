// electron/electron.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWin;

// --- Flags d'environnement
const IS_DEV = !app.isPackaged;
// détecte un lancement depuis le dossier de build "win-unpacked"
function isUnpackedRun() {
  try {
    return app.getPath('exe').toLowerCase().includes('win-unpacked');
  } catch {
    return false;
  }
}

// ---------- A. Dossiers "gestion" (créés au 1er lancement) ----------
const ROOT_GESTION = path.join(app.getPath('documents'), 'gestion');
const DIRS_TO_CREATE = [
  ROOT_GESTION,
  path.join(ROOT_GESTION, 'devis'),
  path.join(ROOT_GESTION, 'facture'),
  path.join(ROOT_GESTION, 'facture', 'facture_cacher'),
  path.join(ROOT_GESTION, 'base de donner'),
];

function ensureGestionFolders() {
  for (const d of DIRS_TO_CREATE) {
    try { fs.mkdirSync(d, { recursive: true }); } catch (_) {}
  }
}

// ---------- B. Résolution du chemin de sortie ----------
function normalizeType(type) {
  // Supporte 'facture-cachee' et 'facture_cacher'
  if (type === 'facture-cachee') return 'facture_cacher';
  return type;
}

function makeTargetPath(type, fileName) {
  type = normalizeType(type);

  let sub = 'facture';
  if (type === 'facture_cacher') sub = path.join('facture', 'facture_cacher');
  if (type === 'devis') sub = 'devis';

  const dir = path.join(ROOT_GESTION, sub);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, fileName);
}

// ---------- C. Auto-update (activé uniquement après installation) ----------
function setupAutoUpdate(win) {
  // ⛔ Désactiver en dev ET si on exécute le binaire "win-unpacked"
  if (IS_DEV || isUnpackedRun()) return;

  // Importer seulement en prod pour éviter tout effet de bord en dev/unpacked
  const { autoUpdater } = require('electron-updater');

  autoUpdater.on('update-available', () => {
    win?.webContents.send('updater:event', { type: 'update-available' });
  });
  autoUpdater.on('update-downloaded', () => {
    win?.webContents.send('updater:event', { type: 'update-downloaded' });
  });
  autoUpdater.on('error', (e) => {
    win?.webContents.send('updater:event', { type: 'error', message: e?.message });
  });

  try {
    autoUpdater.checkForUpdatesAndNotify();
  } catch (e) {
    win?.webContents.send('updater:event', { type: 'error', message: e?.message });
  }
}

// ---------- D. Création de la fenêtre ----------
function createWindow() {
  ensureGestionFolders();

  mainWin = new BrowserWindow({
    width: 1280,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (IS_DEV) {
    // DEV : Vite (assure-toi que `npm --prefix frontend run dev` tourne)
    mainWin.loadURL('http://localhost:5173');
  } else {
    // PROD : charge le build Vite
    const indexPath = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
    mainWin.loadFile(indexPath);
  }

  setupAutoUpdate(mainWin);
}

// ---------- E. Cycle de vie de l'app ----------
app.whenReady().then(() => {
  // Instance unique
  const gotLock = app.requestSingleInstanceLock();
  if (!gotLock) {
    app.quit();
    return;
  }
  app.on('second-instance', () => {
    if (mainWin) {
      if (mainWin.isMinimized()) mainWin.restore();
      mainWin.focus();
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---------- F. IPC: Impression de la page visible en PDF ----------
ipcMain.handle('save-pdf', async (event, { type, fileName }) => {
  try {
    const pdfBuf = await event.sender.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
      landscape: false,
    });

    const out = makeTargetPath(type, fileName);
    fs.writeFileSync(out, pdfBuf);
    return { success: true, path: out };
  } catch (err) {
    return { success: false, error: err?.message || String(err) };
  }
});

// ---------- G. (Optionnel) Impression d'un HTML autonome en PDF ----------
ipcMain.handle('save-html-as-pdf', async (event, { type, fileName, html }) => {
  let win;
  try {
    win = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
    await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    await new Promise((r) => setTimeout(r, 250));

    const pdfBuf = await win.webContents.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
      landscape: false,
    });

    const out = makeTargetPath(type, fileName);
    fs.writeFileSync(out, pdfBuf);
    return { success: true, path: out };
  } catch (err) {
    return { success: false, error: err?.message || String(err) };
  } finally {
    if (win && !win.isDestroyed()) win.close();
  }
});
