import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
import categoriesRouter from "./routes/categories.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_, res) => res.json({ ok: true }));

app.use("/api/tasks", tasksRouter);
app.use("/api/users", usersRouter);
app.use("/api/categories", categoriesRouter);

const port = process.env.PORT || 3001;
app.listen(port, () =>
  console.log(`API running on http://localhost:${PORT}`));
