import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#070b15',
      color: '#ffffff',
      fontFamily: 'var(--font-sans)',
      overflowX: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header Navbar */}
      <header style={{
        padding: '1.25rem 4rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img 
            src="/logo.png" 
            alt="SkillHub Logo" 
            style={{ width: '36px', height: '36px', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
            SKILL<span style={{ color: '#22c55e' }}>HUB</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link 
            to="/login" 
            style={{
              padding: '0.6rem 1.5rem',
              borderRadius: '8px',
              fontWeight: 600,
              textDecoration: 'none',
              color: '#ffffff',
              background: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid #22c55e',
              fontSize: '0.95rem',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = '#22c55e'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(34, 197, 94, 0.1)'}
          >
            Login
          </Link>
          <Link 
            to="/register" 
            style={{
              padding: '0.6rem 1.5rem',
              borderRadius: '8px',
              fontWeight: 600,
              textDecoration: 'none',
              color: '#ffffff',
              background: '#22c55e',
              border: '1px solid #22c55e',
              fontSize: '0.95rem',
              boxShadow: '0 4px 12px rgba(34, 197, 94, 0.2)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
            onMouseLeave={(e) => e.target.style.transform = 'none'}
          >
            Create Free Account
          </Link>
        </div>
      </header>

      {/* Hero Body */}
      <main style={{
        flexGrow: 1,
        display: 'flex',
        alignItems: 'center',
        padding: '4rem',
        maxWidth: '1440px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: '4rem',
          alignItems: 'center',
          width: '100%'
        }} className="landing-grid">
          {/* Left Column: text */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '0.5rem 1.25rem',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#cbd5e1',
              marginBottom: '2rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              🚀 India's Smart Coding Platform
            </div>

            <h1 style={{
              fontSize: '4.5rem',
              fontWeight: 800,
              lineHeight: '1.1',
              color: '#ffffff',
              marginBottom: '0.5rem'
            }}>
              Learn.
            </h1>
            <h1 style={{
              fontSize: '4.5rem',
              fontWeight: 800,
              lineHeight: '1.1',
              marginBottom: '0.5rem',
              background: 'linear-gradient(to right, #3b82f6, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}>
              Practice.
            </h1>
            <h1 style={{
              fontSize: '4.5rem',
              fontWeight: 800,
              lineHeight: '1.1',
              color: '#ffffff',
              marginBottom: '2rem'
            }}>
              Get Hired.
            </h1>

            <p style={{
              fontSize: '1.15rem',
              color: '#94a3b8',
              lineHeight: '1.6',
              marginBottom: '1rem',
              maxWidth: '550px'
            }}>
              Build real-world coding skills with interactive programming, coding challenges, quizzes, projects and interview preparation.
            </p>
            <p style={{
              fontSize: '1.1rem',
              color: '#cbd5e1',
              lineHeight: '1.6',
              marginBottom: '2.5rem',
              maxWidth: '550px'
            }}>
              Learn from beginner to advanced and become placement ready.
            </p>

            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
              <Link 
                to="/register" 
                style={{
                  padding: '0.85rem 2rem',
                  borderRadius: '10px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                  fontSize: '1rem',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.target.style.transform = 'none'}
              >
                Start Coding <ArrowRight size={18} />
              </Link>
              <Link 
                to="/login" 
                style={{
                  padding: '0.85rem 2rem',
                  borderRadius: '10px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  color: '#ffffff',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  fontSize: '1rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.1)'}
                onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.05)'}
              >
                Explore Problems
              </Link>
            </div>
          </div>

          {/* Right Column: Image */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4), 0 0 40px rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              width: '100%',
              aspectRatio: '16/10',
              display: 'flex',
              background: '#0c101e'
            }}>
              <img 
                src="/wallpaper.png" 
                alt="SkillHub Showcase" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200'; // high-quality placeholder fallback
                }}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Styles for grid responsiveness */}
      <style>{`
        @media (max-width: 900px) {
          .landing-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
          }
        }
      `}</style>
    </div>
  );
}
