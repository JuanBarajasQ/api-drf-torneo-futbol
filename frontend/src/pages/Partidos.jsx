import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import BannerPermiso from '../components/BannerPermiso';
import { Calendar, Plus, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Partidos = () => {
  const { estaAutenticado, usuarioBackend } = useAuth();
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);

  const cargarPartidos = async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiClient.get('/partidos/');
      const data = resp.data?.results || resp.data || [];
      setPartidos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar partidos:', err);
      setError('No se pudo conectar con la API de partidos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPartidos();
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-pitch)', marginBottom: '0.2rem' }}>
            <Calendar size={18} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Fixture & Resultados
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
            Partidos del torneo
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Calendario de encuentros y registro de marcadores oficiales.
          </p>
        </div>

        <div>
          {estaAutenticado ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => alert('El formulario de programación de partidos estará disponible en el siguiente módulo.')}
            >
              <Plus size={16} />
              Programar partido
            </button>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              <Lock size={15} />
              Inicia sesión para programar
            </Link>
          )}
        </div>
      </div>

      {errorPermiso && (
        <BannerPermiso mensaje={errorPermiso} onCerrar={() => setErrorPermiso(null)} />
      )}

      {cargando && <EstadoCarga mensaje="Cargando calendario de partidos..." />}

      {error && <EstadoError mensaje={error} onReintentar={cargarPartidos} />}

      {!cargando && !error && partidos.length === 0 && (
        <EstadoVacio
          mensaje="No hay partidos programados en el calendario."
          accionTexto={estaAutenticado ? 'Programar primer encuentro' : 'Iniciar sesión para programar'}
          onAccion={() => {}}
        />
      )}

      {!cargando && !error && partidos.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {partidos.map((partido) => {
            const esPropietario = usuarioBackend?.id && partido.creado_por === usuarioBackend.id;
            const finalizado = partido.estado === 'Finalizado';

            return (
              <div
                key={partido.id}
                className="panel"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1.25rem',
                  padding: '1.25rem 1.5rem',
                }}
              >
                {/* Match date & status badge */}
                <div style={{ minWidth: '140px' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '0.2rem 0.6rem',
                      borderRadius: '4px',
                      backgroundColor: finalizado ? '#E2E8F0' : '#FEF3C7',
                      color: finalizado ? 'var(--text-primary)' : 'var(--accent-amber)',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {partido.estado || 'Programado'}
                  </span>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {partido.fecha ? new Date(partido.fecha).toLocaleDateString('es-CO') : 'Fecha por definir'}
                  </div>
                </div>

                {/* Match score & teams */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.5rem',
                    flex: 1,
                    justifyContent: 'center',
                    minWidth: '280px',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '1.05rem', textAlign: 'right', flex: 1 }}>
                    {partido.equipo_local_nombre || partido.equipo_local}
                  </span>

                  <div
                    className="tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '6px',
                      fontWeight: 700,
                      fontSize: '1.2rem',
                      letterSpacing: '0.1em',
                    }}
                  >
                    {partido.goles_local ?? '—'} : {partido.goles_visitante ?? '—'}
                  </div>

                  <span style={{ fontWeight: 600, fontSize: '1.05rem', textAlign: 'left', flex: 1 }}>
                    {partido.equipo_visitante_nombre || partido.equipo_visitante}
                  </span>
                </div>

                {/* Match actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {esPropietario ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                      onClick={() => alert('La captura de marcadores estará disponible en el módulo de partidos.')}
                    >
                      Registrar resultado
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Solo lectura
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Partidos;
