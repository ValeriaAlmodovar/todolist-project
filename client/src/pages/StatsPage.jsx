import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:3001/api";
const stages = ["BACKLOG", "IN_PROGRESS", "REVIEW", "DONE"];

export default function StatsPage() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/tasks`).then(r => r.json()),
      fetch(`${API}/users`).then(r => r.json()),
      fetch(`${API}/categories`).then(r => r.json()),
    ]).then(([t, u, c]) => {
      setTasks(t);
      setUsers(u);
      setCats(c);
      setLoading(false);
    });
  }, []);

  const now = new Date();

  const metrics = useMemo(() => {
    const total = tasks.length;

    const byStage = Object.fromEntries(stages.map(s => [s, 0]));
    const pointsByStage = Object.fromEntries(stages.map(s => [s, 0]));

    let overdue = 0;
    let dueSoon = 0; // next 7 days

    const byUser = {};
    const byCategory = {};

    for (const t of tasks) {
      const s = stages.includes(t.stage) ? t.stage : "BACKLOG";
      byStage[s]++;

      const pts = Number(t.story_points ?? 0);
      pointsByStage[s] += pts;

      if (t.deadline) {
        const d = new Date(t.deadline);
        if (d < now && t.stage !== "DONE") overdue++;
        const diffDays = (d - now) / (1000 * 60 * 60 * 24);
        if (diffDays >= 0 && diffDays <= 7 && t.stage !== "DONE") dueSoon++;
      }

      if (t.assigned_user_id) byUser[t.assigned_user_id] = (byUser[t.assigned_user_id] || 0) + 1;
      if (t.category_id) byCategory[t.category_id] = (byCategory[t.category_id] || 0) + 1;
    }

    const done = byStage["DONE"] || 0;
    const completion = total === 0 ? 0 : Math.round((done / total) * 100);

    // map ids -> names
    const userRows = Object.entries(byUser)
      .map(([id, count]) => {
        const u = users.find(x => x.id === Number(id));
        const name = u ? `${u.first_name} ${u.last_name}` : `User ${id}`;
        return { name, count };
      })
      .sort((a, b) => b.count - a.count);

    const catRows = Object.entries(byCategory)
      .map(([id, count]) => {
        const c = cats.find(x => x.id === Number(id));
        const name = c ? c.name : `Category ${id}`;
        return { name, count };
      })
      .sort((a, b) => b.count - a.count);

    return { total, byStage, pointsByStage, completion, overdue, dueSoon, userRows, catRows };
  }, [tasks, users, cats]);

  if (loading) return <div><h1>Statistics</h1><p>Cargando...</p></div>;

  return (
    <div>
      <h1>Statistics</h1>

      {/* 1) Total tasks */}
      <Card title="Total tasks">
        <BigNumber value={metrics.total} />
      </Card>

      {/* 2) Completion % */}
      <Card title="Completion">
        <BigNumber value={`${metrics.completion}%`} />
        <p style={{ color: "#666" }}>DONE / Total</p>
      </Card>

      {/* 3) Tasks by stage */}
      <Card title="Tasks by stage">
        <ul>
          {stages.map(s => (
            <li key={s}>
              <strong>{s}</strong>: {metrics.byStage[s]}
            </li>
          ))}
        </ul>
      </Card>

      {/* 4) Story points by stage */}
      <Card title="Story points by stage">
        <ul>
          {stages.map(s => (
            <li key={s}>
              <strong>{s}</strong>: {metrics.pointsByStage[s]} pts
            </li>
          ))}
        </ul>
      </Card>

      {/* 5) Overdue + Due soon */}
      <Card title="Deadlines">
        <ul>
          <li><strong>Overdue (not DONE)</strong>: {metrics.overdue}</li>
          <li><strong>Due in next 7 days (not DONE)</strong>: {metrics.dueSoon}</li>
        </ul>
      </Card>

      {/* 6) Tasks per user + per category */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Card title="Tasks per user" style={{ flex: 1, minWidth: 320 }}>
          {metrics.userRows.length === 0 ? (
            <p style={{ color: "#666" }}>No tasks assigned.</p>
          ) : (
            <SimpleTable rows={metrics.userRows} />
          )}
        </Card>

        <Card title="Tasks per category" style={{ flex: 1, minWidth: 320 }}>
          {metrics.catRows.length === 0 ? (
            <p style={{ color: "#666" }}>No categories linked.</p>
          ) : (
            <SimpleTable rows={metrics.catRows} />
          )}
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children, style }) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #eee",
      borderRadius: 10,
      padding: 16,
      marginBottom: 16,
      ...style
    }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {children}
    </div>
  );
}

function BigNumber({ value }) {
  return <div style={{ fontSize: 40, fontWeight: 800 }}>{value}</div>;
}

function SimpleTable({ rows }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={{ textAlign: "left", borderBottom: "1px solid #eee", paddingBottom: 8 }}>Name</th>
          <th style={{ textAlign: "right", borderBottom: "1px solid #eee", paddingBottom: 8 }}>Tasks</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.name}>
            <td style={{ paddingTop: 8 }}>{r.name}</td>
            <td style={{ paddingTop: 8, textAlign: "right" }}>{r.count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
