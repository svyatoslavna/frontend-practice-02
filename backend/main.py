from contextlib import asynccontextmanager, closing
from pathlib import Path
from typing import Literal, Optional

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).parent / "items.sqlite3"

SCHEMA = """
CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  done INTEGER NOT NULL DEFAULT 0
);
"""

# Те же 12 стартовых задач — положим в БД при первом запуске, если она пустая.
SEED = [
    ("Дописать курсовую по тональной классификации отзывов", "Учёба", "high", 0),
    ("Подготовиться к семинару по глубинному обучению: перечитать про трансформеры", "Учёба", "high", 0),
    ("Разметить мини-корпус студенческих эссе (курс по корпусной лингвистике)", "Учёба", "medium", 1),
    ("Домашка по анализу и визуализации текстовых данных: построить графики", "Учёба", "medium", 0),
    ("Канатный цех: съездить на конференцию «Язык, текст, культура через призму цифровых технологий»", "Учёба", "medium", 1),
    ("Яндекс Практикум: подготовить апдейт к брифингу тьюторов по корпусу ошибок", "Работа", "high", 0),
    ("Заказать справку об обучении через сайт ВШЭ (для стажировки)", "Работа", "low", 1),
    ("Белые ночи: поймать развод мостов с Дворцовой набережной", "Личное", "low", 0),
    ("Воскресный маршрут: Эрарта и Книжная лавка писателей на Невском", "Личное", "medium", 0),
    ("Мариинка: балет с однокурсниками после сессии (партнёры программы!)", "Личное", "low", 1),
    ("Купить продукты на неделю: завтраки и обеды в университет", "Дом", "low", 0),
    ("Пробежка в Таврическом саду", "Здоровье", "medium", 1),
]


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


import sqlite3 


@asynccontextmanager
async def lifespan(_: FastAPI):
    with closing(get_db()) as conn:
        with conn:
            conn.executescript(SCHEMA)
            count = conn.execute("SELECT COUNT(*) FROM items").fetchone()[0]
            if count == 0:  # засеваем только пустую базу, существующие данные не трогаем
                conn.executemany(
                    "INSERT INTO items (title, category, priority, done) VALUES (?, ?, ?, ?)",
                    SEED,
                )
    yield


app = FastAPI(title="Task Tracker API", version="1.0.0", lifespan=lifespan)


# ---------- Pydantic-модели ----------

class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200, pattern=r"\S")
    category: str = Field(..., min_length=1, max_length=50)
    priority: Literal["low", "medium", "high"] = "medium"
    done: bool = False


class TaskPatch(BaseModel): 
    title: Optional[str] = Field(default=None, min_length=1, max_length=200, pattern=r"\S")
    category: Optional[str] = Field(default=None, min_length=1, max_length=50)
    priority: Optional[Literal["low", "medium", "high"]] = None
    done: Optional[bool] = None


def row_to_task(row) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "category": row["category"],
        "priority": row["priority"],
        "done": bool(row["done"]),
    }


# ---------- Маршруты ----------

@app.get("/api/items")
def list_items():
    with closing(get_db()) as conn:
        rows = conn.execute("SELECT * FROM items ORDER BY id").fetchall()
        return [row_to_task(r) for r in rows]


@app.get("/api/items/{item_id}")
def get_item(item_id: int):
    with closing(get_db()) as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Задача не найдена")
        return row_to_task(row)


@app.post("/api/items", status_code=201)
def create_item(payload: TaskCreate):
    with closing(get_db()) as conn:
        with conn:  # транзакция
            cur = conn.execute(
                "INSERT INTO items (title, category, priority, done) VALUES (?, ?, ?, ?)",
                (payload.title.strip(), payload.category.strip(), payload.priority, int(payload.done)),
            )
            new_id = cur.lastrowid
        row = conn.execute("SELECT * FROM items WHERE id = ?", (new_id,)).fetchone()
        return row_to_task(row)


@app.patch("/api/items/{item_id}")
def update_item(item_id: int, payload: TaskPatch):
    with closing(get_db()) as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Задача не найдена")
        data = payload.model_dump(exclude_unset=True)
        if data:
            assignments, values = [], []
            for key, value in data.items():
                if key == "done":
                    value = int(value)
                elif isinstance(value, str):
                    value = value.strip()
                assignments.append(f"{key} = ?")  # key только из полей модели — безопасно
                values.append(value)
            values.append(item_id)
            with conn:  # транзакция
                conn.execute(f"UPDATE items SET {', '.join(assignments)} WHERE id = ?", values)
            row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return row_to_task(row)


@app.delete("/api/items/{item_id}", status_code=204)
def delete_item(item_id: int):
    with closing(get_db()) as conn:
        exists = conn.execute("SELECT 1 FROM items WHERE id = ?", (item_id,)).fetchone()
        if exists is None:
            raise HTTPException(status_code=404, detail="Задача не найдена")
        with conn:
            conn.execute("DELETE FROM items WHERE id = ?", (item_id,))
        return Response(status_code=204)