import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EstadoCarga from './EstadoCarga';

export const RutaProtegida = ({ children }) => {
  const { estaAutenticado, cargandoAuth } = useAuth();
  const location = useLocation();

  if (cargandoAuth) {
    return (
      <div className="app-container" style={{ paddingTop: '2rem' }}>
        <EstadoCarga mensaje="Verificando sesión activa..." />
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default RutaProtegida;
