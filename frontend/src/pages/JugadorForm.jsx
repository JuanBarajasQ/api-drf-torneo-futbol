import React from 'react';
import { Link, useParams } from 'react-router-dom';

export const JugadorForm = () => {
  const { id } = useParams();
  return (
    <div className="app-container">
      <div className="panel">
        <h1>{id ? `Editar jugador #${id}` : 'Nuevo jugador'}</h1>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
          Formulario protegido en construcción (Bloque 3).
        </p>
        <Link to="/jugadores" className="btn btn-secondary">
          Volver a jugadores
        </Link>
      </div>
    </div>
  );
};

export default JugadorForm;
