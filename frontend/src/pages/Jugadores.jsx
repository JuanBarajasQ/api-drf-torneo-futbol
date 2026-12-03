import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import BannerPermiso from '../components/BannerPermiso';
import ConfirmacionEliminar from '../components/ConfirmacionEliminar';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import { esPropietarioRegistro, extraerErroresApi } from '../utils/apiErrores';
import {
  cargarTodosLosEquipos,
  ETIQUETA_POSICION,
  POSICIONES_JUGADOR,
} from '../utils/torneoHelpers';

export const Jugadores = () => {
  const { estaAutenticado, usuarioBackend } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const busquedaUrl = searchParams.get('search') || '';
  const equipoUrl = searchParams.get('equipo') || '';
  const posicionUrl = searchParams.get('posicion') || '';
  const paginaUrl = Math.max(1, Number(searchParams.get('page')) || 1);

  const [textoBusqueda, setTextoBusqueda] = useState(busquedaUrl);
  const [equipos, setEquipos] = useState([]);
  const [jugadores, setJugadores] = useState([]);
  const [totalJugadores, setTotalJugadores] = useState(0);
  const [siguienteUrl, setSiguienteUrl] = useState(null);
  const [anteriorUrl, setAnteriorUrl] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);
  const [avisoSesion, setAvisoSesion] = useState(null);

  const [jugadorAEliminar, setJugadorAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  useEffect(() => {
    setTextoBusqueda(busquedaUrl);
  }, [busquedaUrl]);

  useEffect(() => {
    let activo = true;
    cargarTodosLosEquipos()
      .then((lista) => {
        if (activo) setEquipos(lista);
      })
      .catch(() => {
        // Si falla la lista auxiliar de filtros, la tabla principal sigue manejando el estado de red
      });
    return () => {
      activo = false;
    };
  }, []);

  const cargarJugadores = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const params = { page: paginaUrl };
      if (busquedaUrl.trim()) params.search = busquedaUrl.trim();
      if (equipoUrl) params.equipo = equipoUrl;
      if (posicionUrl) params.posicion = posicionUrl;

      const resp = await apiClient.get('/jugadores/', { params });
      const data = resp.data;
      if (Array.isArray(data)) {
        setJugadores(data);
        setTotalJugadores(data.length);
        setSiguienteUrl(null);
        setAnteriorUrl(null);
      } else {
        setJugadores(Array.isArray(data?.results) ? data.results : []);
        setTotalJugadores(typeof data?.count === 'number' ? data.count : 0);
        setSiguienteUrl(data?.next || null);
        setAnteriorUrl(data?.previous || null);
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(parsed.mensajeGeneral || 'No se pudo conectar con la API de jugadores.');
    } finally {
      setCargando(false);
    }
  }, [busquedaUrl, equipoUrl, posicionUrl, paginaUrl]);

  useEffect(() => {
    cargarJugadores();
  }, [cargarJugadores]);

  const actualizarFiltros = (cambios) => {
    const siguiente = {};
    const searchFinal = cambios.search !== undefined ? cambios.search : busquedaUrl;
    const equipoFinal = cambios.equipo !== undefined ? cambios.equipo : equipoUrl;
    const posicionFinal = cambios.posicion !== undefined ? cambios.posicion : posicionUrl;
    const pageFinal = cambios.page !== undefined ? cambios.page : 1;

    if (searchFinal.trim()) siguiente.search = searchFinal.trim();
    if (equipoFinal) siguiente.equipo = equipoFinal;
    if (posicionFinal) siguiente.posicion = posicionFinal;
    if (pageFinal > 1) siguiente.page = String(pageFinal);

    setSearchParams(siguiente);
  };

  const manejarBuscar = (evento) => {
    evento.preventDefault();
    actualizarFiltros({ search: textoBusqueda, page: 1 });
  };

  const limpiarFiltros = () => {
    setTextoBusqueda('');
    setSearchParams({});
  };

  const hayFiltrosActivos = Boolean(busquedaUrl || equipoUrl || posicionUrl);

  const abrirConfirmacionEliminar = (jugador) => {
    setErrorEliminar(null);
    setErrorPermiso(null);
    setAvisoSesion(null);
    setJugadorAEliminar(jugador);
  };

  const confirmarEliminacion = async () => {
    if (!jugadorAEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await apiClient.delete(`/jugadores/${jugadorAEliminar.id}/`);
      setJugadorAEliminar(null);
      if (jugadores.length === 1 && paginaUrl > 1) {
        actualizarFiltros({ page: paginaUrl - 1 });
      } else {
        cargarJugadores();
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401) {
        setJugadorAEliminar(null);
        setAvisoSesion(parsed.mensajeGeneral);
      } else if (parsed.es403) {
        setJugadorAEliminar(null);
        setErrorPermiso(parsed.mensajeGeneral);
      } else {
        setErrorEliminar(parsed.mensajeGeneral || 'No se pudo eliminar el jugador.');
      }
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="app-container">
      {/* Encabezado */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--accent-pitch)',
              marginBottom: '0.25rem',
            }}
          >
            <Users size={18} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Nómina oficial</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Jugadores del torneo</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '68ch' }}>
            Plantel universitario con dorsales del 1 al 99, filtro por equipo y posición en el campo.
          </p>
        </div>

        <div>
          {estaAutenticado && usuarioBackend ? (
            <Link to="/jugadores/nuevo" className="btn btn-primary">
              <Plus size={16} />
              Registrar jugador
            </Link>
          ) : (
            <Link to="/login" state={{ from: location }} className="btn btn-secondary">
              <Lock size={15} />
              Inicia sesión para registrar
            </Link>
          )}
        </div>
      </div>

      {!estaAutenticado && (
        <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <span>
            Estás navegando en modo lectura. Inicia sesión con Google para registrar o administrar tus jugadores.
          </span>
          <Link to="/login" state={{ from: location }} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            Iniciar sesión
          </Link>
        </div>
      )}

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

      {/* Búsqueda por nombre y filtros por equipo / posición resueltos por la API */}
      <form onSubmit={manejarBuscar} className="filters-bar" role="search">
        <div className="form-group" style={{ flex: '1 1 220px' }}>
          <label htmlFor="buscar-jugador" className="form-label">
            Buscar por nombre
          </label>
          <input
            id="buscar-jugador"
            type="search"
            className="form-input"
            placeholder="Ej. Carlos Mendoza"
            value={textoBusqueda}
            onChange={(e) => setTextoBusqueda(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ flex: '1 1 190px' }}>
          <label htmlFor="filtro-equipo" className="form-label">
            Equipo
          </label>
          <select
            id="filtro-equipo"
            className="form-select"
            value={equipoUrl}
            onChange={(e) => actualizarFiltros({ equipo: e.target.value, page: 1 })}
          >
            <option value="">Todos los equipos</option>
            {equipos.map((eq) => (
              <option key={eq.id} value={String(eq.id)}>
                {eq.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ flex: '1 1 170px' }}>
          <label htmlFor="filtro-posicion" className="form-label">
            Posición
          </label>
          <select
            id="filtro-posicion"
            className="form-select"
            value={posicionUrl}
            onChange={(e) => actualizarFiltros({ posicion: e.target.value, page: 1 })}
          >
            <option value="">Todas las posiciones</option>
            {POSICIONES_JUGADOR.map((pos) => (
              <option key={pos.value} value={pos.value}>
                {pos.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            Buscar
          </button>
          {hayFiltrosActivos && (
            <button type="button" className="btn btn-secondary" onClick={limpiarFiltros}>
              <X size={16} />
              Limpiar
            </button>
          )}
        </div>
      </form>

      {cargando && <EstadoCarga mensaje="Cargando nómina de jugadores..." />}

      {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarJugadores} />}

      {!cargando && !error && jugadores.length === 0 && (
        <EstadoVacio
          mensaje={
            hayFiltrosActivos
              ? 'No hay jugadores que coincidan con los filtros actuales.'
              : 'Aún no hay jugadores inscritos en el torneo.'
          }
          accionTexto={
            hayFiltrosActivos
              ? 'Limpiar filtros'
              : estaAutenticado && usuarioBackend
                ? 'Registrar primer jugador'
                : 'Iniciar sesión para registrar'
          }
          onAccion={() => {
            if (hayFiltrosActivos) {
              limpiarFiltros();
            } else if (estaAutenticado && usuarioBackend) {
              navigate('/jugadores/nuevo');
            } else {
              navigate('/login', { state: { from: location } });
            }
          }}
        />
      )}

      {!cargando && !error && jugadores.length > 0 && (
        <>
          <div className="panel" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '680px' }}>
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-subtle)',
                    backgroundColor: '#FAFAFA',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th style={{ padding: '0.75rem 1rem', width: '80px', textAlign: 'center' }}>Dorsal</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Nombre</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Posición</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Equipo</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {jugadores.map((jugador) => {
                  const esPropietario = Boolean(
                    usuarioBackend && esPropietarioRegistro(jugador, usuarioBackend)
                  );
                  return (
                    <tr key={jugador.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9rem' }}>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <span
                          className="tabular-nums"
                          style={{
                            display: 'inline-block',
                            minWidth: '34px',
                            padding: '0.22rem 0.45rem',
                            backgroundColor: '#EBF5EE',
                            color: 'var(--accent-pitch)',
                            fontWeight: 700,
                            borderRadius: '4px',
                          }}
                        >
                          {jugador.numero ?? '—'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>
                        <Link to={`/jugadores/${jugador.id}`} style={{ color: 'var(--text-primary)' }}>
                          {jugador.nombre}
                        </Link>
                        {esPropietario && (
                          <span className="badge badge-pitch" style={{ marginLeft: '0.5rem' }}>
                            Tu registro
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                        {ETIQUETA_POSICION[jugador.posicion] || jugador.posicion || 'Sin posición'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {jugador.equipo ? (
                          <Link
                            to={`/equipos/${jugador.equipo}`}
                            style={{ color: 'var(--accent-pitch)', fontWeight: 500 }}
                          >
                            {jugador.equipo_nombre || `Equipo #${jugador.equipo}`}
                          </Link>
                        ) : (
                          'Sin equipo'
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <Link
                            to={`/jugadores/${jugador.id}`}
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.76rem' }}
                          >
                            <Eye size={13} />
                            Detalle
                          </Link>
                          {esPropietario && (
                            <>
                              <Link
                                to={`/jugadores/${jugador.id}/editar`}
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.55rem', fontSize: '0.76rem' }}
                              >
                                <Pencil size={13} />
                                Editar
                              </Link>
                              <button
                                type="button"
                                className="btn btn-danger"
                                style={{ padding: '0.25rem 0.55rem', fontSize: '0.76rem' }}
                                onClick={() => abrirConfirmacionEliminar(jugador)}
                              >
                                <Trash2 size={13} />
                                Eliminar
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="pagination-bar">
            <div className="pagination-meta">
              Total de jugadores:{' '}
              <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {totalJugadores}
              </strong>{' '}
              · Página{' '}
              <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {paginaUrl}
              </strong>
            </div>

            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!anteriorUrl || paginaUrl <= 1}
                onClick={() => actualizarFiltros({ page: paginaUrl - 1 })}
              >
                <ChevronLeft size={16} />
                Anterior
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!siguienteUrl}
                onClick={() => actualizarFiltros({ page: paginaUrl + 1 })}
              >
                Siguiente
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmacionEliminar
        abierto={Boolean(jugadorAEliminar)}
        titulo={`Eliminar a "${jugadorAEliminar?.nombre || ''}"`}
        mensaje="Esta acción eliminará la ficha del jugador de forma permanente."
        eliminando={eliminando}
        error={errorEliminar}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setJugadorAEliminar(null)}
      />
    </div>
  );
};

export default Jugadores;
