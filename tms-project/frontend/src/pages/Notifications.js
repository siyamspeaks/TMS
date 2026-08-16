import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/notifications').then((res) => setItems(res.data)).catch(() => setError('Failed to load notifications.'));

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  return (
    <Layout>
      <h2 className="page-title">Notifications</h2>
      {error && <div className="alert-error">{error}</div>}

      {items.length === 0 && <div className="empty-state">You're all caught up — no notifications.</div>}

      <div className="notification-list">
        {items.map((n) => (
          <div key={n.id} className={`notification-item ${n.is_read ? '' : 'unread'}`}>
            <div>
              <strong>{n.title}</strong>
              <p>{n.message}</p>
              <span className="muted">{new Date(n.created_at).toLocaleString()}</span>
            </div>
            {!n.is_read && (
              <button className="btn-secondary btn-sm" onClick={() => markRead(n.id)}>Mark read</button>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
