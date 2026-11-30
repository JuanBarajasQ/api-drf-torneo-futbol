import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import BannerPermiso from '../components/BannerPermiso';
import { Shield, Plus, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Equipos = () => {
  const { estaAutenticado, usuarioBackend } = useAuth();
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);

  const cargarEquipos = async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiClient.get('/equipos/');
      const data = resp.data?.results || resp.data || [];
      setEquipos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar equipos:', err);
      setError('No se pudo conectar con la API de equipos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEquipos();
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-pitch)', marginBottom: '0.2rem' }}>
            <Shield size={18} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Gestión de Clubes
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
            Equipos del torneo
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Consulta de clubes inscritos en el campeonato y sus detalles de registro.
          </p>
        </div>

        <div>
          {estaAutenticado ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => alert('El formulario de registro de equipo estará disponible en el siguiente módulo.')}
            >
              <Plus size={16} />
              Inscribir equipo
            </button>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              <Lock size={15} />
              Inicia sesión para inscribir
            </Link>
          )}
        </div>
      </div>

      {errorPermiso && (
        <BannerPermiso mensaje={errorPermiso} onCerrar={() => setErrorPermiso(null)} />
      )}

      {cargando && <EstadoCarga mensaje="Cargando lista de equipos..." />}

      {error && <EstadoError mensaje={error} onReintentar={cargarEquipos} />}

      {!cargando && !error && equipos.length === 0 && (
        <EstadoVacio
          mensaje="Aún no hay equipos registrados en el sistema."
          accionTexto={estaAutenticado ? 'Inscribir primer equipo' : 'Iniciar sesión para inscribir'}
          onAccion={() => {}}
        />
      )}

      {!cargando && !error && equipos.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {equipos.map((equipo) => {
            const esPropietario = usuarioBackend?.id && equipo.creado_por === usuarioBackend.id;
            return (
              <div key={equipo.id} className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                      {equipo.nombre}
                    </h3>
                    {esPropietario && (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          backgroundColor: '#EBF5EE',
                          color: 'var(--accent-pitch)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                        }}
                      >
                        Tu registro
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <strong>Director técnico:</strong> {equipo.entrenador || 'Por definir'}
                  </p>
                  {equipo.ciudad && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <strong>Ciudad:</strong> {equipo.ciudad}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    paddingTop: '0.75rem',
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span className="tabular-nums">ID #{equipo.id}</span>
                  {esPropietario ? (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                        onClick={() => setErrorPermiso(null)}
                      >
                        Editar
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.75rem' }}>Solo lectura</span>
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

export default Equipos;
