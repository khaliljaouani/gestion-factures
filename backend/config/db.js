// config/db.js

const Database = require('better-sqlite3');

// ✅ Connexion directe à SQLite avec better-sqlite3
let db;

try {
  db = new Database('C:/gestion/base_de_donnees/gestion.db', {
    verbose: console.log
  });
  console.log('✅ Connexion à SQLite réussie (better-sqlite3)');
} catch (err) {
  console.error('❌ Erreur de connexion SQLite :', err.message);
}

module.exports = db;
