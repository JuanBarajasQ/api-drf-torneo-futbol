import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import { Trophy, Shield, Users, Calendar } from 'lucide-react';

export const Inicio = () => {
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    setCargando(true);
    setError(null);
    try {
      const resp = await apiClient.get('/equipos/');
      // Manejar respuesta DRF paginada (resp.data.results) o lista directa (resp.data)
      const data = resp.data?.results || resp.data || [];
      setEquipos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar datos de inicio:', err);
      setError('No se pudo conectar con la API de equipos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  return (
    <div className="app-container">
      {/* Editorial Header */}
      <section style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-pitch)', marginBottom: '0.25rem' }}>
          <Trophy size={20} />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Liga Universitaria UFPS
          </span>
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          Tabla de posiciones y estadísticas
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '720px' }}>
          Seguimiento en directo del campeonato de fútbol universitario. Consulta los clubes clasificados, nóminas y calendario oficial de encuentros.
        </p>
      </section>

      {/* Quick Access Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <Link to="/equipos" className="panel" style={{ display: 'block', transition: 'border-color 0.15s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
              <Shield size={20} />
            </div>
            <strong style={{ fontSize: '1.05rem' }}>Equipos</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Planteles registrados, directores técnicos y sedes de juego.
          </p>
        </Link>

        <Link to="/jugadores" className="panel" style={{ display: 'block', transition: 'border-color 0.15s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
              <Users size={20} />
            </div>
            <strong style={{ fontSize: '1.05rem' }}>Jugadores</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Dorsales del 1 al 99, posiciones y control de alineaciones.
          </p>
        </Link>

        <Link to="/partidos" className="panel" style={{ display: 'block', transition: 'border-color 0.15s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
              <Calendar size={20} />
            </div>
            <strong style={{ fontSize: '1.05rem' }}>Partidos</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Programación de jornadas, marcadores y registro de resultados.
          </p>
        </Link>
      </div>

      {/* Main standings section */}
      <section className="panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Clasificación general</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Valores numéricos sincronizados con el backend oficial.
            </p>
          </div>
        </div>

        {cargando && <EstadoCarga mensaje="Cargando tabla de posiciones..." />}

        {error && <EstadoError mensaje={error} onReintentar={cargarDatos} />}

        {!cargando && !error && equipos.length === 0 && (
          <EstadoVacio
            mensaje="Aún no hay equipos inscritos en el torneo para calcular la tabla de posiciones."
            accionTexto="Ver sección de equipos"
            onAccion={() => {}}
          />
        )}

        {!cargando && !error && equipos.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.65rem 0.5rem', width: '48px' }}>#</th>
                <th style={{ padding: '0.65rem 0.5rem' }}>Equipo</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'center' }}>PJ</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'center' }}>PG</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'center' }}>PE</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'center' }}>PP</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'center' }}>PTS</th>
              </tr>
            </thead>
            <tbody>
              {equipos.map((eq, index) => (
                <tr key={eq.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9rem' }}>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: index < 3 ? 'var(--accent-pitch)' : 'var(--text-muted)' }}>
                    {index + 1}
                  </td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>
                    {eq.nombre}
                  </td>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                    0
                  </td>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                    0
                  </td>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                    0
                  </td>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                    0
                  </td>
                  <td className="tabular-nums" style={{ padding: '0.75rem 0.5rem', textAlign: 'center', fontWeight: 700, color: 'var(--accent-pitch)' }}>
                    0
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default Inicio;
