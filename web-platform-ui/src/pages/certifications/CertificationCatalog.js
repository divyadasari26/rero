import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTracks } from './tracksData';
import { Award, Clock, FileText, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';

export default function CertificationCatalog({ user }) {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [completedMap, setCompletedMap] = useState({});

  useEffect(() => {
    const allTracks = getAllTracks();
    setTracks(allTracks);

    // Read completed certificates from local storage
    const skillhubCerts = JSON.parse(localStorage.getItem('skillhub_completed_certifications') || '[]');
    const contestCerts = JSON.parse(localStorage.getItem('contest_certificates') || '[]');

    const combined = [...skillhubCerts, ...contestCerts];
    const map = {};

    combined.forEach(cert => {
      // Find matching track
      const matchTrack = allTracks.find(t => 
        (cert.trackId && t.id === cert.trackId) || 
        (cert.contestTitle && (t.title.toLowerCase().includes(cert.contestTitle.toLowerCase()) || cert.contestTitle.toLowerCase().includes(t.id)))
      );

      if (matchTrack) {
        map[matchTrack.id] = cert;
      }
    });

    setCompletedMap(map);
  }, []);

  const completedCount = Object.keys(completedMap).length;

  return (
    <div className="page-container fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Top Welcome Banner */}
      <div 
        className="glass-panel"
        style={{
          padding: '3rem 2.5rem',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(99, 102, 241, 0.06) 100%)',
          border: '1px solid var(--border-color)',
          marginBottom: '3rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '2rem'
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700, fontSize: '0.8rem', marginBottom: '1rem' }}>
            <Award size={16} /> Official SkillHub Certification Portal
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
            Get Skill Certified
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '650px', lineHeight: '1.6', margin: 0 }}>
            Take standardized, timed assessments for Python, Java, C, C++, React, and JavaScript to prove your technical expertise and earn verified credentials.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '1.25rem 1.75rem', borderRadius: '16px', textAlign: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>{completedCount} / {tracks.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Earned Credentials</div>
          </div>
          <div className="glass-panel" style={{ padding: '1.25rem 1.75rem', borderRadius: '16px', textAlign: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary)' }}>60 Mins</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Timed Test</div>
          </div>
        </div>
      </div>

      {/* Grid of Certification Tracks */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        🎓 Available Certification Programs
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
        {tracks.map((track) => {
          const completedInfo = completedMap[track.id];
          const isCompleted = !!completedInfo;

          return (
            <div
              key={track.id}
              className="glass-panel"
              style={{
                padding: '2rem',
                borderRadius: '20px',
                border: isCompleted ? '2px solid #10b981' : '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                background: isCompleted ? 'linear-gradient(180deg, rgba(16, 185, 129, 0.05) 0%, var(--bg-card) 100%)' : 'var(--bg-card)',
                boxShadow: isCompleted ? '0 8px 25px rgba(16, 185, 129, 0.15)' : 'var(--shadow-md)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="pill pill-easy" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700 }}>
                    {track.level}
                  </span>

                  {isCompleted ? (
                    <span 
                      style={{ 
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                        color: '#ffffff', 
                        padding: '0.35rem 0.85rem', 
                        borderRadius: '20px', 
                        fontSize: '0.78rem', 
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        boxShadow: '0 2px 10px rgba(16, 185, 129, 0.3)'
                      }}
                    >
                      <CheckCircle2 size={14} /> Completed
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{track.category}</span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.75rem', lineHeight: '1.3' }}>
                  {track.title}
                </h3>

                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1.5rem', minHeight: '56px' }}>
                  {track.description}
                </p>

                {/* Skills Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}>
                  {track.skills && track.skills.slice(0, 3).map((skill, idx) => (
                    <span 
                      key={idx}
                      style={{
                        background: 'var(--bg-secondary-btn)',
                        color: 'var(--text-main)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '0.25rem 0.65rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                {/* Duration & Question count */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 0', borderTop: '1px dashed var(--border-color)', marginBottom: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={15} color="#10b981" /> {track.durationMinutes} Mins</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FileText size={15} color="#10b981" /> {track.questionCount || 4} Questions</span>
                </div>

                {/* Action Buttons */}
                {isCompleted ? (
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => navigate(`/certifications/${track.id}/result`)}
                      className="btn btn-primary"
                      style={{
                        flex: 1,
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: '#ffffff',
                        border: 'none',
                        padding: '0.75rem',
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
                        cursor: 'pointer'
                      }}
                    >
                      <Award size={16} /> View Certificate
                    </button>

                    <button
                      onClick={() => navigate(`/certifications/${track.id}`)}
                      title="Retake Assessment"
                      className="btn btn-secondary"
                      style={{
                        padding: '0.75rem',
                        borderRadius: '10px',
                        background: 'var(--bg-secondary-btn)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => navigate(`/certifications/${track.id}`)}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.8rem',
                      borderRadius: '10px',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
                      cursor: 'pointer'
                    }}
                  >
                    Get Certified <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
