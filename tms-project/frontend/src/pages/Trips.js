import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = { route_id: '', vehicle_id: '', driver_id: '', scheduled_start: '', notes: '' };

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/trips').then((res) => setTrips(res.data)).catch(() => setError('Failed to load trips.'));

  useEffect(() => {
    load();
    api.get('/routes').then((res) => setRoutes(res.data)).catch(() => {});
    api.get('/vehicles').then((res) => setVehicles(res.data.filter((v) => v.status === 'available'))).catch(() => {});
    api.get('/drivers').then((res) => setDrivers(res.data.filter((d) => d.availability === 'available'))).catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/trips', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create trip.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/trips/${id}/status`, { status });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update trip status.');
    }
  };

  const columns = [
    { key: 'id', label: 'Trip #' },
    { key: 'route_name', label: 'Route', render: (r) => r.route_name || `${r.pickup_location} → ${r.dropoff_location}` },
    { key: 'registration_number', label: 'Vehicle' },
    { key: 'driver_name', label: 'Driver' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <select value="" onChange={(e) => e.target.value && updateStatus(r.id, e.target.value)}>
          <option value="">Update status…</option>
          <option value="in_progress">Start Trip</option>
          <option value="delayed">Mark Delayed</option>
          <option value="completed">Mark Completed</option>
          <option value="cancelled">Cancel Trip</option>
        </select>
      )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Trips</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create Trip'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Route</label>
            <select name="route_id" value={form.route_id} onChange={handleChange} required>
              <option value="">Select route…</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>{r.name || `${r.pickup_location} → ${r.dropoff_location}`}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Vehicle</label>
            <select name="vehicle_id" value={form.vehicle_id} onChange={handleChange} required>
              <option value="">Select available vehicle…</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.registration_number} ({v.type})</option>
              ))}
            </select>
          </div>
          <div>
            <label>Driver</label>
            <select name="driver_id" value={form.driver_id} onChange={handleChange} required>
              <option value="">Select available driver…</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Scheduled Start</label>
            <input type="datetime-local" name="scheduled_start" value={form.scheduled_start} onChange={handleChange} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label>Notes</label>
            <input name="notes" value={form.notes} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Assign Trip</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={trips} emptyMessage="No trips yet." />
      </div>
    </Layout>
  );
}
