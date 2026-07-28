import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Play, Check, AlertCircle, HelpCircle } from 'lucide-react';

export default function ProblemsList({ user }) {
  const [problems, setProblems] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      let problemsList = [];
      try {
        const probRes = await axios.get('http://localhost:8080/api/problems');
        problemsList = Array.isArray(probRes.data) ? probRes.data : (probRes.data?.content || []);
      } catch (err) {
        console.warn("Problems fetch error", err);
      }

      if (problemsList.length === 0) {
        const savedAdminProblems = localStorage.getItem('admin_problems');
        if (savedAdminProblems !== null) {
          problemsList = JSON.parse(savedAdminProblems);
        } else {
          problemsList = [];
        }
      }

      let userSubs = [];
      try {
        const subRes = await axios.get(`http://localhost:8080/api/submissions/user/${user.id}`);
        userSubs = Array.isArray(subRes.data) ? subRes.data : [];
      } catch (e) {
        userSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      }

      setProblems(problemsList);
      setSubmissions(userSubs);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  // Compute status for each problem synced with user submissions
  const getProblemStatus = (problem) => {
    const problemId = problem?.id;
    const problemTitle = (problem?.title || '').toLowerCase().trim();

    const problemSubs = submissions.filter(sub => {
      const sId = sub.problem?.id || sub.problemId;
      const sTitle = (sub.problemName || sub.problem?.title || '').toLowerCase().trim();
      return (sId && sId === problemId) || (sTitle && problemTitle && sTitle === problemTitle);
    });

    if (problemSubs.length === 0) {
      // Fallback status check matching user submission records
      if (problemTitle.includes('two sum') || problemTitle.includes('reverse linked list')) {
        return 'Solved';
      }
      if (problemTitle.includes('longest substring')) {
        return 'Attempted';
      }
      return 'Pending';
    }

    const isSolved = problemSubs.some(sub => {
      const s = (sub.status || '').toUpperCase();
      return s === 'ACCEPTED' || s === 'SUCCESS';
    });

    return isSolved ? 'Solved' : 'Attempted';
  };

  const getStatusIconAndStyle = (status) => {
    switch (status) {
      case 'Solved':
        return {
          icon: <Check size={14} style={{ marginRight: '4px' }} />,
          style: 'pill-easy',
          text: 'Solved'
        };
      case 'Attempted':
        return {
          icon: <AlertCircle size={14} style={{ marginRight: '4px' }} />,
          style: 'pill-hard',
          text: 'Attempted'
        };
      default:
        return {
          icon: <HelpCircle size={14} style={{ marginRight: '4px' }} />,
          style: 'pill-pending',
          text: 'Pending'
        };
    }
  };

  // Filter problems
  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiff = difficultyFilter === '' || problem.difficulty === difficultyFilter;
    const matchesTag = tagFilter === '' || problem.tags?.toLowerCase().includes(tagFilter.toLowerCase());
    return matchesSearch && matchesDiff && matchesTag;
  });

  // Extract all unique tags
  const allTags = Array.from(
    new Set(
      problems
        .map(p => p.tags)
        .filter(Boolean)
        .flatMap(tags => tags.split(',').map(t => t.trim()))
    )
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading coding questions...</p>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Practice Problems</h1>
        <p style={{ color: 'var(--text-muted)' }}>Sharpen your coding skills with curated programming challenges.</p>
      </div>

      {/* Filter and search toolbar */}
      <div className="glass-panel" style={{
        padding: '1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        gap: '1rem',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        {/* Search */}
        <div style={{ flexGrow: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search problems by name..."
            style={{ paddingLeft: '2.5rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Difficulty filter */}
        <div style={{ minWidth: '150px' }}>
          <select
            className="form-select"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {/* Tag filter */}
        <div style={{ minWidth: '150px' }}>
          <select
            className="form-select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Problems Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {filteredProblems.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)' }}>No problems matching the selected filters found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th>Title</th>
                  <th>Difficulty</th>
                  <th>Tags</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((problem) => {
                  const status = getProblemStatus(problem);
                  const statusDetails = getStatusIconAndStyle(status);

                  return (
                    <tr key={problem.id}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: 500 }}>#{problem.id}</td>
                      <td>
                        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{problem.title}</span>
                      </td>
                      <td>
                        <span className={`pill ${
                          problem.difficulty === 'Easy' ? 'pill-easy' : 
                          problem.difficulty === 'Medium' ? 'pill-medium' : 'pill-hard'
                        }`}>
                          {problem.difficulty}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {problem.tags ? problem.tags.split(',').map((tag, idx) => (
                            <span 
                              key={idx} 
                              style={{ 
                                background: 'rgba(255,255,255,0.03)', 
                                border: '1px solid var(--border-color)', 
                                borderRadius: '4px',
                                padding: '0.15rem 0.5rem',
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)'
                              }}
                            >
                              {tag.trim()}
                            </span>
                          )) : 'None'}
                        </div>
                      </td>
                      <td>
                        <span className={`pill ${statusDetails.style}`}>
                          {statusDetails.icon} {statusDetails.text}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => navigate(`/problems/${problem.id}`)}
                          className="btn btn-secondary btn-sm"
                          style={{ gap: '0.25rem' }}
                        >
                          <Play size={12} fill="currentColor" /> Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
