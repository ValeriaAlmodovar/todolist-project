export default function Table({ columns, rows, onEdit, onDelete }) {
  return (
    <div style={{ overflowX: "auto", border: "1px solid #eee", borderRadius: 12 }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#fafafa" }}>
            {columns.map((c) => (
              <th key={c.key} style={{ textAlign: "left", padding: 12, borderBottom: "1px solid #eee" }}>
                {c.label}
              </th>
            ))}
            <th style={{ padding: 12, borderBottom: "1px solid #eee" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => (
                <td key={c.key} style={{ padding: 12, borderBottom: "1px solid #f2f2f2" }}>
                  {c.render ? c.render(r) : r[c.key]}
                </td>
              ))}
              <td style={{ padding: 12, borderBottom: "1px solid #f2f2f2", whiteSpace: "nowrap" }}>
                <button onClick={() => onEdit(r)} style={{ marginRight: 8 }}>Edit</button>
                <button onClick={() => onDelete(r)}>Delete</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} style={{ padding: 14, color: "#666" }}>
                No data yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
