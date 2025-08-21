const db = require('../config/db');

// ─── Fonctions "Raw" synchrones ─────────────────────────────

exports.getChiffreAffairesFacturesRaw = () => {
  const row = db.prepare(`SELECT IFNULL(SUM(montant_ttc), 0) AS total FROM factures`).get();
  return row.total;
};

exports.getChiffreAffairesDevisRaw = () => {
  const row = db.prepare(`SELECT IFNULL(SUM(montant_ttc), 0) AS total FROM devis`).get();
  return row.total;
};

exports.getTotalTTCRaw = () => {
  const row = db.prepare(`
    SELECT 
      (SELECT IFNULL(SUM(montant_ttc), 0) FROM factures) + 
      (SELECT IFNULL(SUM(montant_ttc), 0) FROM devis) AS total
  `).get();
  return row.total;
};

exports.getTauxConversionRaw = () => {
  const devisCount = db.prepare(`SELECT COUNT(*) AS total FROM devis`).get().total || 0;
  const facturesPayees = db.prepare(`SELECT COUNT(*) AS total FROM factures WHERE statut = 'payée'`).get().total || 0;

  if (devisCount === 0) return 0;
  return parseFloat(((100 * facturesPayees) / devisCount).toFixed(2));
};

exports.getEncaissementsMensuelsRaw = () => {
  return db.prepare(`
    SELECT strftime('%Y-%m', date_facture) AS mois, SUM(montant_ttc) AS total
    FROM factures
    WHERE statut = 'payée'
    GROUP BY mois
    ORDER BY mois
  `).all();
};

exports.getEvolutionAnnuelleRaw = () => {
  return db.prepare(`
    SELECT strftime('%Y-%m', date_facture) AS mois, SUM(montant_ttc) AS total
    FROM factures
    GROUP BY mois
    ORDER BY mois
  `).all();
};

exports.getRepartitionRaw = () => {
  const factures = db.prepare(`SELECT COUNT(*) AS total FROM factures`).get().total;
  const devis = db.prepare(`SELECT COUNT(*) AS total FROM devis`).get().total;
  return { factures, devis };
};

exports.getTopClientsRaw = () => {
  return db.prepare(`
    SELECT c.nom, SUM(f.montant_ttc) AS ca
    FROM clients c
    JOIN voitures v ON v.client_id = c.id
    JOIN factures f ON f.voiture_id = v.id
    GROUP BY c.nom
    ORDER BY ca DESC
    LIMIT 5
  `).all();
};

exports.getTimelineRaw = () => {
  return db.prepare(`
    SELECT * FROM (
      SELECT numero, date_facture AS date, 'facture' AS type FROM factures
      UNION ALL
      SELECT numero, date_devis AS date, 'devis' AS type FROM devis
    )
    ORDER BY date DESC
    LIMIT 5
  `).all();
};

exports.getFacturesEnAttenteRaw = () => {
  return db.prepare(`
    SELECT numero, montant_ttc 
    FROM factures 
    WHERE statut != 'payée'
    ORDER BY date_facture DESC
    LIMIT 5
  `).all();
};

// ─── Route complète pour le dashboard ─────────────────────────────

exports.getAllStats = (req, res) => {
  try {
    const totalFactures = exports.getChiffreAffairesFacturesRaw();
    const totalDevis = exports.getChiffreAffairesDevisRaw();
    const totalTTC = exports.getTotalTTCRaw();
    const tauxConversion = exports.getTauxConversionRaw();
    const encaissements = exports.getEncaissementsMensuelsRaw();
    const evolution = exports.getEvolutionAnnuelleRaw();
    const repartition = exports.getRepartitionRaw();
    const topClients = exports.getTopClientsRaw();
    const timeline = exports.getTimelineRaw();
    const enAttente = exports.getFacturesEnAttenteRaw();

    res.status(200).json({
      totalFactures,
      totalDevis,
      totalTTC,
      tauxConversion,
      encaissements,
      evolution,
      repartition,
      topClients,
      timeline,
      enAttente
    });

  } catch (err) {
    console.error("❌ Erreur récupération statistiques :", err);
    res.status(500).json({ error: "Erreur serveur statistiques", details: err.message });
  }
};
