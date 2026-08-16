import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = {
  vehicle_id: '', service_type: '', service_date: '', next_service_date: '', odometer_km: '', cost: '', notes: ''
};

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/maintenance').then((res) => setRecords(res.data)).catch(() => setError('Failed to load maintenance records.'));
    api.get('/maintenance/alerts').then((res) => setAlerts(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
    api.get('/vehicles').then((res) => setVehicles(res.data)).catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/maintenance', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log maintenance.');
    }
  };

  const columns = [
    { key: 'vehicle_id', label: 'Vehicle ID' },
    { key: 'service_type', label: 'Service Type' },
    { key: 'service_date', label: 'Service Date' },
    { key: 'next_service_date', label: 'Next Service Due' },
    { key: 'cost', label: 'Cost' }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Maintenance</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Log Service'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {alerts.length > 0 && (
        <div className="card alert-warning">
          <strong>⚠ Upcoming / overdue service alerts:</strong>
          <ul>
            {alerts.map((a) => (
              <li key={a.id}>{a.registration_number} — {a.service_type} due {a.next_service_date}</li>
            ))}
          </ul>
        </div>
      )}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Vehicle</label>
            <select name="vehicle_id" value={form.vehicle_id} onChange={handleChange} required>
              <option value="">Select vehicle…</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.registration_number}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Service Type</label>
            <input name="service_type" value={form.service_type} onChange={handleChange} placeholder="e.g. Oil change" required />
          </div>
          <div>
            <label>Service Date</label>
            <input type="date" name="service_date" value={form.service_date} onChange={handleChange} required />
          </div>
          <div>
            <label>Next Service Due</label>
            <input type="date" name="next_service_date" value={form.next_service_date} onChange={handleChange} />
          </div>
          <div>
            <label>Odometer (km)</label>
            <input type="number" name="odometer_km" value={form.odometer_km} onChange={handleChange} />
          </div>
          <div>
            <label>Cost</label>
            <input type="number" step="0.01" name="cost" value={form.cost} onChange={handleChange} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label>Notes</label>
            <input name="notes" value={form.notes} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Record</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={records} emptyMessage="No maintenance records yet." />
      </div>
    </Layout>
  );
}
