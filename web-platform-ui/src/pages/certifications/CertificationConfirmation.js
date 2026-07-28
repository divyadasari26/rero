import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import { ShieldCheck, ArrowRight, User, Briefcase } from 'lucide-react';

export default function CertificationConfirmation({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');

  const savedCandidate = JSON.parse(sessionStorage.getItem('certification_candidate') || '{}');
  const [fullName, setFullName] = useState(savedCandidate.fullName || user?.name || 'Divya Dasari');
  const [experience, setExperience] = useState('1');
  const [agreedRules, setAgreedRules] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleStartAssessment = (e) => {
    e.preventDefault();
    if (!agreedRules) {
      setErrorMsg('You must agree to the certification rules to proceed.');
      return;
    }

    const sessionData = {
      candidateName: fullName,
      workExperience: experience,
      startTime: Date.now(),
      answers: {},
      trackId: track.id
    };
    sessionStorage.setItem(`cert_session_${track.id}`, JSON.stringify(sessionData));
    navigate(`/certifications/${track.id}/questions`);
  };

  return (
    <div className="page-container fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '680px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '20px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <ShieldCheck size={30} />
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#10b981', letterSpacing: '0.05em' }}>
            Final Confirmation Step
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.3rem', marginBottom: '0.5rem' }}>
            Candidate Assessment Declaration
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Please confirm your candidate profile details and accept assessment terms.
          </p>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', padding: '0.85rem 1rem', borderRadius: '10px', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleStartAssessment}>
          {/* Full Name */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)' }}>
              <User size={16} color="#10b981" /> Full Legal Name *
            </label>
            <input 
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              style={{ padding: '0.75rem 1rem', fontSize: '0.95rem' }}
            />
          </div>

          {/* Work Experience */}
          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)' }}>
              <Briefcase size={16} color="#10b981" /> Total Work Experience (Years) *
            </label>
            <select
              className="form-select"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              style={{ padding: '0.75rem 1rem', fontSize: '0.95rem' }}
            >
              <option value="<1">&lt;1 Year</option>
              <option value="1">1 Year</option>
              <option value="2">2 Years</option>
              <option value="3">3 Years</option>
              <option value="4">4 Years</option>
              <option value="5">5 Years</option>
              <option value=">5">&gt;5 Years</option>
            </select>
          </div>

          {/* Agreement Checkbox */}
          <div 
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              background: 'var(--bg-secondary-btn)',
              border: '1px solid var(--border-color)',
              marginBottom: '2rem'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer', margin: 0 }}>
              <input 
                type="checkbox"
                checked={agreedRules}
                onChange={(e) => {
                  setAgreedRules(e.target.checked);
                  setErrorMsg('');
                }}
                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#10b981' }}
              />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5' }}>
                <strong>I agree to the certification rules:</strong> I will solve all questions independently without unauthorized assistance, external code copying, or leaving the active browser workspace window.
              </span>
            </label>
          </div>

          {/* Continue Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              border: 'none',
              padding: '0.9rem',
              borderRadius: '10px',
              fontSize: '1.05rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.35)',
              cursor: 'pointer'
            }}
          >
            Continue to Assessment <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
