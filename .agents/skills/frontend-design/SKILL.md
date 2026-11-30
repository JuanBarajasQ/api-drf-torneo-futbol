---
name: frontend-design
description: Distinctive, intentional visual design and functional UI standards for the Torneo de Fútbol UFPS React application. Avoids generic SaaS defaults while enforcing required loading, empty, error, and permission states.
---

# Frontend Design — Torneo de Fútbol UFPS

Approach this as a design lead crafting a distinctive, crisp sports-editorial and matchday-stats interface for a university football league. Avoid cliché AI/SaaS templates (no generic purple gradients, no floating drop-shadow card grids, no tracked-out ALL-CAPS eyebrows, no `WORD — fragment` labels). Make deliberate, high-contrast choices rooted in football scoreboards, pitch markings, and clean typography.

## 1. Visual Identity & Token System

Use a consistent design system across all pages built by the team so every route feels cohesive:

- **Color Palette (High-contrast Pitch & Scoreboard):**
  - `--bg-canvas`: `#F6F7F5` (crisp off-white stadium daylight background)
  - `--bg-surface`: `#FFFFFF` (clean surface for tables and forms, separated by 1px solid `#DDE2DC` borders instead of heavy shadows)
  - `--text-primary`: `#111613` (deep charcoal ink for high legibility)
  - `--text-muted`: `#525E56` (secondary metadata, positions, dates)
  - `--accent-pitch`: `#166534` (deep turf green for primary actions, active tabs, and focus rings; hover `#14532D`)
  - `--accent-amber`: `#B45309` (scheduled match status / warnings)
  - `--status-danger`: `#B91C1C` (field validation errors, 403 banners, delete actions)

- **Typography & Hierarchy:**
  - Load **Plus Jakarta Sans** (headings, team names, navigation) paired with **Inter** (UI controls, tables, forms) and **JetBrains Mono** strictly for tabular numbers (`font-variant-numeric: tabular-nums`) on jersey numbers (`1–99`), match scores (`2 - 1`), and pagination counters.
  - Keep line lengths under 80 characters. Use sentence case everywhere (never ALL CAPS for labels or buttons). Do not highlight single words inside a headline with italic or accent colors.

- **Layout & Restraint:**
  - Left-aligned editorial structure inside a `max-width: 1120px` container.
  - Spend boldness in one place per view: e.g., a crisp scoreboard header on the team matches page or prominent jersey numbers on the player roster, keeping surrounding tables and forms disciplined.
  - Use motion only in response to user actions (button feedback, inline score submission confirmation), respecting `prefers-reduced-motion`.

## 2. Two-Pass Workflow

1. **Plan first:** Before writing JSX/CSS, output a brief layout plan (ASCII wireframe + component structure) and verify it against the route's requirements and the token system above.
2. **Build & self-critique:** Write clean, responsive code down to mobile widths (`375px`+), ensuring horizontal scroll (`overflow-x: auto`) on data tables and stacked inputs on narrow screens.

## 3. Mandatory Functional & UX Rules (Project Contract)

Every screen in `frontend/` must adhere to these non-negotiable requirements:

1. **Language & Copywriting (Spanish):**
   - All labels, buttons, empty states, and error messages must be in clear, natural Spanish using active voice (e.g., *"Guardar jugador"*, *"Registrar resultado"*, *"Entrar con Google"*, *"Salir"* — never *"Submit"* or vague apologies).
   - Errors never apologize; they state what happened and how to fix it.

2. **Four Required Network/UI States on Every Data View:**
   - **Cargando (Cold-start aware):** Never render a blank screen. Display a structured skeleton or loading indicator with the explicit message: *"Cargando datos... El servidor en Render puede tardar hasta un minuto en despertar en la primera visita."*[cite: 4, 5]
   - **Sin resultados (Empty state):** Actionable message when `results` is empty (e.g., *"No hay jugadores que coincidan con los filtros actuales."* with a button to clear filters)[cite: 5].
   - **Error de red:** Clear alert (*"No se pudo conectar con la API"*) paired with a working **"Reintentar"** button[cite: 5].
   - **Sin permiso (`401` / `403`):** Non-crashing banner explaining *"No tienes permiso para modificar este registro (403)"* if the API rejects an action, while keeping the page functional[cite: 4, 5].

3. **Session & Ownership Controls:**
   - Read user state exclusively from `AuthContext` (never prop-drill user objects)[cite: 4].
   - Render **Editar**, **Borrar**, and **Registrar resultado** controls only when the authenticated user matches the record's `creado_por`[cite: 4, 5].
   - Show the user's Google avatar, display name, and **"Salir"** button in the top navigation bar when signed in, or **"Entrar con Google"** when logged out[cite: 4, 5].

4. **Forms & Field-Level API Validation (`400`):**
   - Associate every `<input>` and `<select>` with an explicit `<label>` and visible `:focus-visible` outline[cite: 11].
   - Disable submit buttons while a request is in flight (*"Guardando..."*)[cite: 5, 11].
   - When DRF returns HTTP `400`, display each field's Spanish validation message directly beneath the corresponding input (e.g., duplicate jersey number in the same team, number outside `1–99`, or a team playing against itself)[cite: 4, 5, 13].