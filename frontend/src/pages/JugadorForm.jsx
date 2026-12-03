import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, Users } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import BannerPermiso from '../components/BannerPermiso';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import { esPropietarioRegistro, extraerErroresApi } from '../utils/apiErrores';
import { cargarTodosLosEquipos, POSICIONES_JUGADOR } from '../utils/torneoHelpers';

export const JugadorForm = () => {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { usuarioBackend, cargandoAuth } = useAuth();

  const equipoPreseleccionado = searchParams.get('equipo') || '';

  const [equipos, setEquipos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [numero, setNumero] = useState('');
  const [posicion, setPosicion] = useState('delantero');
  const [equipo, setEquipo] = useState(equipoPreseleccionado);
  const [jugadorCargado, setJugadorCargado] = useState(null);

  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [erroresCampos, setErroresCampos] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);
  const [errorSesion, setErrorSesion] = useState(null);

  const cargarFormulario = useCallback(async () => {
    setCargandoDatos(true);
    setErrorCarga(null);
    try {
      const listaEquipos = await cargarTodosLosEquipos();
      setEquipos(listaEquipos);

      if (esEdicion) {
        const respJugador = await apiClient.get(`/jugadores/${id}/`);
        const j = respJugador.data;
        setJugadorCargado(j);
        setNombre(j.nombre || '');
        setNumero(j.numero != null ? String(j.numero) : '');
        setPosicion(j.posicion || 'delantero');
        setEquipo(j.equipo != null ? String(j.equipo) : '');
      } else if (!equipoPreseleccionado && listaEquipos.length > 0) {
        setEquipo((prev) => prev || String(listaEquipos[0].id));
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setErrorCarga(parsed.mensajeGeneral || 'No se pudieron cargar los datos necesarios.');
    } finally {
      setCargandoDatos(false);
    }
  }, [esEdicion, id, equipoPreseleccionado]);

  useEffect(() => {
    cargarFormulario();
  }, [cargarFormulario]);

  const sinPermisoEdicion = Boolean(
    esEdicion &&
      jugadorCargado &&
      usuarioBackend &&
      !esPropietarioRegistro(jugadorCargado, usuarioBackend)
  );

  const validarLocal = () => {
    const errores = {};
    if (!nombre.trim()) {
      errores.nombre = 'Ingresa el nombre del jugador.';
    }
    const numeroEntero = Number(numero);
    if (numero === '' || !Number.isInteger(numeroEntero) || numeroEntero < 1 || numeroEntero > 99) {
      errores.numero = 'El dorsal debe ser un número entero entre 1 y 99.';
    }
    if (!posicion) {
      errores.posicion = 'Selecciona una posición.';
    }
    if (!equipo) {
      errores.equipo = 'Selecciona un equipo.';
    }
    return errores;
  };

  const limpiarErrorCampo = (campo) => {
    if (erroresCampos[campo]) {
      setErroresCampos((prev) => ({ ...prev, [campo]: '' }));
    }
  };

  const manejarSubmit = async (evento) => {
    evento.preventDefault();
    if (sinPermisoEdicion) return;

    setErroresCampos({});
    setErrorGeneral(null);
    setErrorPermiso(null);
    setErrorSesion(null);

    const erroresLocales = validarLocal();
    if (Object.keys(erroresLocales).length > 0) {
      setErroresCampos(erroresLocales);
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        nombre: nombre.trim(),
        numero: Number(numero),
        posicion,
        equipo: Number(equipo),
      };

      if (esEdicion) {
        await apiClient.patch(`/jugadores/${id}/`, payload);
        navigate(`/jugadores/${id}`, { replace: true });
      } else {
        const resp = await apiClient.post('/jugadores/', payload);
        navigate(`/jugadores/${resp.data.id}`, { replace: true });
      }
    } catch (err) {
      const parsed = extraerErroresApi(err);
      if (parsed.es400) {
        setErroresCampos(parsed.erroresCampos);
        if (parsed.mensajeGeneral) {
          setErrorGeneral(parsed.mensajeGeneral);
        }
      } else if (parsed.es403) {
        setErrorPermiso(parsed.mensajeGeneral);
      } else if (parsed.es401) {
        setErrorSesion(parsed.mensajeGeneral);
      } else {
        setErrorGeneral(parsed.mensajeGeneral);
      }
    } finally {
      setGuardando(false);
    }
  };

  if (cargandoAuth || cargandoDatos) {
    return (
      <div className="app-container" style={{ maxWidth: '680px' }}>
        <EstadoCarga
          mensaje={esEdicion ? 'Cargando ficha del jugador...' : 'Cargando equipos disponibles...'}
        />
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="app-container" style={{ maxWidth: '680px' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/jugadores" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
            <ArrowLeft size={15} />
            Volver a jugadores
          </Link>
        </div>
        <EstadoError mensaje={errorCarga} onReintentar={cargarFormulario} />
      </div>
    );
  }

  return (
    <div className="app-container" style={{ maxWidth: '680px' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link
          to={esEdicion ? `/jugadores/${id}` : '/jugadores'}
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={15} />
          {esEdicion ? 'Volver al jugador' : 'Volver a jugadores'}
        </Link>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-pitch)', marginBottom: '0.25rem' }}>
          <Users size={18} />
          <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            {esEdicion ? 'Edición de jugador' : 'Registro de jugador'}
          </span>
        </div>

        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
          {esEdicion ? `Editar a ${jugadorCargado?.nombre || 'jugador'}` : 'Registrar nuevo jugador'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
          {esEdicion
            ? 'Modifica los datos de nómina. Dos jugadores del mismo equipo no pueden compartir dorsal.'
            : 'Inscribe un jugador en uno de los equipos registrados con dorsal único del 1 al 99.'}
        </p>

        {sinPermisoEdicion && (
          <BannerPermiso mensaje="No tienes permiso para modificar este registro (403). Solo el usuario que lo creó puede editarlo." />
        )}

        {errorPermiso && (
          <BannerPermiso mensaje={errorPermiso} onCerrar={() => setErrorPermiso(null)} />
        )}

        {errorSesion && (
          <div role="alert" className="alert alert-warning" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <span>{errorSesion}</span>
            <Link to="/login" state={{ from: location }} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
              Iniciar sesión nuevamente
            </Link>
          </div>
        )}

        {errorGeneral && (
          <div role="alert" className="alert alert-danger">
            <span>{errorGeneral}</span>
          </div>
        )}

        {equipos.length === 0 ? (
          <div className="alert alert-warning" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <span>No hay equipos registrados todavía. Crea primero un equipo para poder inscribir jugadores.</span>
            <Link to="/equipos/nuevo" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
              Inscribir equipo
            </Link>
          </div>
        ) : (
          <form onSubmit={manejarSubmit} className="form-stack" noValidate>
            <div className="form-group">
              <label htmlFor="jugador-nombre" className="form-label">
                Nombre completo
              </label>
              <input
                id="jugador-nombre"
                type="text"
                maxLength={150}
                className={`form-input ${erroresCampos.nombre ? 'form-input--error' : ''}`}
                placeholder="Ej. Andrés Felipe Torres"
                value={nombre}
                disabled={guardando || sinPermisoEdicion}
                aria-invalid={Boolean(erroresCampos.nombre)}
                onChange={(e) => {
                  setNombre(e.target.value);
                  limpiarErrorCampo('nombre');
                }}
              />
              {erroresCampos.nombre && <span className="form-error">{erroresCampos.nombre}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="jugador-numero" className="form-label">
                  Número de camiseta (1–99)
                </label>
                <input
                  id="jugador-numero"
                  type="number"
                  min={1}
                  max={99}
                  step={1}
                  className={`form-input tabular-nums ${erroresCampos.numero ? 'form-input--error' : ''}`}
                  placeholder="10"
                  value={numero}
                  disabled={guardando || sinPermisoEdicion}
                  aria-invalid={Boolean(erroresCampos.numero)}
                  onChange={(e) => {
                    setNumero(e.target.value);
                    limpiarErrorCampo('numero');
                  }}
                />
                {erroresCampos.numero && <span className="form-error">{erroresCampos.numero}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="jugador-posicion" className="form-label">
                  Posición
                </label>
                <select
                  id="jugador-posicion"
                  className={`form-select ${erroresCampos.posicion ? 'form-select--error' : ''}`}
                  value={posicion}
                  disabled={guardando || sinPermisoEdicion}
                  aria-invalid={Boolean(erroresCampos.posicion)}
                  onChange={(e) => {
                    setPosicion(e.target.value);
                    limpiarErrorCampo('posicion');
                  }}
                >
                  {POSICIONES_JUGADOR.map((pos) => (
                    <option key={pos.value} value={pos.value}>
                      {pos.label}
                    </option>
                  ))}
                </select>
                {erroresCampos.posicion && <span className="form-error">{erroresCampos.posicion}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="jugador-equipo" className="form-label">
                Equipo
              </label>
              <select
                id="jugador-equipo"
                className={`form-select ${erroresCampos.equipo ? 'form-select--error' : ''}`}
                value={equipo}
                disabled={guardando || sinPermisoEdicion}
                aria-invalid={Boolean(erroresCampos.equipo)}
                onChange={(e) => {
                  setEquipo(e.target.value);
                  limpiarErrorCampo('equipo');
                }}
              >
                <option value="">Selecciona un equipo...</option>
                {equipos.map((eq) => (
                  <option key={eq.id} value={String(eq.id)}>
                    {eq.nombre} ({eq.ciudad})
                  </option>
                ))}
              </select>
              {erroresCampos.equipo && <span className="form-error">{erroresCampos.equipo}</span>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <Link
                to={esEdicion ? `/jugadores/${id}` : '/jugadores'}
                className="btn btn-secondary"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={guardando || sinPermisoEdicion}
              >
                <Save size={16} />
                {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Guardar jugador'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default JugadorForm;
