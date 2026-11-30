import React from 'react';
import { Loader2 } from 'lucide-react';

export const EstadoCarga = ({ mensaje = 'Cargando datos...' }) => {
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        textAlign: 'center',
        margin: '1.5rem 0',
      }}
    >
      <Loader2
        size={32}
        style={{
          color: 'var(--accent-pitch)',
          animation: 'spin 1s linear infinite',
          marginBottom: '1rem',
        }}
      />
      <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
        {mensaje}
      </p>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '420px' }}>
        El servidor en Render puede tardar hasta un minuto en despertar en la primera visita.
      </p>
    </div>
  );
};

export default EstadoCarga;
