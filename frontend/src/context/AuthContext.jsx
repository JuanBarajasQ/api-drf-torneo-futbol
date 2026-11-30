import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, loginConGoogle as firebaseLoginConGoogle, cerrarSesion as firebaseCerrarSesion } from '../firebase';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [usuarioBackend, setUsuarioBackend] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);
  const [errorAuth, setErrorAuth] = useState(null);

  const sincronizarBackend = async (firebaseUser) => {
    try {
      const token = await firebaseUser.getIdToken();
      const response = await apiClient.get('/yo/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsuarioBackend(response.data);
      setErrorAuth(null);
      return response.data;
    } catch (error) {
      console.error('Error al sincronizar con el backend (/yo/):', error);
      setUsuarioBackend(null);
      const mensaje = error.response?.data?.detail || 'No se pudo verificar el usuario en el servidor.';
      setErrorAuth(mensaje);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCargandoAuth(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        await sincronizarBackend(firebaseUser);
      } else {
        setUser(null);
        setUsuarioBackend(null);
        setErrorAuth(null);
      }
      setCargandoAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const loginConGoogle = async () => {
    setErrorAuth(null);
    try {
      const result = await firebaseLoginConGoogle();
      if (result?.user) {
        await sincronizarBackend(result.user);
      }
      return result;
    } catch (error) {
      console.error('Error al iniciar sesión con Google:', error);
      setErrorAuth(error.message || 'Error al iniciar sesión con Google');
      throw error;
    }
  };

  const cerrarSesion = async () => {
    setErrorAuth(null);
    try {
      await firebaseCerrarSesion();
      setUser(null);
      setUsuarioBackend(null);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      setErrorAuth('Error al cerrar sesión');
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        usuarioBackend,
        cargandoAuth,
        errorAuth,
        loginConGoogle,
        cerrarSesion,
        sincronizarBackend,
        estaAutenticado: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};

export default AuthContext;
