import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import { Award, CheckCircle2, ArrowLeft, Printer } from 'lucide-react';

export default function CertificateViewer({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');

  const resultData = JSON.parse(sessionStorage.getItem(`cert_result_${track.id}`) || '{}');
  const candidateName = resultData.userName || user?.name || 'Divya Dasari';
  const isPassed = resultData.isPassed !== undefined ? resultData.isPassed : true;
  const score = resultData.scorePercentage !== undefined ? resultData.scorePercentage : 100;
  const certId = resultData.id || `CERT-${Date.now().toString().slice(-6)}`;
  const issueDate = resultData.issueDate || new Date().toISOString().split('T')[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-container fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '950px', margin: '0 auto' }}>
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #0f172a !important;
          }
          header, nav, .navbar, .no-print, button, footer, .sidebar {
            display: none !important;
          }
          .page-container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          .printable-certificate-card {
            box-shadow: none !important;
            border: 8px double #10b981 !important;
            margin: 0 auto !important;
            padding: 3.5rem 3rem !important;
            width: 100% !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .green-tick-seal, .green-tick-seal svg, .green-tick-seal path, .green-tick-seal circle {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      
      {/* Top Banner (Hidden when printing) */}
      <div className="no-print" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <button
          onClick={() => navigate('/certifications')}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <ArrowLeft size={16} /> Return to Certifications
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handlePrint}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Printer size={16} /> Print / Save PDF
          </button>
        </div>
      </div>

      {isPassed ? (
        /* Certificate Frame */
        <div 
          className="glass-panel printable-certificate-card"
          style={{
            padding: '3.5rem 3rem',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            color: '#0f172a',
            border: '8px double #10b981',
            boxShadow: '0 25px 60px -15px rgba(0,0,0,0.15)',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Watermark / Seal background */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: 0.03,
            pointerEvents: 'none'
          }}>
            <Award size={400} color="#10b981" />
          </div>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
              <Award size={24} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.03em', color: '#0f172a' }}>
              SKILL<span style={{ color: '#10b981' }}>HUB</span> CERTIFICATION
            </span>
          </div>

          <h4 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#64748b', marginBottom: '2rem' }}>
            Certificate of Accomplishment
          </h4>

          <p style={{ fontSize: '1.1rem', color: '#475569', fontStyle: 'italic', marginBottom: '0.5rem' }}>
            This is to officially certify that
          </p>

          <h1 style={{ fontSize: '2.75rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.02em', margin: '0.5rem 0 1.5rem', fontFamily: 'Georgia, serif' }}>
            {candidateName}
          </h1>

          <p style={{ fontSize: '1.1rem', color: '#475569', maxWidth: '650px', margin: '0 auto 2rem', lineHeight: '1.6' }}>
            has successfully passed the rigorous 60-minute skill assessment for <strong>{track.title}</strong> with a score of <strong>{score}%</strong>.
          </p>

          {/* Badge & Signature Seals */}
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '2rem', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Credential ID</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>{certId}</div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Issue Date: {issueDate}</span>
            </div>

            {/* Green Tick Verified Badge */}
            <div 
              className="green-tick-seal"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justify: 'center',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact'
              }}
            >
              <svg width="76" height="76" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                <circle cx="50" cy="50" r="44" stroke="#10b981" strokeWidth="6.5" fill="#ffffff" />
                <path d="M28 52 L43 67 L73 34" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Verified By</span>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>SkillHub Certification Board</div>
              <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>Online Verification Active</span>
            </div>
          </div>
        </div>
      ) : (
        /* Failed Assessment View */
        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '20px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-danger)', marginBottom: '1rem' }}>
            Assessment Not Cleared
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '2rem' }}>
            You scored {score}%. A minimum score of 50% is required to earn the {track.title} certificate.
          </p>
          <button
            onClick={() => navigate(`/certifications/${track.id}/start`)}
            className="btn btn-primary"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', padding: '0.75rem 1.75rem', fontWeight: 700 }}
          >
            Retake Assessment
          </button>
        </div>
      )}
    </div>
  );
}
