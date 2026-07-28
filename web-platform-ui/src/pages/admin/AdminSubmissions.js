import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { Eye, X, Calendar, Clock, Database, User, Code2 } from 'lucide-react';

const getStatusPillClass = (status) => {
  if (!status) return 'pill-pending';
  const s = status.toUpperCase();
  if (s === 'ACCEPTED' || s === 'SUCCESS') return 'pill-easy';
  if (s === 'PENDING') return 'pill-pending';
  if (s === 'WRONG_ANSWER' || s === 'REJECTED') return 'pill-hard';
  return 'pill-error';
};

const formatStatusText = (status) => {
  if (!status) return 'Pending';
  const s = status.toUpperCase();
  if (s === 'ACCEPTED') return 'Accepted';
  if (s === 'WRONG_ANSWER') return 'Wrong Answer';
  if (s === 'TIME_LIMIT_EXCEEDED') return 'Time Limit Exceeded';
  if (s === 'MEMORY_LIMIT_EXCEEDED') return 'Memory Limit Exceeded';
  if (s === 'RUNTIME_ERROR') return 'Runtime Error';
  if (s === 'COMPILATION_ERROR') return 'Compilation Error';
  return status;
};

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      const localSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      let apiSubs = [];
      try {
        const token = localStorage.getItem('token');
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const response = await axios.get('http://localhost:8080/api/submissions', authConfig);
        apiSubs = Array.isArray(response.data) ? response.data : [];
      } catch (err) {
        console.warn("Could not fetch global submissions log from backend", err);
      }

      const map = new Map();
      [...localSubs, ...apiSubs].forEach(item => {
        const key = item.id || item.submissionTime || item.createdAt;
        if (key && key !== 102 && key !== 2 && key !== 1002 && !map.has(key)) {
          map.set(key, item);
        }
      });

      let combined = Array.from(map.values()).filter(s => s.id !== 102 && s.id !== 2 && s.id !== 1002);
      setSubmissions(combined);
      setLoading(false);
    };
    fetchSubmissions();
  }, []);

  const handleOpenCode = (sub) => {
    setSelectedSub(sub);
    setModalOpen(true);
  };

  const handleCloseCode = () => {
    setSelectedSub(null);
    setModalOpen(false);
  };

  const getLanguageMode = (lang) => {
    if (!lang) return 'java';
    const lower = lang.toLowerCase();
    if (lower === 'cpp') return 'cpp';
    return lower;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading global submissions log...</p>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Global Submission History</h1>
        <p style={{ color: 'var(--text-muted)' }}>Monitor execution and review code solutions submitted by all platform users.</p>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {submissions.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No solutions submitted yet.</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Submission ID</th>
                  <th>User</th>
                  <th>Problem Name</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Runtime</th>
                  <th>Memory</th>
                  <th>Submitted At</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub, index) => (
                  <tr key={sub.id || index}>
                    <td style={{ color: 'var(--text-muted)' }}>#{sub.id}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>{sub.userName || sub.user?.name || 'Divya Dasari'}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub.user?.email || 'divya@gmail.com'}</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{sub.problemName || sub.problem?.title}</td>
                    <td>
                      <span style={{
                        background: 'rgba(255,255,255,0.03)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontFamily: 'var(--font-mono)'
                      }}>{sub.language}</span>
                    </td>
                    <td>
                      <span className={`pill ${getStatusPillClass(sub.status)}`}>
                        {formatStatusText(sub.status)}
                      </span>
                    </td>
                    <td>{sub.runtime || 'N/A'}</td>
                    <td>{sub.memory || 'N/A'}</td>
                    <td>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {new Date(sub.submissionTime).toLocaleString()}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => handleOpenCode(sub)}
                        className="btn btn-secondary btn-sm"
                        style={{ gap: '0.25rem' }}
                      >
                        <Eye size={12} /> Inspect Code
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Code Inspector Modal */}
      {modalOpen && selectedSub && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '800px', width: '100%' }}>
            <button className="modal-close" onClick={handleCloseCode}>
              <X size={20} />
            </button>
            
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Code2 size={20} color="var(--color-primary)" /> Code Solution Review
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)' }}><User size={12} style={{ marginRight: '4px' }} /> User: <strong>{selectedSub.user?.name}</strong></p>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Email: {selectedSub.user?.email}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)' }}>Problem: <strong>{selectedSub.problemName || selectedSub.problem?.title}</strong></p>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Status: <span className={`pill ${getStatusPillClass(selectedSub.status)}`} style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}>{formatStatusText(selectedSub.status)}</span></p>
              </div>
            </div>

            <div style={{ height: '350px', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
              <Editor
                height="100%"
                language={getLanguageMode(selectedSub.language)}
                value={selectedSub.code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono',
                  automaticLayout: true
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
