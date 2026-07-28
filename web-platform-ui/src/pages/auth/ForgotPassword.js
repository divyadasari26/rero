import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8080/api/auth/forgot-password', {
        email: email
      });
      setMessage(response.data.message || `Password reset link sent to ${email} successfully! Please check your inbox.`);
    } catch (err) {
      if (!err.response) {
        setError("Backend server is offline. Please start your Spring Boot application on port 8080 to send emails.");
      } else {
        setError(err.response?.data?.message || 'Failed to send reset link. Please verify the email is registered.');
      }
    } finally {
      setLoading(false);
    }
  };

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
            🔐 Account Security
          </div>
          <h1 className="auth-hero-title">SKILLHUB</h1>
          <p className="auth-hero-subtitle">
            Reset password secure flow
          </p>
        </div>
      </div>

      {/* Right Pane - Forgot Form */}
      <div className="auth-form-section">
        <div className="auth-form-card">
          <div style={{ marginBottom: '2rem' }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
              <ArrowLeft size={16} /> Back to Login
            </Link>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
              Forgot Password?
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Enter your email address to receive a secure password reset link.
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

          {message && (
            <div style={{
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.15)',
              color: '#22c55e',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              textAlign: 'center',
              fontWeight: 500
            }}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Email Address</label>
              <input
                type="email"
                className="auth-form-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              {loading ? 'Sending link...' : 'Send Reset Password Link'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
