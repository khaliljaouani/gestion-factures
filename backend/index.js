const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- REQUIRE D'ABORD TOUTES LES ROUTES ---
const clientRoutes = require('./routes/client.routes');
const voitureRoutes = require('./routes/voiture.routes');
const factureRoutes = require('./routes/facture.routes');
const devisRoutes = require('./routes/devis.routes');
const statistiqueRoutes = require('./routes/statistiques.routes');
const authRoutes = require('./routes/auth.routes');
const countersRoutes = require('./routes/counters.routes');
app.use('/api/counters', countersRoutes);


// --- MAINTENANT SEULEMENT, LES LOGS TYPEOF ---
console.log('clientRoutes        =', typeof clientRoutes);
console.log('voitureRoutes       =', typeof voitureRoutes);
console.log('factureRoutes       =', typeof factureRoutes);
console.log('devisRoutes         =', typeof devisRoutes);
console.log('statistiqueRoutes   =', typeof statistiqueRoutes);
console.log('authRoutes          =', typeof authRoutes);

// ✅ Ping simple
app.get('/', (req, res) => res.send('🚀 API de gestion de factures & devis est en ligne !'));

// --- MONTER LES ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/voitures', voitureRoutes);
app.use('/api/factures', factureRoutes);
app.use('/api/devis', devisRoutes);
app.use('/api/statistiques', statistiqueRoutes);

// --- LANCER ---
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
