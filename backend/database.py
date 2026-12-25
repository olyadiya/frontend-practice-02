"""Хранение фильмов. Путь к базе не зависит от рабочей папки."""
import json
import sqlite3
from contextlib import closing, contextmanager
from pathlib import Path

DB = Path(__file__).with_name("items.sqlite3")
INSERT = """INSERT INTO movies(title, category, priority, watched)
            VALUES (:title, :category, :priority, :watched)"""


@contextmanager
def connection():
    with closing(sqlite3.connect(DB)) as db, db:
        db.row_factory = sqlite3.Row
        yield db


def initialize():
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='movies'").fetchone():
            return
        db.execute("""CREATE TABLE movies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            priority TEXT NOT NULL,
            watched INTEGER NOT NULL CHECK (watched IN (0, 1))
        )""")
        seed = Path(__file__).with_name("seed.json")
        db.executemany(INSERT, json.loads(seed.read_text(encoding="utf-8")))


def get_movie(db, movie_id):
    return db.execute("SELECT * FROM movies WHERE id = ?", (movie_id,)).fetchone()


def list_movies():
    with connection() as db:
        return db.execute("SELECT * FROM movies ORDER BY id").fetchall()


def read(movie_id):
    with connection() as db:
        return get_movie(db, movie_id)


def create(data):
    with connection() as db:
        movie_id = db.execute(INSERT, data).lastrowid
        return get_movie(db, movie_id)


def update(movie_id, changes):
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        current = get_movie(db, movie_id)
        if current is None:
            return None
        data = dict(current) | changes
        db.execute("""UPDATE movies SET title=:title, category=:category,
                   priority=:priority, watched=:watched WHERE id=:id""", data)
        return get_movie(db, movie_id)


def delete(movie_id):
    with connection() as db:
        return db.execute("DELETE FROM movies WHERE id = ?", (movie_id,)).rowcount
