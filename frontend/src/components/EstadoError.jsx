import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

export const EstadoError = ({
  mensaje = 'No se pudo conectar con la API',
  detalle,
  onReintentar,
}) => {
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '2.5rem 1.5rem',
        backgroundColor: '#FEF2F2',
        border: '1px solid #FECACA',
        borderRadius: '8px',
        textAlign: 'center',
        margin: '1.5rem 0',
      }}
    >
      <AlertTriangle size={32} style={{ color: 'var(--status-danger)', marginBottom: '0.75rem' }} />
      <h3 style={{ fontSize: '1.1rem', color: 'var(--status-danger)', marginBottom: '0.35rem' }}>
        {mensaje}
      </h3>
      {detalle && (
        <p style={{ fontSize: '0.875rem', color: '#7F1D1D', marginBottom: '1rem', maxWidth: '480px' }}>
          {detalle}
        </p>
      )}
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="btn btn-secondary"
          style={{ marginTop: '0.5rem' }}
        >
          <RotateCw size={16} />
          Reintentar
        </button>
      )}
    </div>
  );
};

export default EstadoError;
