# Backend To-Do con FastAPI

API REST simple para una aplicacion To-Do. Esta pensada para convivir con un frontend que use IndexedDB para cache local y sincronizacion.

## Endpoints

- `GET /health`
- `GET /api/todos`
- `POST /api/todos`
- `GET /api/todos/{todo_id}`
- `PUT /api/todos/{todo_id}`
- `DELETE /api/todos/{todo_id}`

## Ejecutar local

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Ejecutar con Docker

```bash
docker build -t todo-backend ./backend
docker run -p 8000:8000 todo-backend
```

