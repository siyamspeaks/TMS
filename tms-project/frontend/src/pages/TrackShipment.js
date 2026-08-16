import React, { useState } from 'react';
import api from '../api/axios';

export default function TrackShipment() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/shipments/track/${trackingNumber}`);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Shipment not found.');
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>📦 Track Shipment</h1>
        <label>Tracking Number</label>
        <input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} required placeholder="e.g. TMS123456789012" />
        <button className="btn-primary" type="submit">Track</button>

        {error && <div className="alert-error">{error}</div>}

        {result && (
          <div className="tracking-result">
            <p><strong>Status:</strong> <span className={`badge badge-${result.status}`}>{result.status}</span></p>
            <p><strong>Pickup:</strong> {result.pickup_address}</p>
            <p><strong>Delivery:</strong> {result.delivery_address}</p>
            {result.delivered_at && <p><strong>Delivered At:</strong> {new Date(result.delivered_at).toLocaleString()}</p>}
          </div>
        )}
      </form>
    </div>
  );
}
