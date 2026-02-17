import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import Table from "../components/Table.jsx";

export default function CategoriesPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name: "", background_color: "#D6EAF8" });
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    setRows(await api.get("/categories"));
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      if (editing) await api.put(`/categories/${editing.id}`, form);
      else await api.post("/categories", form);
      setForm({ name: "", background_color: "#D6EAF8" });
      setEditing(null);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  async function del(row) {
    setErr("");
    try {
      await api.del(`/categories/${row.id}`);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    {
      key: "background_color", label: "Color", render: (r) => (
        <span style={{ background: r.background_color, padding: "4px 8px", borderRadius: 8 }}>
          {r.background_color}
        </span>
      )
    },
  ];

  return (
    <div>
      <h1 style={{ margin: 0 }}>Categories</h1>

      <form onSubmit={submit} style={{ margin: "12px 0", display: "grid", gap: 8, maxWidth: 520 }}>
        <input placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <label style={{ fontSize: 14 }}>Background color</label>
          <input type="color" value={form.background_color}
            onChange={(e) => setForm({ ...form, background_color: e.target.value })} />
          <span style={{ fontSize: 12, color: "#666" }}>{form.background_color}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">{editing ? "Update" : "Add"} Category</button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm({ name: "", background_color: "#D6EAF8" }); }}>
              Cancel
            </button>
          )}
        </div>
        {err && <div style={{ color: "crimson" }}>{err}</div>}
      </form>

      <Table
        columns={columns}
        rows={rows}
        onEdit={(r) => { setEditing(r); setForm({ name: r.name, background_color: r.background_color }); }}
        onDelete={del}
      />
    </div>
  );
}
