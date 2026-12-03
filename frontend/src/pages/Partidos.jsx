import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  User,
  X,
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
import {
  aDatetimeLocal,
  cargarTodosLosEquipos,
  formatearFechaPartido,
} from '../utils/torneoHelpers';

const ModalPartido = ({
  abierto,
  partidoEditando,
  equipos,
  cargandoEquipos,
  errorEquipos,
  onReintentarEquipos,
  onCerrar,
  onGuardado,
  onErrorPermiso,
}) => {
  const esEdicion = Boolean(partidoEditando);

  const [local, setLocal] = useState('');
  const [visitante, setVisitante] = useState('');
  const [fecha, setFecha] = useState('');
  const [estadio, setEstadio] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [erroresCampos, setErroresCampos] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);

  useEffect(() => {
    if (!abierto) return;
    setErroresCampos({});
    setErrorGeneral(null);

    if (partidoEditando) {
      setLocal(partidoEditando.local != null ? String(partidoEditando.local) : '');
      setVisitante(partidoEditando.visitante != null ? String(partidoEditando.visitante) : '');
      setFecha(aDatetimeLocal(partidoEditando.fecha));
      setEstadio(partidoEditando.estadio || '');
    } else {
      setLocal('');
      setVisitante('');
      setFecha('');
      setEstadio('');
    }
  }, [abierto, partidoEditando]);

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

  if (!abierto) return null;

  const limpiarError = (campo) => {
    if (erroresCampos[campo]) {
      setErroresCampos((prev) => ({ ...prev, [campo]: '' }));
    }
    if (errorGeneral) {
      setErrorGeneral(null);
    }
  };

  const validarCliente = () => {
    const errores = {};
    if (!local) {
      errores.local = 'Selecciona el equipo local.';
    }
    if (!visitante) {
      errores.visitante = 'Selecciona el equipo visitante.';
    } else if (local && local === visitante) {
      errores.visitante = 'Un equipo no puede jugar contra sí mismo.';
    }
    if (!fecha) {
      errores.fecha = 'Indica la fecha y hora del partido.';
    } else if (Number.isNaN(new Date(fecha).getTime())) {
      errores.fecha = 'Ingresa una fecha y hora válida.';
    }
    if (!estadio.trim()) {
      errores.estadio = 'Ingresa el nombre del estadio.';
    }
    return errores;
  };

  const manejarSubmit = async (evento) => {
    evento.preventDefault();
    setErroresCampos({});
    setErrorGeneral(null);

    const erroresLocales = validarCliente();
    if (Object.keys(erroresLocales).length > 0) {
      setErroresCampos(erroresLocales);
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        local: Number(local),
        visitante: Number(visitante),
        fecha: new Date(fecha).toISOString(),
        estadio: estadio.trim(),
      };

      if (esEdicion) {
        await apiClient.patch(`/partidos/${partidoEditando.id}/`, payload);
      } else {
        await apiClient.post('/partidos/', payload);
      }

      onGuardado();
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401 || parsed.es403) {
        onErrorPermiso(parsed.mensajeGeneral);
        onCerrar();
      } else if (parsed.es400) {
        setErroresCampos(parsed.erroresCampos);
        if (parsed.mensajeGeneral) {
          setErrorGeneral(parsed.mensajeGeneral);
        }
      } else {
        setErrorGeneral(parsed.mensajeGeneral || 'No se pudo guardar el partido.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!guardando) onCerrar();
      }}
    >
      <div
        className="panel modal-dialog modal-dialog--form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-partido-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <h2 id="modal-partido-titulo" style={{ fontSize: '1.25rem' }}>
            {esEdicion ? 'Editar partido' : 'Programar partido'}
          </h2>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.55rem' }}
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar formulario de partido"
          >
            <X size={16} />
          </button>
        </div>

        {errorEquipos && (
          <div role="alert" className="alert alert-danger" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{errorEquipos}</span>
            <button type="button" className="btn btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }} onClick={onReintentarEquipos}>
              Reintentar
            </button>
          </div>
        )}

        {errorGeneral && (
          <div role="alert" className="alert alert-danger">
            <span>{errorGeneral}</span>
          </div>
        )}

        <form onSubmit={manejarSubmit} className="form-stack" noValidate>
          <div className="form-group">
            <label htmlFor="partido-local" className="form-label">
              Equipo local
            </label>
            <select
              id="partido-local"
              className={`form-select ${erroresCampos.local ? 'form-select--error' : ''}`}
              value={local}
              onChange={(e) => {
                setLocal(e.target.value);
                limpiarError('local');
              }}
              disabled={guardando || cargandoEquipos}
              aria-invalid={Boolean(erroresCampos.local)}
            >
              <option value="">
                {cargandoEquipos ? 'Cargando equipos...' : 'Selecciona el equipo local'}
              </option>
              {equipos.map((eq) => (
                <option key={eq.id} value={String(eq.id)}>
                  {eq.nombre}
                </option>
              ))}
            </select>
            {erroresCampos.local && <p className="form-error">{erroresCampos.local}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="partido-visitante" className="form-label">
              Equipo visitante
            </label>
            <select
              id="partido-visitante"
              className={`form-select ${erroresCampos.visitante ? 'form-select--error' : ''}`}
              value={visitante}
              onChange={(e) => {
                setVisitante(e.target.value);
                limpiarError('visitante');
              }}
              disabled={guardando || cargandoEquipos}
              aria-invalid={Boolean(erroresCampos.visitante)}
            >
              <option value="">
                {cargandoEquipos ? 'Cargando equipos...' : 'Selecciona el equipo visitante'}
              </option>
              {equipos.map((eq) => (
                <option key={eq.id} value={String(eq.id)}>
                  {eq.nombre}
                </option>
              ))}
            </select>
            {erroresCampos.visitante && <p className="form-error">{erroresCampos.visitante}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="partido-fecha" className="form-label">
              Fecha y hora
            </label>
            <input
              id="partido-fecha"
              type="datetime-local"
              className={`form-input ${erroresCampos.fecha ? 'form-input--error' : ''}`}
              value={fecha}
              onChange={(e) => {
                setFecha(e.target.value);
                limpiarError('fecha');
              }}
              disabled={guardando}
              aria-invalid={Boolean(erroresCampos.fecha)}
            />
            {erroresCampos.fecha && <p className="form-error">{erroresCampos.fecha}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="partido-estadio" className="form-label">
              Estadio
            </label>
            <input
              id="partido-estadio"
              type="text"
              maxLength={150}
              placeholder="Ej. Cancha Principal UFPS"
              className={`form-input ${erroresCampos.estadio ? 'form-input--error' : ''}`}
              value={estadio}
              onChange={(e) => {
                setEstadio(e.target.value);
                limpiarError('estadio');
              }}
              disabled={guardando}
              aria-invalid={Boolean(erroresCampos.estadio)}
            />
            {erroresCampos.estadio && <p className="form-error">{erroresCampos.estadio}</p>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onCerrar} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={guardando || cargandoEquipos}>
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Programar partido'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const Partidos = () => {
  const { user, usuarioBackend } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const estadoUrl = searchParams.get('estado') || '';
  const localUrl = searchParams.get('local') || '';
  const visitanteUrl = searchParams.get('visitante') || '';
  const paginaUrl = Math.max(1, Number(searchParams.get('page')) || 1);

  const [partidos, setPartidos] = useState([]);
  const [totalPartidos, setTotalPartidos] = useState(0);
  const [siguienteUrl, setSiguienteUrl] = useState(null);
  const [anteriorUrl, setAnteriorUrl] = useState(null);

  const [equipos, setEquipos] = useState([]);
  const [cargandoEquipos, setCargandoEquipos] = useState(false);
  const [errorEquipos, setErrorEquipos] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);

  const [modalPartidoAbierto, setModalPartidoAbierto] = useState(false);
  const [partidoEditando, setPartidoEditando] = useState(null);
  const [partidoResultado, setPartidoResultado] = useState(null);

  const [partidoAEliminar, setPartidoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  const sesionActiva = Boolean(user && usuarioBackend);

  const cargarEquiposDisponibles = useCallback(async () => {
    setCargandoEquipos(true);
    setErrorEquipos(null);
    try {
      const lista = await cargarTodosLosEquipos();
      setEquipos(lista);
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setErrorEquipos(parsed.mensajeGeneral || 'No se pudieron cargar los equipos.');
    } finally {
      setCargandoEquipos(false);
    }
  }, []);

  useEffect(() => {
    cargarEquiposDisponibles();
  }, [cargarEquiposDisponibles]);

  const cargarPartidos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const params = { page: paginaUrl };
      if (estadoUrl) params.estado = estadoUrl;
      if (localUrl) params.local = localUrl;
      if (visitanteUrl) params.visitante = visitanteUrl;

      const resp = await apiClient.get('/partidos/', { params });
      const data = resp.data;
      if (Array.isArray(data)) {
        setPartidos(data);
        setTotalPartidos(data.length);
        setSiguienteUrl(null);
        setAnteriorUrl(null);
      } else {
        setPartidos(Array.isArray(data?.results) ? data.results : []);
        setTotalPartidos(typeof data?.count === 'number' ? data.count : 0);
        setSiguienteUrl(data?.next || null);
        setAnteriorUrl(data?.previous || null);
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(parsed.mensajeGeneral || 'No se pudo conectar con la API de partidos.');
    } finally {
      setCargando(false);
    }
  }, [estadoUrl, localUrl, visitanteUrl, paginaUrl]);

  useEffect(() => {
    cargarPartidos();
  }, [cargarPartidos]);

  const actualizarFiltros = (cambios) => {
    const siguiente = {};
    const estadoFinal = cambios.estado !== undefined ? cambios.estado : estadoUrl;
    const localFinal = cambios.local !== undefined ? cambios.local : localUrl;
    const visitanteFinal = cambios.visitante !== undefined ? cambios.visitante : visitanteUrl;
    const pageFinal = cambios.page !== undefined ? cambios.page : 1;

    if (estadoFinal) siguiente.estado = estadoFinal;
    if (localFinal) siguiente.local = localFinal;
    if (visitanteFinal) siguiente.visitante = visitanteFinal;
    if (pageFinal > 1) siguiente.page = String(pageFinal);

    setSearchParams(siguiente);
  };

  const limpiarFiltros = () => {
    setSearchParams({});
  };

  const hayFiltrosActivos = Boolean(estadoUrl || localUrl || visitanteUrl);

  const abrirModalCrear = () => {
    setErrorPermiso(null);
    setPartidoEditando(null);
    setModalPartidoAbierto(true);
    if (equipos.length === 0 && !cargandoEquipos) {
      cargarEquiposDisponibles();
    }
  };

  const abrirModalEditar = (partido) => {
    setErrorPermiso(null);
    setPartidoEditando(partido);
    setModalPartidoAbierto(true);
    if (equipos.length === 0 && !cargandoEquipos) {
      cargarEquiposDisponibles();
    }
  };

  const abrirConfirmacionEliminar = (partido) => {
    setErrorEliminar(null);
    setErrorPermiso(null);
    setPartidoAEliminar(partido);
  };

  const confirmarEliminacion = async () => {
    if (!partidoAEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await apiClient.delete(`/partidos/${partidoAEliminar.id}/`);
      setPartidoAEliminar(null);
      if (partidos.length === 1 && paginaUrl > 1) {
        actualizarFiltros({ page: paginaUrl - 1 });
      } else {
        cargarPartidos();
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es401 || parsed.es403) {
        setPartidoAEliminar(null);
        setErrorPermiso(parsed.mensajeGeneral);
      } else {
        setErrorEliminar(parsed.mensajeGeneral || 'No se pudo eliminar el partido.');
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
            <Calendar size={18} />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Calendario y resultados</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Partidos del torneo</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '68ch' }}>
            Programación oficial de jornadas, sedes de juego y marcadores registrados.
          </p>
        </div>

        <div>
          {sesionActiva ? (
            <button type="button" className="btn btn-primary" onClick={abrirModalCrear}>
              <Plus size={16} />
              Programar partido
            </button>
          ) : (
            <Link to="/login" state={{ from: location }} className="btn btn-secondary">
              <Lock size={15} />
              Inicia sesión para programar
            </Link>
          )}
        </div>
      </div>

      {!sesionActiva && (
        <div
          className="alert alert-info"
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span>
            Estás navegando en modo lectura. Inicia sesión con Google para programar encuentros o gestionar tus partidos.
          </span>
          <Link
            to="/login"
            state={{ from: location }}
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
          >
            Iniciar sesión
          </Link>
        </div>
      )}

      {errorPermiso && (
        <BannerPermiso mensaje={errorPermiso} onCerrar={() => setErrorPermiso(null)} />
      )}

      {/* Barra de filtros conectada a la API */}
      <div className="filters-bar" role="region" aria-label="Filtros de partidos">
        <div className="form-group" style={{ flex: '1 1 170px' }}>
          <label htmlFor="filtro-estado-partido" className="form-label">
            Estado
          </label>
          <select
            id="filtro-estado-partido"
            className="form-select"
            value={estadoUrl}
            onChange={(e) => actualizarFiltros({ estado: e.target.value, page: 1 })}
          >
            <option value="">Todos los estados</option>
            <option value="programado">Programado</option>
            <option value="jugado">Jugado</option>
          </select>
        </div>

        <div className="form-group" style={{ flex: '1 1 200px' }}>
          <label htmlFor="filtro-local-partido" className="form-label">
            Equipo local
          </label>
          <select
            id="filtro-local-partido"
            className="form-select"
            value={localUrl}
            onChange={(e) => actualizarFiltros({ local: e.target.value, page: 1 })}
          >
            <option value="">Todos los locales</option>
            {equipos.map((eq) => (
              <option key={eq.id} value={String(eq.id)}>
                {eq.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ flex: '1 1 200px' }}>
          <label htmlFor="filtro-visitante-partido" className="form-label">
            Equipo visitante
          </label>
          <select
            id="filtro-visitante-partido"
            className="form-select"
            value={visitanteUrl}
            onChange={(e) => actualizarFiltros({ visitante: e.target.value, page: 1 })}
          >
            <option value="">Todos los visitantes</option>
            {equipos.map((eq) => (
              <option key={eq.id} value={String(eq.id)}>
                {eq.nombre}
              </option>
            ))}
          </select>
        </div>

        {hayFiltrosActivos && (
          <div>
            <button type="button" className="btn btn-secondary" onClick={limpiarFiltros}>
              <X size={16} />
              Limpiar
            </button>
          </div>
        )}
      </div>

      {cargando && <EstadoCarga mensaje="Cargando calendario de partidos..." />}

      {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarPartidos} />}

      {!cargando && !error && partidos.length === 0 && (
        <EstadoVacio
          mensaje={
            hayFiltrosActivos
              ? 'No hay partidos que coincidan con los filtros seleccionados.'
              : 'Aún no hay partidos programados en el torneo.'
          }
          accionTexto={
            hayFiltrosActivos
              ? 'Limpiar filtros'
              : sesionActiva
                ? 'Programar primer partido'
                : undefined
          }
          onAccion={
            hayFiltrosActivos
              ? limpiarFiltros
              : sesionActiva
                ? abrirModalCrear
                : undefined
          }
        />
      )}

      {!cargando && !error && partidos.length > 0 && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {partidos.map((partido) => {
              const esPropietario = Boolean(
                usuarioBackend && esPropietarioRegistro(partido, usuarioBackend)
              );
              const esJugado = partido.estado === 'jugado';
              const esProgramado = partido.estado === 'programado';
              const nombreLocal = partido.local_nombre || `Equipo #${partido.local}`;
              const nombreVisitante = partido.visitante_nombre || `Equipo #${partido.visitante}`;

              return (
                <article
                  key={partido.id}
                  className="panel"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                    padding: '1.15rem 1.35rem',
                  }}
                >
                  {/* Fila superior: estado, fecha, estadio y creador */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.6rem',
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <span className={`badge ${esJugado ? 'badge-pitch' : 'badge-amber'}`}>
                        {esJugado ? 'Jugado' : 'Programado'}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={14} />
                        {formatearFechaPartido(partido.fecha)}
                      </span>
                      {partido.estadio && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={14} />
                          {partido.estadio}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {esPropietario && <span className="badge badge-pitch">Tu registro</span>}
                      {partido.creado_por && (
                        <span
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                          title={`Registrado por ${partido.creado_por}`}
                        >
                          <User size={13} />
                          {partido.creado_por}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Marcador central */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '1rem',
                      flexWrap: 'wrap',
                      padding: '0.5rem 0',
                    }}
                  >
                    <div style={{ flex: '1 1 150px', textAlign: 'right', fontWeight: 700, fontSize: '1.05rem' }}>
                      <Link to={`/equipos/${partido.local}`} style={{ color: 'var(--text-primary)' }}>
                        {nombreLocal}
                      </Link>
                    </div>

                    <div
                      className="tabular-nums"
                      style={{
                        minWidth: '88px',
                        textAlign: 'center',
                        padding: '0.4rem 0.85rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: esJugado ? '#F0FDF4' : 'var(--bg-canvas)',
                        color: esJugado ? 'var(--accent-pitch)' : 'var(--text-muted)',
                        fontWeight: 700,
                        fontSize: esJugado ? '1.15rem' : '0.95rem',
                      }}
                    >
                      {esJugado
                        ? `${partido.goles_local ?? 0} - ${partido.goles_visitante ?? 0}`
                        : 'vs'}
                    </div>

                    <div style={{ flex: '1 1 150px', textAlign: 'left', fontWeight: 700, fontSize: '1.05rem' }}>
                      <Link to={`/equipos/${partido.visitante}`} style={{ color: 'var(--text-primary)' }}>
                        {nombreVisitante}
                      </Link>
                    </div>
                  </div>

                  {/* Acciones de propietario */}
                  {esPropietario && (
                    <div
                      style={{
                        borderTop: '1px solid var(--border-subtle)',
                        paddingTop: '0.75rem',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      {esProgramado && (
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
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => abrirModalEditar(partido)}
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => abrirConfirmacionEliminar(partido)}
                      >
                        <Trash2 size={14} />
                        Eliminar
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Paginación */}
          <div className="pagination-bar">
            <div className="pagination-meta">
              Total de partidos:{' '}
              <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {totalPartidos}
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

      {/* Modales */}
      <ModalPartido
        abierto={modalPartidoAbierto}
        partidoEditando={partidoEditando}
        equipos={equipos}
        cargandoEquipos={cargandoEquipos}
        errorEquipos={errorEquipos}
        onReintentarEquipos={cargarEquiposDisponibles}
        onCerrar={() => {
          setModalPartidoAbierto(false);
          setPartidoEditando(null);
        }}
        onGuardado={() => {
          setModalPartidoAbierto(false);
          setPartidoEditando(null);
          cargarPartidos();
        }}
        onErrorPermiso={(mensaje) => setErrorPermiso(mensaje)}
      />

      <ModalResultado
        partido={partidoResultado}
        onCerrar={() => setPartidoResultado(null)}
        onGuardado={() => {
          setPartidoResultado(null);
          cargarPartidos();
        }}
        onErrorPermiso={(mensaje) => setErrorPermiso(mensaje)}
      />

      <ConfirmacionEliminar
        abierto={Boolean(partidoAEliminar)}
        titulo={
          partidoAEliminar
            ? `Eliminar "${partidoAEliminar.local_nombre || `Equipo #${partidoAEliminar.local}`} vs ${partidoAEliminar.visitante_nombre || `Equipo #${partidoAEliminar.visitante}`}"`
            : 'Eliminar partido'
        }
        mensaje="Esta acción eliminará el partido de forma permanente y actualizará la tabla de posiciones si ya estaba jugado."
        eliminando={eliminando}
        error={errorEliminar}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setPartidoAEliminar(null)}
      />
    </div>
  );
};

export default Partidos;
