import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/vehicles', label: 'Vehicles', icon: '🚚' },
  { to: '/drivers', label: 'Drivers', icon: '🧑‍✈️' },
  { to: '/trips', label: 'Trips', icon: '🗺️' },
  { to: '/shipments', label: 'Shipments', icon: '📦' },
  { to: '/maintenance', label: 'Maintenance', icon: '🔧' },
  { to: '/fuel-expenses', label: 'Fuel & Expenses', icon: '⛽' },
  { to: '/invoices', label: 'Invoices', icon: '💳' },
  { to: '/reports', label: 'Reports', icon: '📈' },
  { to: '/notifications', label: 'Notifications', icon: '🔔' }
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">🚛 TMS</div>
        <nav>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
            >
              <span className="nav-icon">{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div />
          <div className="user-box">
            <span>{user?.name} <em>({user?.role})</em></span>
            <button className="btn-secondary" onClick={handleLogout}>Logout</button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
