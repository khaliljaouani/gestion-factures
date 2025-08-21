// 📁 frontend/src/pages/LoginPage.jsx
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';

const LoginPage = ({ setUser }) => {
  const [username, setUsername] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const navigate = useNavigate();

  // ✅ Compatible avec Vite
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
  console.log("🌐 API URL =", API_URL);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        nom_utilisateur: username,
        mot_de_passe: motDePasse
      });

      // ✅ Enregistre le token et l'utilisateur
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);

      // ✅ Redirige vers la page d'accueil
      navigate('/');
    } catch (err) {
      console.error("❌ Erreur de connexion :", err?.response?.data || err.message);
      toast.error("Identifiants incorrects ou serveur injoignable");
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card p-5 shadow" style={{ width: '400px' }}>
        <h3 className="text-center mb-4">🔐 Connexion</h3>
        <form onSubmit={handleLogin}>
          <div className="form-group mb-3">
            <label htmlFor="username">Nom d'utilisateur</label>
            <select
              id="username"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            >
              <option value="">-- Choisir un compte --</option>
              <option value="djamel_mechmache">Djamel Mechmache</option>
              <option value="nabil_mechmache">Nabil Mechmache</option>
            </select>
          </div>

          <div className="form-group mb-4">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            ✅ Se connecter
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
