import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export const Layout = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
          padding: '1.5rem 0',
          marginTop: '3rem',
        }}
      >
        <div
          className="app-container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            paddingTop: 0,
            paddingBottom: 0,
          }}
        >
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Torneo de Fútbol UFPS</strong> · Liga Universitaria
          </div>
          <div>
            API REST Django + DRF &bull; Firebase Auth &bull; React SPA
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
