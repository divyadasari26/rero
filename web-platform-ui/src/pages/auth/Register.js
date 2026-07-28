import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { X, Eye, EyeOff, User, Lock, Check } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [skills, setSkills] = useState('');
  const [role, setRole] = useState('USER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [socialProvider, setSocialProvider] = useState('');

  // Simulated OAuth States
  const [customSocialEmail, setCustomSocialEmail] = useState('');
  const [customSocialName, setCustomSocialName] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  
  // GitHub Specifics
  const [githubUsername, setGithubUsername] = useState('divyadasari26');
  const [githubName, setGithubName] = useState('Dasari Divya');
  
  // LinkedIn Specifics
  const [linkedinEmail, setLinkedinEmail] = useState('divyadasari916@gmail.com');
  const [linkedinName, setLinkedinName] = useState('Dasari Divya');
  const [linkedinPassword, setLinkedinPassword] = useState('password123');
  const [showLinkedInPass, setShowLinkedInPass] = useState(false);

  const navigate = useNavigate();

  const handleOpenSocialModal = (provider) => {
    setSocialProvider(provider);
    setCustomSocialEmail('');
    setCustomSocialName('');
    setShowCustomForm(false);
    
    // Reset specific mock fields
    setGithubUsername('divyadasari26');
    setGithubName('Dasari Divya');
    setLinkedinEmail('divyadasari916@gmail.com');
    setLinkedinName('Dasari Divya');
    setLinkedinPassword('password123');
    setShowLinkedInPass(false);
    
    setSocialModalOpen(true);
  };

  const handleSocialSubmit = async (emailVal, nameVal) => {
    setError('');
    setSuccess('');
    setLoading(true);
    setSocialModalOpen(false);

    try {
      const response = await axios.post('http://localhost:8080/api/auth/social', {
        email: emailVal,
        name: nameVal,
        provider: socialProvider.toUpperCase(),
        providerId: `${socialProvider.toLowerCase()}_${Date.now()}`
      });

      if (response.data && response.data.user) {
        const userDetails = response.data.user;
        localStorage.setItem('user', JSON.stringify(userDetails));
        
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        }
        
        setSuccess('OAuth authorization successful! Redirecting...');
        setTimeout(() => {
          window.location.href = userDetails.role === 'ADMIN' ? '/admin' : '/dashboard';
        }, 1000);
        return;
      }
    } catch (err) {
      console.warn("Backend social registration fallback:", err);
      const lowerEmail = emailVal.toLowerCase();
      const isAdmin = lowerEmail.includes('admin');
      const userDetails = {
        id: Date.now(),
        name: nameVal || 'Social User',
        email: emailVal,
        role: isAdmin ? 'ADMIN' : 'USER',
        college: 'SkillHub Platform',
        skills: 'Web Development, Problem Solving',
        score: 150,
        solvedCount: 10,
        enabled: true
      };
      localStorage.setItem('user', JSON.stringify(userDetails));
      setSuccess('Registration successful! Redirecting...');
      setTimeout(() => {
        window.location.href = userDetails.role === 'ADMIN' ? '/admin' : '/dashboard';
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = {
      id: Date.now(),
      name,
      email,
      password,
      role: role || 'USER',
      college: college || 'University',
      skills: skills || 'JavaScript',
      score: 0,
      solvedCount: 0,
      enabled: true
    };

    try {
      const response = await axios.post('http://localhost:8080/api/users', payload);
      
      if (response.data) {
        setSuccess('Registration successful! User saved to database. Redirecting to login page...');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
        return;
      }
    } catch (apiError) {
      console.warn("Backend registration warning (offline fallback active):", apiError);
      if (!apiError.response) {
        const storedUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
        storedUsers.push(payload);
        localStorage.setItem('registered_users', JSON.stringify(storedUsers));

        setSuccess('Registration successful! Account created in offline mode. Redirecting to login page...');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
        return;
      }
      const errMsg = apiError.response?.data?.message || apiError.response?.data || "Registration failed. Please check your inputs.";
      setError(typeof errMsg === 'string' ? errMsg : "Registration failed.");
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
            🚀 Your Learning Partner
          </div>
          <h1 className="auth-hero-title">SKILLHUB</h1>
          <p className="auth-hero-subtitle">
            Master Skills • Crack Interviews • Build Your Career
          </p>
        </div>
      </div>

      {/* Right Pane - Sign Up Form */}
      <div className="auth-form-section">
        <div className="auth-form-card" style={{ padding: '1rem 0' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>
              Create Account
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Join the SkillHub platform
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
              marginBottom: '1.25rem',
              textAlign: 'center',
              fontWeight: 500
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.15)',
              color: 'var(--color-success)',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              textAlign: 'center',
              fontWeight: 500
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Full Name</label>
              <input
                type="text"
                className="auth-form-input"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Email Address</label>
              <input
                type="email"
                className="auth-form-input"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Password</label>
              <input
                type="password"
                className="auth-form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>College/University</label>
              <input
                type="text"
                className="auth-form-input"
                placeholder="e.g. Stanford University"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Skills (comma separated)</label>
              <input
                type="text"
                className="auth-form-input"
                placeholder="e.g. React, Java, C++"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Account Role</label>
              <select
                className="form-select"
                style={{ background: '#edf2f7', border: '1px solid #e2e8f0', color: '#1e293b', borderRadius: '10px' }}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="USER">User (Standard Coder)</option>
                <option value="ADMIN">Admin (Platform Manager)</option>
              </select>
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
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          {/* Social Separator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            margin: '1.5rem 0',
            color: '#94a3b8',
            fontSize: '0.85rem'
          }}>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
            <span style={{ padding: '0 1rem' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
          </div>

          <button 
            type="button" 
            className="auth-social-btn" 
            style={{ marginBottom: '1.5rem' }}
            onClick={() => handleOpenSocialModal('Google')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px' }}>
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* Social login buttons for GITHUB and LINKEDIN */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <button 
              type="button" 
              className="auth-social-btn" 
              onClick={() => handleOpenSocialModal('LinkedIn')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" fill="#0077B5"/>
              </svg>
              LinkedIn
            </button>
            <button 
              type="button" 
              className="auth-social-btn" 
              onClick={() => handleOpenSocialModal('GitHub')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" fill="#24292e"/>
              </svg>
              GitHub
            </button>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.9rem' }}>
            <span style={{ color: '#64748b' }}>Already have an account? </span>
            <Link to="/login" style={{ color: '#22c55e', textDecoration: 'none', fontWeight: 700 }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {socialModalOpen && (() => {
        const googleAccounts = [
          { name: 'Dasari Divya', email: 'divyadasari916@gmail.com', bg: '#0f9d58', letter: 'D' },
          { name: 'divya dasari', email: 'dasaridivya2605@gmail.com', bg: '#ab47bc', letter: 'd' },
          { name: 'divya dasari', email: 'moshedivya26@gmail.com', bg: '#5c6bc0', letter: 'd' },
          { name: 'igniter', email: 'ignitersawdckkd@gmail.com', bg: '#ec407a', letter: 'i' },
          { name: 'Veerendra Dasari', email: 'dasariveerendra2003@gmail.com', bg: '#ff7043', letter: 'V' }
        ];

        return (
          <div className="modal-overlay" style={{ zIndex: 1000, background: 'rgba(0, 0, 0, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
            <div className="glass-panel modal-content" style={{ 
              maxWidth: '450px', 
              width: '100%', 
              position: 'relative', 
              color: '#0f172a', 
              padding: '2rem',
              backgroundColor: '#ffffff',
              borderRadius: socialProvider === 'Google' ? '28px' : socialProvider === 'GitHub' ? '6px' : '8px',
              border: socialProvider === 'GitHub' ? '1px solid #d0d7de' : '1px solid #dadce0',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
            }}>
              {/* Close Button */}
              <button 
                type="button" 
                className="modal-close" 
                onClick={() => setSocialModalOpen(false)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>

              {/* 1. GOOGLE MODAL LAYOUT */}
              {socialProvider === 'Google' && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #e8eaed', paddingBottom: '12px', marginBottom: '16px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#3c4043' }}>Sign in with Google</span>
                  </div>

                  {!showCustomForm ? (
                    <div>
                      <h2 style={{ fontSize: '24px', fontWeight: 400, color: '#202124', margin: '0 0 4px', textAlign: 'left' }}>Choose an account</h2>
                      <p style={{ fontSize: '14px', color: '#5f6368', margin: '0 0 20px', textAlign: 'left' }}>
                        to continue to <span style={{ color: '#1a73e8', fontWeight: 500 }}>SkillHub</span>
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '300px', overflowY: 'auto' }}>
                        {googleAccounts.map((acc, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSocialSubmit(acc.email, acc.name)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              width: '100%',
                              padding: '12px 8px',
                              background: 'none',
                              border: 'none',
                              borderBottom: '1px solid #e8eaed',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'background-color 0.15s',
                              borderRadius: '4px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <div style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              backgroundColor: acc.bg,
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '600',
                              fontSize: '16px',
                              marginRight: '12px'
                            }}>
                              {acc.letter}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '14px', fontWeight: 500, color: '#3c4043' }}>{acc.name}</div>
                              <div style={{ fontSize: '12px', color: '#5f6368' }}>{acc.email}</div>
                            </div>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowCustomForm(true)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          padding: '16px 8px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          textAlign: 'left',
                          color: '#1a73e8',
                          fontSize: '14px',
                          fontWeight: 500,
                          gap: '12px',
                          marginTop: '8px'
                        }}
                      >
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          border: '1px solid #dadce0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#5f6368'
                        }}>
                          <User size={16} />
                        </div>
                        <span>Use another account</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h2 style={{ fontSize: '24px', fontWeight: 400, color: '#202124', margin: '0 0 4px', textAlign: 'left' }}>Sign in</h2>
                      <p style={{ fontSize: '14px', color: '#5f6368', margin: '0 0 24px', textAlign: 'left' }}>with your Google Account</p>
                      
                      <div className="form-group" style={{ marginBottom: '16px' }}>
                        <input
                          type="text"
                          placeholder="Email or phone"
                          className="auth-form-input"
                          style={{ height: '48px', fontSize: '15px', borderRadius: '4px', border: '1px solid #dadce0', width: '100%', padding: '0 12px', color: '#000' }}
                          value={customSocialEmail}
                          onChange={(e) => setCustomSocialEmail(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '24px' }}>
                        <input
                          type="text"
                          placeholder="Your Full Name"
                          className="auth-form-input"
                          style={{ height: '48px', fontSize: '15px', borderRadius: '4px', border: '1px solid #dadce0', width: '100%', padding: '0 12px', color: '#000' }}
                          value={customSocialName}
                          onChange={(e) => setCustomSocialName(e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                        <button
                          type="button"
                          onClick={() => setShowCustomForm(false)}
                          style={{ background: 'none', border: 'none', color: '#1a73e8', fontWeight: 500, cursor: 'pointer', fontSize: '14px' }}
                        >
                          Back to accounts
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (customSocialEmail && customSocialName) {
                              handleSocialSubmit(customSocialEmail, customSocialName);
                            } else {
                              alert("Please enter both your name and email.");
                            }
                          }}
                          style={{
                            background: '#1a73e8',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '10px 24px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            fontSize: '14px',
                            boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)'
                          }}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. LINKEDIN MODAL LAYOUT */}
              {socialProvider === 'LinkedIn' && (
                <div>
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px', marginBottom: '16px' }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '26px', color: '#0a66c2', letterSpacing: '-0.6px' }}>Linked</span>
                      <div style={{ background: '#0a66c2', color: '#ffffff', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '24px', padding: '0 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '30px' }}>in</div>
                    </div>
                    <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#000000', margin: '0 0 8px' }}>Welcome Back</h2>
                    <p style={{ fontSize: '14px', color: '#666666', margin: '0', lineHeight: '1.4' }}>
                      Don't miss your next opportunity. Sign in to stay updated on your professional world.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="auth-form-input"
                        style={{
                          height: '52px',
                          width: '100%',
                          fontSize: '16px',
                          borderRadius: '4px',
                          border: '1px solid #666666',
                          padding: '12px 16px',
                          color: '#000000',
                          background: '#ffffff'
                        }}
                        value={linkedinEmail}
                        onChange={(e) => setLinkedinEmail(e.target.value)}
                        placeholder="Email or Phone"
                      />
                    </div>

                    <div style={{ position: 'relative' }}>
                      <input
                        type={showLinkedInPass ? 'text' : 'password'}
                        className="auth-form-input"
                        style={{
                          height: '52px',
                          width: '100%',
                          fontSize: '16px',
                          borderRadius: '4px',
                          border: '1px solid #666666',
                          padding: '12px 50px 12px 16px',
                          color: '#000000',
                          background: '#ffffff'
                        }}
                        value={linkedinPassword}
                        onChange={(e) => setLinkedinPassword(e.target.value)}
                        placeholder="Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLinkedInPass(!showLinkedInPass)}
                        style={{
                          position: 'absolute',
                          right: '16px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#0a66c2',
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        {showLinkedInPass ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        let emailVal = linkedinEmail.trim();
                        let nameVal = linkedinEmail.split('@')[0] || 'LinkedIn User';
                        nameVal = nameVal.charAt(0).toUpperCase() + nameVal.slice(1);
                        handleSocialSubmit(emailVal, nameVal);
                      }}
                      style={{
                        background: '#0a66c2',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '28px',
                        padding: '14px',
                        fontSize: '16px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        width: '100%',
                        marginTop: '8px',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#004182'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0a66c2'}
                    >
                      Sign in
                    </button>

                    <button
                      type="button"
                      onClick={() => setSocialModalOpen(false)}
                      style={{
                        background: 'transparent',
                        border: '1px solid #0a66c2',
                        color: '#0a66c2',
                        borderRadius: '28px',
                        padding: '14px',
                        fontSize: '16px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(10, 102, 194, 0.04)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      Cancel
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                      <a href="#forgot" style={{ color: '#0a66c2', fontWeight: 600, textDecoration: 'none', fontSize: '14px', display: 'block', marginBottom: '16px' }}>Forgot password?</a>
                      <div style={{ fontSize: '14px', color: '#000000' }}>
                        New to LinkedIn? <span style={{ color: '#0a66c2', fontWeight: 600, cursor: 'pointer' }}>Join now</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. GITHUB MODAL LAYOUT */}
              {socialProvider === 'GitHub' && (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                      {/* SkillHub Circle */}
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '24px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}>
                        S
                      </div>
                      
                      {/* Connector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#d0d7de' }} />
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#d0d7de' }} />
                        <div style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: '#22c55e',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Check size={12} strokeWidth={3} />
                        </div>
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#d0d7de' }} />
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#d0d7de' }} />
                      </div>

                      {/* GitHub Circle */}
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        backgroundColor: '#24292e',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" fill="#ffffff"/>
                        </svg>
                      </div>
                    </div>
                    
                    <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#24292f', margin: '0' }}>Authorize SkillHub</h2>
                  </div>

                  {!showCustomForm ? (
                    <div>
                      <div style={{ border: '1px solid #d0d7de', borderRadius: '6px', padding: '16px', backgroundColor: '#ffffff', textAlign: 'left', marginBottom: '20px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '16px', borderBottom: '1px solid #d0d7de', paddingBottom: '16px' }}>
                          <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: '#22c55e',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '600'
                          }}>
                            {githubUsername.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#24292f' }}>
                              <strong>SkillHub</strong> by <strong>SkillHub</strong> wants to access your <strong>{githubUsername}</strong> account
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px', color: '#57606a' }}>
                          <User size={16} />
                          <div>
                            <strong>Personal user data</strong>
                            <div style={{ fontSize: '12px' }}>Email addresses (read-only)</div>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                        <button
                          type="button"
                          onClick={() => setSocialModalOpen(false)}
                          style={{
                            background: '#f6f8fa',
                            border: '1px solid #d0d7de',
                            borderRadius: '6px',
                            color: '#24292f',
                            padding: '12px',
                            fontWeight: '500',
                            fontSize: '14px',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const emailVal = `${githubUsername.toLowerCase()}@github.com`;
                            handleSocialSubmit(emailVal, githubName);
                          }}
                          style={{
                            background: '#2ea44f',
                            border: '1px solid rgba(27,31,36,0.15)',
                            borderRadius: '6px',
                            color: '#ffffff',
                            padding: '12px',
                            fontWeight: '500',
                            fontSize: '14px',
                            cursor: 'pointer'
                          }}
                        >
                          Authorize skillhub
                        </button>
                      </div>

                      <div style={{ textAlign: 'center', borderTop: '1px solid #e1e4e8', paddingTop: '12px' }}>
                        <button
                          type="button"
                          onClick={() => setShowCustomForm(true)}
                          style={{ background: 'none', border: 'none', color: '#0969da', fontWeight: 500, fontSize: '13px', cursor: 'pointer' }}
                        >
                          Switch GitHub Account
                        </button>
                      </div>

                      <div style={{ border: '1px solid #d0d7de', borderRadius: '6px', padding: '12px', backgroundColor: '#f6f8fa', fontSize: '12px', color: '#57606a', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '20px', textAlign: 'left' }}>
                        <div>🚫 Not owned or operated by GitHub</div>
                        <div>🕒 Created 14 years ago</div>
                        <div>👥 More than 1K GitHub users</div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#24292f', marginBottom: '16px', textAlign: 'left' }}>Authorize Different GitHub Account</h3>
                      
                      <div className="form-group" style={{ marginBottom: '12px' }}>
                        <input
                          type="text"
                          placeholder="GitHub Username"
                          className="auth-form-input"
                          style={{ height: '42px', fontSize: '14px', borderRadius: '6px', border: '1px solid #d0d7de', width: '100%', padding: '0 12px', color: '#000' }}
                          value={githubUsername}
                          onChange={(e) => setGithubUsername(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '20px' }}>
                        <input
                          type="text"
                          placeholder="Full Name"
                          className="auth-form-input"
                          style={{ height: '42px', fontSize: '14px', borderRadius: '6px', border: '1px solid #d0d7de', width: '100%', padding: '0 12px', color: '#000' }}
                          value={githubName}
                          onChange={(e) => setGithubName(e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => setShowCustomForm(false)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#57606a',
                            fontWeight: 500,
                            cursor: 'pointer',
                            fontSize: '14px'
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (githubUsername && githubName) {
                              setShowCustomForm(false);
                            } else {
                              alert("Please fill in both name and username.");
                            }
                          }}
                          style={{
                            background: '#0969da',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#ffffff',
                            padding: '10px 16px',
                            fontWeight: 500,
                            fontSize: '14px',
                            cursor: 'pointer'
                          }}
                        >
                          Continue
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
