import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import { Clock, CheckCircle2, Circle, ArrowRight, Code2, HelpCircle, AlertCircle } from 'lucide-react';

export default function CertificationDashboard({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');

  // Session state
  const sessionKey = `cert_session_${track.id}`;
  const [session, setSession] = useState(() => {
    const saved = sessionStorage.getItem(sessionKey);
    return saved ? JSON.parse(saved) : { startTime: Date.now(), answers: {} };
  });

  // Timer logic (60 mins countdown)
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(() => {
    const elapsedSeconds = Math.floor((Date.now() - (session.startTime || Date.now())) / 1000);
    const totalSeconds = (track.durationMinutes || 60) * 60;
    return Math.max(0, totalSeconds - elapsedSeconds);
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(session.answers || {}).length;

  const handleSolveQuestion = (questionId) => {
    navigate(`/certifications/${track.id}/question/${questionId}`);
  };

  const handleFinishTest = () => {
    // Grade test
    let score = 0;
    const totalQuestions = track.questions.length;
    
    track.questions.forEach(q => {
      const userAns = session.answers[q.id];
      if (q.type === 'mcq') {
        if (userAns === q.correctOptionIndex) {
          score += 1;
        }
      } else {
        // Coding questions: if attempted/submitted, give credit
        if (userAns && userAns.toString().trim().length > 10) {
          score += 1;
        }
      }
    });

    const percentage = Math.round((score / totalQuestions) * 100);
    const isPassed = percentage >= 50;

    const certResult = {
      id: `CERT-${Date.now().toString().slice(-6)}`,
      trackId: track.id,
      trackTitle: track.title,
      userName: session.candidateName || user?.name || 'Divya Dasari',
      scorePercentage: percentage,
      isPassed: isPassed,
      issueDate: new Date().toISOString().split('T')[0]
    };

    // Save certificate if passed
    if (isPassed) {
      const existingCerts = JSON.parse(localStorage.getItem('contest_certificates') || '[]');
      const newCert = {
        id: certResult.id,
        trackId: track.id,
        userName: certResult.userName,
        contestTitle: certResult.trackTitle,
        rank: `Certified (${percentage}%)`,
        scorePercentage: percentage,
        issueDate: certResult.issueDate
      };
      const filteredCerts = existingCerts.filter(c => c.trackId !== track.id && c.contestTitle !== track.title);
      localStorage.setItem('contest_certificates', JSON.stringify([newCert, ...filteredCerts]));

      const existingCompleted = JSON.parse(localStorage.getItem('skillhub_completed_certifications') || '[]');
      const filteredCompleted = existingCompleted.filter(c => c.trackId !== track.id && c.contestTitle !== track.title);
      localStorage.setItem('skillhub_completed_certifications', JSON.stringify([newCert, ...filteredCompleted]));
    }

    sessionStorage.setItem(`cert_result_${track.id}`, JSON.stringify(certResult));
    navigate(`/certifications/${track.id}/result`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-main)' }}>
      {/* Top Header Bar */}
      <header 
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'var(--bg-card)',
          color: 'var(--text-main)',
          borderBottom: '1px solid var(--border-color)',
          padding: '0.85rem 2rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#10b981' }}>
            SKILL<span style={{ color: 'var(--text-main)' }}>HUB</span> Assessment
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>| {track.title}</span>
        </div>

        {/* Answered counter & Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>
            Answered: <strong style={{ color: '#10b981' }}>{answeredCount}/{track.questions.length}</strong>
          </div>

          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              background: 'rgba(239, 68, 68, 0.2)', 
              color: '#f87171',
              padding: '0.4rem 0.9rem',
              borderRadius: '20px',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              border: '1px solid rgba(239, 68, 68, 0.4)'
            }}
          >
            <Clock size={16} />
            <span>{formatTime(timeLeftSeconds)} mins</span>
          </div>

          <button
            onClick={handleFinishTest}
            className="btn btn-primary"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              border: 'none',
              padding: '0.5rem 1.25rem',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '0.85rem'
            }}
          >
            Submit Assessment
          </button>
        </div>
      </header>

      {/* Content Area with Sidebar & Cards */}
      <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1.5rem', display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2rem' }}>
        
        {/* Sidebar Question Nav */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '16px', height: 'fit-content' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem', letterSpacing: '0.05em' }}>
            Question Navigator
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
            {track.questions.map((q, idx) => {
              const isAnswered = session.answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  onClick={() => handleSolveQuestion(q.id)}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: isAnswered ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-panel)',
                    color: isAnswered ? '#10b981' : 'var(--text-main)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.3rem',
                    transition: 'all 0.2s'
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Question</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{idx + 1}</span>
                  {isAnswered ? <CheckCircle2 size={16} color="#10b981" /> : <Circle size={16} color="var(--text-muted)" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Area: Question Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Question Dashboard</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{track.questions.length} Total Assessment Items</span>
          </div>

          {track.questions.map((q, idx) => {
            const isAnswered = session.answers[q.id] !== undefined;
            return (
              <div 
                key={q.id}
                className="glass-panel"
                style={{
                  padding: '1.75rem 2rem',
                  borderRadius: '16px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  background: 'var(--bg-panel)',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.04)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                  <div 
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: q.type === 'mcq' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      color: q.type === 'mcq' ? 'var(--color-primary)' : '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      flexShrink: 0
                    }}
                  >
                    {q.type === 'mcq' ? <HelpCircle size={22} /> : <Code2 size={22} />}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#10b981' }}>Question {idx + 1}</span>
                      <span className="pill pill-easy" style={{ fontSize: '0.75rem', padding: '0.1rem 0.5rem' }}>{q.tag}</span>
                      <span className="pill pill-easy" style={{ fontSize: '0.75rem', padding: '0.1rem 0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)' }}>{q.category}</span>
                    </div>

                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 0.4rem' }}>
                      {q.title}
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {isAnswered && (
                    <span style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <CheckCircle2 size={16} /> Answered
                    </span>
                  )}

                  <button
                    onClick={() => handleSolveQuestion(q.id)}
                    className="btn btn-primary"
                    style={{
                      background: isAnswered ? 'var(--bg-secondary-btn)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: isAnswered ? 'var(--text-main)' : '#ffffff',
                      border: 'none',
                      padding: '0.65rem 1.4rem',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    {isAnswered ? 'Edit Answer' : 'Solve'} <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
