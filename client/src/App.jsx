import { NavLink, Route, Routes } from "react-router-dom";
import TasksPage from "./pages/TasksPage.jsx";
import UsersPage from "./pages/UsersPage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import KanbanPage from "./pages/KanbanPage.jsx";
import StatsPage from "./pages/StatsPage.jsx";

const linkStyle = ({ isActive }) => ({
  padding: "10px 12px",
  display: "block",
  borderRadius: 10,
  textDecoration: "none",
  color: "#111",
  background: isActive ? "#e9eefc" : "transparent",
  fontWeight: isActive ? 700 : 500,
});

export default function App() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "100vh" }}>
      <aside style={{ padding: 16, borderRight: "1px solid #eee" }}>
        <h2 style={{ margin: "0 0 12px 0" }}>ToDo Project</h2>
        <nav style={{ display: "grid", gap: 6 }}>
          <NavLink to="/" style={linkStyle} end>Kanban Board</NavLink>
          <NavLink to="/tasks" style={linkStyle}>Tasks</NavLink>
          <NavLink to="/users" style={linkStyle}>Users</NavLink>
          <NavLink to="/categories" style={linkStyle}>Categories</NavLink>
          <NavLink to="/stats" style={linkStyle}>Statistics</NavLink>
        </nav>
        <p style={{ marginTop: 12, fontSize: 12, color: "#666" }}>
          Backend: localhost:3001
        </p>
      </aside>

      <main style={{ padding: 18 }}>
        <Routes>
          <Route path="/" element={<KanbanPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/stats" element={<StatsPage />} />
        </Routes>
      </main>
    </div>
  );
}
