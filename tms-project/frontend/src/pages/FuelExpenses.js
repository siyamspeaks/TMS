import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const emptyFuelForm = { vehicle_id: '', trip_id: '', liters: '', cost: '', odometer_km: '', fuel_date: '' };
const emptyExpenseForm = { vehicle_id: '', trip_id: '', type: 'toll', amount: '', expense_date: '', description: '' };

export default function FuelExpenses() {
  const [tab, setTab] = useState('fuel');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [fuelForm, setFuelForm] = useState(emptyFuelForm);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/fuel-logs').then((res) => setFuelLogs(res.data)).catch(() => {});
    api.get('/expenses').then((res) => setExpenses(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
    api.get('/vehicles').then((res) => setVehicles(res.data)).catch(() => {});
  }, []);

  const submitFuel = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/fuel-logs', fuelForm);
      setFuelForm(emptyFuelForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log fuel entry.');
    }
  };

  const submitExpense = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/expenses', expenseForm);
      setExpenseForm(emptyExpenseForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log expense.');
    }
  };

  const fuelColumns = [
    { key: 'vehicle_id', label: 'Vehicle ID' },
    { key: 'liters', label: 'Liters' },
    { key: 'cost', label: 'Cost' },
    { key: 'odometer_km', label: 'Odometer' },
    { key: 'fuel_date', label: 'Date' }
  ];

  const expenseColumns = [
    { key: 'vehicle_id', label: 'Vehicle ID' },
    { key: 'type', label: 'Type' },
    { key: 'amount', label: 'Amount' },
    { key: 'expense_date', label: 'Date' },
    { key: 'description', label: 'Description' }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Fuel & Expenses</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : `+ Add ${tab === 'fuel' ? 'Fuel Log' : 'Expense'}`}
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'fuel' ? 'active' : ''}`} onClick={() => { setTab('fuel'); setShowForm(false); }}>Fuel Logs</button>
        <button className={`tab ${tab === 'expenses' ? 'active' : ''}`} onClick={() => { setTab('expenses'); setShowForm(false); }}>Expenses</button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && tab === 'fuel' && (
        <form className="card form-grid" onSubmit={submitFuel}>
          <div>
            <label>Vehicle</label>
            <select value={fuelForm.vehicle_id} onChange={(e) => setFuelForm({ ...fuelForm, vehicle_id: e.target.value })} required>
              <option value="">Select vehicle…</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
            </select>
          </div>
          <div>
            <label>Trip ID (optional)</label>
            <input value={fuelForm.trip_id} onChange={(e) => setFuelForm({ ...fuelForm, trip_id: e.target.value })} />
          </div>
          <div>
            <label>Liters</label>
            <input type="number" step="0.01" value={fuelForm.liters} onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })} required />
          </div>
          <div>
            <label>Cost</label>
            <input type="number" step="0.01" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} required />
          </div>
          <div>
            <label>Odometer (km)</label>
            <input type="number" value={fuelForm.odometer_km} onChange={(e) => setFuelForm({ ...fuelForm, odometer_km: e.target.value })} />
          </div>
          <div>
            <label>Date</label>
            <input type="date" value={fuelForm.fuel_date} onChange={(e) => setFuelForm({ ...fuelForm, fuel_date: e.target.value })} required />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Fuel Log</button>
          </div>
        </form>
      )}

      {showForm && tab === 'expenses' && (
        <form className="card form-grid" onSubmit={submitExpense}>
          <div>
            <label>Vehicle</label>
            <select value={expenseForm.vehicle_id} onChange={(e) => setExpenseForm({ ...expenseForm, vehicle_id: e.target.value })}>
              <option value="">Select vehicle…</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
            </select>
          </div>
          <div>
            <label>Trip ID (optional)</label>
            <input value={expenseForm.trip_id} onChange={(e) => setExpenseForm({ ...expenseForm, trip_id: e.target.value })} />
          </div>
          <div>
            <label>Type</label>
            <select value={expenseForm.type} onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}>
              <option value="toll">Toll</option>
              <option value="repair">Repair</option>
              <option value="parking">Parking</option>
              <option value="fine">Fine</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label>Amount</label>
            <input type="number" step="0.01" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} required />
          </div>
          <div>
            <label>Date</label>
            <input type="date" value={expenseForm.expense_date} onChange={(e) => setExpenseForm({ ...expenseForm, expense_date: e.target.value })} required />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <input value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} />
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit">Save Expense</button>
          </div>
        </form>
      )}

      <div className="card">
        {tab === 'fuel'
          ? <DataTable columns={fuelColumns} rows={fuelLogs} emptyMessage="No fuel logs yet." />
          : <DataTable columns={expenseColumns} rows={expenses} emptyMessage="No expenses logged yet." />}
      </div>
    </Layout>
  );
}
