import { Router } from "express";
import { db } from "./db.js";
import { requireAuth } from "./auth.js";

export const diaries = Router();
diaries.use(requireAuth);

function input(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const { title, diary_date: date, body: text } = body;
  const mood = body.mood === undefined ? " " : body.mood;
  if (
    typeof title !== "string" ||
    typeof date !== "string" ||
    typeof text !== "string" ||
    typeof mood !== "string"
  ) {
    return null;
  }

  const normalizedTitle = title.trim();
  const normalizedText = text.trim();
  if (
    !normalizedTitle ||
    normalizedTitle.length > 150 ||
    !normalizedText ||
    normalizedText.length > 15000 ||
    mood.length > 20 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return null;
  }

  const [year, month, day] = date.split("-").map(Number);
  if (year < 1000) {
    return null;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return [normalizedTitle, date, normalizedText, mood];
}

function parseId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

async function find(id, userId) {
  const [rows] = await db.execute(
    "SELECT * FROM diaries WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return rows[0];
}

diaries.get("/", async (req, res) => {
  const [rows] = await db.execute(
    "SELECT * FROM diaries WHERE user_id = ? ORDER BY id DESC",
    [req.userId],
  );
  return res.json(rows);
});

diaries.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const row = id === null ? null : await find(id, req.userId);
  if (!row) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }
  return res.json(row);
});

diaries.post("/", async (req, res) => {
  const data = input(req.body);
  if (!data) {
    return res.status(400).json({ message: "Data tidak valid" });
  }

  const [result] = await db.execute(
    `INSERT INTO diaries (user_id, title, diary_date, body, mood)
     VALUES (?, ?, ?, ?, ?)`,
    [req.userId, ...data],
  );
  return res.status(201).json(await find(result.insertId, req.userId));
});

diaries.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const data = input(req.body);
  if (!data) {
    return res.status(400).json({ message: "Data tidak valid" });
  }
  if (id === null) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }

  const [result] = await db.execute(
    `UPDATE diaries
     SET title = ?, diary_date = ?, body = ?, mood = ?
     WHERE id = ? AND user_id = ?`,
    [...data, id, req.userId],
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }
  return res.json(await find(id, req.userId));
});

diaries.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }

  const [result] = await db.execute(
    "DELETE FROM diaries WHERE id = ? AND user_id = ?",
    [id, req.userId],
  );
  if (!result.affectedRows) {
    return res.status(404).json({ message: "Diary tidak ada" });
  }
  return res.json({ message: "Diary dihapus" });
});
