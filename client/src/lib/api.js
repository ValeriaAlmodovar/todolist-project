export const API = "http://localhost:3001/api";

async function parseJson(res) {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  get: (path) => fetch(`${API}${path}`).then(parseJson),
  post: (path, body) =>
    fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(parseJson),
  put: (path, body) =>
    fetch(`${API}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(parseJson),
  del: (path) =>
    fetch(`${API}${path}`, { method: "DELETE" }).then(async (res) => {
      if (res.status === 204) return null;
      return parseJson(res);
    }),
};
