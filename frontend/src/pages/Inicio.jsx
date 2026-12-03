import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Shield, Trophy, Users } from 'lucide-react';
import EstadoCarga from '../components/EstadoCarga';
import EstadoError from '../components/EstadoError';
import EstadoVacio from '../components/EstadoVacio';
import { extraerErroresApi } from '../utils/apiErrores';
import {
  cargarTodosLosEquipos,
  cargarTodosLosPartidosJugados,
} from '../utils/torneoHelpers';

const calcularTablaPosiciones = (equipos, partidosJugados) => {
  const mapa = new Map();

  equipos.forEach((equipo) => {
    mapa.set(Number(equipo.id), {
      id: equipo.id,
      nombre: equipo.nombre || `Equipo #${equipo.id}`,
      ciudad: equipo.ciudad || '',
      pj: 0,
      pg: 0,
      pe: 0,
      pp: 0,
      gf: 0,
      gc: 0,
      dg: 0,
      pts: 0,
    });
  });

  const asegurarEquipo = (equipoId, nombreFallback) => {
    const clave = Number(equipoId);
    if (!mapa.has(clave)) {
      mapa.set(clave, {
        id: equipoId,
        nombre: nombreFallback || `Equipo #${equipoId}`,
        ciudad: '',
        pj: 0,
        pg: 0,
        pe: 0,
        pp: 0,
        gf: 0,
        gc: 0,
        dg: 0,
        pts: 0,
      });
    }
    return mapa.get(clave);
  };

  partidosJugados.forEach((partido) => {
    if (
      partido.estado !== 'jugado' ||
      partido.goles_local == null ||
      partido.goles_visitante == null
    ) {
      return;
    }

    const golesLocal = Number(partido.goles_local);
    const golesVisitante = Number(partido.goles_visitante);
    if (Number.isNaN(golesLocal) || Number.isNaN(golesVisitante)) {
      return;
    }

    const local = asegurarEquipo(partido.local, partido.local_nombre);
    const visitante = asegurarEquipo(partido.visitante, partido.visitante_nombre);

    local.pj += 1;
    visitante.pj += 1;
    local.gf += golesLocal;
    local.gc += golesVisitante;
    visitante.gf += golesVisitante;
    visitante.gc += golesLocal;

    if (golesLocal > golesVisitante) {
      local.pg += 1;
      local.pts += 3;
      visitante.pp += 1;
    } else if (golesLocal < golesVisitante) {
      visitante.pg += 1;
      visitante.pts += 3;
      local.pp += 1;
    } else {
      local.pe += 1;
      visitante.pe += 1;
      local.pts += 1;
      visitante.pts += 1;
    }
  });

  const filas = Array.from(mapa.values()).map((fila) => ({
    ...fila,
    dg: fila.gf - fila.gc,
  }));

  filas.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.dg !== a.dg) return b.dg - a.dg;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
  });

  return filas;
};

