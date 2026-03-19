from datetime import datetime
from typing import Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field


class TodoBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    title: str = Field(
        min_length=1,
        max_length=120,
        validation_alias=AliasChoices("title", "texto"),
    )
    description: str = Field(
        default="",
        max_length=500,
        validation_alias=AliasChoices("description", "descripcion"),
    )
    completed: bool = False


class TodoCreate(TodoBase):
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class TodoUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=120,
        validation_alias=AliasChoices("title", "texto"),
    )
    description: Optional[str] = Field(
        default=None,
        max_length=500,
        validation_alias=AliasChoices("description", "descripcion"),
    )
    completed: Optional[bool] = None


class Todo(TodoBase):
    id: str
    created_at: datetime
    updated_at: datetime
