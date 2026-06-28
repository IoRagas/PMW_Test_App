import os
import socket
import datetime
import platform
from flask import Flask, jsonify, request, render_template, send_from_directory
from flask_cors import CORS

app = Flask(__name__, template_folder='templates')
CORS(app)  # Enable CORS for development

# In-memory database of todos
todos = [
    {"id": 1, "task": "Learn Flask backend APIs", "completed": True},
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

@app.route('/')
def home():
    return render_template('index.html')

# React App route (serves the React build if present)
@app.route('/react-app')
@app.route('/react-app/<path:path>')
def serve_react(path=None):
    if os.path.exists(FRONTEND_DIST_DIR):
        if path is None or not os.path.exists(os.path.join(FRONTEND_DIST_DIR, path)):
            return send_from_directory(FRONTEND_DIST_DIR, 'index.html')
        return send_from_directory(FRONTEND_DIST_DIR, path)
    else:
        return jsonify({
            "error": "React app build not found. Please run 'npm run build' in the frontend directory."
        }), 404

# To-Do API Endpoints
@app.route('/api/todos', methods=['GET'])
def get_todos():
    return jsonify(todos)

@app.route('/api/todos', methods=['POST'])
def create_todo():
    global todo_id_counter
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400
    
    data = request.get_json()
    task = data.get("task")
    if not task or not isinstance(task, str) or not task.strip():
        return jsonify({"error": "Task must be a non-empty string"}), 400
        
    new_todo = {
        "id": todo_id_counter,
        "task": task.strip(),
        "completed": False
    }
    todos.append(new_todo)
    todo_id_counter += 1
    return jsonify(new_todo), 201

@app.route('/api/todos/<int:todo_id>', methods=['PUT'])
def toggle_todo(todo_id):
    # Find the todo
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        return jsonify({"error": "Todo not found"}), 404
        
    # Toggle completed status (or set specifically if JSON body specifies it)
    if request.is_json:
        data = request.get_json()
        if "completed" in data:
            todo["completed"] = bool(data["completed"])
        if "task" in data and isinstance(data["task"], str) and data["task"].strip():
            todo["task"] = data["task"].strip()
    else:
        # Default fallback toggle behavior
        todo["completed"] = not todo["completed"]
        
    return jsonify(todo)

@app.route('/api/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    global todos
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        return jsonify({"error": "Todo not found"}), 404
        
    todos = [t for t in todos if t["id"] != todo_id]
    return jsonify({"result": "success", "message": f"Todo with id {todo_id} deleted."})

# Diagnostics & Metadata API Endpoints
@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "framework": "Flask",
        "time": datetime.datetime.now().isoformat(),
        "os": platform.system() + " " + platform.release(),
        "python_version": platform.python_version(),
        "message": "Greetings from the Flask To-Do List backend!"
    })

@app.route('/api/network', methods=['GET'])
def get_network():
    client_ip = request.remote_addr
    if request.headers.getlist("X-Forwarded-For"):
        client_ip = request.headers.getlist("X-Forwarded-For")[0]
        
    return jsonify({
        "client_ip": client_ip,
        "server_ips": get_server_ips(),
        "headers": dict(request.headers)
    })

if __name__ == '__main__':
    port = 5000
    print(f"Starting Flask To-Do Server on port {port}...")
    print("Local IPs where backend is accessible:")
    for ip in get_server_ips():
        print(f"  http://{ip}:{port}/")
    app.run(host='0.0.0.0', port=port, debug=True)
