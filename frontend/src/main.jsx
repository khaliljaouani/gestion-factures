// src/main.jsx
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Styles
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import InvoiceListPage from './pages/InvoiceListPage';
import CreateInvoicePage from './pages/CreateInvoicePage';
import CreateDevisPage from './pages/CreateDevisPage';
import FacturePreviewPage from './pages/FacturePreviewPage';
import ListeFactures from './pages/ListeFactures';
import ListeDevis from './pages/ListeDevis';
import AjoutClient from './pages/AjoutClient';
import ClientList from './pages/ClientList';
import VoituresClient from './pages/VoituresClient';
import DocumentsVoiture from './pages/DocumentsVoiture';
import ViewDevisPage from './pages/DevisPreviewPage';
import LignesDocument from './pages/LignesDocument';
import CountersPage from './pages/CountersPage';

// Composants
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

const App = () => {
  // on hydrate l'état user au montage si un token existe déjà
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      // si tu stockes aussi le nom/prénom dans le storage, tu peux les remettre ici
      setUser({ token }); // minimal, suffisant pour PrivateRoute
    }
  }, [user]);

  // petit helper d’auth
  const isAuth = !!localStorage.getItem('token');

  return (
    <BrowserRouter>
      <ToastContainer position="top-center" autoClose={3000} />
      <Routes>
        {/* 👉 Page publique */}
        <Route path="/login" element={<LoginPage setUser={setUser} />} />

        {/* 👉 Redirection initiale : toujours vers /login si non connecté */}
        <Route
          path="/"
          element={<Navigate to={isAuth ? '/app' : '/login'} replace />}
        />

        {/* 👉 Zone privée sous /app */}
        <Route
          path="/app"
          element={
            <PrivateRoute user={user}>
              <Layout user={user} />
            </PrivateRoute>
          }
        >
          {/* Page d’accueil privée */}
          <Route index element={<Dashboard />} />

          {/* Factures */}
          <Route path="factures/nouvelle" element={<CreateInvoicePage />} />
          <Route path="factures/preview" element={<FacturePreviewPage />} />
          <Route path="factures/liste" element={<ListeFactures />} />

          {/* Devis */}
          <Route path="devis/nouvelle" element={<CreateDevisPage />} />
          <Route path="devis/preview" element={<ViewDevisPage />} />
          <Route path="devis/liste" element={<ListeDevis />} />

          {/* Clients / Voitures */}
          <Route path="clients/liste" element={<ClientList />} />
          <Route path="clients/ajouter" element={<AjoutClient />} />
          <Route path="clients/:id/voitures" element={<VoituresClient />} />
          <Route path="voitures/:id/documents" element={<DocumentsVoiture />} />

          {/* Détails lignes */}
          <Route path="documents/:type/:id/lignes" element={<LignesDocument />} />

          {/* Paramètres */}
          <Route path="parametres/compteurs" element={<CountersPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to={isAuth ? '/app' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
