import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import api from '../api/axios';

const REPORT_TABS = [
  { key: 'vehicle-utilization', label: 'Vehicle Utilization' },
  { key: 'driver-performance', label: 'Driver Performance' },
  { key: 'fuel-consumption', label: 'Fuel Consumption' },
  { key: 'delivery-history', label: 'Delivery History' }
];

const COLUMN_SETS = {
  'vehicle-utilization': [
    { key: 'registration_number', label: 'Vehicle' },
    { key: 'type', label: 'Type' },
    { key: 'total_trips', label: 'Total Trips' },
    { key: 'total_distance_km', label: 'Distance (km)' },
    { key: 'total_fuel_cost', label: 'Fuel Cost' }
  ],
  'driver-performance': [
    { key: 'driver_name', label: 'Driver' },
    { key: 'total_trips', label: 'Total Trips' },
    { key: 'completed_trips', label: 'Completed' },
    { key: 'delayed_trips', label: 'Delayed' },
    { key: 'rating', label: 'Rating' }
  ],
  'fuel-consumption': [
    { key: 'registration_number', label: 'Vehicle' },
    { key: 'month', label: 'Month' },
    { key: 'total_liters', label: 'Liters' },
    { key: 'total_cost', label: 'Cost' }
  ],
  'delivery-history': [
    { key: 'tracking_number', label: 'Tracking #' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'status', label: 'Status' },
    { key: 'delivered_at', label: 'Delivered At' }
  ]
};

export default function Reports() {
  const [tab, setTab] = useState('vehicle-utilization');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api
      .get(`/dashboard/reports/${tab}`)
      .then((res) => setRows(res.data))
      .catch(() => setError('Failed to load report.'));
  }, [tab]);

  return (
    <Layout>
      <h2 className="page-title">Reports</h2>

      <div className="tabs">
        {REPORT_TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <DataTable columns={COLUMN_SETS[tab]} rows={rows} emptyMessage="No data available for this report yet." />
      </div>
    </Layout>
  );
}
