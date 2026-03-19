# ToDo-App

Aplicacion fullstack de gestion de tareas desarrollada con React, TypeScript y Vite en el frontend, y FastAPI en el backend. La solucion incorpora IndexedDB como mecanismo de persistencia local para mejorar la experiencia de uso, habilitar soporte offline y permitir sincronizacion posterior con el servidor.

## Descripcion General

La plataforma permite administrar tareas mediante operaciones CRUD y mantener una copia local de la informacion en el navegador. Cuando la conexion con el backend no esta disponible, la aplicacion conserva cambios localmente y permite sincronizarlos posteriormente.

## Arquitectura

- `frontend/`: interfaz de usuario desarrollada con React, TypeScript y Vite.
- `backend/`: API REST implementada con FastAPI.
- `docker-compose.yml`: configuracion para ejecutar el backend en contenedor.

## Funcionalidades Principales

- Creacion, consulta, actualizacion y eliminacion de tareas.
- Persistencia local mediante IndexedDB.
- Soporte offline para operaciones de:
  - creacion
  - actualizacion
  - eliminacion
- Sincronizacion manual con el servidor.
- Indicadores visuales del origen de los datos y de la ultima sincronizacion realizada.

## Flujo General de Datos

1. La aplicacion intenta leer las tareas almacenadas localmente en IndexedDB.
2. Si existen datos locales, estos se muestran de forma inmediata.
3. La aplicacion intenta sincronizar cambios pendientes con el backend.
4. Finalmente, consulta el servidor y actualiza tanto el estado en memoria como la cache local.

## Metadatos Locales Utilizados en Frontend

Para soportar trabajo offline, las tareas pueden incluir propiedades locales adicionales:

- `pendingSync`: indica que la tarea contiene cambios pendientes de sincronizacion.
- `localOnly`: indica que la tarea fue creada localmente y aun no existe en el servidor.
- `pendingDelete`: indica que la tarea fue eliminada localmente y su eliminacion aun no ha sido confirmada por el backend.

## Estructura del Proyecto

```text
ToDo-App/
  backend/
    app/
    data/
    Dockerfile
    requirements.txt
  frontend/
    src/
    package.json
  docker-compose.yml
```

## Requisitos

- Node.js 20 o superior
- npm
- Python 3.12 o superior
- Docker y Docker Compose (opcional, para ejecucion del backend en contenedor)

## Ejecucion del Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicacion frontend estara disponible en:

- `http://localhost:5173`

## Ejecucion del Backend en Entorno Local

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

La API estara disponible en:

- `http://localhost:8000`
- Documentacion interactiva: `http://localhost:8000/docs`

## Ejecucion del Backend con Contenedores

```bash
docker compose up --build
```

## Endpoints Principales

- `GET /health`
- `GET /api/todos`
- `POST /api/todos`
- `GET /api/todos/{todo_id}`
- `PUT /api/todos/{todo_id}`
- `DELETE /api/todos/{todo_id}`

## Prueba del Comportamiento Offline

Para validar el soporte offline y la integracion con IndexedDB:

1. Inicie frontend y backend.
2. Cree, actualice o elimine tareas con normalidad.
3. Detenga el backend.
4. Realice nuevas operaciones desde la interfaz.
5. Utilice la opcion `Cargar desde IndexedDB` para verificar la persistencia local.
6. Inicie nuevamente el backend.
7. Utilice la opcion `Sincronizar con servidor` para enviar los cambios pendientes y refrescar los datos remotos.

## Estado Actual del Proyecto

Actualmente, la aplicacion soporta:

- lectura inicial desde IndexedDB
- persistencia local posterior a operaciones CRUD
- sincronizacion de cambios pendientes
- visualizacion del origen de los datos mostrados

## Limitaciones Actuales

- la logica de sincronizacion esta orientada principalmente a fines de demostracion y aprendizaje
- los mensajes visibles en interfaz se utilizan tambien como retroalimentacion del proceso de sincronizacion
- no se incluye autenticacion ni soporte multiusuario real
