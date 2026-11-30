import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Trophy, LogIn, LogOut, Menu, X, ShieldCheck } from 'lucide-react';

export const Navbar = () => {
  const { user, usuarioBackend, cargandoAuth, loginConGoogle, cerrarSesion, estaAutenticado } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [iniciandoSesion, setIniciandoSesion] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setIniciandoSesion(true);
      await loginConGoogle();
    } catch (err) {
      // Managed in context
    } finally {
      setIniciandoSesion(false);
    }
  };

  const handleLogout = async () => {
    try {
      await cerrarSesion();
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  };

  const navLinkStyle = ({ isActive }) => ({
    padding: '0.5rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: isActive ? 'var(--accent-pitch)' : 'var(--text-muted)',
    backgroundColor: isActive ? '#EBF5EE' : 'transparent',
    borderBottom: isActive ? '2px solid var(--accent-pitch)' : '2px solid transparent',
    transition: 'all 0.15s ease',
  });

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <div
        className="app-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.85rem',
          paddingBottom: '0.85rem',
        }}
      >
        {/* Brand / Title */}
        <NavLink
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontWeight: 800,
            fontSize: '1.15rem',
            fontFamily: 'var(--font-heading)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '6px',
              backgroundColor: 'var(--accent-pitch)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trophy size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span>Torneo de Fútbol</span>
            <span style={{ fontSize: '0.72rem', color: 'var(--accent-pitch)', fontWeight: 700 }}>
              UFPS Liga Universitaria
            </span>
          </div>
        </NavLink>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            padding: '0.5rem',
            cursor: 'pointer',
          }}
          className="mobile-nav-toggle"
          aria-label="Abrir menú"
        >
          {menuAbierto ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Navigation links & Session controls */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
          }}
          className={`main-nav ${menuAbierto ? 'open' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <NavLink to="/" end style={navLinkStyle}>
              Inicio / Posiciones
            </NavLink>
            <NavLink to="/equipos" style={navLinkStyle}>
              Equipos
            </NavLink>
            <NavLink to="/jugadores" style={navLinkStyle}>
              Jugadores
            </NavLink>
            <NavLink to="/partidos" style={navLinkStyle}>
              Partidos
            </NavLink>
          </div>

          <div
            style={{
              height: '24px',
              width: '1px',
              backgroundColor: 'var(--border-subtle)',
            }}
          />

          {/* Session block */}
          {cargandoAuth ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Verificando sesión...
            </div>
          ) : estaAutenticado ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Avatar'}
                    referrerPolicy="no-referrer"
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid var(--border-subtle)',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {(usuarioBackend?.nombre || user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    {usuarioBackend?.nombre || user.displayName || 'Usuario'}
                  </span>
                  {usuarioBackend?.id && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                      }}
                    >
                      <ShieldCheck size={12} color="var(--accent-pitch)" />
                      ID #{usuarioBackend.id}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}
                title="Cerrar sesión"
              >
                <LogOut size={14} />
                Salir
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={handleLogin}
                disabled={iniciandoSesion}
                className="btn btn-primary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
              >
                <LogIn size={15} />
                {iniciandoSesion ? 'Conectando...' : 'Entrar con Google'}
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
