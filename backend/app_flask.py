import os
import socket
import datetime
import platform
from flask import Flask, jsonify, request, render_template, send_from_directory
from flask_cors import CORS

app = Flask(__name__, template_folder='templates')
CORS(app)  # Enable CORS for development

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
    # If React app is built, check if we should serve it or the backend console
    # By default, we serve the backend diagnostics console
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

# API Endpoints
@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "framework": "Flask",
        "time": datetime.datetime.now().isoformat(),
        "os": platform.system() + " " + platform.release(),
        "python_version": platform.python_version(),
        "message": "Greetings from the Flask backend!"
    })

@app.route('/api/echo', methods=['POST'])
def post_echo():
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400
    
    data = request.get_json()
    return jsonify({
        "status": "echoed",
        "timestamp_received": datetime.datetime.now().isoformat(),
        "payload": data
    })

@app.route('/api/network', methods=['GET'])
def get_network():
    # Determine the IP used by the client to make this request
    client_ip = request.remote_addr
    # For requests behind local reverse proxies, check headers
    if request.headers.getlist("X-Forwarded-For"):
        client_ip = request.headers.getlist("X-Forwarded-For")[0]
        
    return jsonify({
        "client_ip": client_ip,
        "server_ips": get_server_ips(),
        "headers": dict(request.headers)
    })

if __name__ == '__main__':
    # Bind to 0.0.0.0 to support direct IP hits on port 5000
    port = 5000
    print(f"Starting Flask server on port {port}...")
    print("Local IPs where backend is accessible:")
    for ip in get_server_ips():
        print(f"  http://{ip}:{port}/")
    app.run(host='0.0.0.0', port=port, debug=True)
