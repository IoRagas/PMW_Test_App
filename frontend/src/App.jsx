import React, { useState, useEffect } from 'react';

function App() {
  const [todos, setTodos] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [customHost, setCustomHost] = useState('');
  const [serverStatus, setServerStatus] = useState('unknown');
  const [serverInfo, setServerInfo] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [clientLogs, setClientLogs] = useState([]);
  const [requestActive, setRequestActive] = useState(false);

  // Default port is 5000 (Flask)
  const port = 5000;

  const getBackendBaseUrl = () => {
    const host = customHost || window.location.hostname || 'localhost';
    return `http://${host}:${port}`;
  };

  const addLog = (method, path, status, success) => {
    const time = new Date().toLocaleTimeString();
    setClientLogs(prev => [
      { id: Date.now(), time, method, path, status, success },
      ...prev.slice(0, 9) // Keep last 10 entries
    ]);
  };

  // Check backend server status
  const checkServerStatus = async () => {
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/status`);
      if (res.ok) {
        const data = await res.json();
        setServerStatus('online');
        setServerInfo(data);
        addLog('GET', '/api/status', res.status, true);
        return true;
      } else {
        setServerStatus('offline');
        setServerInfo(null);
        addLog('GET', '/api/status', res.status, false);
        return false;
      }
    } catch (err) {
      setServerStatus('offline');
      setServerInfo(null);
      addLog('GET', '/api/status', 'Network Error', false);
      return false;
    }
  };

  // Load To-Dos from backend
  const loadTodos = async () => {
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/todos`);
      if (res.ok) {
        const data = await res.json();
        setTodos(data);
        addLog('GET', '/api/todos', res.status, true);
      } else {
        addLog('GET', '/api/todos', res.status, false);
      }
    } catch (err) {
      addLog('GET', '/api/todos', 'Failed', false);
    }
  };

  // Fetch Network Diagnostics
  const fetchNetworkInfo = async () => {
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/network`);
      if (res.ok) {
        const data = await res.json();
        setNetworkInfo(data);
        addLog('GET', '/api/network', res.status, true);
      } else {
        addLog('GET', '/api/network', res.status, false);
      }
    } catch (err) {
      addLog('GET', '/api/network', 'Failed', false);
    }
  };

  // Add a new To-Do item
  const handleAddTodo = async (e) => {
    e.preventDefault();
    const task = taskInput.trim();
    if (!task) return;

    setRequestActive(true);
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task })
      });
      
      if (res.ok) {
        const newTodo = await res.json();
        setTodos(prev => [...prev, newTodo]);
        setTaskInput('');
        addLog('POST', '/api/todos', `${res.status} Created`, true);
      } else {
        addLog('POST', '/api/todos', res.status, false);
        alert('Failed to add task. Check backend logs.');
      }
    } catch (err) {
      addLog('POST', '/api/todos', 'Network Error', false);
      alert('Network error. Is the Flask server running?');
    } finally {
      setRequestActive(false);
    }
  };

  // Toggle To-Do completion
  const handleToggleTodo = async (id) => {
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/todos/${id}`, {
        method: 'PUT'
      });
      
      if (res.ok) {
        const updatedTodo = await res.json();
        setTodos(prev => prev.map(t => t.id === id ? updatedTodo : t));
        addLog('PUT', `/api/todos/${id}`, res.status, true);
      } else {
        addLog('PUT', `/api/todos/${id}`, res.status, false);
      }
    } catch (err) {
      addLog('PUT', `/api/todos/${id}`, 'Network Error', false);
    }
  };

  // Delete a To-Do item
  const handleDeleteTodo = async (id) => {
    const baseUrl = getBackendBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/api/todos/${id}`, {
        method: 'DELETE'
      });
      
      if (res.ok) {
        setTodos(prev => prev.filter(t => t.id !== id));
        addLog('DELETE', `/api/todos/${id}`, res.status, true);
      } else {
        addLog('DELETE', `/api/todos/${id}`, res.status, false);
      }
    } catch (err) {
      addLog('DELETE', `/api/todos/${id}`, 'Network Error', false);
    }
  };

  // Check connection status and load data on start / config change
  useEffect(() => {
    checkServerStatus().then(online => {
      if (online) {
        loadTodos();
        fetchNetworkInfo();
      } else {
        setTodos([]);
        setNetworkInfo(null);
      }
    });
  }, [customHost]);

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    }).catch(err => {
      console.error('Copy failed:', err);
    });
  };

  const hostPlaceholder = window.location.hostname || 'localhost';

  return (
    <div className="app-container">
      
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Flask To-Do Console</h1>
        <p className="app-subtitle">React SPA interface interacting dynamically with Flask REST API</p>
        
        <div className="badge-container">
          <span className="badge success">
            <span className={`pulse-dot ${serverStatus === 'online' ? 'pulse' : 'offline'}`}></span>
            Flask Status: {serverStatus === 'online' ? 'Connected' : 'Offline'}
          </span>
          <span className="badge primary">
            Target URL: {getBackendBaseUrl()}
          </span>
        </div>
      </header>

      {/* Main Grid */}
      <main className="dashboard-grid">
        
        {/* Left Side: To-Do list client */}
        <section className="glass-card">
          <h2>
            <div className="pulse-dot"></div>
            To-Do Tasks Manager
          </h2>
          <p>Create, complete, and delete your tasks. All data is managed in-memory on the Flask backend.</p>

          <form className="todo-form" onSubmit={handleAddTodo}>
            <input 
              type="text" 
              placeholder="Add a new task..." 
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              disabled={serverStatus !== 'online' || requestActive}
            />
            <button type="submit" disabled={serverStatus !== 'online' || requestActive || !taskInput.trim()}>
              {requestActive ? 'Adding...' : 'Add Task'}
            </button>
          </form>

          <div className="todo-list-container">
            {serverStatus !== 'online' ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--accent)' }}>
                <strong>Server Offline</strong>
                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Start the Flask backend server (run_flask.bat) to connect.</p>
              </div>
            ) : todos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No tasks available. Type a task above and press enter to add.
              </div>
            ) : (
              todos.map(todo => (
                <div key={todo.id} className="todo-card">
                  <div className="todo-interactive" onClick={() => handleToggleTodo(todo.id)}>
                    <div className={`todo-checkbox-mock ${todo.completed ? 'checked' : ''}`}></div>
                    <span className={`todo-text-content ${todo.completed ? 'completed' : ''}`}>
                      {todo.task}
                    </span>
                  </div>
                  <button className="todo-delete-btn" onClick={() => handleDeleteTodo(todo.id)}>
                    ✖
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Side: Connections and diagnostics */}
        <section className="glass-card">
          <h2>
            <div className="pulse-dot" style={{ backgroundColor: '#a5b4fc', boxShadow: '0 0 10px rgba(165,180,252,0.5)' }}></div>
            Diagnostics & Networking
          </h2>
          
          <div className="form-group">
            <label>Direct IP Target Host (Optional)</label>
            <input 
              type="text" 
              placeholder={`e.g. 192.168.1.15 (Default: ${hostPlaceholder})`}
              value={customHost}
              onChange={(e) => setCustomHost(e.target.value)}
            />
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Allows connecting to the API if this React interface is hit from outside devices.
            </p>
          </div>

          <div className="info-table" style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
            <div className="info-row">
              <span className="info-label">Client IP (Direct Hit)</span>
              <span className="info-value">{networkInfo ? networkInfo.client_ip : 'Loading...'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Active Host Server IPs</span>
              <span className="info-value" style={{ fontSize: '0.8rem' }}>
                {networkInfo && networkInfo.server_ips ? networkInfo.server_ips.join(', ') : 'Loading...'}
              </span>
            </div>
          </div>

          <h3>Test API with curl</h3>
          <div className="code-container" style={{ marginBottom: '1.5rem' }}>
            <pre>curl -i {getBackendBaseUrl()}/api/todos</pre>
            <button 
              className="mini-copy-btn"
              onClick={() => handleCopyText(`curl -i ${getBackendBaseUrl()}/api/todos`)}
            >
              Copy
            </button>
          </div>

          <h3>Live REST Action Console</h3>
          <div className="console-logs-container">
            {clientLogs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.78rem', fontStyle: 'italic' }}>
                Waiting for API requests...
              </div>
            ) : (
              clientLogs.map(log => (
                <div key={log.id} className={`log-item ${log.method} ${log.success ? 'success' : 'error'}`}>
                  <span>
                    <strong>[{log.time}]</strong> {log.method} {log.path}
                  </span>
                  <span>
                    {log.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer>
        <p>Flask Full-Stack To-Do Environment. Managed by Antigravity AI.</p>
      </footer>

    </div>
  );
}

export default App;
