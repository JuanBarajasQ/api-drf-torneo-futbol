import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import BannerPermiso from '../components/BannerPermiso';
import ConfirmacionEliminar from '../components/ConfirmacionEliminar';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import ModalResultado from '../components/ModalResultado';
import { esPropietarioRegistro, extraerErroresApi } from '../utils/apiErrores';
import { ETIQUETA_POSICION } from '../utils/torneoHelpers';

const cargarTodosJugadoresEquipo = async (equipoId) => {
  const acumulado = [];
  let pagina = 1;
  let haySiguiente = true;

  while (haySiguiente) {
    const resp = await apiClient.get('/jugadores/', {
      params: { equipo: equipoId, page: pagina },
    });
    const data = resp.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (Array.isArray(data?.results)) {
      acumulado.push(...data.results);
    }
    haySiguiente = Boolean(data?.next);
    pagina += 1;
  }

  return acumulado;
};

export const EquipoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { estaAutenticado, usuarioBackend } = useAuth();

  const [equipo, setEquipo] = useState(null);
  const [jugadores, setJugadores] = useState([]);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);
  const [avisoSesion, setAvisoSesion] = useState(null);

  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);
  const [partidoResultado, setPartidoResultado] = useState(null);

  const cargarDetalle = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [respEquipo, respPartidos, listaJugadores] = await Promise.all([
        apiClient.get(`/equipos/${id}/`),
        apiClient.get(`/equipos/${id}/partidos/`),
        cargarTodosJugadoresEquipo(id),
      ]);

      setEquipo(respEquipo.data);
      const partidosData = Array.isArray(respPartidos.data)
        ? respPartidos.data
        : respPartidos.data?.results || [];
      setPartidos(partidosData);
      setJugadores(listaJugadores);
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(parsed.mensajeGeneral || 'No se pudo cargar el detalle del equipo.');
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    cargarDetalle();
  }, [cargarDetalle]);

  const esPropietario = Boolean(
    equipo && usuarioBackend && esPropietarioRegistro(equipo, usuarioBackend)
  );

  const manejarEliminar = async () => {
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await apiClient.delete(`/equipos/${id}/`);
      navigate('/equipos', { replace: true });
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401) {
        setConfirmarEliminar(false);
        setAvisoSesion(parsed.mensajeGeneral);
      } else if (parsed.es403) {
        setConfirmarEliminar(false);
        setErrorPermiso(parsed.mensajeGeneral);
      } else {
        setErrorEliminar(parsed.mensajeGeneral || 'No se pudo eliminar el equipo.');
      }
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="app-container">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/equipos" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={15} />
          Volver a equipos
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

      {cargando && <EstadoCarga mensaje="Cargando ficha del equipo..." />}

      {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarDetalle} />}

      {!cargando && !error && equipo && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Cabecera del equipo */}
          <section className="panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-pitch)', fontWeight: 700, fontSize: '0.88rem' }}>
                    <Shield size={16} />
                    Ficha oficial del club
                  </span>
                  {esPropietario && <span className="badge badge-pitch">Tu registro</span>}
                </div>

                <h1 style={{ fontSize: '2rem', marginBottom: '0.6rem' }}>{equipo.nombre}</h1>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={16} />
                    <strong style={{ color: 'var(--text-primary)' }}>Ciudad:</strong> {equipo.ciudad}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Users size={16} />
                    <strong style={{ color: 'var(--text-primary)' }}>Jugadores:</strong>{' '}
                    <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {equipo.total_jugadores ?? jugadores.length}
                    </span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <User size={16} />
                    <strong style={{ color: 'var(--text-primary)' }}>Creado por:</strong>{' '}
                    {equipo.creado_por || 'No especificado'}
                  </span>
                </div>
              </div>

              {esPropietario && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link to={`/equipos/${equipo.id}/editar`} className="btn btn-secondary">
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

          {/* Nómina de jugadores del equipo */}
          <section className="panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.25rem' }}>Nómina de jugadores</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Plantilla inscrita en este club.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link
                  to={`/jugadores?equipo=${equipo.id}`}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '0.4rem 0.75rem' }}
                >
                  Ver en nómina general
                </Link>
                {estaAutenticado && usuarioBackend && (
                  <Link
                    to={`/jugadores/nuevo?equipo=${equipo.id}`}
                    className="btn btn-primary"
                    style={{ fontSize: '0.82rem', padding: '0.4rem 0.75rem' }}
                  >
                    <Plus size={15} />
                    Registrar jugador
                  </Link>
                )}
              </div>
            </div>

            {jugadores.length === 0 ? (
              <EstadoVacio mensaje="Este equipo aún no tiene jugadores inscritos." />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '520px' }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: '2px solid var(--border-subtle)',
                        fontSize: '0.82rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <th style={{ padding: '0.65rem 0.75rem', width: '80px', textAlign: 'center' }}>Dorsal</th>
                      <th style={{ padding: '0.65rem 0.75rem' }}>Nombre</th>
                      <th style={{ padding: '0.65rem 0.75rem' }}>Posición</th>
                      <th style={{ padding: '0.65rem 0.75rem', textAlign: 'right' }}>Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jugadores.map((jugador) => (
                      <tr key={jugador.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9rem' }}>
                        <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center' }}>
                          <span
                            className="tabular-nums"
                            style={{
                              display: 'inline-block',
                              minWidth: '34px',
                              padding: '0.2rem 0.45rem',
                              backgroundColor: '#EBF5EE',
                              color: 'var(--accent-pitch)',
                              fontWeight: 700,
                              borderRadius: '4px',
                            }}
                          >
                            {jugador.numero}
                          </span>
                        </td>
                        <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>
                          <Link to={`/jugadores/${jugador.id}`}>{jugador.nombre}</Link>
                        </td>
                        <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)' }}>
                          {ETIQUETA_POSICION[jugador.posicion] || jugador.posicion}
                        </td>
                        <td style={{ padding: '0.65rem 0.75rem', textAlign: 'right' }}>
                          <Link
                            to={`/jugadores/${jugador.id}`}
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                          >
                            Ver ficha
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Partidos del equipo */}
          <section className="panel">
            <div style={{ marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Calendar size={18} color="var(--accent-pitch)" />
                Partidos del equipo
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Encuentros disputados y programados como local o visitante.
              </p>
            </div>

            {partidos.length === 0 ? (
              <EstadoVacio mensaje="Este equipo aún no tiene partidos programados o jugados." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {partidos.map((partido) => {
                  const jugado = partido.estado === 'jugado';
                  const puedeRegistrarResultado = Boolean(
                    !jugado &&
                      usuarioBackend &&
                      esPropietarioRegistro(partido, usuarioBackend)
                  );
                  return (
                    <div
                      key={partido.id}
                      style={{
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '6px',
                        padding: '0.9rem 1rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                      }}
                    >
                      <div style={{ minWidth: '170px' }}>
                        <span className={`badge ${jugado ? 'badge-pitch' : 'badge-amber'}`} style={{ marginBottom: '0.3rem' }}>
                          {jugado ? 'Jugado' : 'Programado'}
                        </span>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {partido.fecha
                            ? new Date(partido.fecha).toLocaleString('es-CO', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'Fecha por definir'}
                        </div>
                        {partido.estadio && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Estadio: {partido.estadio}
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.85rem',
                          flex: '1 1 260px',
                          justifyContent: 'center',
                        }}
                      >
                        <span style={{ fontWeight: 600, textAlign: 'right', flex: 1 }}>
                          {partido.local_nombre || `Equipo #${partido.local}`}
                        </span>
                        <span
                          className="tabular-nums"
                          style={{
                            padding: '0.3rem 0.7rem',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '6px',
                            backgroundColor: jugado ? '#F0FDF4' : 'var(--bg-canvas)',
                            color: jugado ? 'var(--accent-pitch)' : 'var(--text-muted)',
                            fontWeight: 700,
                            fontSize: '1.05rem',
                          }}
                        >
                          {jugado
                            ? `${partido.goles_local ?? 0} - ${partido.goles_visitante ?? 0}`
                            : 'vs'}
                        </span>
                        <span style={{ fontWeight: 600, textAlign: 'left', flex: 1 }}>
                          {partido.visitante_nombre || `Equipo #${partido.visitante}`}
                        </span>
                      </div>

                      {puedeRegistrarResultado && (
                        <div>
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                            onClick={() => {
                              setErrorPermiso(null);
                              setPartidoResultado(partido);
                            }}
                          >
                            <Trophy size={14} />
                            Registrar resultado
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <ModalResultado
        partido={partidoResultado}
        onCerrar={() => setPartidoResultado(null)}
        onGuardado={(partidoActualizado) => {
          setPartidoResultado(null);
          if (partidoActualizado?.id) {
            setPartidos((prev) =>
              prev.map((item) => (item.id === partidoActualizado.id ? partidoActualizado : item))
            );
          } else {
            cargarDetalle();
          }
        }}
        onErrorPermiso={(mensaje) => setErrorPermiso(mensaje)}
      />

      <ConfirmacionEliminar
        abierto={confirmarEliminar}
        titulo={`Eliminar "${equipo?.nombre || ''}"`}
        mensaje="Esta acción eliminará el equipo de forma permanente. Si tiene jugadores o partidos asociados, el servidor impedirá borrarlo."
        eliminando={eliminando}
        error={errorEliminar}
        onConfirmar={manejarEliminar}
        onCancelar={() => setConfirmarEliminar(false)}
      />
    </div>
  );
};

export default EquipoDetalle;
