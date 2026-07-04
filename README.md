# Directorio Corporativo (PC02WEB24100405CHINO)

Práctica Calificada 02 — Desarrollo de ambiente web.

Aplicación SPA que consume la API pública **DummyJSON** (`https://dummyjson.com`) para
consultar el directorio corporativo de colaboradores.

## Stack

- **Quasar Framework v2** (Quasar CLI + Vite)
- **Vue 3** (Composition API, `<script setup>`)
- **Pinia** — manejo de estado
- **Vue Router** — ruteo (modo hash)
- **Axios** — cliente HTTP centralizado (`src/boot/axios.js`)

## Preguntas / features

| # | Feature | Endpoint |
|---|---------|----------|
| P1 | Listado de empleados (QTable paginada + loading) | `GET /users?limit=10&skip=0` |
| P2 | Búsqueda por nombre/apellido | `GET /users/search?q={texto}` |
| P3 | Detalle del usuario por secciones (QDialog) | `GET /users/{id}` |
| P4 | Pestaña Compras (carritos) | `GET /users/{id}/carts` |
| P5 | Dashboard de indicadores (cálculo en frontend) | `GET /users` |
| P7 | Filtros combinados client-side | `GET /users` |
| P8 | Comparación de dos colaboradores | `GET /users/{id}` |

## Requisitos

- Node `^24` (o `^22.12` / `^26` / `^28`)

## Comandos

```bash
npm install       # instalar dependencias
npm run dev       # servidor de desarrollo (http://localhost:9000)
npm run build     # build de producción
npm run lint      # linter
```
