import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Shield } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import BannerPermiso from '../components/BannerPermiso';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import { esPropietarioRegistro, extraerErroresApi } from '../utils/apiErrores';

export const EquipoForm = () => {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const { usuarioBackend, cargandoAuth } = useAuth();

  const [nombre, setNombre] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [equipoCargado, setEquipoCargado] = useState(null);

  const [cargandoRegistro, setCargandoRegistro] = useState(esEdicion);
  const [errorCarga, setErrorCarga] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [erroresCampos, setErroresCampos] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);
  const [errorSesion, setErrorSesion] = useState(null);

  const cargarEquipo = useCallback(async () => {
    if (!esEdicion) return;
    setCargandoRegistro(true);
    setErrorCarga(null);
    try {
      const resp = await apiClient.get(`/equipos/${id}/`);
      setEquipoCargado(resp.data);
      setNombre(resp.data.nombre || '');
      setCiudad(resp.data.ciudad || '');
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setErrorCarga(parsed.mensajeGeneral || 'No se pudo cargar el equipo para editar.');
    } finally {
      setCargandoRegistro(false);
    }
  }, [esEdicion, id]);

  useEffect(() => {
    cargarEquipo();
  }, [cargarEquipo]);

  const sinPermisoEdicion = Boolean(
    esEdicion &&
      equipoCargado &&
      usuarioBackend &&
      !esPropietarioRegistro(equipoCargado, usuarioBackend)
  );

  const validarLocal = () => {
    const errores = {};
    if (!nombre.trim()) {
      errores.nombre = 'Ingresa el nombre del equipo.';
    }
    if (!ciudad.trim()) {
      errores.ciudad = 'Ingresa la ciudad o sede del equipo.';
    }
    return errores;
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
        ciudad: ciudad.trim(),
      };

      if (esEdicion) {
        await apiClient.patch(`/equipos/${id}/`, payload);
        navigate(`/equipos/${id}`, { replace: true });
      } else {
        const resp = await apiClient.post('/equipos/', payload);
        navigate(`/equipos/${resp.data.id}`, { replace: true });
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

  if (cargandoAuth || cargandoRegistro) {
    return (
      <div className="app-container" style={{ maxWidth: '680px' }}>
        <EstadoCarga mensaje={esEdicion ? 'Cargando datos del equipo...' : 'Preparando formulario...'} />
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="app-container" style={{ maxWidth: '680px' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/equipos" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
            <ArrowLeft size={15} />
            Volver a equipos
          </Link>
        </div>
        <EstadoError mensaje={errorCarga} onReintentar={cargarEquipo} />
      </div>
    );
  }

  return (
    <div className="app-container" style={{ maxWidth: '680px' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link
          to={esEdicion ? `/equipos/${id}` : '/equipos'}
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={15} />
          {esEdicion ? 'Volver al equipo' : 'Volver a equipos'}
        </Link>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-pitch)', marginBottom: '0.25rem' }}>
          <Shield size={18} />
          <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            {esEdicion ? 'Edición de club' : 'Inscripción de club'}
          </span>
        </div>

        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
          {esEdicion ? `Editar ${equipoCargado?.nombre || 'equipo'}` : 'Inscribir nuevo equipo'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
          {esEdicion
            ? 'Actualiza los datos del club. Solo quien lo creó puede guardar cambios.'
            : 'Registra un equipo en el torneo. Tu usuario quedará asignado automáticamente como propietario.'}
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

        <form onSubmit={manejarSubmit} className="form-stack" noValidate>
          <div className="form-group">
            <label htmlFor="equipo-nombre" className="form-label">
              Nombre del equipo
            </label>
            <input
              id="equipo-nombre"
              type="text"
              maxLength={120}
              className={`form-input ${erroresCampos.nombre ? 'form-input--error' : ''}`}
              placeholder="Ej. Atlético Sistemas UFPS"
              value={nombre}
              disabled={guardando || sinPermisoEdicion}
              aria-invalid={Boolean(erroresCampos.nombre)}
              onChange={(e) => {
                setNombre(e.target.value);
                if (erroresCampos.nombre) {
                  setErroresCampos((prev) => ({ ...prev, nombre: '' }));
                }
              }}
            />
            {erroresCampos.nombre && <span className="form-error">{erroresCampos.nombre}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="equipo-ciudad" className="form-label">
              Ciudad o sede
            </label>
            <input
              id="equipo-ciudad"
              type="text"
              maxLength={120}
              className={`form-input ${erroresCampos.ciudad ? 'form-input--error' : ''}`}
              placeholder="Ej. Cúcuta"
              value={ciudad}
              disabled={guardando || sinPermisoEdicion}
              aria-invalid={Boolean(erroresCampos.ciudad)}
              onChange={(e) => {
                setCiudad(e.target.value);
                if (erroresCampos.ciudad) {
                  setErroresCampos((prev) => ({ ...prev, ciudad: '' }));
                }
              }}
            />
            {erroresCampos.ciudad && <span className="form-error">{erroresCampos.ciudad}</span>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <Link
              to={esEdicion ? `/equipos/${id}` : '/equipos'}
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
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Guardar equipo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EquipoForm;
