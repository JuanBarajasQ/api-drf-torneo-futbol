import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Equipos from './pages/Equipos';
import EquipoDetalle from './pages/EquipoDetalle';
import EquipoForm from './pages/EquipoForm';
import Jugadores from './pages/Jugadores';
import JugadorDetalle from './pages/JugadorDetalle';
import JugadorForm from './pages/JugadorForm';
import Partidos from './pages/Partidos';
import RutaProtegida from './components/RutaProtegida';

export const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Inicio />} />
            <Route path="login" element={<Login />} />
            <Route path="equipos" element={<Equipos />} />
            <Route
              path="equipos/nuevo"
              element={
                <RutaProtegida>
                  <EquipoForm />
                </RutaProtegida>
              }
            />
            <Route path="equipos/:id" element={<EquipoDetalle />} />
            <Route
              path="equipos/:id/editar"
              element={
                <RutaProtegida>
                  <EquipoForm />
                </RutaProtegida>
              }
            />
            <Route path="jugadores" element={<Jugadores />} />
            <Route
              path="jugadores/nuevo"
              element={
                <RutaProtegida>
                  <JugadorForm />
                </RutaProtegida>
              }
            />
            <Route path="jugadores/:id" element={<JugadorDetalle />} />
            <Route
              path="jugadores/:id/editar"
              element={
                <RutaProtegida>
                  <JugadorForm />
                </RutaProtegida>
              }
            />
            <Route path="partidos" element={<Partidos />} />
            {/* Ruta comodín */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
