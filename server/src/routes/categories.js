import { Router } from "express";
import { pool } from "../db.js";

const r = Router();

r.get("/", async (_, res) => {
  const { rows } = await pool.query("SELECT * FROM categories ORDER BY id");
  res.json(rows);
});

r.post("/", async (req, res) => {
  const { name, background_color } = req.body;
  const { rows } = await pool.query(
    "INSERT INTO categories(name,background_color) VALUES ($1,$2) RETURNING *",
    [name, background_color]
  );
  res.status(201).json(rows[0]);
});

r.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, background_color } = req.body;

  const { rows } = await pool.query(
    "UPDATE categories SET name=$1,background_color=$2 WHERE id=$3 RETURNING *",
    [name, background_color, id]
  );

  if (!rows[0]) return res.status(404).json({ error: "Category not found." });
  res.json(rows[0]);
});

r.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  const used = await pool.query(
    "SELECT 1 FROM tasks WHERE category_id=$1 LIMIT 1",
    [id]
  );
  if (used.rowCount > 0) {
    return res.status(409).json({ error: "Category is used by existing tasks." });
  }

  const del = await pool.query("DELETE FROM categories WHERE id=$1 RETURNING id", [id]);
  if (!del.rows[0]) return res.status(404).json({ error: "Category not found." });

  res.status(204).send();
});

export default r;
