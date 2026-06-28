# Antigravity Full-Stack Verification App

A full-stack testing environment featuring **Flask** and **FastAPI** backends, a static backend-rendered dashboard, and a premium **React SPA** frontend (built with Vite + TypeScript/JS). This application is designed to demonstrate and verify end-to-end network connectivity, API operations (via Postman/curl), and direct IP address hits.

---

## 🚀 Features

- **Dual-Backend Support**: Run either a **Flask** backend (port `5000`) or a **FastAPI** backend (port `8000`). Both backends expose equivalent REST endpoints:
  - `GET /api/status`: System information, OS details, and server time.
  - `GET /api/network`: Client connection IP and local server interfaces.
  - `POST /api/echo`: Echoes back whatever JSON payload is sent.
- **Diagnostics Dashboard**: Built-in HTML client served directly from `/` on both backends.
- **Premium React App**: Sleek glassmorphic SPA that allows toggling backends, configuring custom IP targets (for direct IP hit testing), calling REST APIs, generating copyable curl checks, and viewing live execution logs.
- **CORS Enabled**: Configured to allow frontend requests from local and network addresses.
- **Direct IP Hit Support**: Backends and frontend dev servers are bound to `0.0.0.0` so you can connect using your machine's local IP address from other devices on the same network (e.g. mobile phones, tablet browsers).

---

## 📁 Repository Structure

```text
PMW_FullStack_app/
│
├── backend/
│   ├── app_flask.py          # Flask application
│   ├── app_fastapi.py        # FastAPI application (Fixed for template loading)
│   ├── requirements.txt      # Python dependencies (Flask, FastAPI, uvicorn, etc.)
│   └── templates/
│       └── index.html        # Diagnostic HTML dashboard served directly by backends
│
├── frontend/                 # Vite-based React SPA
│   ├── src/
│   │   ├── App.jsx           # Main React dashboard layout
│   │   ├── index.css         # Custom vanilla glassmorphism styling
│   │   └── main.jsx
│   └── package.json
│
├── run_flask.bat             # Startup script for Flask (Port 5000)
├── run_fastapi.bat           # Startup script for FastAPI (Port 8000)
├── run_react.bat             # Startup script for React Dev Server (Port 5173)
├── test_curl.bat             # Verification script containing mock curl tests
└── .gitignore                # Global git ignore configuration
```

---

## ⚡ How to Run

### 1. Run the Backend
Choose one of the backends to run:
* **Flask**: Double-click `run_flask.bat`
* **FastAPI**: Double-click `run_fastapi.bat`

*The script will automatically check for python, install the required dependencies from `backend/requirements.txt`, and start the server.*

### 2. Run the React Frontend
* **Development Mode**: Double-click `run_react.bat` (this starts the Vite dev server at `http://localhost:5173`).
* **Production Mode**: To serve the React app directly from the Flask/FastAPI servers:
  1. Open a terminal in `frontend/` and run:
     ```bash
     npm run build
     ```
  2. Navigate to `http://localhost:5000/react-app` (Flask) or `http://localhost:8000/react-app` (FastAPI).

---

## 🔍 Verification Guide

### 1. curl Check
Double-click `test_curl.bat` or run the following commands in your command prompt:
```bash
# Test GET status on Flask
curl -i http://localhost:5000/api/status

# Test POST echo on FastAPI
curl -i -X POST -H "Content-Type: application/json" -d "{\"hello\":\"world\"}" http://localhost:8000/api/echo
```

### 2. Postman Check
1. Open Postman.
2. Send a `GET` request to `http://localhost:5000/api/status` or `http://localhost:8000/api/status`.
3. Check the response body (JSON formatted) and headers (CORS headers enabled).

### 3. Direct IP Hit Check
1. Run `ipconfig` in your command prompt to find your IPv4 Address (e.g. `192.168.1.15`).
2. Open a browser on another device (like a phone connected to the same Wi-Fi).
3. Navigate to:
   - React Dev Server: `http://192.168.1.15:5173/`
   - Flask Backend: `http://192.168.1.15:5000/`
   - FastAPI Backend: `http://192.168.1.15:8000/`
