import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = {
  customer_id: '', package_description: '', weight_kg: '', pickup_address: '', delivery_address: ''
};

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/shipments').then((res) => setShipments(res.data)).catch(() => setError('Failed to load shipments.'));

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/shipments', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book shipment.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/shipments/${id}/status`, { status });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update shipment status.');
    }
  };

  const columns = [
    { key: 'tracking_number', label: 'Tracking #' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'package_description', label: 'Package' },
    { key: 'pickup_address', label: 'Pickup' },
    { key: 'delivery_address', label: 'Delivery' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <select value="" onChange={(e) => e.target.value && updateStatus(r.id, e.target.value)}>
          <option value="">Update status…</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
        </select>
      )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Shipments</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Book Shipment'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Customer User ID</label>
            <input type="number" name="customer_id" value={form.customer_id} onChange={handleChange} required />
          </div>
          <div>
            <label>Package Description</label>
            <input name="package_description" value={form.package_description} onChange={handleChange} />
          </div>
          <div>
            <label>Weight (kg)</label>
            <input type="number" step="0.01" name="weight_kg" value={form.weight_kg} onChange={handleChange} />
          </div>
          <div>
            <label>Pickup Address</label>
            <input name="pickup_address" value={form.pickup_address} onChange={handleChange} required />
          </div>
          <div>
            <label>Delivery Address</label>
            <input name="delivery_address" value={form.delivery_address} onChange={handleChange} required />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Book Shipment</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={shipments} emptyMessage="No shipments booked yet." />
      </div>
    </Layout>
  );
}
