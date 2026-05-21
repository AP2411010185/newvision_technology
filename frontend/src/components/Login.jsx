import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, UserPlus, LogIn, Lock, Mail, Terminal, Cpu } from 'lucide-react';
import SecurityLogo from './SecurityLogo';
import { API_URL } from '../config';

export default function Login({ onLoginSuccess, showToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sysLogs, setSysLogs] = useState([]);

  // Simulated live security systems log in the background
  useEffect(() => {
    const logs = [
      "INITIALIZING SECURE PROTOCOL v4.1...",
      "SCANNING SYSTEM INTEGRITY... OK",
      "SECURITY MATRIX DETECTED: ENCRYPTED",
      "MONITORING CAM-01 TO CAM-05 FEED...",
      "PORT 5000 SYNC STATUS: SECURE",
      "LOG: Guest access request on auth port..."
    ];
    setSysLogs(logs);

    const interval = setInterval(() => {
      const liveLog = [
        `LOG: Security handshake ping [${new Date().toLocaleTimeString()}]`,
        `SYS: Feed active - Frame rate nominal (30fps)`,
        `DB: JSON database connected and synced`,
        `SEC: AES-256 handshake channel established`,
        `SYS: Admin portal ready for authorization`,
        `LOG: Auth attempt registered from localhost`
      ];
      const randomLog = liveLog[Math.floor(Math.random() * liveLog.length)];
      setSysLogs(prev => [...prev.slice(-7), randomLog]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && (!username || !confirmPassword))) {
      showToast("Please fill in all fields", "error");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    setLoading(true);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { username, email, password };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      showToast(isLogin ? "Access granted. Welcome back!" : "Registration successful! Logging in...", "success");
      
      // Store credentials and trigger callback
      localStorage.setItem('cctv_token', data.token);
      localStorage.setItem('cctv_user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container fade-in" style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      minHeight: '85vh',
      gap: '30px',
      alignItems: 'center',
      padding: '20px 0'
    }}>
      {/* Left Column: Rolling Security Systems Log Console */}
      <div className="glass-panel" style={{
        padding: '30px',
        height: '100%',
        minHeight: '450px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* CRT Scanline effect specifically for terminal console */}
        <div className="cctv-overlay"></div>
        <div className="cctv-scanline"></div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Cpu className="telemetry-txt" style={{ color: 'var(--primary)' }} />
            <h3 style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '1.1rem' }}>
              Surveillance Telemetry
            </h3>
            <span className="cctv-badge" style={{ position: 'static' }}>
              <span className="cctv-rec-dot"></span>
              Live
            </span>
          </div>

          <div style={{
            background: '#04060b',
            fontFamily: 'monospace',
            color: '#10b981',
            padding: '16px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            lineHeight: '1.6',
            minHeight: '340px',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)'
          }}>
            {sysLogs.map((log, idx) => (
              <div key={idx} style={{
                color: log.includes('error') ? '#ef4444' : log.includes('handshake') ? '#00f2fe' : '#10b981',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                &gt; {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: High-tech Auth Panel */}
      <div className="glass-panel" style={{ padding: '40px', position: 'relative' }}>
        <div style={{
          position: 'absolute',
          top: '-15px',
          right: '25px',
          background: 'var(--bg-primary)',
          padding: '4px 12px',
          border: '1px solid var(--primary)',
          borderRadius: '4px',
          fontSize: '0.75rem'
        }} className="telemetry-txt">
          SECURE PROTOCOL ACTIVE
        </div>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ marginBottom: '10px' }}>
            <SecurityLogo size={68} />
          </div>
          <h2 style={{ textTransform: 'uppercase', letterSpacing: '2px', fontFamily: 'var(--font-display)' }}>
            {isLogin ? "System Entry" : "Register Node"}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '5px' }}>
            {isLogin ? "Input terminal credentials to gain entry" : "Provision a new security clearance key"}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Username</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="security-input"
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email ID</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                placeholder="name@cctv.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="security-input"
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Security Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="security-input"
                style={{ paddingRight: '45px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="security-input"
                  style={{ paddingRight: '45px' }}
                  required={!isLogin}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="glow-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
          >
            {loading ? "Decrypting..." : isLogin ? (
              <>
                <LogIn size={18} /> Authenticate
              </>
            ) : (
              <>
                <UserPlus size={18} /> Request Account
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setConfirmPassword('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              cursor: 'pointer',
              fontSize: '0.85rem'
            }}
          >
            {isLogin ? "Need a security clearance? Request account" : "Already registered? Login here"}
          </button>
        </div>
      </div>
    </div>
  );
}
