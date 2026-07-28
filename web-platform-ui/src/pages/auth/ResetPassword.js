import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid or missing verification token.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await axios.post('http://localhost:8080/api/auth/reset-password', {
        token: token,
        newPassword: password
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-split-container fade-in">
        <div className="auth-video-section">
          <video 
            className="auth-video-bg" 
            src="/video.mp4" 
            autoPlay 
            loop 
            muted 
            playsInline
          />
          <div className="auth-video-overlay">
            <h1 className="auth-hero-title">SKILLHUB</h1>
          </div>
        </div>
        <div className="auth-form-section">
          <div className="auth-form-card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <CheckCircle2 size={64} color="#22c55e" />
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '1rem' }}>
              Success!
            </h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>
              Your password has been successfully updated. Redirecting you to the login page...
            </p>
            <Link to="/login" className="btn" style={{ display: 'block', background: '#22c55e', color: '#fff', textDecoration: 'none', padding: '0.85rem', borderRadius: '10px', fontWeight: 700 }}>
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-split-container fade-in">
      {/* Left Pane - Loop Video & Hero Branding */}
      <div className="auth-video-section">
        <video 
          className="auth-video-bg" 
          src="/video.mp4" 
          autoPlay 
          loop 
          muted 
          playsInline
        />
        <div className="auth-video-overlay">
          <div className="auth-partner-badge">
            🔑 Security Update
          </div>
          <h1 className="auth-hero-title">SKILLHUB</h1>
          <p className="auth-hero-subtitle">
            Create a strong new password
          </p>
        </div>
      </div>

      {/* Right Pane - Reset Form */}
      <div className="auth-form-section">
        <div className="auth-form-card">
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
              Reset Password
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Enter your new credentials below.
            </p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.15)',
              color: 'var(--color-danger)',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              textAlign: 'center',
              fontWeight: 500
            }}>
              {error}
            </div>
          )}

          {!token ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '1rem' }}>
              <p>Invalid password reset request. Missing token parameter.</p>
              <Link to="/login" style={{ color: '#22c55e', textDecoration: 'none', fontWeight: 600 }}>Return to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>New Password</label>
                <input
                  type="password"
                  className="auth-form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Confirm New Password</label>
                <input
                  type="password"
                  className="auth-form-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn"
                style={{
                  width: '100%',
                  background: '#22c55e',
                  color: '#ffffff',
                  padding: '0.85rem',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(34, 197, 94, 0.2)'
                }}
                disabled={loading}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
