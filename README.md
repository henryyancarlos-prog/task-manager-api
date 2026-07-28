# Task Manager API

API REST construida con **Node.js + Express** e integrada con **PostgreSQL**, que permite gestionar tareas (crear, consultar, actualizar y eliminar).

---

## Tabla de contenidos
1. [Requisitos previos](#requisitos-previos)
2. [Paso 1: Instalación local](#paso-1-instalación-local)
3. [Paso 2: Configurar PostgreSQL](#paso-2-configurar-postgresql)
4. [Paso 3: Variables de entorno](#paso-3-variables-de-entorno)
5. [Paso 4: Ejecutar la API localmente](#paso-4-ejecutar-la-api-localmente)
6. [Paso 5: Probar los endpoints](#paso-5-probar-los-endpoints)
7. [Paso 6: Subir el proyecto a GitHub](#paso-6-subir-el-proyecto-a-github)
8. [Paso 7: Desplegar en la nube (Render)](#paso-7-desplegar-en-la-nube-render)
9. [Paso 8: Configurar CI/CD con GitHub Actions](#paso-8-configurar-cicd-con-github-actions)
10. [Paso 9: Monitoreo (endpoint /health)](#paso-9-monitoreo-endpoint-health)
11. [Plan de Backups](#plan-de-backups)
12. [Estructura del proyecto](#estructura-del-proyecto)

---

## Requisitos previos
- [Node.js](https://nodejs.org/) 18 o superior
- [PostgreSQL](https://www.postgresql.org/) instalado localmente (o acceso a uno remoto)
- Cuenta de [GitHub](https://github.com/)
- Cuenta en un proveedor cloud: [Render](https://render.com/), Railway, Google Cloud o Azure

---

## Paso 1: Instalación local

```bash
git clone <URL-DE-TU-REPOSITORIO>
cd task-manager-api
npm install
```

---

## Paso 2: Configurar PostgreSQL

1. Crea la base de datos:
```bash
createdb task_manager
```

2. Ejecuta el script de creación de tablas incluido en `sql/init.sql`:
```bash
psql -d task_manager -f sql/init.sql
```

Esto crea la tabla `tasks` con columnas `id`, `title`, `description`, `status` y `created_at`, e inserta un par de registros de ejemplo.

---

## Paso 3: Variables de entorno

1. Copia el archivo de ejemplo:
```bash
cp .env.example .env
```

2. Edita `.env` con tus credenciales reales (este archivo **nunca** se sube al repositorio gracias a `.gitignore`):
```
DATABASE_URL=postgres://usuario:password@localhost:5432/task_manager
PORT=3000
```

> ⚠️ Nunca compartas ni subas tu archivo `.env` real. Solo `.env.example` debe ir al repositorio.

---

## Paso 4: Ejecutar la API localmente

```bash
npm run dev
```

Deberías ver:
```
Servidor escuchando en el puerto 3000
```

---

## Paso 5: Probar los endpoints

| Método | Endpoint          | Descripción                  |
|--------|-------------------|-------------------------------|
| GET    | `/`                | Endpoint de prueba funcional |
| GET    | `/health`          | Estado de salud de la API    |
| GET    | `/api/tasks`       | Listar todas las tareas      |
| GET    | `/api/tasks/:id`   | Obtener una tarea             |
| POST   | `/api/tasks`       | Crear una tarea                |
| PUT    | `/api/tasks/:id`   | Actualizar una tarea           |
| DELETE | `/api/tasks/:id`   | Eliminar una tarea             |

Ejemplo con `curl`:
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Aprender Express", "description": "Terminar el curso"}'
```

---

## Paso 6: Subir el proyecto a GitHub

```bash
git init
git add .
git commit -m "Proyecto inicial: API Express + PostgreSQL"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/task-manager-api.git
git push -u origin main
```

> Haz commits pequeños y descriptivos a medida que avances (ej: "Agregar endpoint de tareas", "Configurar variables de entorno", "Agregar pipeline CI/CD") para evidenciar el proceso de desarrollo.

---

## Paso 7: Desplegar en la nube (Render)

1. Entra a [render.com](https://render.com) y crea una cuenta.
2. Crea una base de datos PostgreSQL nueva (**New + > PostgreSQL**) y copia el `Internal/External Database URL`.
3. Crea un nuevo **Web Service** (**New + > Web Service**) conectado a tu repositorio de GitHub.
4. Configura:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. En la sección **Environment**, agrega las variables:
   - `DATABASE_URL` → la URL de tu base de datos de Render
   - `DB_SSL` → `true`
   - `PORT` → `10000` (Render lo asigna automáticamente, pero puedes dejarlo)
6. Ejecuta el script `sql/init.sql` contra la base de datos de Render (puedes usar `psql` con el `External Database URL`).
7. Al finalizar el despliegue, Render te da una URL pública como:
   `https://task-manager-api.onrender.com`

---

## Paso 8: Configurar CI/CD con GitHub Actions

El archivo `.github/workflows/ci-cd.yml` ya está incluido y hace lo siguiente automáticamente en cada push a `main`:
1. Instala las dependencias.
2. Valida la sintaxis del proyecto.
3. Ejecuta pruebas.
4. Dispara el despliegue en Render mediante un **Deploy Hook**.

### Cómo activarlo:
1. En Render, ve a tu servicio → **Settings** → **Deploy Hook** → copia la URL.
2. En GitHub, ve a tu repositorio → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
3. Crea un secreto llamado `RENDER_DEPLOY_HOOK_URL` con el valor copiado.
4. Cada vez que hagas `git push` a `main`, el pipeline se ejecutará automáticamente (puedes verlo en la pestaña **Actions** del repositorio).

---

## Paso 9: Monitoreo (endpoint /health)

El endpoint `/health` permite verificar si la API y la conexión a la base de datos están operativas:

```bash
curl https://task-manager-api.onrender.com/health
```

Respuesta esperada:
```json
{
  "status": "ok",
  "uptime_seconds": 134.2,
  "timestamp": "2026-07-26T23:20:00.000Z",
  "database": "connected"
}
```

Puedes complementar esto con un monitor externo gratuito como [UptimeRobot](https://uptimerobot.com/) apuntando a esta URL para recibir alertas si la API cae.

---

## Plan de Backups

Ver el archivo [`BACKUP_PLAN.md`](./BACKUP_PLAN.md) con el detalle completo de:
- Qué información se respalda
- Frecuencia de los backups
- Lugar de almacenamiento
- Procedimiento de recuperación ante fallos

---

## Estructura del proyecto

```
task-manager-api/
├── .github/
│   └── workflows/
│       └── ci-cd.yml        # Pipeline de CI/CD
├── sql/
│   └── init.sql             # Script de creación de tabla
├── src/
│   ├── db/
│   │   └── index.js         # Conexión a PostgreSQL
│   ├── routes/
│   │   └── tasks.js         # Endpoints CRUD de tareas
│   └── app.js                # Configuración de Express + /health
├── .env.example              # Variables de entorno de ejemplo
├── .gitignore
├── BACKUP_PLAN.md
├── package.json
└── README.md
```
<!-- CI/CD configurado y probado -->