import React, { useState, useEffect } from 'react';

function App() {
  const [port, setPort] = useState(5000); // 5000 = Flask, 8000 = FastAPI
  const [customHost, setCustomHost] = useState(''); // empty means window.location.hostname
  const [serverStatus, setServerStatus] = useState('unknown'); // 'online', 'offline', 'unknown'
  const [serverInfo, setServerInfo] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  
  const [selectedEndpoint, setSelectedEndpoint] = useState('status');
  const [postPayload, setPostPayload] = useState('{\n  "message": "Hello from the React App!",\n  "success": true,\n  "items": [1, 2, 3]\n}');
  const [clientLogs, setClientLogs] = useState([]);
  const [requestActive, setRequestActive] = useState(false);
  const [responseOutput, setResponseOutput] = useState('{\n  "message": "Send a request to see the response here."\n}');
  const [responseOk, setResponseOk] = useState(true);
  const [responseCode, setResponseCode] = useState('');

  // Compute Base URL for backend calls
  const getBackendBaseUrl = () => {
    const host = customHost || window.location.hostname || 'localhost';
    return `http://${host}:${port}`;
  };

  const getBackendName = () => {
    return port === 5000 ? 'Flask' : 'FastAPI';
  };

  // Check backend server status
  const checkServerStatus = async () => {
    const baseUrl = getBackendBaseUrl();
    const url = `${baseUrl}/api/status`;
    const timestamp = new Date().toLocaleTimeString();
    
    try {
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        setServerStatus('online');
        setServerInfo(data);
        addLog(timestamp, 'GET', '/api/status', res.status, true);
        return true;
      } else {
        setServerStatus('offline');
        setServerInfo(null);
        addLog(timestamp, 'GET', '/api/status', res.status, false);
        return false;
      }
    } catch (err) {
      setServerStatus('offline');
      setServerInfo(null);
      addLog(timestamp, 'GET', '/api/status', 'Network Error', false);
      return false;
    }
  };

  // Fetch Network Info
  const fetchNetworkInfo = async () => {
    const baseUrl = getBackendBaseUrl();
    const url = `${baseUrl}/api/network`;
    const timestamp = new Date().toLocaleTimeString();

    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setNetworkInfo(data);
        addLog(timestamp, 'GET', '/api/network', res.status, true);
      } else {
        addLog(timestamp, 'GET', '/api/network', res.status, false);
      }
    } catch (err) {
      addLog(timestamp, 'GET', '/api/network', 'Network Error', false);
    }
  };

  // Initialize and check status on port or host change
  useEffect(() => {
    checkServerStatus().then(online => {
      if (online) {
        fetchNetworkInfo();
      } else {
        setNetworkInfo(null);
      }
    });
  }, [port, customHost]);

  const addLog = (time, method, endpoint, status, success) => {
    setClientLogs(prev => [
      { id: Date.now(), time, method, endpoint, status, success },
      ...prev.slice(0, 9) // keep last 10 logs
    ]);
  };

  const handleSendRequest = async () => {
    setRequestActive(true);
    const baseUrl = getBackendBaseUrl();
    const timestamp = new Date().toLocaleTimeString();
    let url = `${baseUrl}/api/status`;
    let options = { method: 'GET' };

    if (selectedEndpoint === 'network') {
      url = `${baseUrl}/api/network`;
    } else if (selectedEndpoint === 'echo') {
      url = `${baseUrl}/api/echo`;
      try {
        const parsed = JSON.parse(postPayload);
        options = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(parsed)
        };
      } catch (err) {
        setResponseOutput(JSON.stringify({ error: "Invalid JSON input body." }, null, 2));
        setResponseOk(false);
        setResponseCode('Client Error');
        setRequestActive(false);
        addLog(timestamp, 'POST', '/api/echo', 'JSON Parse Error', false);
        return;
      }
    }

    try {
      const res = await fetch(url, options);
      setResponseCode(`${res.status} ${res.statusText}`);
      setResponseOk(res.ok);
      const data = await res.json();
      setResponseOutput(JSON.stringify(data, null, 2));
      addLog(timestamp, options.method, selectedEndpoint === 'status' ? '/api/status' : (selectedEndpoint === 'network' ? '/api/network' : '/api/echo'), res.status, res.ok);
      
      // If we called status, refresh status info card
      if (selectedEndpoint === 'status' && res.ok) {
        setServerStatus('online');
        setServerInfo(data);
      }
    } catch (err) {
      setResponseCode('Network Error');
      setResponseOk(false);
      setResponseOutput(JSON.stringify({ error: err.toString(), message: "Failed to connect. Check if backend is running." }, null, 2));
      addLog(timestamp, options.method, selectedEndpoint === 'status' ? '/api/status' : (selectedEndpoint === 'network' ? '/api/network' : '/api/echo'), 'Failed', false);
    } finally {
      setRequestActive(false);
    }
  };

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
        <h1 className="app-title">Antigravity Full-Stack Console</h1>
        <p className="app-subtitle">React SPA communicating with Flask & FastAPI backends</p>
        
        <div className="badge-container">
          <span className="badge success">
            <span className={`pulse-dot ${serverStatus === 'online' ? 'pulse' : 'offline'}`}></span>
            Backend: {serverStatus === 'online' ? 'Connected' : 'Disconnected'}
          </span>
          <span className="badge primary">
            Target Host: {customHost || hostPlaceholder}
          </span>
          <span className="badge accent">
            Active Port: {port}
          </span>
        </div>
      </header>

      {/* Main Grid */}
      <main className="dashboard-grid">
        
        {/* Left Side: Server Config & Health */}
        <section className="glass-card col-5">
          <h2>
            <div className="pulse-dot"></div>
            Target Server Control
          </h2>
          <p>Toggle between the backends. Both support CORS and are bound to <code>0.0.0.0</code>, allowing connectivity from external devices.</p>
          
          <div className="form-group">
            <label>Choose Backend Framework</label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                className={`tab-select ${port === 5000 ? 'active' : ''}`}
                onClick={() => setPort(5000)}
              >
                Flask (Port 5000)
              </button>
              <button 
                className={`tab-select fastapi ${port === 8000 ? 'active' : ''}`}
                onClick={() => setPort(8000)}
              >
                FastAPI (Port 8000)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Direct IP / Custom Host (Optional)</label>
            <input 
              type="text" 
              placeholder={`e.g. 192.168.1.100 (Default: ${hostPlaceholder})`}
              value={customHost}
              onChange={(e) => setCustomHost(e.target.value)}
            />
            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
              Set a local network IP to test **Direct IP Hit** from other devices.
            </p>
          </div>

          <button style={{ width: '100%' }} onClick={checkServerStatus}>
            Refresh Connection Status
          </button>

          {/* Connection diagnostics details */}
          <div style={{ marginTop: '2rem' }}>
            <h3>Server Specifications</h3>
            <div className="info-table">
              <div className="info-row">
                <span className="info-label">Active Framework</span>
                <span className="info-value">{getBackendName()}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Operating System</span>
                <span className="info-value">{serverInfo ? serverInfo.os : 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Python Version</span>
                <span className="info-value">{serverInfo ? serverInfo.python_version : 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Server Time</span>
                <span className="info-value" style={{ fontSize: '0.8rem' }}>
                  {serverInfo ? new Date(serverInfo.time).toLocaleTimeString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Middle: Interactive API Client */}
        <section className="glass-card col-7">
          <h2>
            <div className="pulse-dot" style={{ backgroundColor: 'var(--accent)', boxShadow: '0 0 10px var(--accent-glow)' }}></div>
            Interactive API client
          </h2>
          <p>Run REST API calls to the target backend and review responses instantly.</p>

          <div className="form-group">
            <label>API Endpoint</label>
            <select 
              value={selectedEndpoint}
              onChange={(e) => setSelectedEndpoint(e.target.value)}
            >
              <option value="status">GET /api/status - Health Stats</option>
              <option value="network">GET /api/network - Network IPs</option>
              <option value="echo">POST /api/echo - JSON Echo Test</option>
            </select>
          </div>

          {selectedEndpoint === 'echo' && (
            <div className="form-group">
              <label>POST JSON Body</label>
              <textarea 
                rows="4"
                value={postPayload}
                onChange={(e) => setPostPayload(e.target.value)}
              />
            </div>
          )}

          <button 
            style={{ width: '100%', background: 'linear-gradient(135deg, var(--accent) 0%, #c084fc 100%)', boxShadow: '0 4px 15px rgba(217, 70, 239, 0.25)' }} 
            onClick={handleSendRequest}
            disabled={requestActive}
          >
            {requestActive ? 'Processing Request...' : 'Execute Request'}
          </button>

          {/* Response payload viewer */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
              <label style={{ margin: 0 }}>Response Output</label>
              {responseCode && (
                <span className={`badge ${responseOk ? 'success' : 'offline'}`} style={{ textTransform: 'none', padding: '0.1rem 0.5rem', fontSize: '0.75rem' }}>
                  {responseCode}
                </span>
              )}
            </div>
            <pre>{responseOutput}</pre>
          </div>
        </section>

        {/* Bottom Section 1: Networking & Diagnostic tools */}
        <section className="glass-card col-6">
          <h2>
            <div className="pulse-dot" style={{ backgroundColor: '#a5b4fc', boxShadow: '0 0 10px rgba(165,180,252,0.5)' }}></div>
            Direct IP Hit & Curl Checks
          </h2>
          
          <p>Both backends are configured to listen on all interfaces. Let's inspect the addresses:</p>
          
          <div className="info-table" style={{ marginBottom: '1.5rem' }}>
            <div className="info-row">
              <span className="info-label">Requesting Client IP</span>
              <span className="info-value">{networkInfo ? networkInfo.client_ip : 'Loading...'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Host IP Addresses</span>
              <span className="info-value">
                {networkInfo && networkInfo.server_ips ? networkInfo.server_ips.join(', ') : 'Loading...'}
              </span>
            </div>
          </div>

          <h3>Test GET Status with curl</h3>
          <div className="code-container" style={{ marginBottom: '1rem' }}>
            <pre>curl -i {getBackendBaseUrl()}/api/status</pre>
            <button 
              className="mini-copy-btn"
              onClick={() => handleCopyText(`curl -i ${getBackendBaseUrl()}/api/status`)}
            >
              Copy
            </button>
          </div>

          <h3>Test POST Echo with curl</h3>
          <div className="code-container">
            <pre>
{`curl -i -X POST \\
  -H "Content-Type: application/json" \\
  -d '{"message":"Curl success"}' \\
  ${getBackendBaseUrl()}/api/echo`}
            </pre>
            <button 
              className="mini-copy-btn"
              onClick={() => handleCopyText(`curl -i -X POST -H "Content-Type: application/json" -d '{"message":"Curl success"}' ${getBackendBaseUrl()}/api/echo`)}
            >
              Copy
            </button>
          </div>
        </section>

        {/* Bottom Section 2: Live Activity logs */}
        <section className="glass-card col-6">
          <h2>
            <div className="pulse-dot" style={{ backgroundColor: 'var(--accent)', boxShadow: '0 0 10px var(--accent-glow)' }}></div>
            Local Action Console Logs
          </h2>
          <p>Visual log list tracking active outbound REST API calls made from this SPA dashboard.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {clientLogs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                Console is active. Trigger an endpoint call or refresh the server status to log events.
              </div>
            ) : (
              clientLogs.map(log => (
                <div key={log.id} className={`log-item ${log.method} ${log.success ? 'success' : 'error'}`}>
                  <span>
                    <strong>[{log.time}]</strong> {log.method} {log.endpoint}
                  </span>
                  <span>
                    Status: {log.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer>
        <p>Full-Stack Verification Environment. Powered by Antigravity AI.</p>
      </footer>

    </div>
  );
}

export default App;
