import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyForm = { shipment_id: '', customer_id: '', amount: '', tax: '', due_date: '' };

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [payingId, setPayingId] = useState(null);
  const [payAmount, setPayAmount] = useState('');

  const load = () => api.get('/invoices').then((res) => setInvoices(res.data)).catch(() => setError('Failed to load invoices.'));

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/invoices', form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create invoice.');
    }
  };

  const submitPayment = async (id) => {
    try {
      await api.post(`/invoices/${id}/pay`, { amount: payAmount, payment_method: 'cash' });
      setPayingId(null);
      setPayAmount('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment.');
    }
  };

  const columns = [
    { key: 'id', label: 'Invoice #' },
    { key: 'tracking_number', label: 'Shipment' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'total_amount', label: 'Total' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge badge-${r.status}`}>{r.status}</span> },
    { key: 'due_date', label: 'Due Date' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'paid' ? (
          <span className="muted">Paid</span>
        ) : payingId === r.id ? (
          <span className="inline-pay">
            <input
              type="number"
              step="0.01"
              placeholder="Amount"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              style={{ width: 90 }}
            />
            <button className="btn-primary btn-sm" onClick={() => submitPayment(r.id)}>Pay</button>
            <button className="btn-secondary btn-sm" onClick={() => setPayingId(null)}>x</button>
          </span>
        ) : (
          <button className="btn-secondary btn-sm" onClick={() => setPayingId(r.id)}>Record Payment</button>
        )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Invoices & Payments</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create Invoice'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Shipment ID</label>
            <input type="number" name="shipment_id" value={form.shipment_id} onChange={handleChange} required />
          </div>
          <div>
            <label>Customer User ID</label>
            <input type="number" name="customer_id" value={form.customer_id} onChange={handleChange} required />
          </div>
          <div>
            <label>Amount</label>
            <input type="number" step="0.01" name="amount" value={form.amount} onChange={handleChange} required />
          </div>
          <div>
            <label>Tax</label>
            <input type="number" step="0.01" name="tax" value={form.tax} onChange={handleChange} />
          </div>
          <div>
            <label>Due Date</label>
            <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Create Invoice</button>
          </div>
        </form>
      )}

      <div className="card">
        <DataTable columns={columns} rows={invoices} emptyMessage="No invoices yet." />
      </div>
    </Layout>
  );
}
