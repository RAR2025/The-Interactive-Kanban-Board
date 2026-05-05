# The Interactive Kanban Board

A minimal single-page Kanban board app (React + Spring Boot + MongoDB) with drag-and-drop and simple CRUD operations.

Made with a strict black theme and four columns: To Do, In Progress, Review, Done.

---

## Table of Contents

- [Project overview](#project-overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Repository structure](#repository-structure-important-files)
- [API](#api)
- [Development](#development)
  - [Prerequisites](#prerequisites)
  - [Backend (run, build)](#backend--run-development)
  - [Frontend (run, build)](#frontend--run-development)
- [Database](#database)
- [Behavior notes](#behavior-notes--developer-details)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Credits](#license)

---

## Project overview

This project implements a single-page React Kanban board with a Java Spring Boot backend and MongoDB persistence.

- Frontend: single `App.jsx` file (React hooks) and `App.css` for styling.
- Backend: Spring Boot REST API that persists `KanbanNode` documents to MongoDB.
- Drag & drop via `@dnd-kit/core`.
- Axios used for API calls to `http://localhost:8080/api/nodes`.

The UI uses a pure black background (#000000) and four columns with specified header/border colors:

- Stage 1 (To Do): yellow `#FFD700`
- Stage 2 (In Progress): green `#22C55E`
- Stage 3 (Review): blue `#3B82F6`
- Stage 4 (Done): red `#EF4444`

Cards show up to two lines of text (truncated with ellipsis).

---

## Features

- Load nodes from backend on startup.
- Create new nodes via textarea + Submit (POST `/api/nodes` with `{ lines }`). New nodes default to Stage 1.
- Drag cards between columns using `@dnd-kit/core`.
  - Optimistic update: UI updates immediately and a `PATCH /api/nodes/{id}/stage` call follows.
  - If the PATCH fails, the UI reverts the change.
- Select a card by clicking it; pressing `Backspace` or `Delete` removes it (DELETE `/api/nodes/{id}`) with optimistic UI update.

---

## Tech stack

- Frontend: React 19 (hooks), Vite
- Drag and drop: `@dnd-kit/core`
- HTTP client: `axios`
- Backend: Spring Boot (Java) with Spring Data MongoDB
- Database: MongoDB

---

## Repository structure (important files)

- `kanban-frontend/`
  - `src/App.jsx` — main single-file React app (UI, DnD, axios integration)
  - `src/App.css` — the app styles (black background, columns, card truncation)
  - `package.json` — frontend dependencies and scripts
- `kanban-backend/`
  - `src/main/java/.../KanbanController.java` — REST endpoints
  - `src/main/java/.../KanbanNodeService.java` — business logic and persistence
  - `src/main/java/.../KanbanNode.java` — Mongo document model
  - `src/main/resources/application.properties` — Mongo connection and server port
  - `pom.xml` — backend build config

---

## API

Base: `http://localhost:8080/api/nodes`

Endpoints:

- GET `/api/nodes`
  - Returns all nodes (JSON array).
- POST `/api/nodes`
  - Body: `{ "lines": "your card text" }`
  - Creates a new node with `stage: 1` and returns the created node.
- PATCH `/{id}/stage`
  - Body: `{ "stage": newStage }` (where `newStage` is 1..4)
  - Updates only the stage of the node, returns 204 No Content.
- DELETE `/{id}`
  - Deletes the node, returns 204 No Content.

Notes:
- The backend service enforces stage values in the range `1..4`.

---

## Development

### Prerequisites

- Node.js + npm
- Java 17+ and Maven (or use the included wrapper)
- MongoDB running locally (default: `localhost:27017`)

### Environment / Config

The backend uses `application.properties` to configure Mongo. By default the project is configured to use the database `Kanban-Board`:

```properties
# kanban-backend/src/main/resources/application.properties
spring.data.mongodb.uri=mongodb://localhost:27017/Kanban-Board
spring.data.mongodb.database=Kanban-Board
server.port=8080
```

If you prefer a different DB name, edit that file and restart the backend.

### Backend — run (development)

From repository root:

```bash
# change to backend folder
cd kanban-backend
# run with included Maven wrapper (Windows)
./mvnw.cmd spring-boot:run
# or (Unix/mac)
./mvnw spring-boot:run
```

The backend runs on port `8080` by default.

### Backend — build

```bash
cd kanban-backend
./mvnw.cmd -DskipTests package
```

### Frontend — run (development)

From repository root:

```bash
cd kanban-frontend
npm install
npm run dev
```

Vite dev server typically starts at `http://localhost:5173`.

### Frontend — build

```bash
cd kanban-frontend
npm run build
```

---

## Database

- Default MongoDB connection: `mongodb://localhost:27017`
- Database name used by the app (see `application.properties`): `Kanban-Board` (this repo once used `kanban_board`; if you see mismatching DB names in Compass, make sure you open the `Kanban-Board` database).
- Collection name: `nodes`

Tip: If Compass shows no data, ensure the selected database name matches `application.properties`, and that Mongo is running.

---

## Behavior notes & developer details

- UI is implemented in a single `App.jsx` for simplicity.
- Drag & drop is implemented with `@dnd-kit/core`. Each card is draggable and each column is a droppable area.
- On drag end the frontend updates the card's `stage` optimistically and sends a `PATCH /{id}/stage` call. If the API call fails the UI reverts the change.
- Clicking a card selects it; pressing `Backspace` or `Delete` will DELETE the selected node via the API. While typing in an input or textarea, the keyboard delete is ignored so you don't accidentally remove cards while typing.
- Cards are visually truncated to two lines using CSS (webkit-line-clamp technique) so the board remains tidy.

---

## Troubleshooting

- No data in Compass: confirm `spring.data.mongodb.database` and `spring.data.mongodb.uri` values in `kanban-backend/src/main/resources/application.properties`, ensure MongoDB is running, and that Compass is connected to the same host/port.
- API unreachable from frontend: ensure backend is running on `http://localhost:8080` and CORS is allowed (the backend includes a `@CrossOrigin` for the local dev origin).
- Stage updates failing: backend currently enforces `stage` values `1..4`. Ensure your frontend sends valid integers.

---

## Contributing

If you want to extend the project, consider:

- Adding persistent user sessions and owner metadata on nodes.
- Adding card edit modal and better multi-line rendering.
- Adding tests for API and frontend interactions.

Pull requests are welcome.

---

## Quick commands summary

Backend dev run:

```bash
cd kanban-backend
./mvnw.cmd spring-boot:run
```

Frontend dev run:

```bash
cd kanban-frontend
npm install
npm run dev
```

Build both:

```bash
cd kanban-backend
./mvnw.cmd -DskipTests package
cd ../kanban-frontend
npm run build
```

API quick curl examples:

```bash
# List nodes
curl http://localhost:8080/api/nodes

# Create a node
curl -X POST -H "Content-Type: application/json" -d '{"lines":"Buy milk"}' http://localhost:8080/api/nodes

# Update stage
curl -X PATCH -H "Content-Type: application/json" -d '{"stage":2}' http://localhost:8080/api/nodes/<id>/stage

# Delete
curl -X DELETE http://localhost:8080/api/nodes/<id>
```

---

## License

This repository is provided as-is for learning and experimentation.

---

Made with love by Ruturaj Rajwade ❤️
