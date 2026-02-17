import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:3001/api";
const stages = ["BACKLOG", "IN_PROGRESS", "REVIEW", "DONE"];

export default function KanbanPage() {
  const [tasks, setTasks] = useState([]);
  const [draggingId, setDraggingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    setLoading(true);
    const res = await fetch(`${API}/tasks`);
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const tasksByStage = useMemo(() => {
    const map = Object.fromEntries(stages.map(s => [s, []]));
    for (const t of tasks) {
      const s = stages.includes(t.stage) ? t.stage : "BACKLOG";
      map[s].push(t);
    }
    return map;
  }, [tasks]);

  const updateTaskStage = async (task, newStage) => {
    // optimistic UI
    setTasks(prev =>
      prev.map(t => (t.id === task.id ? { ...t, stage: newStage } : t))
    );

    // persist
    const res = await fetch(`${API}/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, stage: newStage }),
    });

    if (!res.ok) {
      // rollback if failed
      await loadTasks();
      alert("No se pudo mover la tarea. Revisa el backend.");
    }
  };

  const onDropStage = async (e, stage) => {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData("text/plain"));
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    if (task.stage === stage) return;

    await updateTaskStage(task, stage);
    setDraggingId(null);
  };

  return (
    <div>
      <h1>Kanban Board</h1>
      <p style={{ color: "#666" }}>
        {loading ? "Cargando..." : "Drag & drop entre columnas (se guarda en DB)."}
      </p>

      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        {stages.map(stage => (
          <div
            key={stage}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDropStage(e, stage)}
            style={{
              flex: 1,
              background: "#f4f4f4",
              padding: "15px",
              borderRadius: "8px",
              minHeight: "260px",
              outline: "2px dashed transparent",
            }}
          >
            <h3 style={{ marginTop: 0 }}>{stage}</h3>

            {tasksByStage[stage].map(task => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", String(task.id));
                  setDraggingId(task.id);
                }}
                onDragEnd={() => setDraggingId(null)}
                style={{
                  background: "white",
                  padding: "10px",
                  marginBottom: "10px",
                  borderRadius: "6px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  opacity: draggingId === task.id ? 0.6 : 1,
                  cursor: "grab",
                }}
              >
                <strong>{task.title}</strong>
                <div style={{ fontSize: "12px", color: "#666", marginTop: 4 }}>
                  {task.story_points ?? 0} pts
                  {" · "}
                  Due: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "—"}
                </div>
                <div style={{ fontSize: "12px", color: "#777", marginTop: 6 }}>
                  {task.description || ""}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
