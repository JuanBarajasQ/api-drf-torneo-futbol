# Evidencias

Capturas de pantalla tomadas desde el cliente HTTP (Bruno) contra la URL de la API en Render (`onrender.com`).

| Archivo | Qué muestra |
|---|---|
| `01-sin-token-401.png` | Un `POST` sin token y su respuesta `401`. |
| `02-con-token-201.png` | El mismo `POST` con el token de un integrante y su respuesta `201`. |
| `03-otro-usuario-403.png` | Un `PATCH` o `DELETE` sobre ese registro con el token de otro integrante y su respuesta `403`. |

> La colección de peticiones de Bruno (`.bru`) se encuentra en `../colecciones/` (sin guardar tokens).
