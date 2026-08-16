import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

// NOTE: A driver profile links to an existing "driver" role user (see /register).
const emptyForm = { user_id: '', license_number: '', license_expiry: '', years_experience: 0 };

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/drivers').then((res) => setDrivers(res.data)).catch(() => setError('Failed to load drivers.'));

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/drivers', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add driver profile.');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'license_number', label: 'License #' },
    { key: 'license_expiry', label: 'License Expiry' },
    { key: 'availability', label: 'Availability', render: (r) => <span className={`badge badge-${r.availability}`}>{r.availability}</span> },
    { key: 'rating', label: 'Rating' }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Drivers</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Driver Profile'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      <p className="muted">Note: the user account must already exist (registered with role "driver") before creating a driver profile here.</p>

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>User ID (driver account)</label>
            <input type="number" name="user_id" value={form.user_id} onChange={handleChange} required />
          </div>
          <div>
            <label>License Number</label>
            <input name="license_number" value={form.license_number} onChange={handleChange} required />
          </div>
          <div>
            <label>License Expiry</label>
            <input type="date" name="license_expiry" value={form.license_expiry} onChange={handleChange} required />
          </div>
          <div>
            <label>Years of Experience</label>
            <input type="number" name="years_experience" value={form.years_experience} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Driver</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={drivers} emptyMessage="No driver profiles yet." />
      </div>
    </Layout>
  );
}
