import json
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from .schemas import Todo, TodoCreate, TodoUpdate


class TodoRepository:
    def __init__(self, file_path: Path) -> None:
        self.file_path = file_path
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.file_path.exists():
            self.file_path.write_text("[]", encoding="utf-8")

    def list_todos(self) -> list[Todo]:
        records = self._read()
        return [Todo.model_validate(record) for record in records]

    def create_todo(self, payload: TodoCreate) -> Todo:
        now = datetime.now(UTC)
        todo = Todo(
            id=payload.id or str(uuid4()),
            title=payload.title,
            description=payload.description,
            completed=payload.completed,
            created_at=payload.created_at or now,
            updated_at=payload.updated_at or now,
        )
        records = self._read()
        records.append(todo.model_dump(mode="json"))
        self._write(records)
        return todo

    def get_todo(self, todo_id: str) -> Todo | None:
        records = self._read()
        for record in records:
            if record["id"] == todo_id:
                return Todo.model_validate(record)
        return None

    def update_todo(self, todo_id: str, payload: TodoUpdate) -> Todo | None:
        records = self._read()
        for index, record in enumerate(records):
            if record["id"] != todo_id:
                continue

            todo = Todo.model_validate(record)
            updates = payload.model_dump(exclude_unset=True)
            updated_todo = todo.model_copy(
                update={
                    **updates,
                    "updated_at": datetime.now(UTC),
                }
            )
            records[index] = updated_todo.model_dump(mode="json")
            self._write(records)
            return updated_todo
        return None

    def delete_todo(self, todo_id: str) -> bool:
        records = self._read()
        filtered = [record for record in records if record["id"] != todo_id]
        if len(filtered) == len(records):
            return False
        self._write(filtered)
        return True

    def _read(self) -> list[dict]:
        content = self.file_path.read_text(encoding="utf-8")
        return json.loads(content)

    def _write(self, records: list[dict]) -> None:
        self.file_path.write_text(
            json.dumps(records, ensure_ascii=True, indent=2),
            encoding="utf-8",
        )
