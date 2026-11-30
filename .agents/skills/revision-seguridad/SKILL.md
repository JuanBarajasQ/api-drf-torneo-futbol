---
name: revision-seguridad
description: Auditoría obligatoria de seguridad, autenticación con Firebase, permisos por propietario, secretos y contrato de API (Torneo de Fútbol) antes de hacer commit o Pull Request.
---

# Auditoría de Seguridad y Contrato — Torneo de Fútbol UFPS

Ejecuta esta revisión paso a paso sobre los archivos modificados (`git diff` / `git status`) y la configuración del proyecto antes de aprobar cambios o preparar un commit. Reporta cada hallazgo con archivo y línea exacta, y corrige cualquier fallo detectado.

## 1. Secretos, Credenciales y Entorno (Cero fugas en Git)

- **Archivos prohibidos en el repositorio:** Verifica que no existan archivos `.env`, llaves privadas de Firebase (`*firebase-adminsdk*.json`), bases de datos locales (`db.sqlite3`) ni tokens pegados en código fuente o dentro de `colecciones/` (Bruno/Postman)[cite: 6, 7, 8].
- **Plantillas `.env.example`:** Confirma que tanto `backend/.env.example` como `frontend/.env.example` contengan únicamente los nombres de las variables sin valores reales[cite: 8].
- **URLs en Frontend:** Busca en `frontend/src/` cualquier referencia hardcodeada a `localhost`, `127.0.0.1` o `github.dev` (Codespaces). Todas las peticiones deben construir la URL base desde `import.meta.env.VITE_API_URL`[cite: 6].
- **Configuración de Producción (`backend/`):**
  - `DEBUG` debe leerse desde variable de entorno y evaluar a `False` en producción[cite: 6].
  - `SECRET_KEY` debe venir de variable de entorno (nunca un valor fijo inseguro en `settings.py`).
  - `ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS` deben configurarse mediante variables de entorno para aceptar el dominio de Vercel y Render sin dejar configuraciones abiertas inseguras[cite: 6].

## 2. Autenticación con Firebase (`backend/`)

- **Sin login propio ni contraseñas:** Verifica que no existan endpoints de registro/login con contraseña ni almacenamiento de contraseñas de usuarios finales en la API[cite: 3].
- **Verificación criptográfica del token:**
  - Las peticiones autenticadas deben leer el header `Authorization: Bearer <token>`[cite: 3].
  - El backend debe validar firma, expiración y audiencia del token usando `firebase_admin.auth.verify_id_token(...)` antes de ejecutar lógica de negocio[cite: 3]. Nunca decodificar el JWT manualmente sin verificar firma (`verify_signature=False` está prohibido).
  - Si falta el header, tiene formato inválido, está expirado o alterado, la API debe responder HTTP `401`[cite: 3].
- **Sincronización de usuario y `/api/yo/`:**
  - Al verificar un token válido por primera vez, se crea o recupera automáticamente el `User` de Django usando el `uid`/`email` y nombre del token verificado[cite: 3].
  - `GET /api/yo/` debe devolver nombre y correo con token válido (`200`) y responder `401` sin token[cite: 3].
  - El panel `/admin/` de Django debe conservar la autenticación tradicional (`SessionAuthentication` / `ModelBackend`) para entrar con superusuario[cite: 3].

## 3. Autorización y Propiedad (`creado_por`)

- **Integridad de `creado_por`:**
  - Los tres modelos (`Equipo`, `Jugador`, `Partido`) tienen ForeignKey `creado_por`[cite: 3, 13].
  - `creado_por` debe ser `read_only` en todos los serializadores y asignarse exclusivamente en `perform_create` desde `self.request.user`. Si un cliente envía `{"creado_por": 1}` en el body, debe ser ignorado por completo[cite: 3].
- **Matriz de permisos obligatoria:**
  - `GET` (listas y detalle, incluyendo `GET /api/equipos/{id}/partidos/`): Acceso público (`200`) sin necesidad de token[cite: 3, 13].
  - `POST` (crear `Equipo`, `Jugador`, `Partido`): Requiere sesión válida (`401` sin token, `201` con token)[cite: 3].
  - `PATCH`, `DELETE` y `POST /api/partidos/{id}/registrar-resultado/`: Requieren sesión válida (`401` sin token) **Y** que `obj.creado_por == request.user`. Si otro usuario autenticado intenta modificar, borrar o registrar el resultado de un registro ajeno, la API debe responder HTTP `403`[cite: 3, 13].

## 4. Validaciones e Integridad de Datos (Variante B — Torneo de Fútbol)

- **Serializadores:** Ningún serializador usa `fields = "__all__"`; todos listan `fields` explícitos e incluyen al menos un campo con `source`[cite: 2].
- **Mensajes en español (`400`):** Toda validación fallida responde HTTP `400` con mensajes claros en español asociados al campo correspondiente[cite: 2]:
  - `Jugador`: número de camiseta entre `1` y `99`; no puede haber dos jugadores con el mismo número en el mismo equipo[cite: 13].
  - `Partido`: `local` y `visitante` no pueden ser el mismo equipo; `goles_local`, `goles_visitante` y `estado` son `read_only` en creación/edición normal[cite: 13].
  - `POST /api/partidos/{id}/registrar-resultado/`: responde `400` si el partido ya tiene estado `jugado`/resultado previo, si falta `goles_local` o `goles_visitante`, o si alguno es negativo[cite: 13].
- **Paginación:** Respuestas de lista paginadas globalmente con `PageNumberPagination` y `PAGE_SIZE = 10` (`count`, `next`, `previous`, `results`)[cite: 2].

## 5. Formato de Reporte al Usuario

Al finalizar la auditoría, entrega un resumen breve estructurado así:
1. **Estado general:** `APROBADO PARA COMMIT` o `REQUIERE CORRECCIONES`.
2. **Hallazgos críticos (si los hay):** Archivo, línea, riesgo y cómo se corrigió.
3. **Verificación de secretos:** Confirmación explícita de que `git status` no contiene credenciales ni `.env`.