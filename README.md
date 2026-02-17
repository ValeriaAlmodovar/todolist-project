# ToDo Project (Full Stack)

## Requisitos
- Node.js + npm
- PostgreSQL

---

## Estructura
- `server/` → API REST (Node.js / Express) + PostgreSQL
- `client/` → Frontend (React + Vite)

---

## Backend (server)

### 1) Entrar a la carpeta

```bash
cd server
npm install
```

### 2) Crear archivo `.env` en la carpeta `server`

```
PORT=3001
DATABASE_URL=postgresql://usuario:password@localhost:5433/tododb
```

### 3) Ejecutar el servidor

```bash
npm run dev
```

El backend corre en:  
http://localhost:3001

---

## Frontend (client)

### 1) Entrar a la carpeta

```bash
cd client
npm install
npm run dev
```

El frontend corre en:  
http://localhost:5173

---

## Funcionalidades Implementadas

### Backend
- API REST completa
- CRUD para:
  - Users
  - Categories
  - Tasks
- Validaciones de negocio
- Relaciones con Foreign Keys
- Sin eliminaciones en cascada

### Frontend
- Navegación entre:
  - Kanban Board
  - Tasks
  - Users
  - Categories
  - Statistics
- CRUD completo desde la interfaz
- Integración total con backend (fetch API)
- Kanban Board con columnas:
  - BACKLOG
  - IN_PROGRESS
  - DONE
- Drag & Drop persistente en base de datos
- Dashboard con 6 métricas estadísticas

---

## Base de Datos

PostgreSQL con relaciones:
- Tasks → Users (FK)
- Tasks → Categories (FK)
