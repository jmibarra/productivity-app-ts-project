# productivity-app-ts-project

Frontend Web en React 19 + TypeScript + Vite + Tailwind CSS v4 + Radix UI para la aplicación de productividad.

## Requisitos previos

- **Node.js** `>= 20` y `npm`
- API (`productivity-app-ts-api-project`) ejecutándose localmente (por defecto en `http://localhost:3000`)

## Instalación y configuración

1. Instala las dependencias:

```bash
npm install
```

2. Crea el archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

3. Configura la URL de la API en `.env`:

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | URL base del servidor API REST | `http://localhost:3000` |

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite en `http://localhost:5173` |
| `npm run typecheck` | Verifica tipos TypeScript (`tsc --noEmit`) |
| `npm run build` | Verifica tipos y genera el bundle de producción en `dist/` (`tsc --noEmit && vite build`) |
| `npm run preview` | Sirve localmente el build de producción generado en `dist/` |
| `npm test` | Ejecuta las pruebas de componentes y flujos con Vitest + React Testing Library |

## Cómo probar en local

### 1. Pruebas automatizadas

```bash
npm run typecheck
npm run build
npm test
```

### 2. Prueba manual integrada con la API

1. Asegúrate de tener levantada la API (`productivity-app-ts-api-project`) con `npm run dev` en `http://localhost:3000` y `ALLOWED_ORIGINS` incluyendo `http://localhost:5173`.
2. Inicia la aplicación Web:

```bash
npm run dev
```

3. Abre `http://localhost:5173` en el navegador y valida:
   - Registro e inicio de sesión (autenticación con cookies `HttpOnly` persistentes al recargar).
   - Creación/edición/eliminación de listas y tareas en `/todos`.
   - Creación, edición y vista previa Markdown con paleta fija de colores en `/notes`.
   - Creación de hábitos y registro diario semanal/mensual en `/habits`.
   - Edición de perfil, cierre de sesión y eliminación de cuenta en `/account`.
