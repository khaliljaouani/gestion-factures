const express = require('express');
const router = express.Router();
const statistiqueController = require('../controllers/statistique.controller');

const { verifyToken } = require('../middleware/authMiddleware');


// 🔹 Regrouper toutes les stats du dashboard
router.get('/all', async (req, res) => {
  try {
    const [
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
    ] = await Promise.all([
      statistiqueController.getChiffreAffairesFacturesRaw(),
      statistiqueController.getChiffreAffairesDevisRaw(),
      statistiqueController.getTotalTTCRaw(),
      statistiqueController.getTauxConversionRaw(),
      statistiqueController.getEncaissementsMensuelsRaw(),
      statistiqueController.getEvolutionAnnuelleRaw(),
      statistiqueController.getRepartitionRaw(),
      statistiqueController.getTopClientsRaw(),
      statistiqueController.getTimelineRaw(),
      statistiqueController.getFacturesEnAttenteRaw()
    ]);

    res.json({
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
    console.error("❌ Erreur /api/statistiques/all :", err);
    res.status(500).json({ error: "Erreur serveur", details: err.message });
  }
});

module.exports = router;
