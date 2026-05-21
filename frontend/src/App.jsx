import React, { useState, useEffect } from 'react';
import { LogOut, Radio, Server, Heart, Sun, Moon } from 'lucide-react';
import SecurityLogo from './components/SecurityLogo';
import Login from './components/Login';
import UserPortal from './components/UserPortal';
import AdminPortal from './components/AdminPortal';
import { API_URL } from './config';

export default function App() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null); // { message, type }
  const [serverOnline, setServerOnline] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('cctv_theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('cctv_theme', theme);
  }, [theme]);

  // Check login on startup
  useEffect(() => {
    const savedUser = localStorage.getItem('cctv_user');
    const token = localStorage.getItem('cctv_token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    
    // Check backend connection health
    checkServerHealth();
    const interval = setInterval(checkServerHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkServerHealth = async () => {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      if (response.ok) {
        setServerOnline(true);
      } else {
        setServerOnline(false);
      }
    } catch {
      setServerOnline(false);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('cctv_token');
    localStorage.removeItem('cctv_user');
    setUser(null);
    showToast("Logged out from security node.", "info");
  };

  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '24px',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      
      {/* Platform Global Top Bar */}
      <header className="glass-panel" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 24px',
        marginBottom: '24px'
      }}>
        {/* Brand/Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SecurityLogo size={46} />
          <div>
            <h1 className="gradient-text" style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              letterSpacing: '2px',
              fontWeight: 900,
              lineHeight: 1.1
            }}>
              NEWVISION TECHNOLOGY
            </h1>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '1.5px', textTransform: 'uppercase', display: 'block', marginTop: '2px' }}>
              SECURITY SOLUTIONS
            </span>
          </div>
        </div>

        {/* Server & DB Integrity Telemetry */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Theme Toggle Switch */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="theme-toggle-btn"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              color: 'var(--primary)',
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'var(--transition-smooth)'
            }}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>DB Sync Status:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className={`pulse-indicator ${serverOnline ? '' : 'offline'}`}></span>
              <span className="telemetry-txt" style={{ fontSize: '0.75rem', fontWeight: 'bold', color: serverOnline ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                {serverOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
          </div>

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
              <span style={{
                fontSize: '0.7rem',
                border: '1px solid',
                borderColor: user.role === 'admin' ? 'var(--accent-warning)' : 'var(--primary)',
                color: user.role === 'admin' ? 'var(--accent-warning)' : 'var(--primary)',
                padding: '2px 8px',
                borderRadius: '4px',
                fontFamily: 'var(--font-display)',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                {user.role} Clear
              </span>
              <button 
                onClick={handleLogout} 
                className="glow-btn-outline" 
                style={{ padding: '6px 12px', fontSize: '0.8rem', border: '1px solid var(--accent-danger)', color: 'var(--accent-danger)' }}
              >
                <LogOut size={14} /> Exit System
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Dynamic Viewport */}
      <main style={{ flexGrow: 1, marginBottom: '24px' }}>
        {!serverOnline && (
          <div className="glass-panel" style={{
            padding: '20px',
            border: '1px solid var(--accent-danger)',
            background: 'rgba(239, 68, 68, 0.05)',
            textAlign: 'center',
            marginBottom: '20px'
          }}>
            <p style={{ color: 'var(--accent-danger)', fontSize: '0.9rem', fontWeight: 600 }}>
              CRITICAL ERROR: Express Backend Server appears to be offline on {API_URL}.
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Ensure to boot the backend by executing `npm run dev` or `node server.js` inside the `backend` folder, or verify your deployment configuration.
            </p>
          </div>
        )}

        {!user ? (
          <Login onLoginSuccess={handleLoginSuccess} showToast={showToast} />
        ) : user.role === 'admin' ? (
          <AdminPortal user={user} showToast={showToast} />
        ) : (
          <UserPortal user={user} onLogout={handleLogout} showToast={showToast} />
        )}
      </main>

      {/* Footer Branding */}
      <footer style={{
        padding: '24px 0',
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-muted)',
        fontSize: '0.8rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {user && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            paddingBottom: '16px',
            borderBottom: '1px dashed var(--border-color)',
            textAlign: 'left'
          }}>
            <div>
              <h4 style={{ color: 'var(--primary)', fontFamily: 'var(--font-display)', fontSize: '0.85rem', marginBottom: '8px', letterSpacing: '1px' }}>NEWVISION TECHNOLOGY</h4>
              <p style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
                Your premium destination for advanced CCTV surveillance setups and security solutions.
              </p>
            </div>
            <div>
              <h4 style={{ color: 'var(--primary)', fontFamily: 'var(--font-display)', fontSize: '0.85rem', marginBottom: '8px', letterSpacing: '1px' }}>STORE ADDRESS</h4>
              <p style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
                Chowk Bazar Road,<br />
                Opp. Mummy Daddy,<br />
                Srikakulam, AP, India
              </p>
            </div>
            <div>
              <h4 style={{ color: 'var(--primary)', fontFamily: 'var(--font-display)', fontSize: '0.85rem', marginBottom: '8px', letterSpacing: '1px' }}>CONTACT HELPLINE</h4>
              <p style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
                Phone: +91 93462 58121<br />
                Support: support@newvisiontech.com
              </p>
            </div>
          </div>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div>
            &copy; 2026 NEWVISION TECHNOLOGY. ALL RIGHTS RESERVED.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            Designed for Premium CCTV Supplies <Heart size={10} style={{ color: 'var(--accent-danger)' }} /> v1.0.0
          </div>
        </div>
      </footer>

      {/* Toast Notification alert */}
      {toast && (
        <div className="toast-msg" style={{
          background: toast.type === 'error' ? 'var(--accent-danger-glow)' : toast.type === 'success' ? 'var(--accent-success-glow)' : 'var(--bg-tertiary)',
          border: `1px solid ${toast.type === 'error' ? 'var(--accent-danger)' : toast.type === 'success' ? 'var(--accent-success)' : 'var(--primary)'}`,
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          color: '#fff'
        }}>
          <Radio size={16} className="telemetry-txt" style={{ animation: 'blink 0.5s infinite alternate' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{toast.message}</span>
        </div>
      )}

    </div>
  );
}
