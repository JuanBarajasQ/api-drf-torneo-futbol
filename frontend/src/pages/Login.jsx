import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Shield, Users, Trophy } from 'lucide-react';
import EstadoCarga from '../components/EstadoCarga';

export const Login = () => {
  const { estaAutenticado, cargandoAuth, loginConGoogle, errorAuth, usuarioBackend } = useAuth();
  const [iniciando, setIniciando] = useState(false);
  const [errorLocal, setErrorLocal] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from;
  const destino = from ? `${from.pathname}${from.search || ''}${from.hash || ''}` : '/';

  useEffect(() => {
    if (estaAutenticado && !cargandoAuth) {
      navigate(destino, { replace: true });
    }
  }, [estaAutenticado, cargandoAuth, navigate, destino]);

  const handleLogin = async () => {
    setErrorLocal('');
    try {
      setIniciando(true);
      await loginConGoogle();
      navigate(destino, { replace: true });
    } catch (err) {
      setErrorLocal(err.message || 'Ocurrió un error al iniciar sesión.');
    } finally {
      setIniciando(false);
    }
  };

  if (cargandoAuth) {
    return (
      <div className="app-container" style={{ maxWidth: '480px', marginTop: '2rem' }}>
        <EstadoCarga mensaje="Comprobando credenciales..." />
      </div>
    );
  }

  return (
    <div className="app-container" style={{ maxWidth: '640px', marginTop: '2.5rem' }}>
      <div className="panel" style={{ textAlign: 'left' }}>
        <div style={{ display: 'inline-flex', padding: '0.6rem', borderRadius: '8px', backgroundColor: '#EBF5EE', color: 'var(--accent-pitch)', marginBottom: '1rem' }}>
          <Trophy size={28} />
        </div>

        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
          Acceso al Torneo UFPS
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          Inicia sesión con tu cuenta institucional o personal de Google para inscribir equipos, administrar jugadores o reportar resultados de partidos.
        </p>

        {(errorLocal || errorAuth) && (
          <div role="alert" className="alert alert-danger">
            <span>{errorLocal || errorAuth}</span>
          </div>
        )}

        {location.state?.from && (
          <div className="alert alert-warning">
            <span>Para acceder a esa sección debes iniciar sesión primero.</span>
          </div>
        )}

        <div style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
          <button
            type="button"
            onClick={handleLogin}
            disabled={iniciando}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem 1.25rem', fontSize: '1rem' }}
          >
            <LogIn size={20} />
            {iniciando ? 'Conectando con Google...' : 'Entrar con Google'}
          </button>
        </div>

        {/* Informative section on permissions */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Users size={18} style={{ color: 'var(--accent-pitch)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '2px' }}>
                Acceso público
              </strong>
              Cualquier usuario puede ver resultados, calendario y posiciones sin registrarse.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Shield size={18} style={{ color: 'var(--accent-pitch)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '2px' }}>
                Propiedad de registros
              </strong>
              Solo quien registra un equipo o jugador puede modificarlo o reportar su resultado.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
