# Sistema de Torneo de Fútbol (UFPS)

Aplicación web full-stack para gestionar equipos, jugadores y partidos del torneo universitario, con autenticación mediante Google (Firebase Authentication) y control de propiedad (`creado_por`) en Django REST Framework.

## Estructura del monorepo

```text
├── backend/       # API REST en Django + DRF + Firebase Admin + PostgreSQL/SQLite
├── frontend/      # SPA en React + Vite + React Router + Firebase Auth
├── colecciones/   # Colección Bruno de endpoints de la API
├── evidencias/    # Capturas de pruebas contra la API
└── render.yaml    # Blueprint de Render (rootDir: backend)
```

## URLs públicas

- **Frontend (Vercel):** `<pendiente-url-vercel>`
- **API (Render):** `<pendiente-url-render>/api/`
- **Documentación Swagger:** `<pendiente-url-render>/api/docs/`

## Cómo levantar el proyecto en local

### 1. Backend (`backend/`)

1. Crear y activar un entorno virtual e instalar dependencias:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Crear `backend/.env` tomando como base `backend/.env.example` y configurar las variables requeridas (`SECRET_KEY`, `DEBUG=True`, credenciales de Firebase Admin en `FIREBASE_CREDENTIALS_JSON` o variables individuales).

3. Aplicar migraciones y ejecutar el servidor:

```bash
python manage.py migrate
python manage.py runserver
```

La API quedará disponible en `http://127.0.0.1:8000/api/` y Swagger en `http://127.0.0.1:8000/api/docs/`.

### 2. Frontend (`frontend/`)

1. Instalar dependencias:

```bash
cd frontend
npm ci
```

2. Crear `frontend/.env` tomando como base `frontend/.env.example` con `VITE_API_URL=http://127.0.0.1:8000/api` y las variables públicas de tu proyecto Firebase (`VITE_FIREBASE_*`).

3. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.
