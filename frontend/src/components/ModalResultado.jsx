import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import apiClient from '../api/client';
import { extraerErroresApi } from '../utils/apiErrores';

/**
 * Modal corto reutilizable para registrar el marcador final de un partido programado.
 */
export const ModalResultado = ({ partido, onCerrar, onGuardado, onErrorPermiso }) => {
  const abierto = Boolean(partido);
  const [golesLocal, setGolesLocal] = useState('0');
  const [golesVisitante, setGolesVisitante] = useState('0');
  const [guardando, setGuardando] = useState(false);
  const [erroresCampos, setErroresCampos] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);

  useEffect(() => {
    if (!partido) return;
    setGolesLocal('0');
    setGolesVisitante('0');
    setErroresCampos({});
    setErrorGeneral(null);
  }, [partido]);

  useEffect(() => {
    if (!abierto) return undefined;
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape' && !guardando) {
        onCerrar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [abierto, guardando, onCerrar]);

  if (!partido) return null;

  const validarEnteroNoNegativo = (valor, etiqueta) => {
    if (valor === '' || valor === null || valor === undefined) {
      return `Ingresa los goles de ${etiqueta}.`;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero < 0) {
      return 'Los goles deben ser un número entero mayor o igual a 0.';
    }
    return '';
  };

  const manejarSubmit = async (evento) => {
    evento.preventDefault();
    setErroresCampos({});
    setErrorGeneral(null);

    const errLocal = validarEnteroNoNegativo(golesLocal, 'equipo local');
    const errVisitante = validarEnteroNoNegativo(golesVisitante, 'equipo visitante');
    if (errLocal || errVisitante) {
      setErroresCampos({
        ...(errLocal ? { goles_local: errLocal } : {}),
        ...(errVisitante ? { goles_visitante: errVisitante } : {}),
      });
      return;
    }

    setGuardando(true);
    try {
      const resp = await apiClient.post(`/partidos/${partido.id}/registrar-resultado/`, {
        goles_local: Number(golesLocal),
        goles_visitante: Number(golesVisitante),
      });
      onGuardado(resp.data);
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401 || parsed.es403) {
        onErrorPermiso(parsed.mensajeGeneral);
        onCerrar();
      } else if (parsed.es400) {
        setErroresCampos(parsed.erroresCampos);
        const mensajeExtra = [parsed.mensajeGeneral, parsed.erroresCampos.estado]
          .filter(Boolean)
          .join(' ');
        if (mensajeExtra) {
          setErrorGeneral(mensajeExtra);
        }
      } else {
        setErrorGeneral(parsed.mensajeGeneral || 'No se pudo registrar el resultado.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const nombreLocal = partido.local_nombre || `Equipo #${partido.local}`;
  const nombreVisitante = partido.visitante_nombre || `Equipo #${partido.visitante}`;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!guardando) onCerrar();
      }}
    >
      <div
        className="panel modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-resultado-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          <h2 id="modal-resultado-titulo" style={{ fontSize: '1.2rem' }}>
            Registrar resultado
          </h2>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.55rem' }}
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar modal de resultado"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{nombreLocal}</strong> vs{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{nombreVisitante}</strong>
        </p>

        {errorGeneral && (
          <div role="alert" className="alert alert-danger">
            <span>{errorGeneral}</span>
          </div>
        )}

        <form onSubmit={manejarSubmit} className="form-stack" noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="goles-local" className="form-label">
                Goles ({nombreLocal})
              </label>
              <input
                id="goles-local"
                type="number"
                min="0"
                step="1"
                className={`form-input tabular-nums ${erroresCampos.goles_local ? 'form-input--error' : ''}`}
                value={golesLocal}
                onChange={(e) => {
                  setGolesLocal(e.target.value);
                  setErroresCampos((prev) => ({ ...prev, goles_local: '' }));
                }}
                disabled={guardando}
                aria-invalid={Boolean(erroresCampos.goles_local)}
              />
              {erroresCampos.goles_local && <p className="form-error">{erroresCampos.goles_local}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="goles-visitante" className="form-label">
                Goles ({nombreVisitante})
              </label>
              <input
                id="goles-visitante"
                type="number"
                min="0"
                step="1"
                className={`form-input tabular-nums ${erroresCampos.goles_visitante ? 'form-input--error' : ''}`}
                value={golesVisitante}
                onChange={(e) => {
                  setGolesVisitante(e.target.value);
                  setErroresCampos((prev) => ({ ...prev, goles_visitante: '' }));
                }}
                disabled={guardando}
                aria-invalid={Boolean(erroresCampos.goles_visitante)}
              />
              {erroresCampos.goles_visitante && (
                <p className="form-error">{erroresCampos.goles_visitante}</p>
              )}
            </div>
          </div>

          <p className="form-hint">
            Al guardar el marcador, el partido pasará a estado jugado y sumará en la tabla de posiciones.
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={onCerrar} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Confirmar marcador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalResultado;
