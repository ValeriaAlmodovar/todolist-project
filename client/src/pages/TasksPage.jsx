import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import Table from "../components/Table.jsx";

const STAGES = ["BACKLOG", "IN_PROGRESS", "REVIEW", "DONE"];

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [cats, setCats] = useState([]);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");

  const empty = {
    title: "",
    description: "",
    assigned_user_id: "",
    deadline: new Date().toISOString().slice(0, 10),
    story_points: 1,
    category_id: "",
    stage: "BACKLOG",
  };
  const [form, setForm] = useState(empty);

  async function load() {
    setErr("");
    const [t, u, c] = await Promise.all([
      api.get("/tasks"),
      api.get("/users"),
      api.get("/categories"),
    ]);
    setTasks(t);
    setUsers(u);
    setCats(c);
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const payload = {
        ...form,
        assigned_user_id: form.assigned_user_id ? Number(form.assigned_user_id) : null,
        category_id: form.category_id ? Number(form.category_id) : null,
        story_points: Number(form.story_points),
      };
      if (editing) await api.put(`/tasks/${editing.id}`, payload);
      else await api.post("/tasks", payload);

      setEditing(null);
      setForm(empty);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  async function del(row) {
    setErr("");
    try {
      await api.del(`/tasks/${row.id}`);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "title", label: "Title" },
    { key: "deadline", label: "Deadline" },
    { key: "story_points", label: "Story points" },
    { key: "stage", label: "Stage" },
    { key: "assigned_user_id", label: "User", render: (r) => r.first_name ? `${r.first_name} ${r.last_name}` : "-" },
    {
      key: "category_id", label: "Category", render: (r) => r.category_name ? (
        <span style={{ background: r.background_color, padding: "4px 8px", borderRadius: 8 }}>
          {r.category_name}
        </span>
      ) : "-"
    },
  ];

  return (
    <div>
      <h1 style={{ margin: 0 }}>Tasks</h1>

      <form onSubmit={submit} style={{ margin: "12px 0", display: "grid", gap: 8, maxWidth: 760 }}>
        <input placeholder="Title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea placeholder="Description / acceptance criteria" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <div>
            <label style={{ fontSize: 12, color: "#666" }}>Deadline </label>
            <input type="date" value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#666" }}>Story points </label>
            <input type="number" min="0" value={form.story_points}
              onChange={(e) => setForm({ ...form, story_points: e.target.value })} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#666" }}>Stage </label>
            <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
              {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <label style={{ fontSize: 12, color: "#666" }}>Assigned user </label>
            <select value={form.assigned_user_id} onChange={(e) => setForm({ ...form, assigned_user_id: e.target.value })}>
              <option value="">None</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.first_name} {u.last_name}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#666" }}>Category </label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">None</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">{editing ? "Update" : "Add"} Task</button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm(empty); }}>
              Cancel
            </button>
          )}
        </div>
        {err && <div style={{ color: "crimson" }}>{err}</div>}
      </form>

      <Table
        columns={columns}
        rows={tasks}
        onEdit={(r) => {
          setEditing(r);
          setForm({
            title: r.title,
            description: r.description,
            assigned_user_id: r.assigned_user_id ?? "",
            deadline: r.deadline?.slice(0, 10),
            story_points: r.story_points,
            category_id: r.category_id ?? "",
            stage: r.stage,
          });
        }}
        onDelete={del}
      />
    </div>
  );
}
