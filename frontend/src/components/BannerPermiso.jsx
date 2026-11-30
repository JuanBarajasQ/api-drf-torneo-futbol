import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const BannerPermiso = ({
  mensaje = 'No tienes permiso para modificar este registro (403)',
  onCerrar,
}) => {
  return (
    <div
      role="alert"
      className="alert alert-danger"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <ShieldAlert size={20} style={{ flexShrink: 0 }} />
        <span>{mensaje}</span>
      </div>
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontSize: '1rem',
            padding: '0.2rem 0.4rem',
          }}
          aria-label="Cerrar aviso"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default BannerPermiso;
