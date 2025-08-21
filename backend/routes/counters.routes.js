const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

const pad3 = (n) => String(n).padStart(3, '0');
const pad5 = (n) => String(n).padStart(5, '0');

function ensureCountersTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS counters (
      type TEXT PRIMARY KEY,                 -- 'normal' | 'cachee' | 'devis'
      last_number INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_by TEXT
    );
  `);
  db.prepare('INSERT OR IGNORE INTO counters (type, last_number) VALUES (?, ?)').run('normal', 0);
  db.prepare('INSERT OR IGNORE INTO counters (type, last_number) VALUES (?, ?)').run('cachee', 0);
  db.prepare('INSERT OR IGNORE INTO counters (type, last_number) VALUES (?, ?)').run('devis', 0);
}

// GET /api/counters  -> { normal, cachee, devis }
router.get('/', verifyToken, (req, res) => {
  try {
    ensureCountersTable();
    const rows = db.prepare('SELECT type,last_number FROM counters').all();
    const out = rows.reduce((a, r) => (a[r.type] = r.last_number, a), {});
    res.json({ normal: out.normal ?? 0, cachee: out.cachee ?? 0, devis: out.devis ?? 0 });
  } catch (e) {
    console.error('GET /api/counters error:', e);
    res.status(500).json({ error: 'Erreur lecture compteurs' });
  }
});

// GET /api/counters/next -> { nextNormal, nextCachee, nextDevis }
router.get('/next', verifyToken, (req, res) => {
  try {
    ensureCountersTable();
    const g = (t) => db.prepare('SELECT last_number FROM counters WHERE type=?').get(t)?.last_number ?? 0;
    const n = g('normal'), c = g('cachee'), d = g('devis');
    res.json({
      nextNormal: pad3(n + 1),
      nextCachee: 'C' + pad3(c + 1),
      nextDevis:  pad5(d + 1),
    });
  } catch (e) {
    console.error('GET /api/counters/next error:', e);
    res.status(500).json({ error: 'Erreur lecture next' });
  }
});

// PUT /api/counters { normal?:number, cachee?:number, devis?:number }
router.put('/', verifyToken, (req, res) => {
  try {
    ensureCountersTable();
    const { normal, cachee, devis } = req.body || {};
    const now = new Date().toISOString();
    const user = req.user?.email || 'admin';
    const tx = db.transaction(() => {
      if (Number.isInteger(normal) && normal >= 0)
        db.prepare(`UPDATE counters SET last_number=?, updated_at=?, updated_by=? WHERE type='normal'`).run(normal, now, user);
      if (Number.isInteger(cachee) && cachee >= 0)
        db.prepare(`UPDATE counters SET last_number=?, updated_at=?, updated_by=? WHERE type='cachee'`).run(cachee, now, user);
      if (Number.isInteger(devis) && devis >= 0)
        db.prepare(`UPDATE counters SET last_number=?, updated_at=?, updated_by=? WHERE type='devis'`).run(devis, now, user);
    });
    tx();
    res.json({ ok: true });
  } catch (e) {
    console.error('PUT /api/counters error:', e);
    res.status(500).json({ error: 'Erreur mise à jour compteurs' });
  }
});

module.exports = router;
