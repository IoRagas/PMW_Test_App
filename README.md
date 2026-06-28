# Antigravity Full-Stack To-Do List Application

A responsive, beautiful **To-Do List** application built with a **Flask backend** and a modern **React SPA frontend** (powered by Vite). The application supports direct IP hits, and standard verification options using Postman and curl scripts.

---

## 🛠️ Features

- **Flask Backend API**: Exposes restful APIs for task lifecycle management:
  - `GET /api/todos`: Fetch current tasks.
  - `POST /api/todos`: Insert a new task (`{"task": "String text"}`).
  - `PUT /api/todos/<id>`: Toggle the checked/completed status.
  - `DELETE /api/todos/<id>`: Delete the task from memory.
- **Glassmorphic React Interface**: Beautiful, responsive layout featuring direct REST call triggers, connection status, network IP reports, diagnostic logs, and dynamic curl generators.
- **Diagnostics Client**: Shared templates dashboard served at `/` directly by Flask.
- **Direct IP Address Hits**: All servers bind to `0.0.0.0` so you can test them from any phone or device on the same local network using the server's local IP address.

---

## 📁 Repository Structure

```text
PMW_FullStack_app/
│
├── backend/
│   ├── app_flask.py          # Flask application with in-memory todo store
│   ├── app_fastapi.py        # Alternative FastAPI backend (fully supported)
│   ├── requirements.txt      # Python dependencies
│   └── templates/
│       └── index.html        # Interactive To-Do fallback HTML client
│
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── App.jsx           # Main React component (dynamic state manager)
│   │   ├── index.css         # Glassmorphism styling variables
│   │   └── main.jsx
│   └── package.json
│
├── run_flask.bat             # Automates Flask setup and launches server
├── run_fastapi.bat           # Starts FastAPI backend alternative
├── run_react.bat             # Launches React dev server bound to 0.0.0.0
├── test_curl.bat             # Automates curl verification for APIs
└── .gitignore                # Global git ignores
```

---

## 🚀 How to Run & Verify

### 1. Launch Backend Server
Double-click **`run_flask.bat`** (or `run_fastapi.bat`). It will verify python, resolve requirements, and start listening on port `5000` (FastAPI: port `8000`).

### 2. Launch React Frontend
* **Development Mode**: Double-click **`run_react.bat`** (launches on `http://localhost:5173`).
* **Production Mode**: Run `npm run build` in the `frontend` folder. Then open `http://localhost:5000/react-app` in your browser.

### 3. Verify via curl Command
Run the test runner batch script:
```bash
# Run automated API validation suite
test_curl.bat
```
Alternatively, test individual endpoints:
```bash
# Get current todo list
curl -i http://localhost:5000/api/todos

# Add a todo task
curl -i -X POST -H "Content-Type: application/json" -d "{\"task\":\"My task\"}" http://localhost:5000/api/todos
```

### 4. Verify via Postman
1. Create a `POST` request to `http://localhost:5000/api/todos`.
2. Add JSON body: `{"task": "Postman verified task"}`.
3. Send and check the returned `201 Created` status and payload.

### 5. Verify Direct IP Hit
1. Identify your local network IPv4 address using `ipconfig` (e.g. `192.168.1.15`).
2. Hit the servers from another local device:
   - React UI: `http://192.168.1.15:5173/`
   - Flask API: `http://192.168.1.15:5000/api/todos`
