import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import { ArrowRight, CheckCircle2, Code2, HelpCircle } from 'lucide-react';

export default function CertificationSections({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');

  return (
    <div className="page-container fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '850px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#10b981', letterSpacing: '0.05em' }}>
          Step 3 of 4
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
          Test Sections Breakdown
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Review the test structure for <strong>{track.title}</strong> before starting.
        </p>
      </div>

      {/* Sections Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
        {track.sections && track.sections.map((sec, idx) => (
          <div 
            key={idx}
            className="glass-panel"
            style={{
              padding: '1.5rem 2rem',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              background: 'var(--bg-card)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div 
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: sec.type.includes('MCQ') ? 'rgba(99, 102, 241, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                  color: sec.type.includes('MCQ') ? 'var(--color-primary)' : '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem'
                }}
              >
                {sec.type.includes('MCQ') ? <HelpCircle size={24} /> : <Code2 size={24} />}
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.25rem', color: 'var(--text-main)' }}>
                  {sec.name}
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Format: {sec.type}
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="pill pill-easy" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700, fontSize: '0.9rem', padding: '0.4rem 0.9rem' }}>
                {sec.count} {sec.count === 1 ? 'Question' : 'Questions'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info Box */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '1.25rem 1.75rem', 
          borderRadius: '14px', 
          marginBottom: '2.5rem',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        <CheckCircle2 size={22} color="#10b981" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', margin: 0, lineHeight: '1.5' }}>
          You can navigate freely between questions during the assessment. Ensure all questions are answered before submitting.
        </p>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button
          onClick={() => alert("Sample Test Mode: Practice coding and MCQ interactions.")}
          className="btn btn-secondary"
          style={{ padding: '0.8rem 1.75rem', fontWeight: 600, minWidth: '160px' }}
        >
          Try Sample Test
        </button>
        <button
          onClick={() => navigate(`/certifications/${track.id}/confirmation`)}
          className="btn btn-primary"
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff',
            border: 'none',
            padding: '0.8rem 2.25rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            minWidth: '180px',
            justifyContent: 'center',
            boxShadow: '0 6px 18px rgba(16, 185, 129, 0.3)'
          }}
        >
          Continue <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
