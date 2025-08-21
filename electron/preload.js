// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

/**
 * Normalise les paramètres de savePDF pour supporter :
 *  - savePDF('facture', 'facture_001.pdf')
 *  - savePDF({ type: 'facture', fileName: 'facture_001.pdf' })
 */
function normalizeSavePDFArgs(arg1, arg2) {
  if (typeof arg1 === 'object' && arg1 !== null) {
    const { type, fileName } = arg1;
    return { type, fileName };
  }
  return { type: arg1, fileName: arg2 };
}

contextBridge.exposeInMainWorld('electronAPI', {
  // 1) Impression de la page visible en PDF
  savePDF: (arg1, arg2) => {
    const payload = normalizeSavePDFArgs(arg1, arg2);
    return ipcRenderer.invoke('save-pdf', payload);
  },

  // 2) Impression d’un HTML autonome (fenêtre cachée)
  //    payload attendu: { type: 'facture'|'facture_cacher'|'devis', fileName: 'xxx.pdf', html: '<html>...</html>' }
  saveHTMLAsPDF: (payload) => ipcRenderer.invoke('save-html-as-pdf', payload),

  // 3) Écoute des évènements d’auto-update (optionnel si tu utilises electron-updater dans electron.js)
  //    e.g. update-available / update-downloaded / error
  onUpdaterEvent: (callback) => {
    const handler = (_event, data) => callback?.(data);
    ipcRenderer.on('updater:event', handler);
    // retourne une fonction de cleanup pour que le front puisse se désabonner si besoin
    return () => ipcRenderer.removeListener('updater:event', handler);
  },

  // 4) Petit helper pour savoir si on tourne dans Electron (utile en dev web pur)
  isElectron: true,
});
