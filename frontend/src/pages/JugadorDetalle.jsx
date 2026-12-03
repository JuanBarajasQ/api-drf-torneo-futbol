import React from 'react';
import { Link, useParams } from 'react-router-dom';

export const JugadorDetalle = () => {
  const { id } = useParams();
  return (
    <div className="app-container">
      <div className="panel">
        <h1>Detalle de jugador #{id}</h1>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
          Vista en construcción (Bloque 3).
        </p>
        <Link to="/jugadores" className="btn btn-secondary">
          Volver a jugadores
        </Link>
      </div>
    </div>
  );
};

export default JugadorDetalle;
