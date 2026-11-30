import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import BannerPermiso from '../components/BannerPermiso';
import { Users, Plus, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Jugadores = () => {
  const { estaAutenticado, usuarioBackend } = useAuth();
  const [jugadores, setJugadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorPermiso, setErrorPermiso] = useState(null);

  const cargarJugadores = async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiClient.get('/jugadores/');
      const data = resp.data?.results || resp.data || [];
      setJugadores(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar jugadores:', err);
      setError('No se pudo conectar con la API de jugadores.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarJugadores();
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-pitch)', marginBottom: '0.2rem' }}>
            <Users size={18} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Nómina Oficial
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
            Jugadores del torneo
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Plantel universitario con números de dorsal (1–99) y asignación por equipo.
          </p>
        </div>

        <div>
          {estaAutenticado ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => alert('El formulario de inscripción de jugadores estará disponible en el siguiente módulo.')}
            >
              <Plus size={16} />
              Inscribir jugador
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

      {cargando && <EstadoCarga mensaje="Cargando nómina de jugadores..." />}

      {error && <EstadoError mensaje={error} onReintentar={cargarJugadores} />}

      {!cargando && !error && jugadores.length === 0 && (
        <EstadoVacio
          mensaje="No hay jugadores inscritos en el torneo actualmente."
          accionTexto={estaAutenticado ? 'Inscribir primer jugador' : 'Iniciar sesión para inscribir'}
          onAccion={() => {}}
        />
      )}

      {!cargando && !error && jugadores.length > 0 && (
        <div className="panel" style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '650px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-subtle)', backgroundColor: '#FAFAFA', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem', width: '70px', textAlign: 'center' }}>Dorsal</th>
                <th style={{ padding: '0.75rem 1rem' }}>Nombre</th>
                <th style={{ padding: '0.75rem 1rem' }}>Posición</th>
                <th style={{ padding: '0.75rem 1rem' }}>Equipo</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {jugadores.map((jugador) => {
                const esPropietario = usuarioBackend?.id && jugador.creado_por === usuarioBackend.id;
                return (
                  <tr key={jugador.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-block',
                          minWidth: '32px',
                          padding: '0.2rem 0.4rem',
                          backgroundColor: '#EBF5EE',
                          color: 'var(--accent-pitch)',
                          fontWeight: 700,
                          borderRadius: '4px',
                        }}
                      >
                        {jugador.numero_camiseta || '—'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>
                      {jugador.nombre}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                      {jugador.posicion || 'Sin posición'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {jugador.equipo_nombre || jugador.equipo || 'Sin equipo'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      {esPropietario ? (
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                          >
                            Editar
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Solo lectura
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Jugadores;
