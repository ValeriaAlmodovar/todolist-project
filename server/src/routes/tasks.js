import { Router } from "express";
import { pool } from "../db.js";

const r = Router();

r.get("/", async (_, res) => {
  const { rows } = await pool.query(`
    SELECT t.*,
      u.first_name, u.last_name,
      c.name AS category_name, c.background_color
    FROM tasks t
    LEFT JOIN users u ON u.id = t.assigned_user_id
    LEFT JOIN categories c ON c.id = t.category_id
    ORDER BY t.id
  `);
  res.json(rows);
});

r.post("/", async (req, res) => {
  const {
    title,
    description,
    assigned_user_id = null,
    deadline,
    story_points,
    category_id = null,
    stage = "BACKLOG",
  } = req.body;

  const { rows } = await pool.query(
    `INSERT INTO tasks(title,description,assigned_user_id,deadline,story_points,category_id,stage)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [title, description, assigned_user_id, deadline, story_points, category_id, stage]
  );

  res.status(201).json(rows[0]);
});

r.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const {
    title,
    description,
    assigned_user_id = null,
    deadline,
    story_points,
    category_id = null,
    stage,
  } = req.body;

  const { rows } = await pool.query(
    `UPDATE tasks
     SET title=$1, description=$2, assigned_user_id=$3, deadline=$4, story_points=$5, category_id=$6, stage=$7
     WHERE id=$8 RETURNING *`,
    [title, description, assigned_user_id, deadline, story_points, category_id, stage, id]
  );

  if (!rows[0]) return res.status(404).json({ error: "Task not found." });
  res.json(rows[0]);
});

r.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const del = await pool.query("DELETE FROM tasks WHERE id=$1 RETURNING id", [id]);
  if (!del.rows[0]) return res.status(404).json({ error: "Task not found." });
  res.status(204).send();
});

export default r;
