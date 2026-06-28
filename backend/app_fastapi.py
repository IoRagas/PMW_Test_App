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

app = FastAPI(title="Antigravity Test App (FastAPI)")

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
    # Mount the assets directory for the React application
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

# API Schema for POST Echo
class EchoPayload(BaseModel):
    # Flexible container for any JSON payload
    class Config:
        extra = 'allow'

@app.get("/api/status")
async def get_status():
    return {
        "status": "online",
        "framework": "FastAPI",
        "time": datetime.datetime.now().isoformat(),
        "os": f"{platform.system()} {platform.release()}",
        "python_version": platform.python_version(),
        "message": "Greetings from the FastAPI backend!"
    }

@app.post("/api/echo")
async def post_echo(payload: dict):
    return {
        "status": "echoed",
        "timestamp_received": datetime.datetime.now().isoformat(),
        "payload": payload
    }

@app.get("/api/network")
async def get_network(request: Request):
    # Determine requesting IP
    client_ip = request.client.host if request.client else "unknown"
    # Check for forward headers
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
    print(f"Starting FastAPI server on port {port}...")
    print("Local IPs where backend is accessible:")
    for ip in get_server_ips():
        print(f"  http://{ip}:{port}/")
    uvicorn.run("app_fastapi:app", host="0.0.0.0", port=port, reload=True)
