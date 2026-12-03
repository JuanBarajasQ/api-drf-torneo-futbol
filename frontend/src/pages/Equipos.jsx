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
  Shield,
  Trash2,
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

export const Equipos = () => {
  const { estaAutenticado, usuarioBackend } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const busquedaUrl = searchParams.get('search') || '';
  const paginaUrl = Math.max(1, Number(searchParams.get('page')) || 1);

  const [textoBusqueda, setTextoBusqueda] = useState(busquedaUrl);
  const [equipos, setEquipos] = useState([]);
  const [totalEquipos, setTotalEquipos] = useState(0);
  const [siguienteUrl, setSiguienteUrl] = useState(null);
  const [anteriorUrl, setAnteriorUrl] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [avisoSesion, setAvisoSesion] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);

  const [equipoAEliminar, setEquipoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  useEffect(() => {
    setTextoBusqueda(busquedaUrl);
  }, [busquedaUrl]);

  const cargarEquipos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const params = { page: paginaUrl };
      if (busquedaUrl.trim()) {
        params.search = busquedaUrl.trim();
      }
      const resp = await apiClient.get('/equipos/', { params });
      const data = resp.data;
      if (Array.isArray(data)) {
        setEquipos(data);
        setTotalEquipos(data.length);
        setSiguienteUrl(null);
        setAnteriorUrl(null);
      } else {
        setEquipos(Array.isArray(data?.results) ? data.results : []);
        setTotalEquipos(typeof data?.count === 'number' ? data.count : 0);
        setSiguienteUrl(data?.next || null);
        setAnteriorUrl(data?.previous || null);
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(parsed.mensajeGeneral || 'No se pudo conectar con la API de equipos.');
    } finally {
      setCargando(false);
    }
  }, [busquedaUrl, paginaUrl]);

  useEffect(() => {
    cargarEquipos();
  }, [cargarEquipos]);

  const manejarBuscar = (evento) => {
    evento.preventDefault();
    const siguiente = {};
    if (textoBusqueda.trim()) {
      siguiente.search = textoBusqueda.trim();
    }
    setSearchParams(siguiente);
  };

  const limpiarBusqueda = () => {
    setTextoBusqueda('');
    setSearchParams({});
  };

  const cambiarPagina = (nuevaPagina) => {
    const siguiente = { page: String(nuevaPagina) };
    if (busquedaUrl.trim()) {
      siguiente.search = busquedaUrl.trim();
    }
    setSearchParams(siguiente);
  };

  const abrirConfirmacionEliminar = (equipo) => {
    setErrorEliminar(null);
    setErrorPermiso(null);
    setAvisoSesion(null);
    setEquipoAEliminar(equipo);
  };

  const confirmarEliminacion = async () => {
    if (!equipoAEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await apiClient.delete(`/equipos/${equipoAEliminar.id}/`);
      setEquipoAEliminar(null);
      if (equipos.length === 1 && paginaUrl > 1) {
        cambiarPagina(paginaUrl - 1);
      } else {
        cargarEquipos();
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401) {
        setEquipoAEliminar(null);
        setAvisoSesion(parsed.mensajeGeneral);
      } else if (parsed.es403) {
        setEquipoAEliminar(null);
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
            <Shield size={18} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Gestión de clubes</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Equipos del torneo</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '68ch' }}>
            Consulta los clubes inscritos en el campeonato, su plantel de jugadores y el calendario de partidos.
          </p>
        </div>

        <div>
          {estaAutenticado && usuarioBackend ? (
            <Link to="/equipos/nuevo" className="btn btn-primary">
              <Plus size={16} />
              Inscribir equipo
            </Link>
          ) : (
            <Link to="/login" state={{ from: location }} className="btn btn-secondary">
              <Lock size={15} />
              Inicia sesión para inscribir
            </Link>
          )}
        </div>
      </div>

      {!estaAutenticado && (
        <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <span>
            Estás navegando en modo lectura. Inicia sesión con Google para inscribir un nuevo equipo o gestionar tus clubes.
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

      {/* Buscador por nombre o ciudad (resuelto por API) */}
      <form onSubmit={manejarBuscar} className="filters-bar" role="search">
        <div className="form-group" style={{ flex: '1 1 260px' }}>
          <label htmlFor="buscar-equipo" className="form-label">
            Buscar por nombre o ciudad
          </label>
          <input
            id="buscar-equipo"
            type="search"
            className="form-input"
            placeholder="Ej. Ingeniería Sistemas o Cúcuta"
            value={textoBusqueda}
            onChange={(e) => setTextoBusqueda(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            Buscar
          </button>
          {busquedaUrl && (
            <button type="button" className="btn btn-secondary" onClick={limpiarBusqueda}>
              <X size={16} />
              Limpiar
            </button>
          )}
        </div>
      </form>

      {cargando && <EstadoCarga mensaje="Cargando lista de equipos..." />}

      {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarEquipos} />}

      {!cargando && !error && equipos.length === 0 && (
        <EstadoVacio
          mensaje={
            busquedaUrl
              ? `No se encontraron equipos que coincidan con "${busquedaUrl}".`
              : 'Aún no hay equipos registrados en el torneo.'
          }
          accionTexto={
            busquedaUrl
              ? 'Limpiar búsqueda'
              : estaAutenticado && usuarioBackend
                ? 'Inscribir primer equipo'
                : 'Iniciar sesión para inscribir'
          }
          onAccion={() => {
            if (busquedaUrl) {
              limpiarBusqueda();
            } else if (estaAutenticado && usuarioBackend) {
              navigate('/equipos/nuevo');
            } else {
              navigate('/login', { state: { from: location } });
            }
          }}
        />
      )}

      {!cargando && !error && equipos.length > 0 && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: '1.15rem',
            }}
          >
            {equipos.map((equipo) => {
              const esPropietario = Boolean(
                usuarioBackend && esPropietarioRegistro(equipo, usuarioBackend)
              );

              return (
                <article
                  key={equipo.id}
                  className="panel"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '0.5rem',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <h2 style={{ fontSize: '1.18rem', lineHeight: 1.25 }}>
                        <Link
                          to={`/equipos/${equipo.id}`}
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {equipo.nombre}
                        </Link>
                      </h2>
                      {esPropietario && <span className="badge badge-pitch">Tu registro</span>}
                    </div>

                    <dl style={{ display: 'grid', gap: '0.35rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <dt>Ciudad:</dt>
                        <dd style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{equipo.ciudad}</dd>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <dt>Jugadores:</dt>
                        <dd className="tabular-nums" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                          {equipo.total_jugadores ?? 0}
                        </dd>
                      </div>
                      {equipo.creado_por && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <dt>Registrado por:</dt>
                          <dd
                            style={{
                              color: 'var(--text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '180px',
                            }}
                            title={equipo.creado_por}
                          >
                            {equipo.creado_por}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid var(--border-subtle)',
                      paddingTop: '0.85rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Link
                      to={`/equipos/${equipo.id}`}
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                    >
                      <Eye size={14} />
                      Ver detalle
                    </Link>

                    {esPropietario && (
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <Link
                          to={`/equipos/${equipo.id}/editar`}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                        >
                          <Pencil size={14} />
                          Editar
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                          onClick={() => abrirConfirmacionEliminar(equipo)}
                        >
                          <Trash2 size={14} />
                          Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Paginación */}
          <div className="pagination-bar">
            <div className="pagination-meta">
              Total de equipos:{' '}
              <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {totalEquipos}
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
                onClick={() => cambiarPagina(paginaUrl - 1)}
              >
                <ChevronLeft size={16} />
                Anterior
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!siguienteUrl}
                onClick={() => cambiarPagina(paginaUrl + 1)}
              >
                Siguiente
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmacionEliminar
        abierto={Boolean(equipoAEliminar)}
        titulo={`Eliminar "${equipoAEliminar?.nombre || ''}"`}
        mensaje="Esta acción eliminará el equipo de forma permanente. Si tiene jugadores o partidos asociados, el servidor impedirá borrarlo."
        eliminando={eliminando}
        error={errorEliminar}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setEquipoAEliminar(null)}
      />
    </div>
  );
};

export default Equipos;
