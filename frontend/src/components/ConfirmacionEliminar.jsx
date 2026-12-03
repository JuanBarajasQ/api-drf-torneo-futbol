import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Diálogo de confirmación reutilizable para operaciones destructivas (DELETE).
 */
export const ConfirmacionEliminar = ({
  abierto,
  titulo = 'Confirmar eliminación',
  mensaje = '¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.',
  textoConfirmar = 'Eliminar',
  eliminando = false,
  error = null,
  onConfirmar,
  onCancelar,
}) => {
  useEffect(() => {
    if (!abierto) return undefined;
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape' && !eliminando && onCancelar) {
        onCancelar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [abierto, eliminando, onCancelar]);

  if (!abierto) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!eliminando && onCancelar) onCancelar();
      }}
    >
      <div
        className="panel modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmacion-eliminar-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
          <div
            style={{
              padding: '0.5rem',
              borderRadius: '6px',
              backgroundColor: '#FEF2F2',
              color: 'var(--status-danger)',
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 id="confirmacion-eliminar-titulo" style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>
              {titulo}
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {mensaje}
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="alert alert-danger" style={{ marginBottom: '1rem' }}>
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelar}
            disabled={eliminando}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirmar}
            disabled={eliminando}
          >
            {eliminando ? 'Eliminando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmacionEliminar;
