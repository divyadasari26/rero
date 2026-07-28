import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { Eye, X, Calendar, Clock, Database, ChevronLeft, ChevronRight } from 'lucide-react';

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

export default function Submissions({ user }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      const localSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      try {
        const response = await axios.get(`http://localhost:8080/api/submissions/user/${user.id}`);
        const apiSubs = Array.isArray(response.data) ? response.data : [];

        // Combine API submissions + local storage submissions
        const map = new Map();
        [...localSubs, ...apiSubs].forEach(item => {
          const key = item.id || item.submissionTime || item.createdAt;
          if (key && key !== 102 && key !== 2 && key !== 1002 && !map.has(key)) {
            map.set(key, item);
          }
        });

        const combined = Array.from(map.values()).filter(s => s.id !== 102 && s.id !== 2 && s.id !== 1002);
        const userSpecific = combined.filter(s => {
          if (!s) return false;
          const sId = s.userId || s.user?.id;
          const sEmail = (s.userEmail || s.user?.email || '').toLowerCase();
          const sName = (s.userName || s.user?.name || '').toLowerCase();

          const uId = user?.id;
          const uEmail = (user?.email || '').toLowerCase();
          const uName = (user?.name || '').toLowerCase();

          if (uId && sId && String(uId) === String(sId)) return true;
          if (uEmail && sEmail && uEmail === sEmail) return true;
          if (uName && sName && (sName.includes(uName) || uName.includes(sName))) return true;
          return false;
        });
        setSubmissions(userSpecific);
      } catch (err) {
        console.warn("Could not load submissions from server, using local submissions store", err);
        const filteredLocal = localSubs.filter(s => {
          if (!s) return false;
          const sId = s.userId || s.user?.id;
          const sEmail = (s.userEmail || s.user?.email || '').toLowerCase();
          const sName = (s.userName || s.user?.name || '').toLowerCase();

          const uId = user?.id;
          const uEmail = (user?.email || '').toLowerCase();
          const uName = (user?.name || '').toLowerCase();

          if (uId && sId && String(uId) === String(sId)) return true;
          if (uEmail && sEmail && uEmail === sEmail) return true;
          if (uName && sName && (sName.includes(uName) || uName.includes(sName))) return true;
          return false;
        });
        setSubmissions(filteredLocal);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [user]);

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
        <p style={{ color: 'var(--text-muted)' }}>Loading submission history...</p>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>My Submissions</h1>
        <p style={{ color: 'var(--text-muted)' }}>Review your historical solution submissions and codes.</p>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {submissions.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>No code submissions found. Open a problem to start coding!</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Submission ID</th>
                  <th>Problem Name</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Runtime</th>
                  <th>Memory</th>
                  <th>Time Submitted</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub, index) => (
                  <tr key={sub.id || index}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 500 }}>#{sub.id}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{sub.problemName || sub.problem?.title}</span>
                    </td>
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
                        <Eye size={12} /> View Code
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Code Viewer Modal */}
      {modalOpen && selectedSub && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '800px', width: '100%' }}>
            <button className="modal-close" onClick={handleCloseCode}>
              <X size={20} />
            </button>
            
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
              Submission Code: {selectedSub.problemName || selectedSub.problem?.title}
            </h2>

            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem', flexWrap: 'wrap', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={14} /> {new Date(selectedSub.submissionTime).toLocaleString()}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={14} /> Runtime: {selectedSub.runtime || 'N/A'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Database size={14} /> Memory: {selectedSub.memory || 'N/A'}
              </span>
              <span className={`pill ${getStatusPillClass(selectedSub.status)}`}>
                {formatStatusText(selectedSub.status)}
              </span>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginBottom: '1rem'
            }}>
              <strong>Submission Summary:</strong> User solution code evaluated for <em>{selectedSub.problemName || selectedSub.problem?.title || 'Coding Problem'}</em> in {selectedSub.language || 'JAVA'} programming language. Final evaluation status: <strong style={{ color: selectedSub.status === 'Accepted' ? '#10b981' : '#ef4444' }}>{selectedSub.status || 'Accepted'}</strong>.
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
