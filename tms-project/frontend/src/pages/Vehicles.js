import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = {
  registration_number: '', type: 'truck', make: '', model: '', year: '',
  capacity_kg: '', fuel_type: 'diesel', status: 'available', current_odometer_km: 0
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/vehicles').then((res) => setVehicles(res.data)).catch(() => setError('Failed to load vehicles.'));

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/vehicles', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vehicle.');
    }
  };

  const columns = [
    { key: 'registration_number', label: 'Registration #' },
    { key: 'type', label: 'Type' },
    { key: 'make_model', label: 'Make / Model', render: (r) => `${r.make || '-'} ${r.model || ''}` },
    { key: 'capacity_kg', label: 'Capacity (kg)' },
    { key: 'fuel_type', label: 'Fuel' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span> },
    { key: 'current_odometer_km', label: 'Odometer (km)' }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Vehicles</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Vehicle'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Registration Number</label>
            <input name="registration_number" value={form.registration_number} onChange={handleChange} required />
          </div>
          <div>
            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="truck">Truck</option>
              <option value="van">Van</option>
              <option value="pickup">Pickup</option>
              <option value="trailer">Trailer</option>
              <option value="bike">Bike</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label>Make</label>
            <input name="make" value={form.make} onChange={handleChange} />
          </div>
          <div>
            <label>Model</label>
            <input name="model" value={form.model} onChange={handleChange} />
          </div>
          <div>
            <label>Year</label>
            <input type="number" name="year" value={form.year} onChange={handleChange} />
          </div>
          <div>
            <label>Capacity (kg)</label>
            <input type="number" name="capacity_kg" value={form.capacity_kg} onChange={handleChange} required />
          </div>
          <div>
            <label>Fuel Type</label>
            <select name="fuel_type" value={form.fuel_type} onChange={handleChange}>
              <option value="diesel">Diesel</option>
              <option value="petrol">Petrol</option>
              <option value="cng">CNG</option>
              <option value="electric">Electric</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Vehicle</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={vehicles} emptyMessage="No vehicles yet. Add your first vehicle above." />
      </div>
    </Layout>
  );
}
