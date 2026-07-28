import React, { useState, useEffect } from 'react';
import { getAllTracks, CERTIFICATION_TRACKS } from '../certifications/tracksData';
import { Award, Plus, Search, Trash2, Eye, ShieldCheck, X, Edit2, Clock, FileText, Layers, CheckCircle2 } from 'lucide-react';

export default function ManageCertifications() {
  const [activeTab, setActiveTab] = useState('tracks'); // 'tracks' or 'issued'

  // 1. Certification Tracks State
  const [tracks, setTracks] = useState(() => {
    return getAllTracks();
  });

  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [editingTrackId, setEditingTrackId] = useState(null);
  const [trackTitle, setTrackTitle] = useState('');
  const [trackCategory, setTrackCategory] = useState('Full Stack & Web Engineering');
  const [trackLevel, setTrackLevel] = useState('Intermediate');
  const [trackDuration, setTrackDuration] = useState(60);
  const [trackSkills, setTrackSkills] = useState('React, JavaScript, CSS');
  const [trackDescription, setTrackDescription] = useState('');

  // 2. Issued Certificates State
  const [certificates, setCertificates] = useState(() => {
    const saved = localStorage.getItem('contest_certificates');
    return saved ? JSON.parse(saved) : [
      { id: 'CERT-2026-001', userName: 'Divya Dasari', contestTitle: 'Global Coding Challenge 2026', rank: '1st Place (Gold Medal)', issueDate: '2026-07-20' },
      { id: 'CERT-2026-002', userName: 'Radha', contestTitle: 'Algorithm Mastery Sprint', rank: '2nd Place (Silver Medal)', issueDate: '2026-07-22' },
      { id: 'CERT-2026-003', userName: 'John Doe', contestTitle: 'Full-Stack Data Structures Cup', rank: '3rd Place (Bronze Medal)', issueDate: '2026-07-24' }
    ];
  });

  const [search, setSearch] = useState('');
  const [issuedModalOpen, setIssuedModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);

  // Issued form state
  const [userName, setUserName] = useState('');
  const [contestTitle, setContestTitle] = useState('');
  const [rank, setRank] = useState('1st Place (Gold Medal)');

  // Sync tracks to localStorage
  useEffect(() => {
    localStorage.setItem('custom_certification_tracks', JSON.stringify(tracks));
  }, [tracks]);

  // Sync certificates to localStorage
  useEffect(() => {
    localStorage.setItem('contest_certificates', JSON.stringify(certificates));
  }, [certificates]);

  // Handle Add/Edit Track
  const handleSaveTrack = (e) => {
    e.preventDefault();
    if (!trackTitle.trim()) return;

    const skillsArray = trackSkills.split(',').map(s => s.trim()).filter(Boolean);

    if (editingTrackId) {
      // Edit existing
      const updated = tracks.map(t => {
        if (t.id === editingTrackId) {
          return {
            ...t,
            title: trackTitle,
            category: trackCategory,
            level: trackLevel,
            durationMinutes: parseInt(trackDuration) || 60,
            skills: skillsArray,
            description: trackDescription
          };
        }
        return t;
      });
      setTracks(updated);
    } else {
      // Create new track
      const newTrackId = trackTitle.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const newTrack = {
        id: newTrackId,
        title: trackTitle,
        category: trackCategory,
        level: trackLevel,
        durationMinutes: parseInt(trackDuration) || 60,
        questionCount: 4,
        skills: skillsArray.length > 0 ? skillsArray : ['Core Principles', 'Problem Solving'],
        description: trackDescription || `Official ${trackTitle} certification program.`,
        sections: [
          { name: `${trackTitle} Core Concepts`, count: 2, type: 'Algorithmic Coding' },
          { name: `${trackTitle} MCQ Test`, count: 2, type: 'Multiple Choice' }
        ],
        questions: [
          {
            id: `${newTrackId}_q1`,
            title: `${trackTitle} Core Problem 1`,
            category: 'Core Coding',
            type: 'coding',
            tag: 'Coding',
            difficulty: trackLevel,
            description: `Write a program in ${trackTitle} to solve the specified problem requirements.`,
            starterCode: { javascript: '// Write solution here', python: '# Write python code here', java: '// Java Solution', c: '// C Solution', cpp: '// C++ Solution' },
            sampleInput: 'Sample Input 1',
            sampleOutput: 'Sample Output 1'
          },
          {
            id: `${newTrackId}_q2`,
            title: `${trackTitle} MCQ Question 1`,
            category: 'Theory & Syntax',
            type: 'mcq',
            tag: 'MCQ',
            difficulty: 'Easy',
            description: `Which of the following is a primary characteristic of ${trackTitle}?`,
            options: ['High Performance & Flexibility', 'Interpreted Only', 'No Standard Library', 'Deprecated'],
            correctOptionIndex: 0
          }
        ]
      };
      setTracks([newTrack, ...tracks]);
    }

    setTrackModalOpen(false);
    resetTrackForm();
  };

  const handleOpenEditTrack = (track) => {
    setEditingTrackId(track.id);
    setTrackTitle(track.title);
    setTrackCategory(track.category || 'Full Stack & Web Engineering');
    setTrackLevel(track.level || 'Intermediate');
    setTrackDuration(track.durationMinutes || 60);
    setTrackSkills(track.skills ? track.skills.join(', ') : '');
    setTrackDescription(track.description || '');
    setTrackModalOpen(true);
  };

  const handleDeleteTrack = (id) => {
    if (window.confirm("Are you sure you want to remove this certification program from the platform? Existing users will no longer see it in their catalog.")) {
      setTracks(tracks.filter(t => t.id !== id));
    }
  };

  const resetTrackForm = () => {
    setEditingTrackId(null);
    setTrackTitle('');
    setTrackCategory('Full Stack & Web Engineering');
    setTrackLevel('Intermediate');
    setTrackDuration(60);
    setTrackSkills('React, JavaScript, CSS');
    setTrackDescription('');
  };

  // Issued certificates handler
  const handleIssueCertificate = (e) => {
    e.preventDefault();
    if (!userName || !contestTitle) return;

    const newCert = {
      id: `CERT-2026-00${certificates.length + 1}`,
      userName,
      contestTitle,
      rank,
      issueDate: new Date().toISOString().split('T')[0]
    };

    const updated = [newCert, ...certificates];
    setCertificates(updated);
    setIssuedModalOpen(false);
    setUserName('');
    setContestTitle('');
  };

  const handleDeleteCertificate = (id) => {
    if (window.confirm("Are you sure you want to revoke/delete this certificate?")) {
      const updated = certificates.filter(c => c.id !== id);
      setCertificates(updated);
    }
  };

  const filteredTracks = tracks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCerts = certificates.filter(c =>
    c.userName?.toLowerCase().includes(search.toLowerCase()) ||
    c.contestTitle?.toLowerCase().includes(search.toLowerCase()) ||
    c.id?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container fade-in" style={{ padding: '1.5rem' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🎓 Platform Certification Management
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Create, customize, and manage programming language certifications (React, Python, Java, C, C++, etc.) and issued certificates.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {activeTab === 'tracks' ? (
            <button 
              onClick={() => { resetTrackForm(); setTrackModalOpen(true); }}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #10b981, #059669)' }}
            >
              <Plus size={16} /> Add Certification Track
            </button>
          ) : (
            <button 
              onClick={() => setIssuedModalOpen(true)}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
            >
              <Plus size={16} /> Issue Certificate
            </button>
          )}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('tracks')}
          style={{
            background: activeTab === 'tracks' ? 'var(--bg-secondary-btn)' : 'transparent',
            border: 'none',
            color: activeTab === 'tracks' ? 'var(--text-main)' : 'var(--text-muted)',
            fontWeight: 700,
            padding: '0.5rem 1.25rem',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Award size={18} color="#10b981" /> Programming Certification Tracks ({tracks.length})
        </button>

        <button
          onClick={() => setActiveTab('issued')}
          style={{
            background: activeTab === 'issued' ? 'var(--bg-secondary-btn)' : 'transparent',
            border: 'none',
            color: activeTab === 'issued' ? 'var(--text-main)' : 'var(--text-muted)',
            fontWeight: 700,
            padding: '0.5rem 1.25rem',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📜 Issued Certificates ({certificates.length})
        </button>
      </div>

      {/* Toolbar Search */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.75rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder={activeTab === 'tracks' ? "Search certification tracks by title or category..." : "Search certificates by recipient name or ID..."}
            style={{ paddingLeft: '2.5rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* TAB 1: CERTIFICATION TRACKS */}
      {activeTab === 'tracks' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.75rem' }}>
          {filteredTracks.map((track) => (
            <div 
              key={track.id}
              className="glass-panel"
              style={{
                padding: '1.75rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                background: 'var(--bg-panel)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="pill pill-easy" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700 }}>
                    {track.level || 'Intermediate'}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{track.category}</span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem', color: 'var(--text-main)' }}>
                  {track.title}
                </h3>

                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5', marginBottom: '1.25rem', minHeight: '50px' }}>
                  {track.description}
                </p>

                {/* Skills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
                  {track.skills && track.skills.map((skill, idx) => (
                    <span 
                      key={idx}
                      style={{
                        background: 'rgba(0,0,0,0.06)',
                        color: 'var(--text-main)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px dashed var(--border-color)', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>⏱️ {track.durationMinutes || 60} Minutes</span>
                  <span>📝 {track.questionCount || 4} Questions</span>
                </div>

                {/* Edit & Delete Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => handleOpenEditTrack(track)}
                    className="btn btn-secondary"
                    style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem' }}
                  >
                    <Edit2 size={15} /> Edit Track
                  </button>
                  <button
                    onClick={() => handleDeleteTrack(track.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.55rem 0.85rem' }}
                    title="Remove Track"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: ISSUED CONTEST CERTIFICATES */}
      {activeTab === 'issued' && (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          {filteredCerts.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No certificates found matching your query. Click "Issue Certificate" to grant a new certificate.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Certificate ID</th>
                    <th>Participant Name</th>
                    <th>Contest Title</th>
                    <th>Achievement / Rank</th>
                    <th>Issue Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCerts.map((cert) => (
                    <tr key={cert.id}>
                      <td style={{ fontWeight: 700, color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>{cert.id}</td>
                      <td style={{ fontWeight: 600 }}>{cert.userName}</td>
                      <td>{cert.contestTitle}</td>
                      <td>
                        <span className="pill pill-easy" style={{ border: '1px solid #f59e0b', color: '#f59e0b' }}>
                          {cert.rank}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cert.issueDate}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => { setSelectedCert(cert); setPreviewModalOpen(true); }} 
                            className="btn btn-secondary btn-sm"
                            style={{ gap: '0.25rem' }}
                          >
                            <Eye size={14} /> Preview
                          </button>
                          <button 
                            onClick={() => handleDeleteCertificate(cert.id)} 
                            className="btn btn-danger btn-sm"
                            style={{ padding: '0.4rem' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: ADD / EDIT CERTIFICATION TRACK */}
      {trackModalOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '580px', width: '100%', padding: '2rem' }}>
            <button className="modal-close" onClick={() => setTrackModalOpen(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🎓 {editingTrackId ? 'Edit Certification Track' : 'Create New Certification Track'}
            </h2>

            <form onSubmit={handleSaveTrack}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Track Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Frontend Developer (React) or Python Certification"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Difficulty Level *</label>
                  <select
                    className="form-select"
                    value={trackLevel}
                    onChange={(e) => setTrackLevel(e.target.value)}
                  >
                    <option value="Basic">Basic</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Duration (Minutes) *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={trackDuration}
                    onChange={(e) => setTrackDuration(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Tested Skills (Comma-Separated) *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. React, Hooks, State Management, CSS"
                  value={trackSkills}
                  onChange={(e) => setTrackSkills(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Track Description *</label>
                <textarea
                  className="form-input"
                  style={{ height: '80px', resize: 'vertical' }}
                  placeholder="Provide a brief summary of what this certification test evaluates..."
                  value={trackDescription}
                  onChange={(e) => setTrackDescription(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setTrackModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  {editingTrackId ? 'Save Track Changes' : 'Publish Certification Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ISSUE CONTEST CERTIFICATE */}
      {issuedModalOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '500px', width: '100%', padding: '2rem' }}>
            <button className="modal-close" onClick={() => setIssuedModalOpen(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              📜 Issue Contest Certificate
            </h2>
            <form onSubmit={handleIssueCertificate}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Participant Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Divya Dasari"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Contest Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Global Coding Challenge 2026"
                  value={contestTitle}
                  onChange={(e) => setContestTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Achievement / Rank *</label>
                <select
                  className="form-select"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                >
                  <option value="1st Place (Gold Medal)">1st Place (Gold Medal)</option>
                  <option value="2nd Place (Silver Medal)">2nd Place (Silver Medal)</option>
                  <option value="3rd Place (Bronze Medal)">3rd Place (Bronze Medal)</option>
                  <option value="Top 10 Finisher">Top 10 Finisher</option>
                  <option value="Contest Participant">Contest Participant</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIssuedModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                  Issue Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: PREVIEW ISSUED CERTIFICATE */}
      {previewModalOpen && selectedCert && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '850px', width: '100%', padding: '2rem' }}>
            <button className="modal-close" onClick={() => setPreviewModalOpen(false)}>
              <X size={20} />
            </button>

            {/* Exact Identical Certificate Card Design as User Dashboard */}
            <div 
              className="printable-certificate-card"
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
                {selectedCert.userName}
              </h1>

              <p style={{ fontSize: '1.1rem', color: '#475569', maxWidth: '650px', margin: '0 auto 2rem', lineHeight: '1.6' }}>
                has successfully achieved <strong>{selectedCert.rank || 'Certificate of Excellence'}</strong> in <strong>{selectedCert.contestTitle || 'Skill Assessment'}</strong>.
              </p>

              {/* Badge & Signature Seals */}
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '2rem', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Credential ID</span>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>{selectedCert.id}</div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Issue Date: {selectedCert.issueDate}</span>
                </div>

                {/* Green Tick Verified Badge SVG */}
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

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button onClick={() => window.print()} className="btn btn-secondary">Print / Save PDF</button>
              <button onClick={() => setPreviewModalOpen(false)} className="btn btn-primary">Done</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
