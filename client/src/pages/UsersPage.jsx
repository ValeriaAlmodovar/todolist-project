import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import Table from "../components/Table.jsx";

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "" });
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    setRows(await api.get("/users"));
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      if (editing) await api.put(`/users/${editing.id}`, form);
      else await api.post("/users", form);
      setForm({ first_name: "", last_name: "", email: "" });
      setEditing(null);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  async function del(row) {
    setErr("");
    try {
      await api.del(`/users/${row.id}`);
      await load();
    } catch (ex) { setErr(ex.message); }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "first_name", label: "First name" },
    { key: "last_name", label: "Last name" },
    { key: "email", label: "Email" },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1 style={{ margin: 0 }}>Users</h1>
      </div>

      <form onSubmit={submit} style={{ margin: "12px 0", display: "grid", gap: 8, maxWidth: 520 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input placeholder="First name" value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <input placeholder="Last name" value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        </div>
        <input placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">{editing ? "Update" : "Add"} User</button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm({ first_name: "", last_name: "", email: "" }); }}>
              Cancel
            </button>
          )}
        </div>
        {err && <div style={{ color: "crimson" }}>{err}</div>}
      </form>

      <Table
        columns={columns}
        rows={rows}
        onEdit={(r) => { setEditing(r); setForm({ first_name: r.first_name, last_name: r.last_name, email: r.email }); }}
        onDelete={del}
      />
    </div>
  );
}
