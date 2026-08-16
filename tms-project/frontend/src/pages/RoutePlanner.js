import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = {
  name: '', pickup_location: '', dropoff_location: '', distance_km: '', estimated_minutes: ''
};

export default function RoutePlanner() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/routes').then((res) => setRoutes(res.data)).catch(() => setError('Failed to load routes.'));

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/routes', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add route.');
    }
  };

  const columns = [
    { key: 'name', label: 'Route Name' },
    { key: 'pickup_location', label: 'Pickup' },
    { key: 'dropoff_location', label: 'Drop-off' },
    { key: 'distance_km', label: 'Distance (km)' },
    { key: 'estimated_minutes', label: 'ETA (min)' }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Route Planning</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Route'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Route Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Dhaka - Chittagong" />
          </div>
          <div>
            <label>Pickup Location</label>
            <input name="pickup_location" value={form.pickup_location} onChange={handleChange} required />
          </div>
          <div>
            <label>Drop-off Location</label>
            <input name="dropoff_location" value={form.dropoff_location} onChange={handleChange} required />
          </div>
          <div>
            <label>Distance (km)</label>
            <input type="number" step="0.01" name="distance_km" value={form.distance_km} onChange={handleChange} />
          </div>
          <div>
            <label>Estimated Time (minutes)</label>
            <input type="number" name="estimated_minutes" value={form.estimated_minutes} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Route</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={routes} emptyMessage="No routes yet. Add your first route above." />
      </div>
    </Layout>
  );
}
