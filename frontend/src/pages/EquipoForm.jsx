import React from 'react';
import { Link, useParams } from 'react-router-dom';

export const EquipoForm = () => {
  const { id } = useParams();
  return (
    <div className="app-container">
      <div className="panel">
        <h1>{id ? `Editar equipo #${id}` : 'Nuevo equipo'}</h1>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
          Formulario protegido en construcción (Bloque 2).
        </p>
        <Link to="/equipos" className="btn btn-secondary">
          Volver a equipos
        </Link>
      </div>
    </div>
  );
};

export default EquipoForm;