export const Inicio = () => {
  const navigate = useNavigate();

  const [equipos, setEquipos] = useState([]);
  const [partidosJugados, setPartidosJugados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [listaEquipos, listaPartidos] = await Promise.all([
        cargarTodosLosEquipos(),
        cargarTodosLosPartidosJugados(),
      ]);
      setEquipos(Array.isArray(listaEquipos) ? listaEquipos : []);
      setPartidosJugados(Array.isArray(listaPartidos) ? listaPartidos : []);
    } catch (err) {
      const parsed = extraerErroresApi(err);
      setError(
        parsed.mensajeGeneral || 'No se pudo conectar con la API para calcular las posiciones.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const tablaPosiciones = useMemo(
    () => calcularTablaPosiciones(equipos, partidosJugados),
    [equipos, partidosJugados]
  );

  return (
    <div className="app-container">
      {/* Encabezado editorial */}
      <section style={{ marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            color: 'var(--accent-pitch)',
            marginBottom: '0.25rem',
          }}
        >
          <Trophy size={18} />
          <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Liga universitaria UFPS</span>
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.45rem' }}>
          Tabla de posiciones
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', maxWidth: '68ch' }}>
          Clasificación general calculada automáticamente a partir de los resultados oficiales registrados en el torneo.
        </p>
      </section>

      {/* Accesos rápidos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <Link to="/partidos" className="panel" style={{ display: 'block', padding: '1.15rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ padding: '0.45rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
                <Calendar size={18} />
              </div>
              <strong style={{ fontSize: '1.02rem' }}>Partidos</strong>
            </div>
            {!cargando && !error && (
              <span className="badge badge-pitch tabular-nums">
                {partidosJugados.length} jugados
              </span>
            )}
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Calendario de jornadas, programación y captura de marcadores.
          </p>
        </Link>

        <Link to="/equipos" className="panel" style={{ display: 'block', padding: '1.15rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ padding: '0.45rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
                <Shield size={18} />
              </div>
              <strong style={{ fontSize: '1.02rem' }}>Equipos</strong>
            </div>
            {!cargando && !error && (
              <span className="badge badge-muted tabular-nums">
                {equipos.length} clubes
              </span>
            )}
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Clubes inscritos, ciudades sede y ficha completa de cada plantel.
          </p>
        </Link>

        <Link to="/jugadores" className="panel" style={{ display: 'block', padding: '1.15rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.45rem' }}>
            <div style={{ padding: '0.45rem', borderRadius: '6px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)' }}>
                <Users size={18} />
            </div>
            <strong style={{ fontSize: '1.02rem' }}>Jugadores</strong>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Nómina oficial con dorsales del 1 al 99 y filtros por posición.
          </p>
        </Link>
      </div>

      {/* Tabla principal de clasificación */}
      <section className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '1.25rem 1.35rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.22rem' }}>Clasificación general</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Victoria: 3 pts · Empate: 1 pt · Derrota: 0 pts · Desempate: PTS, DG, GF y orden alfabético.
            </p>
          </div>
          <Link to="/partidos" className="btn btn-secondary" style={{ fontSize: '0.82rem', padding: '0.4rem 0.75rem' }}>
            Ver calendario de partidos
          </Link>
        </div>

        <div style={{ padding: cargando || error || tablaPosiciones.length === 0 ? '0 1.25rem' : 0 }}>
          {cargando && <EstadoCarga mensaje="Cargando tabla de posiciones..." />}

          {!cargando && error && <EstadoError mensaje={error} onReintentar={cargarDatos} />}

          {!cargando && !error && tablaPosiciones.length === 0 && (
            <EstadoVacio
              mensaje="Aún no hay equipos inscritos en el torneo para calcular la tabla de posiciones."
              accionTexto="Ir a equipos"
              onAccion={() => navigate('/equipos')}
            />
          )}
        </div>

        {!cargando && !error && tablaPosiciones.length > 0 && (
          <div className="table-scroll">
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                minWidth: '680px',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--border-subtle)',
                    backgroundColor: '#FAFAFA',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th style={{ padding: '0.75rem 0.85rem', width: '56px', textAlign: 'center' }}>Pos</th>
                  <th style={{ padding: '0.75rem 0.85rem' }}>Equipo</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Partidos jugados">PJ</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Partidos ganados">PG</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Partidos empatados">PE</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Partidos perdidos">PP</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Goles a favor">GF</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Goles en contra">GC</th>
                  <th style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }} title="Diferencia de gol">DG</th>
                  <th style={{ padding: '0.75rem 0.95rem', textAlign: 'right' }} title="Puntos totales">PTS</th>
                </tr>
              </thead>
              <tbody>
                {tablaPosiciones.map((fila, index) => {
                  const posicion = index + 1;
                  const esLider = posicion === 1 && fila.pts > 0;
                  const dgFormateado = fila.dg > 0 ? `+${fila.dg}` : String(fila.dg);

                  return (
                    <tr
                      key={fila.id}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        fontSize: '0.9rem',
                        backgroundColor: esLider ? '#F7FCF9' : 'transparent',
                      }}
                    >
                      <td
                        className="tabular-nums"
                        style={{
                          padding: '0.75rem 0.85rem',
                          textAlign: 'center',
                          fontWeight: 700,
                          color: posicion <= 3 ? 'var(--accent-pitch)' : 'var(--text-muted)',
                        }}
                      >
                        {posicion}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontWeight: 600 }}>
                        <Link
                          to={`/equipos/${fila.id}`}
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {fila.nombre}
                        </Link>
                        {fila.ciudad && (
                          <span
                            style={{
                              display: 'block',
                              fontSize: '0.76rem',
                              fontWeight: 400,
                              color: 'var(--text-muted)',
                            }}
                          >
                            {fila.ciudad}
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.pj}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.pg}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.pe}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.pp}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.gf}
                      </td>
                      <td className="tabular-nums" style={{ padding: '0.75rem 0.65rem', textAlign: 'right' }}>
                        {fila.gc}
                      </td>
                      <td
                        className="tabular-nums"
                        style={{
                          padding: '0.75rem 0.65rem',
                          textAlign: 'right',
                          color:
                            fila.dg > 0
                              ? 'var(--accent-pitch)'
                              : fila.dg < 0
                                ? 'var(--status-danger)'
                                : 'var(--text-muted)',
                          fontWeight: 600,
                        }}
                      >
                        {dgFormateado}
                      </td>
                      <td
                        className="tabular-nums"
                        style={{
                          padding: '0.75rem 0.95rem',
                          textAlign: 'right',
                          fontWeight: 700,
                          fontSize: '0.96rem',
                          color: 'var(--accent-pitch)',
                        }}
                      >
                        {fila.pts}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Inicio;
