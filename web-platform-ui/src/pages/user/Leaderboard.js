import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Trophy, ChevronLeft, ChevronRight, Medal, Filter, ArrowUpDown, Calendar, Award } from 'lucide-react';

export default function Leaderboard({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('score');
  const [languageFilter, setLanguageFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        let userData = [];
        try {
          const response = await axios.get('http://localhost:8080/api/users/leaderboard');
          userData = Array.isArray(response.data) ? response.data : [];
        } catch (e) {
          console.warn("API leaderboard offline, loading local users");
        }

        const localUsers = JSON.parse(localStorage.getItem('platform_users') || '[]');
        const isFalseUser = (email) => {
          if (!email) return true;
          const e = email.toLowerCase();
          return e.includes('@tech.edu') || e.includes('@stanford.edu') || e.includes('@iit.ac.in') || e === 'admin@platform.com';
        };

        if (localUsers.length > 0) {
          const userMap = new Map();
          [...userData, ...localUsers].forEach(u => {
            if (u && (u.id || u.email) && !isFalseUser(u.email)) {
              const key = u.email ? u.email.toLowerCase() : String(u.id);
              const existing = userMap.get(key) || {};
              userMap.set(key, {
                ...existing,
                ...u,
                score: u.score !== undefined ? u.score : (existing.score || 0),
                solvedCount: u.solvedCount !== undefined ? u.solvedCount : (existing.solvedCount || 0)
              });
            }
          });
          userData = Array.from(userMap.values());
        }

        // Calculate exact score from accepted submissions log
        const allSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
        const userSolvedMap = new Map();
        const userScoreMap = new Map();

        allSubs.forEach(s => {
          if (!s) return;
          const statusUpper = (s.status || '').toUpperCase();
          if (statusUpper === 'ACCEPTED') {
            const uId = s.userId || s.user?.id;
            const uEmail = (s.userEmail || s.user?.email || '').toLowerCase();
            const uName = (s.userName || s.user?.name || '').toLowerCase();
            const pId = s.problem?.id || s.problemId || s.problemName;

            if (pId) {
              const keys = [uId ? String(uId) : null, uEmail || null, uName || null].filter(Boolean);
              keys.forEach(k => {
                if (!userSolvedMap.has(k)) {
                  userSolvedMap.set(k, new Set());
                  userScoreMap.set(k, 0);
                }
                const setObj = userSolvedMap.get(k);
                if (!setObj.has(pId)) {
                  setObj.add(pId);
                  const diff = s.problem?.difficulty || s.difficulty || 'Easy';
                  const pts = diff === 'Easy' ? 10 : diff === 'Medium' ? 20 : 30;
                  userScoreMap.set(k, (userScoreMap.get(k) || 0) + pts);
                }
              });
            }
          }
        });

        userData = userData.map(u => {
          const k1 = u.id ? String(u.id) : null;
          const k2 = (u.email || '').toLowerCase();
          const k3 = (u.name || '').toLowerCase();

          const solvedSet = (k1 && userSolvedMap.get(k1)) || (k2 && userSolvedMap.get(k2)) || (k3 && userSolvedMap.get(k3));
          const isUserAdmin = u.role === 'ADMIN' || k2 === 'admin@gmail.com';

          const calculatedSolved = solvedSet ? solvedSet.size : (u.solvedCount !== undefined && u.solvedCount > 0 ? u.solvedCount : 1);
          const calculatedScore = (k1 && userScoreMap.get(k1)) || (k2 && userScoreMap.get(k2)) || (k3 && userScoreMap.get(k3)) || (u.score !== undefined && u.score > 0 ? u.score : calculatedSolved * 10);

          return {
            ...u,
            solvedCount: isUserAdmin ? 0 : calculatedSolved,
            score: isUserAdmin ? 0 : calculatedScore
          };
        });

        // Sort leaderboard by score desc, solvedCount desc, id asc
        userData.sort((a, b) => (b.score || 0) - (a.score || 0) || (b.solvedCount || 0) - (a.solvedCount || 0) || ((a.id || 0) - (b.id || 0)));

        // Ensure active user score matches
        const activeUserObj = JSON.parse(localStorage.getItem('user') || '{}');
        if (activeUserObj && activeUserObj.email) {
          const lowerActive = activeUserObj.email.toLowerCase();
          const activeMatch = userData.find(u => u.email?.toLowerCase() === lowerActive);
          if (activeMatch) {
            activeUserObj.score = activeMatch.score;
            activeUserObj.solvedCount = activeMatch.solvedCount;
            localStorage.setItem('user', JSON.stringify(activeUserObj));
          }
        }

        setUsers(userData);
        localStorage.setItem('platform_users', JSON.stringify(userData));
      } catch (err) {
        console.warn("Could not fetch leaderboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [currentUser]);

  // Extract unique colleges dynamically
  const colleges = [...new Set(users.map(u => u.college).filter(Boolean))].sort();

  // Filter users based on search, language, college, and solved count
  const filteredUsers = users.filter(user => {
    const matchesSearch = !search || 
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.college?.toLowerCase().includes(search.toLowerCase());
    
    const matchesLanguage = !languageFilter || (
      user.skills && user.skills.toLowerCase().includes(languageFilter.toLowerCase())
    );

    const matchesCollege = !collegeFilter || user.college === collegeFilter;

    // Show ONLY members who have solved at least one problem when Problem Solved is selected
    const matchesSolved = sortBy !== 'solved' || (user.solvedCount || 0) > 0;
    
    return matchesSearch && matchesLanguage && matchesCollege && matchesSolved;
  });

  // Sort users based on selected measure
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortBy === 'solved') {
      return (b.solvedCount || 0) - (a.solvedCount || 0) || (b.score || 0) - (a.score || 0);
    }
    return (b.score || 0) - (a.score || 0);
  });

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(sortedUsers.length / usersPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Render rank medals
  const renderRankBadge = (rank) => {
    if (rank === 1) return <span style={{ fontWeight: 700, fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>🥇 1</span>;
    if (rank === 2) return <span style={{ fontWeight: 700, fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>🥈 2</span>;
    if (rank === 3) return <span style={{ fontWeight: 700, fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>🥉 3</span>;
    return <span style={{ fontWeight: 600 }}>{rank}</span>;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading leaderboard rankings...</p>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Trophy color="#f59e0b" size={28} /> Global Leaderboard
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Compete with coding minds globally. Solves increase your ranking score.</p>
      </div>

      {/* Toolbar - Search, Sort, Language & College Dropdowns */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ position: 'relative' }}>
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
            placeholder="Search coders by name or college..."
            style={{ paddingLeft: '2.5rem' }}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Sort by Measure
            </span>
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
            >
              <option value="score">All Members</option>
              <option value="solved">Problem Solved</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Filter by Language
            </span>
            <select
              className="form-select"
              value={languageFilter}
              onChange={(e) => { setLanguageFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="">All Languages</option>
              <option value="python">Python</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              College / University
            </span>
            <select
              className="form-select"
              value={collegeFilter}
              onChange={(e) => { setCollegeFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="">All Colleges</option>
              {colleges.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '100px' }}>Rank</th>
                <th>Username</th>
                <th>College / University</th>
                <th>Languages Solved</th>
                <th>Solved</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No coders found matching the selected criteria.
                  </td>
                </tr>
              ) : (
                currentUsers.map((user, index) => {
                  const rankNum = indexOfFirstUser + index + 1;
                  const isCurrentUser = user.id === currentUser?.id || user.email === currentUser?.email;

                  return (
                    <tr 
                      key={user.id || index}
                      style={{
                        background: isCurrentUser ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                        borderLeft: isCurrentUser ? '4px solid var(--color-primary)' : undefined
                      }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {renderRankBadge(rankNum)}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: isCurrentUser ? 'var(--color-primary)' : 'var(--text-main)' }}>
                          {user.name} {isCurrentUser && '(You)'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{user.college || 'N/A'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          {user.skills ? user.skills.split(',').map((skill, sIdx) => (
                            <span 
                              key={sIdx} 
                              style={{ 
                                fontSize: '0.7rem', 
                                background: 'rgba(255,255,255,0.05)', 
                                padding: '0.1rem 0.35rem', 
                                borderRadius: '4px',
                                color: 'var(--text-muted)' 
                              }}
                            >
                              {skill.trim()}
                            </span>
                          )) : 'N/A'}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{user.solvedCount || 0}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--color-info)' }}>{user.score || 0} pts</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        {totalPages > 1 && (
          <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing {indexOfFirstUser + 1}-{Math.min(indexOfLastUser, filteredUsers.length)} of {filteredUsers.length} coders
            </span>
            <div className="pagination" style={{ marginTop: 0 }}>
              <button 
                onClick={() => paginate(currentPage - 1)} 
                disabled={currentPage === 1}
                className="page-btn"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => paginate(i + 1)}
                  className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                onClick={() => paginate(currentPage + 1)} 
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
