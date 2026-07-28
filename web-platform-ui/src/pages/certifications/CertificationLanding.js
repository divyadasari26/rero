import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import CandidateDetailsModal from './CandidateDetailsModal';
import { Award, Clock, FileText, CheckCircle2, ShieldCheck, ArrowRight, Layers } from 'lucide-react';

export default function CertificationLanding({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');
  const [modalOpen, setModalOpen] = useState(false);

  const handleStartTest = (candidateInfo) => {
    navigate(`/certifications/${track.id}/instructions`);
  };

  return (
    <div className="page-container fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Top Breadcrumb Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/certifications')}>Certifications</span>
        <span>/</span>
        <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{track.title}</span>
      </div>

      {/* Main Hero Card */}
      <div className="glass-panel" style={{
        padding: '3rem 2.5rem',
        borderRadius: '20px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%)',
        border: '1px solid var(--border-color)',
        marginBottom: '2.5rem',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ flex: '1', minWidth: '300px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.85rem', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700, fontSize: '0.8rem', marginBottom: '1.25rem' }}>
              <Award size={14} /> Official SkillHub Certificate
            </div>
            
            <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '1rem', lineHeight: '1.2' }}>
              {track.title}
            </h1>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.75rem', maxWidth: '700px' }}>
              {track.description}
            </p>

            {/* Quick Specs */}
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                <Clock size={18} color="#10b981" />
                <span style={{ fontWeight: 600 }}>{track.durationMinutes} Minutes</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                <FileText size={18} color="#10b981" />
                <span style={{ fontWeight: 600 }}>{track.questionCount || 4} Questions</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                <ShieldCheck size={18} color="#10b981" />
                <span style={{ fontWeight: 600 }}>{track.level} Level</span>
              </div>
            </div>

            {/* Green Get Certified Button */}
            <button
              onClick={() => setModalOpen(true)}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.9rem 2.25rem',
                borderRadius: '10px',
                fontSize: '1.05rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.35)',
                cursor: 'pointer'
              }}
            >
              Get Certified <ArrowRight size={18} />
            </button>
          </div>

          {/* Badge Preview */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '2rem', 
              borderRadius: '16px', 
              textAlign: 'center', 
              minWidth: '240px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)'
            }}
          >
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)'
            }}>
              <Award size={42} color="#ffffff" />
            </div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.4rem', color: 'var(--text-main)' }}>{track.title}</h4>
            <p style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600, margin: 0 }}>Verified Skill Certificate</p>
          </div>
        </div>
      </div>

      {/* Grid Info Details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem' }}>
        {/* Skills Tested */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
            <CheckCircle2 size={20} color="#10b981" /> Skills Tested
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {track.skills && track.skills.map((skill, i) => (
              <span 
                key={i} 
                style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: 'var(--text-main)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Section Structure */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
            <Layers size={20} color="#10b981" /> Test Sections
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {track.sections && track.sections.map((sec, i) => (
              <li 
                key={i} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '0.75rem 0',
                  borderBottom: i < track.sections.length - 1 ? '1px dashed var(--border-color)' : 'none'
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)' }}>{sec.name}</span>
                <span className="pill pill-easy" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', fontWeight: 700 }}>
                  {sec.count} {sec.count === 1 ? 'Question' : 'Questions'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Modal */}
      <CandidateDetailsModal
        user={user}
        track={track}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onStartTest={handleStartTest}
      />
    </div>
  );
}
