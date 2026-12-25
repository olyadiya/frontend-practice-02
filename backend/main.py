from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, ConfigDict, StrictBool, StringConstraints, model_validator

import database

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
Category = Literal["Хоррор", "Комедия", "Боевик", "Фэнтези", "Драма"]
Priority = Literal["low", "medium", "high"]


class MovieCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: Title
    category: Category
    priority: Priority = "medium"
    watched: StrictBool = False


class MoviePatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: Title | None = None
    category: Category | None = None
    priority: Priority | None = None
    watched: StrictBool | None = None

    @model_validator(mode="after")
    def check_changes(self):
        fields = self.model_dump(exclude_unset=True)
        if not fields or None in fields.values():
            raise ValueError("Укажите хотя бы одно поле. Значение null недопустимо.")
        return self


class MovieOut(MovieCreate):
    id: int
    watched: bool  # SQLite возвращает 0 или 1


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.initialize()
    yield


app = FastAPI(title="Кинодневник", lifespan=lifespan)


def require_movie(row):
    if row is None:
        raise HTTPException(404, "Фильм не найден")
    return dict(row)


@app.get("/api/items", response_model=list[MovieOut])
def list_movies():
    return [dict(row) for row in database.list_movies()]


@app.get("/api/items/{id}", response_model=MovieOut)
def read_movie(id: int):
    return require_movie(database.read(id))


@app.post("/api/items", response_model=MovieOut, status_code=201)
def create_movie(movie: MovieCreate):
    return require_movie(database.create(movie.model_dump()))


@app.patch("/api/items/{id}", response_model=MovieOut)
def update_movie(id: int, movie: MoviePatch):
    return require_movie(database.update(id, movie.model_dump(exclude_unset=True)))


@app.delete("/api/items/{id}", status_code=204)
def delete_movie(id: int):
    if not database.delete(id):
        raise HTTPException(404, "Фильм не найден")
    return Response(status_code=204)
