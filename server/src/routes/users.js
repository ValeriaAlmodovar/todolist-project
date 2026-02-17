import { Router } from "express";
import { pool } from "../db.js";

const r = Router();

r.get("/", async (_, res) => {
  const { rows } = await pool.query("SELECT * FROM users ORDER BY id");
  res.json(rows);
});

r.post("/", async (req, res) => {
  const { first_name, last_name, email } = req.body;
  const { rows } = await pool.query(
    "INSERT INTO users(first_name,last_name,email) VALUES ($1,$2,$3) RETURNING *",
    [first_name, last_name, email]
  );
  res.status(201).json(rows[0]);
});

r.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { first_name, last_name, email } = req.body;

  const { rows } = await pool.query(
    "UPDATE users SET first_name=$1,last_name=$2,email=$3 WHERE id=$4 RETURNING *",
    [first_name, last_name, email, id]
  );

  if (!rows[0]) return res.status(404).json({ error: "User not found." });
  res.json(rows[0]);
});

r.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  const used = await pool.query(
    "SELECT 1 FROM tasks WHERE assigned_user_id=$1 LIMIT 1",
    [id]
  );
  if (used.rowCount > 0) {
    return res.status(409).json({ error: "User is assigned to existing tasks." });
  }

  const del = await pool.query("DELETE FROM users WHERE id=$1 RETURNING id", [id]);
  if (!del.rows[0]) return res.status(404).json({ error: "User not found." });

  res.status(204).send();
});

export default r;
