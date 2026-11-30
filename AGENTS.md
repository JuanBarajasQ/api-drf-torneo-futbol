# Proyecto
Sistema de Torneo de Fútbol (UFPS).
- `backend/`: API REST en Django + DRF + PostgreSQL. Modelos: Equipo, Jugador (recurso principal), Partido.
- `frontend/`: SPA en React + Vite + React Router.

# Comandos
- Backend: `cd backend && python manage.py runserver`
- Verificador DRF: `cd backend && python herramientas/verificar.py`
- Frontend: `cd frontend && npm run dev`

# Convenciones y Diseño UI
- Todo mensaje de validación o error en la API va en español.
- Serializadores con `fields` explícitos (prohibido `__all__`).
- Aplicar las skills en `.agents/skills/` (`frontend-design` para vistas en React y `revision-seguridad` antes de cada commit).

# Reglas de Seguridad (Obligatorio)
- Autenticación vía Firebase ID Token en header `Authorization: Bearer <token>`.
- El backend verifica el token con `firebase-admin` en cada petición protegida; nunca confiar en datos enviados en el body para identificar al usuario.
- `creado_por` se asigna automáticamente en `perform_create` desde `request.user` y es `read_only`.
- Lectura (`GET`) es pública (200); escritura (`POST`, `PATCH`, `DELETE` y acciones) requiere autenticación (401 si no hay token o es inválido) y propiedad del registro para editar/borrar/registrar resultado (403 si no es el creador).
- Nunca escribir credenciales, JSON de service account ni llaves en el código ni en los commits.