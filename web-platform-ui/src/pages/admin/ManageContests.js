import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Calendar, Clock, BookOpen, X, AlertCircle } from 'lucide-react';
import { defaultContests } from '../user/ContestList';

export default function ManageContests() {
  const [contests, setContests] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [selectedProblemIds, setSelectedProblemIds] = useState([]);
  const [challengeType, setChallengeType] = useState('CODING'); // 'CODING' or 'MCQ'
  const [mcqList, setMcqList] = useState([
    {
      id: 1,
      question: 'Which data structure follows LIFO (Last In First Out)?',
      optionA: 'Queue',
      optionB: 'Stack',
      optionC: 'Array',
      optionD: 'Tree',
      correctAnswer: 'B'
    }
  ]);

  // Certification state
  const [activeTab, setActiveTab] = useState('contests'); // 'contests' or 'certifications'
  const [certificates, setCertificates] = useState(() => {
    const saved = localStorage.getItem('contest_certificates');
    return saved ? JSON.parse(saved) : [
      { id: 'CERT-2026-001', userName: 'Divya Dasari', contestTitle: 'Global Coding Challenge 2026', rank: '1st Place (Gold Medal)', issueDate: '2026-07-20' },
      { id: 'CERT-2026-002', userName: 'Radha', contestTitle: 'Algorithm Mastery Sprint', rank: '2nd Place (Silver Medal)', issueDate: '2026-07-22' }
    ];
  });
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certUserName, setCertUserName] = useState('');
  const [certContestTitle, setCertContestTitle] = useState('');
  const [certRank, setCertRank] = useState('1st Place (Gold Medal)');

  const handleIssueCertificate = (e) => {
    e.preventDefault();
    const newCert = {
      id: 'CERT-2026-00' + (certificates.length + 1),
      userName: certUserName,
      contestTitle: certContestTitle,
      rank: certRank,
      issueDate: new Date().toISOString().split('T')[0]
    };
    const updated = [newCert, ...certificates];
    setCertificates(updated);
    localStorage.setItem('contest_certificates', JSON.stringify(updated));
    setCertModalOpen(false);
    setCertUserName('');
    setCertContestTitle('');
  };

  const getLinkedChallengesLabel = (c) => {
    if (!c) return '0 Challenges';
    const mcqCount = c.mcqs ? c.mcqs.length : (c.mcqList ? c.mcqList.length : 0);
    const isMcqOnly = c.challengeType === 'MCQ';
    const isCodingOnly = c.challengeType === 'CODING';
    const hasCoding = !isMcqOnly && (Boolean(c.codingProblem) || (c.problems && c.problems.length > 0) || isCodingOnly);
    const codingCount = c.codingProblem ? 1 : (c.problems ? c.problems.length : (hasCoding ? 1 : 0));

    if (codingCount > 0 && mcqCount > 0) {
      return `${codingCount} Coding + ${mcqCount} MCQs`;
    } else if (mcqCount > 0) {
      return `${mcqCount} MCQ Question${mcqCount > 1 ? 's' : ''}`;
    } else if (codingCount > 0) {
      return `${codingCount} Coding Problem${codingCount > 1 ? 's' : ''}`;
    }
    return '1 Challenge';
  };

  useEffect(() => {
    fetchContests();
    fetchProblems();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      let apiContests = [];
      try {
        const res = await axios.get('http://localhost:8080/api/contests');
        apiContests = Array.isArray(res.data) ? res.data : [];
      } catch (e) {
        console.warn("Could not fetch contests from API");
      }

      const saved = JSON.parse(localStorage.getItem('admin_contests') || '[]');
      const map = new Map();

      // Always include all 6 default contests (3 Live, 2 Upcoming, 1 Past)
      defaultContests.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      // Merge saved admin contests
      saved.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      // Merge API contests
      apiContests.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      const loaded = Array.from(map.values());
      setContests(loaded);
      localStorage.setItem('admin_contests', JSON.stringify(loaded));
    } catch (err) {
      console.warn("Error loading contests in admin", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProblems = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/problems');
      setProblems(res.data || []);
    } catch (err) {
      console.error("Could not fetch problems:", err);
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    
    const now = new Date();
    const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
    const nowStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().substring(0, 16);
    const tomorrowStr = new Date(tomorrow.getTime() - (tomorrow.getTimezoneOffset() * 60000)).toISOString().substring(0, 16);

    setStartTime(nowStr);
    setEndTime(tomorrowStr);
    setChallengeType('CODING');
    setSelectedProblemIds([]);
    setMcqList([
      {
        id: 1,
        question: 'Which data structure follows LIFO (Last In First Out)?',
        optionA: 'Queue',
        optionB: 'Stack',
        optionC: 'Array',
        optionD: 'Tree',
        correctAnswer: 'B'
      }
    ]);
    setShowModal(true);
  };

  const handleOpenEdit = (contest) => {
    setEditingId(contest.id);
    setTitle(contest.title || '');
    setDescription(contest.description || '');
    setChallengeType(contest.challengeType || (contest.mcqs && contest.mcqs.length > 0 ? 'MCQ' : 'CODING'));
    
    if (contest.startTime) {
      setStartTime(contest.startTime.substring(0, 16));
    } else {
      setStartTime('');
    }
    if (contest.endTime) {
      setEndTime(contest.endTime.substring(0, 16));
    } else {
      setEndTime('');
    }
    
    const mappedIds = contest.problems ? contest.problems.map(p => p.id) : [];
    setSelectedProblemIds(mappedIds);
    setMcqList(contest.mcqs && contest.mcqs.length > 0 ? contest.mcqs : [
      {
        id: 1,
        question: 'Which data structure follows LIFO (Last In First Out)?',
        optionA: 'Queue',
        optionB: 'Stack',
        optionC: 'Array',
        optionD: 'Tree',
        correctAnswer: 'B'
      }
    ]);
    
    setShowModal(true);
  };

  const handleAddMcq = () => {
    setMcqList([
      ...mcqList,
      {
        id: Date.now() + Math.random(),
        question: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A'
      }
    ]);
  };

  const handleRemoveMcq = (id) => {
    if (mcqList.length <= 1) {
      alert("At least one MCQ question is required for an MCQ challenge.");
      return;
    }
    setMcqList(mcqList.filter(m => m.id !== id));
  };

  const handleUpdateMcq = (id, field, value) => {
    setMcqList(mcqList.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this contest challenge? This action cannot be undone.")) {
      const updated = contests.filter(c => String(c.id) !== String(id));
      setContests(updated);
      localStorage.setItem('admin_contests', JSON.stringify(updated));
      try {
        await axios.delete(`http://localhost:8080/api/contests/${id}`);
      } catch (err) {
        console.warn("Could not delete from backend API:", err);
      }
    }
  };

  const handleToggleProblem = (id) => {
    if (selectedProblemIds.includes(id)) {
      setSelectedProblemIds(selectedProblemIds.filter(pid => pid !== id));
    } else {
      setSelectedProblemIds([...selectedProblemIds, id]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !startTime || !endTime) {
      alert("Please fill in all required contest fields (Title, Description, Start Time, End Time).");
      return;
    }

    const startD = new Date(startTime);
    const endD = new Date(endTime);
    if (startD >= endD) {
      alert("Error: Start time must be scheduled before the end time.");
      return;
    }

    const mappedProblems = problems.filter(p => selectedProblemIds.includes(p.id));
    
    const formattedStart = startTime.length === 16 ? startTime + ":00" : startTime;
    const formattedEnd = endTime.length === 16 ? endTime + ":00" : endTime;

    const payload = {
      id: editingId || Date.now(),
      title,
      description,
      challengeType,
      startTime: formattedStart,
      endTime: formattedEnd,
      problems: mappedProblems,
      mcqs: mcqList
    };

    try {
      const backendPayload = {
        title,
        description,
        startTime: formattedStart,
        endTime: formattedEnd,
        problems: challengeType === 'CODING' ? mappedProblems : []
      };

      if (editingId) {
        const apiRes = await axios.put(`http://localhost:8080/api/contests/${editingId}`, backendPayload);
        if (apiRes.data && apiRes.data.id) {
          payload.id = apiRes.data.id;
        }
      } else {
        const apiRes = await axios.post('http://localhost:8080/api/contests', backendPayload);
        if (apiRes.data && apiRes.data.id) {
          payload.id = apiRes.data.id;
        }
      }
    } catch (err) {
      console.warn("Could not save to backend API, saved locally:", err);
    }

    let updatedList = [];
    if (editingId) {
      updatedList = contests.map(c => c.id === editingId ? { ...c, ...payload } : c);
    } else {
      updatedList = [payload, ...contests];
    }
    setContests(updatedList);
    localStorage.setItem('admin_contests', JSON.stringify(updatedList));

    setShowModal(false);
    alert(editingId ? "Contest updated successfully!" : "Contest created and scheduled successfully!");
  };

  const getStatusLabel = (contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (now < start) {
      return <span className="pill pill-easy">Upcoming</span>;
    } else if (now >= start && now <= end) {
      return <span className="pill pill-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>🔴 Live</span>;
    } else {
      return <span className="pill pill-hard">Ended</span>;
    }
  };

  return (
    <div className="page-container fade-in" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ⚙️ Contest & Certification Management
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Schedule competitive matchups, manage problem links, and issue contest certifications.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            type="button"
            onClick={handleOpenCreate} 
            className="btn btn-primary" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
          >
            <Plus size={16} /> Create Contest
          </button>
          <button 
            type="button"
            onClick={() => setCertModalOpen(true)} 
            className="btn btn-secondary" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
          >
            <Plus size={16} /> Issue Certificate
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('contests')}
          style={{
            background: activeTab === 'contests' ? 'var(--bg-secondary-btn)' : 'transparent',
            border: 'none',
            color: activeTab === 'contests' ? 'var(--text-main)' : 'var(--text-muted)',
            fontWeight: 600,
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          📅 Contests
        </button>
        <button
          onClick={() => setActiveTab('certifications')}
          style={{
            background: activeTab === 'certifications' ? 'var(--bg-secondary-btn)' : 'transparent',
            border: 'none',
            color: activeTab === 'certifications' ? 'var(--text-main)' : 'var(--text-muted)',
            fontWeight: 600,
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          🎓 Certifications
        </button>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {activeTab === 'certifications' ? (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>Issued Contest Certificates</h3>
          <div className="table-container">
            <table className="custom-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Participant Name</th>
                  <th>Contest Title</th>
                  <th>Achievement / Rank</th>
                  <th>Issue Date</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td style={{ fontWeight: 600, color: '#f59e0b' }}>{cert.id}</td>
                    <td style={{ fontWeight: 600 }}>{cert.userName}</td>
                    <td>{cert.contestTitle}</td>
                    <td><span className="pill pill-easy">{cert.rank}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{cert.issueDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loader" style={{ margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-muted)' }}>Fetching contests list...</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ overflowX: 'auto', padding: '0.5rem' }}>
          {contests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No contests found. Click "Create Contest" to schedule your first match!
            </div>
          ) : (
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>Contest Title</th>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>Start Time</th>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>End Time</th>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>Linked Problems</th>
                  <th style={{ textAlign: 'right', padding: '1rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contests.map((contest) => (
                  <tr key={contest.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{contest.title}</td>
                    <td style={{ padding: '1rem' }}>{getStatusLabel(contest)}</td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                      {new Date(contest.startTime).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                      {new Date(contest.endTime).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className="pill pill-easy" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--text-accent)', fontWeight: 700 }}>
                        {getLinkedChallengesLabel(contest)}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => handleOpenEdit(contest)} 
                          className="btn btn-secondary btn-sm" 
                          style={{ padding: '0.4rem 0.6rem' }}
                          title="Edit Contest"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(contest.id)} 
                          className="btn btn-secondary btn-sm" 
                          style={{ padding: '0.4rem 0.6rem', color: 'var(--color-danger)' }}
                          title="Delete Contest"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CREATE / EDIT CONTEST MODAL */}
      {showModal && (
        <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel modal-content" style={{ width: '100%', maxWidth: '600px', padding: '2rem', position: 'relative', color: 'var(--text-main)' }}>
            <button 
              onClick={() => setShowModal(false)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🏆 {editingId ? 'Edit Contest Challenge' : 'Schedule New Contest'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Contest Title *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g. Weekly Coding Challenge #4"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea 
                  className="form-input" 
                  style={{ height: '80px', resize: 'vertical' }}
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Provide details about the test duration, score prizes, and topic constraints..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} /> Start Time *
                  </label>
                  <input 
                    type="datetime-local" 
                    className="form-input" 
                    value={startTime} 
                    onChange={(e) => setStartTime(e.target.value)} 
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={14} /> End Time *
                  </label>
                  <input 
                    type="datetime-local" 
                    className="form-input" 
                    value={endTime} 
                    onChange={(e) => setEndTime(e.target.value)} 
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ marginBottom: '0.5rem' }}>Challenge Type *</label>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setChallengeType('CODING')}
                    className={`btn ${challengeType === 'CODING' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.9rem' }}
                  >
                    💻 Coding Challenges
                  </button>
                  <button
                    type="button"
                    onClick={() => setChallengeType('MCQ')}
                    className={`btn ${challengeType === 'MCQ' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.9rem' }}
                  >
                    📝 MCQs (Multiple Choice)
                  </button>
                </div>
              </div>

              {challengeType === 'CODING' ? (
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    <BookOpen size={14} /> Associated Coding Problems (Select challenges to link)
                  </label>
                  <div style={{ maxHeight: '160px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.5rem', background: 'rgba(0,0,0,0.1)' }}>
                    {problems.length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '0.5rem' }}>No coding problems available. Create problems first.</div>
                    ) : (
                      problems.map(prob => (
                        <label 
                          key={prob.id} 
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.5rem', borderRadius: '4px', cursor: 'pointer', transition: 'background 0.2s' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <input 
                            type="checkbox" 
                            checked={selectedProblemIds.includes(prob.id)} 
                            onChange={() => handleToggleProblem(prob.id)} 
                          />
                          <span className={`pill pill-${prob.difficulty?.toLowerCase() || 'easy'}`} style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem' }}>{prob.difficulty}</span>
                          <span style={{ fontSize: '0.9rem' }}>{prob.title}</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <label className="form-label" style={{ margin: 0 }}>
                      📝 MCQ Questions List ({mcqList.length})
                    </label>
                    <button
                      type="button"
                      onClick={handleAddMcq}
                      className="btn btn-secondary btn-sm"
                      style={{ gap: '0.3rem', fontSize: '0.8rem' }}
                    >
                      <Plus size={14} /> Add Another MCQ
                    </button>
                  </div>

                  <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.25rem' }}>
                    {mcqList.map((mcq, idx) => (
                      <div 
                        key={mcq.id} 
                        style={{
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          padding: '1rem',
                          background: 'rgba(0,0,0,0.15)',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-accent)' }}>
                            Question #{idx + 1}
                          </span>
                          {mcqList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMcq(mcq.id)}
                              style={{ background: 'transparent', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                              title="Remove Question"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          className="form-input"
                          placeholder="Enter question text..."
                          value={mcq.question}
                          onChange={(e) => handleUpdateMcq(mcq.id, 'question', e.target.value)}
                          style={{ marginBottom: '0.75rem' }}
                          required
                        />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Option A"
                            value={mcq.optionA}
                            onChange={(e) => handleUpdateMcq(mcq.id, 'optionA', e.target.value)}
                            required
                          />
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Option B"
                            value={mcq.optionB}
                            onChange={(e) => handleUpdateMcq(mcq.id, 'optionB', e.target.value)}
                            required
                          />
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Option C"
                            value={mcq.optionC}
                            onChange={(e) => handleUpdateMcq(mcq.id, 'optionC', e.target.value)}
                            required
                          />
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Option D"
                            value={mcq.optionD}
                            onChange={(e) => handleUpdateMcq(mcq.id, 'optionD', e.target.value)}
                            required
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Correct Answer:</label>
                          <select
                            className="form-input"
                            style={{ width: '100px', padding: '0.3rem 0.5rem' }}
                            value={mcq.correctAnswer}
                            onChange={(e) => handleUpdateMcq(mcq.id, 'correctAnswer', e.target.value)}
                          >
                            <option value="A">Option A</option>
                            <option value="B">Option B</option>
                            <option value="C">Option C</option>
                            <option value="D">Option D</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Create Contest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Certificate Modal */}
      {certModalOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content" style={{ maxWidth: '500px', width: '100%' }}>
            <button className="modal-close" onClick={() => setCertModalOpen(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🎓 Issue Contest Certificate
            </h2>
            <form onSubmit={handleIssueCertificate}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Participant Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Divya Dasari"
                  value={certUserName}
                  onChange={(e) => setCertUserName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Contest Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Global Coding Challenge 2026"
                  value={certContestTitle}
                  onChange={(e) => setCertContestTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Achievement / Rank *</label>
                <select
                  className="form-select"
                  value={certRank}
                  onChange={(e) => setCertRank(e.target.value)}
                >
                  <option value="1st Place (Gold Medal)">1st Place (Gold Medal)</option>
                  <option value="2nd Place (Silver Medal)">2nd Place (Silver Medal)</option>
                  <option value="3rd Place (Bronze Medal)">3rd Place (Bronze Medal)</option>
                  <option value="Top 10 Finisher">Top 10 Finisher</option>
                  <option value="Contest Participant">Contest Participant</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setCertModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                  Issue Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
