import React from 'react';

export default function StatCard({ label, value, icon, accent }) {
  return (
    <div className="stat-card" style={{ borderTopColor: accent || '#2563eb' }}>
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
