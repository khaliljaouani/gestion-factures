


import React, { useEffect, useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const Dashboard = ({ user }) => {





  const [stats, setStats] = useState({
    totalEncaisse: 12450,
    factures: 28,
    devisEnAttente: 7,
    facturesImpayees: 3,
  });

  const barData = [
    { mois: 'Janv', revenus: 3000 },
    { mois: 'Fév', revenus: 4000 },
    { mois: 'Mars', revenus: 3500 },
    { mois: 'Avr', revenus: 4500 },
    { mois: 'Mai', revenus: 3200 },
    { mois: 'Juin', revenus: 4700 },
  ];

  const paiementData = [
    { name: 'Espèces', value: 45 },
    { name: 'Carte Bleue', value: 30 },
    { name: 'Virement', value: 25 },
  ];

  const COLORS = ['#28a745', '#007bff', '#ffc107'];

  return (
    <div className="container py-4">
      <h2 className="mb-4">Tableau de bord</h2>

      {/* Stat Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <Card className="text-white bg-success">
            <Card.Body>
              <Card.Title>Total encaissé</Card.Title>
              <Card.Text>{stats.totalEncaisse} €</Card.Text>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3 mb-3">
          <Card className="bg-primary text-white">
            <Card.Body>
              <Card.Title>Factures</Card.Title>
              <Card.Text>{stats.factures}</Card.Text>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3 mb-3">
          <Card className="bg-warning text-dark">
            <Card.Body>
              <Card.Title>Devis en attente</Card.Title>
              <Card.Text>{stats.devisEnAttente}</Card.Text>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3 mb-3">
          <Card className="bg-danger text-white">
            <Card.Body>
              <Card.Title>Factures impayées</Card.Title>
              <Card.Text>{stats.facturesImpayees}</Card.Text>
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* Graphiques */}
      <div className="row">
        <div className="col-md-6 mb-4">
          <h5>Évolution des revenus</h5>
          <BarChart width={450} height={300} data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mois" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenus" fill="#17a2b8" />
          </BarChart>
        </div>

        <div className="col-md-6 mb-4">
          <h5>Répartition des paiements</h5>
          <PieChart width={400} height={300}>
            <Pie
              data={paiementData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              dataKey="value"
              label
            >
              {paiementData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </div>

        {/* Graphique Factures/Devis/Cachées */}
<div className="col-md-12 mb-4">
  <h5>Volume de documents émis</h5>
  <BarChart width={800} height={300} data={[
    { type: 'Factures', nombre: 28 },
    { type: 'Factures cachées', nombre: 10 },
    { type: 'Devis', nombre: 7 }
  ]}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="type" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="nombre" fill="#6f42c1" />
  </BarChart>
</div>

      </div>
    </div>
  );
};

export default Dashboard;
