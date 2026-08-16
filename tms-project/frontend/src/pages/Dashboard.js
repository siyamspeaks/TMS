import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import api from '../api/axios';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch(() => setError('Could not load dashboard summary.'));
  }, []);

  return (
    <Layout>
      <h2 className="page-title">Dashboard</h2>
      {error && <div className="alert-error">{error}</div>}

      {summary && (
        <div className="stat-grid">
          <StatCard label="Active Trips" value={summary.active_trips} icon="🗺️" accent="#2563eb" />
          <StatCard label="Available Vehicles" value={summary.available_vehicles} icon="🚚" accent="#16a34a" />
          <StatCard label="Delayed Deliveries" value={summary.delayed_deliveries} icon="⏱️" accent="#dc2626" />
          <StatCard label="Pending Shipments" value={summary.pending_shipments} icon="📦" accent="#ea580c" />
          <StatCard label="Revenue (Paid)" value={`$${Number(summary.revenue).toLocaleString()}`} icon="💰" accent="#0891b2" />
          <StatCard label="Outstanding" value={`$${Number(summary.outstanding).toLocaleString()}`} icon="🧾" accent="#7c3aed" />
          <StatCard label="Total Costs" value={`$${Number(summary.total_costs).toLocaleString()}`} icon="⛽" accent="#b91c1c" />
        </div>
      )}
    </Layout>
  );
}
