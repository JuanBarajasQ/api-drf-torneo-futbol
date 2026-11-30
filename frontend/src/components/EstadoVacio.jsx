import React from 'react';
import { Inbox } from 'lucide-react';

export const EstadoVacio = ({
  mensaje = 'No hay registros disponibles en este momento.',
  accionTexto,
  onAccion,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '3rem 1.5rem',
        backgroundColor: 'var(--bg-surface)',
        border: '1px dashed var(--border-subtle)',
        borderRadius: '8px',
        textAlign: 'center',
        margin: '1.5rem 0',
      }}
    >
      <Inbox size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '420px', marginBottom: accionTexto ? '1rem' : '0' }}>
        {mensaje}
      </p>
      {accionTexto && onAccion && (
        <button type="button" onClick={onAccion} className="btn btn-secondary">
          {accionTexto}
        </button>
      )}
    </div>
  );
};

export default EstadoVacio;
