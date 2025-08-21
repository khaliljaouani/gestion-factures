const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SECRET_KEY = process.env.JWT_SECRET || 'rouenpneus_secret';

exports.login = async (req, res) => {
  const { nom_utilisateur, mot_de_passe } = req.body;

  try {
    const user = db
      .prepare('SELECT * FROM utilisateurs WHERE nom_utilisateur = ?')
      .get(nom_utilisateur);

    console.log("✅ Utilisateur trouvé :", user);

    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }

    if (!user.mot_de_passe) {
      console.error("❌ mot_de_passe vide pour l'utilisateur :", nom_utilisateur);
      return res.status(500).json({ error: 'Mot de passe invalide en base' });
    }

    const isValid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!isValid) {
      return res.status(401).json({ error: 'Mot de passe incorrect' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role
      },
      SECRET_KEY,
      { expiresIn: '2h' }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role
      }
    });

  } catch (e) {
    console.error("❌ Erreur dans authController/login :", e);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
