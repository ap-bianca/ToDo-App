from pathlib import Path

from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware

from .repository import TodoRepository
from .schemas import Todo, TodoCreate, TodoUpdate


app = FastAPI(
    title="To-Do API",
    version="1.0.0",
    description="Backend para una app To-Do con FastAPI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

repository = TodoRepository(Path(__file__).resolve().parent.parent / "data" / "todos.json")


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/todos", response_model=list[Todo])
def list_todos() -> list[Todo]:
    return repository.list_todos()


@app.post("/api/todos", response_model=Todo, status_code=status.HTTP_201_CREATED)
def create_todo(payload: TodoCreate) -> Todo:
    return repository.create_todo(payload)


@app.get("/api/todos/{todo_id}", response_model=Todo)
def get_todo(todo_id: str) -> Todo:
    todo = repository.get_todo(todo_id)
    if todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return todo


@app.put("/api/todos/{todo_id}", response_model=Todo)
def update_todo(todo_id: str, payload: TodoUpdate) -> Todo:
    todo = repository.update_todo(todo_id, payload)
    if todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return todo


@app.delete("/api/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: str) -> Response:
    deleted = repository.delete_todo(todo_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

