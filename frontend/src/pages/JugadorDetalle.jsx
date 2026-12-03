import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Shield, Trash2, User, Users } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import BannerPermiso from '../components/BannerPermiso';
import ConfirmacionEliminar from '../components/ConfirmacionEliminar';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import { esPropietarioRegistro, extraerErroresApi } from '../utils/apiErrores';
import { ETIQUETA_POSICION } from '../utils/torneoHelpers';

export const JugadorDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { usuarioBackend } = useAuth();

  const [jugador, setJugador] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);
  const [avisoSesion, setAvisoSesion] = useState(null);

  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  const cargarJugador = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiClient.get(`/jugadores/${id}/`);
      setJugador(resp.data);
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(parsed.mensajeGeneral || 'No se pudo cargar la ficha del jugador.');
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    cargarJugador();
  }, [cargarJugador]);

  const esPropietario = Boolean(
    jugador && usuarioBackend && esPropietarioRegistro(jugador, usuarioBackend)
  );

  const manejarEliminar = async () => {
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await apiClient.delete(`/jugadores/${id}/`);
      navigate('/jugadores', { replace: true });
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401) {
        setConfirmarEliminar(false);
        setAvisoSesion(parsed.mensajeGeneral);
      } else if (parsed.es403) {
        setConfirmarEliminar(false);
        setErrorPermiso(parsed.mensajeGeneral);
      } else {
        setErrorEliminar(parsed.mensajeGeneral || 'No se pudo eliminar el jugador.');
      }
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="app-container" style={{ maxWidth: '760px' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/jugadores" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={15} />
          Volver a jugadores
        </Link>
      </div>

      {avisoSesion && (
        <div role="alert" className="alert alert-warning" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <span>{avisoSesion}</span>
          <Link to="/login" state={{ from: location }} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            Iniciar sesión nuevamente
          </Link>
        </div>
      )}

      {errorPermiso && (
        <BannerPermiso mensaje={errorPermiso} onCerrar={() => setErrorPermiso(null)} />
      )}

      {cargando && <EstadoCarga mensaje="Cargando ficha del jugador..." />}

      {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarJugador} />}

      {!cargando && !error && jugador && (
        <section className="panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
              <div
                className="tabular-nums"
                aria-label={`Dorsal ${jugador.numero}`}
                style={{
                  minWidth: '68px',
                  height: '68px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  backgroundColor: '#EBF5EE',
                  border: '1px solid #BBF7D0',
                  color: 'var(--accent-pitch)',
                  fontSize: '1.85rem',
                  fontWeight: 700,
                }}
              >
                {jugador.numero}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-pitch)', fontWeight: 700, fontSize: '0.88rem' }}>
                    <Users size={16} />
                    Ficha de jugador
                  </span>
                  {esPropietario && <span className="badge badge-pitch">Tu registro</span>}
                </div>

                <h1 style={{ fontSize: '1.9rem', marginBottom: '0.45rem' }}>{jugador.nombre}</h1>

                <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                  <div>
                    <strong style={{ color: 'var(--text-primary)' }}>Posición:</strong>{' '}
                    {ETIQUETA_POSICION[jugador.posicion] || jugador.posicion}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Shield size={15} />
                    <strong style={{ color: 'var(--text-primary)' }}>Equipo:</strong>{' '}
                    {jugador.equipo ? (
                      <Link to={`/equipos/${jugador.equipo}`} style={{ color: 'var(--accent-pitch)', fontWeight: 600 }}>
                        {jugador.equipo_nombre || `Equipo #${jugador.equipo}`}
                      </Link>
                    ) : (
                      'Sin equipo'
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <User size={15} />
                    <strong style={{ color: 'var(--text-primary)' }}>Creado por:</strong>{' '}
                    {jugador.creado_por || 'No especificado'}
                  </div>
                </div>
              </div>
            </div>

            {esPropietario && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link to={`/jugadores/${jugador.id}/editar`} className="btn btn-secondary">
                  <Pencil size={15} />
                  Editar
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setErrorEliminar(null);
                    setConfirmarEliminar(true);
                  }}
                >
                  <Trash2 size={15} />
                  Eliminar
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <ConfirmacionEliminar
        abierto={confirmarEliminar}
        titulo={`Eliminar a "${jugador?.nombre || ''}"`}
        mensaje="Esta acción eliminará la ficha del jugador de forma permanente."
        eliminando={eliminando}
        error={errorEliminar}
        onConfirmar={manejarEliminar}
        onCancelar={() => setConfirmarEliminar(false)}
      />
    </div>
  );
};

export default JugadorDetalle;
