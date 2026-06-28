import os
import socket
import datetime
import platform
import uvicorn
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="Antigravity To-Do App (FastAPI)")

# CORS middleware config for React frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set up templates
templates = Jinja2Templates(directory=os.path.join(os.path.dirname(__file__), "templates"))

# In-memory database of todos
todos = [
    {"id": 1, "task": "Learn FastAPI backend APIs", "completed": True},
    {"id": 2, "task": "Check endpoints with Postman and curl", "completed": False},
    {"id": 3, "task": "Verify direct IP hit from mobile/tablet", "completed": False}
]
todo_id_counter = 4

# Helper to find local server IP addresses
def get_server_ips():
    ips = ["127.0.0.1"]
    # Get active network interface IP
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        active_ip = s.getsockname()[0]
        if active_ip not in ips:
            ips.insert(0, active_ip)
        s.close()
    except Exception:
        pass
        
    # Get other interfaces
    try:
        hostname = socket.gethostname()
        for ip in socket.gethostbyname_ex(hostname)[2]:
            if ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    return ips

# Serve frontend static assets if they exist
FRONTEND_DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

if os.path.exists(FRONTEND_DIST_DIR) and os.path.exists(os.path.join(FRONTEND_DIST_DIR, "assets")):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST_DIR, "assets")), name="assets")

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")

# React App route (serves the React build if present)
@app.get("/react-app")
@app.get("/react-app/{path_name:path}")
async def serve_react(request: Request, path_name: str = ""):
    if os.path.exists(FRONTEND_DIST_DIR):
        file_path = os.path.join(FRONTEND_DIST_DIR, path_name)
        if path_name == "" or not os.path.exists(file_path):
            return FileResponse(os.path.join(FRONTEND_DIST_DIR, "index.html"))
        return FileResponse(file_path)
    else:
        return {
            "error": "React app build not found. Please run 'npm run build' in the frontend directory."
        }

# API Schemas
class CreateTodoRequest(BaseModel):
    task: str

class UpdateTodoRequest(BaseModel):
    task: str = None
    completed: bool = None

# To-Do API Endpoints
@app.get("/api/todos")
async def get_todos():
    return todos

@app.post("/api/todos", status_code=201)
async def create_todo(payload: CreateTodoRequest):
    global todo_id_counter
    if not payload.task or not payload.task.strip():
        raise HTTPException(status_code=400, detail="Task must be a non-empty string")
        
    new_todo = {
        "id": todo_id_counter,
        "task": payload.task.strip(),
        "completed": False
    }
    todos.append(new_todo)
    todo_id_counter += 1
    return new_todo

@app.put("/api/todos/{todo_id}")
async def toggle_todo(todo_id: int, payload: UpdateTodoRequest = None):
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
        
    if payload:
        if payload.completed is not None:
            todo["completed"] = payload.completed
        if payload.task is not None and payload.task.strip():
            todo["task"] = payload.task.strip()
    else:
        # Toggle fallback
        todo["completed"] = not todo["completed"]
        
    return todo

@app.delete("/api/todos/{todo_id}")
async def delete_todo(todo_id: int):
    global todos
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
        
    todos = [t for t in todos if t["id"] != todo_id]
    return {"result": "success", "message": f"Todo with id {todo_id} deleted."}

# Diagnostics API Endpoints
@app.get("/api/status")
async def get_status():
    return {
        "status": "online",
        "framework": "FastAPI",
        "time": datetime.datetime.now().isoformat(),
        "os": f"{platform.system()} {platform.release()}",
        "python_version": platform.python_version(),
        "message": "Greetings from the FastAPI To-Do List backend!"
    }

@app.get("/api/network")
async def get_network(request: Request):
    client_ip = request.client.host if request.client else "unknown"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
        
    return {
        "client_ip": client_ip,
        "server_ips": get_server_ips(),
        "headers": dict(request.headers)
    }

if __name__ == '__main__':
    port = 8000
    print(f"Starting FastAPI To-Do Server on port {port}...")
    print("Local IPs where backend is accessible:")
    for ip in get_server_ips():
        print(f"  http://{ip}:{port}/")
    uvicorn.run("app_fastapi:app", host="0.0.0.0", port=port, reload=True)
