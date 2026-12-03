# Decisiones técnicas y de seguridad

## Arquitectura base, autenticación con Firebase y permisos

### Estructura de monorepo y gobernanza con agentes
Se unificaron `backend/` (Django + DRF) y `frontend/` (React + Vite) en un único repositorio junto con `AGENTS.md` y las skills en `.agents/skills/` (`frontend-design` y `revision-seguridad`). Esto mantiene sincronizados los contratos de la API, las plantillas `.env.example` y las auditorías previas a cada commit para evitar URLs fijas o fugas de credenciales en Git, asegurando coherencia visual (Plus Jakarta Sans, Inter y JetBrains Mono con `tabular-nums`) y estados uniformes de carga, vacío, error y permiso.

### Autenticación delegada con Firebase ID Tokens
Se implementó `FirebaseAuthentication` (`backend/torneo/authentication.py`) apoyada en `firebase-admin` (`backend/torneo/firebase.py`) en lugar de sesiones propias o JWT locales. El flujo delega el inicio de sesión con Google a Firebase: el frontend envía `Authorization: Bearer <idToken>`, el backend verifica firma y revocación (`check_revoked=True`) y sincroniza el usuario en Django mediante `GET /api/yo/`.

- **Diferenciación entre 401 y 403:** `authenticate_header()` retorna `'Bearer'` para que DRF responda HTTP `401` cuando falte el token o sea inválido, reservando HTTP `403` para usuarios autenticados que intenten alterar registros ajenos.
- **Tolerancia de reloj:** Se configuró `clock_skew_seconds=10` en `verify_id_token` para evitar rechazos por desfases mínimos entre relojes de cliente, servidor y Google.

### Autoría (`creado_por`) y control de acceso
Los modelos `Equipo`, `Jugador` y `Partido` incluyen la llave foránea `creado_por` gobernada por `EsPropietarioOReadOnly` (`backend/torneo/permissions.py`). La lectura (`GET`, `HEAD`, `OPTIONS`) es pública; la creación (`POST`) exige sesión y asigna `creado_por = request.user` en `perform_create()` ignorando cualquier valor enviado en el cuerpo; y editar, eliminar o ejecutar `POST /api/partidos/{id}/registrar-resultado/` solo se permite cuando `obj.creado_por == request.user`.

### Cliente HTTP y estado de sesión en React
`AuthContext.jsx` escucha `onAuthStateChanged`, obtiene el token vigente con `getIdToken()` y consulta `GET /api/yo/` para exponer `usuarioBackend.id`. Las peticiones pasan por la instancia de Axios en `frontend/src/api/client.js`, configurada exclusivamente con `import.meta.env.VITE_API_URL`, que adjunta `Authorization: Bearer <token>` solo cuando hay sesión activa. Los componentes base (`Navbar`, `Layout`, `RutaProtegida`, `EstadoCarga`, `EstadoError`, `EstadoVacio` y `BannerPermiso`) contemplan el arranque en frío de Render y usan `referrerPolicy="no-referrer"` para mostrar avatares de Google sin bloqueos.

## Valores secretos, valores públicos y dónde viven

- **Públicos (en frontend):** Todo valor con prefijo `VITE_` (`VITE_API_URL` y la configuración web de Firebase) se incluye en el bundle del navegador, por lo que no almacena secretos. En local van en `frontend/.env` y en producción como variables de entorno en Vercel apuntando a la API en Render.
- **Secretos (solo en backend):** La llave de cuenta de servicio de Firebase (`FIREBASE_CREDENTIALS_JSON` o variables individuales equivalentes) y `SECRET_KEY` de Django viven únicamente en `backend/.env` en local y en las variables de entorno de Render. Los archivos `.env` están excluidos en `.gitignore` y se verifican con `git status` antes de cada commit.

## Frontend de equipos y jugadores (Julián Cáceres)

- **Seguridad en interfaz:** Los botones de editar y eliminar solo se renderizan cuando `creado_por_id` coincide con el `id` de `/api/yo/`. Como la decisión real recae en la API, las vistas igualmente manejan respuestas `401` (solicitando iniciar sesión) y `403` (mostrando `BannerPermiso` sin romper la vista). Crear y editar usan rutas protegidas que redirigen a `/login` y devuelven al usuario a su destino tras autenticarse, y ningún formulario envía `creado_por`.
- **Correcciones al agente:** El prompt inicial comparaba `creado_por` con `id` y asumía el campo `numero_camiseta`, cuando el backend expone el correo en `creado_por`, el identificador en `creado_por_id` y el dorsal en `numero`; se ajustó tras inspeccionar los serializadores. También se reemplazaron modales de creación y edición por rutas protegidas (`/jugadores/nuevo`, `/jugadores/:id/editar`), se dejó la búsqueda por nombre separada del filtro por posición, y se volvió obligatorio `vercel.json` para evitar `404` al recargar rutas con `F5` en producción. Además se auditó cada diff para mantener intactos `AuthContext.jsx`, `client.js`, `firebase.js` y `Navbar.jsx`.

## Vistas de partidos, tabla de posiciones y auditoría final

- **Partidos y tabla de posiciones:** En `Partidos.jsx`, el listado público paginado y sus filtros (`estado`, `local`, `visitante`) consultan directamente la API sin requerir sesión, mientras que programar, editar, eliminar y registrar marcador solo se habilitan cuando hay sesión válida y propiedad verificada con `esPropietarioRegistro`. En `Inicio.jsx`, la clasificación general recorre todas las páginas de `/equipos/` y `/partidos/?estado=jugado` (`next !== null`) para no omitir resultados al calcular `PJ`, `PG`, `PE`, `PP`, `GF`, `GC`, `DG` y `PTS` con desempate oficial.
- **Reutilización de acción POST y correcciones finales:** Al revisar el contrato completo contra la actividad, se detectó que `EquipoDetalle.jsx` listaba `GET /api/equipos/{id}/partidos/` sin ofrecer la acción de registrar resultado en cada encuentro programado; se extrajo `ModalResultado.jsx` para reutilizarlo tanto en `Partidos.jsx` como en `EquipoDetalle.jsx`. También se corrigió un fallo en `backend/torneo/authentication.py` donde `print("Error Firebase:", repr(e))` usaba una variable indefinida (`exc`) y provocaba HTTP `500` en lugar de `401` ante tokens alterados, y se añadió `rootDir: backend` en `render.yaml` junto con la actualización de `README.md`.
