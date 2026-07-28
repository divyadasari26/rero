import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, GraduationCap, Code, Trophy, CheckCircle, Edit, Save, X, Award } from 'lucide-react';

export default function Profile({ user, onUserUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [skills, setSkills] = useState(user?.skills || '');
  
  const [rank, setRank] = useState(1);
  const [solvedCount, setSolvedCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Reset inputs when user changes
    if (user) {
      setName(user.name || '');
      setCollege(user.college || '');
      setSkills(user.skills || '');
    }

    // Determine current rank and dynamic solvedCount from user submissions
    const loadProfileMetrics = async () => {
      if (!user) return;
      try {
        let platformUsers = [];
        try {
          const res = await axios.get('http://localhost:8080/api/users/leaderboard');
          platformUsers = Array.isArray(res.data) ? res.data : [];
        } catch (err) {
          console.warn("Could not load ranking estimation from API, loading local users");
        }

        if (platformUsers.length === 0) {
          platformUsers = JSON.parse(localStorage.getItem('platform_users') || '[]');
        }
        if (platformUsers.length === 0) {
          platformUsers = JSON.parse(localStorage.getItem('admin_users') || '[]');
        }

        const isFalseUser = (email) => {
          if (!email) return true;
          const e = email.toLowerCase();
          return e.includes('@tech.edu') || e.includes('@stanford.edu') || e.includes('@iit.ac.in') || e === 'admin@platform.com';
        };

        platformUsers = platformUsers.filter(u => u && u.email && !isFalseUser(u.email));
        platformUsers.sort((a, b) => (b.score || 0) - (a.score || 0) || (b.solvedCount || 0) - (a.solvedCount || 0) || ((a.id || 0) - (b.id || 0)));

        const idx = platformUsers.findIndex(u => (user.id && u.id === user.id) || (u.email && user.email && u.email.toLowerCase() === user.email.toLowerCase()));
        if (idx !== -1) {
          setRank(idx + 1);
        }
      } catch (err) {
        console.warn("Could not load ranking estimation for profile:", err);
      }

      // Calculate exact unique solvedCount
      let submissions = [];
      try {
        const subRes = await axios.get(`http://localhost:8080/api/submissions/user/${user.id}`);
        submissions = Array.isArray(subRes.data) ? subRes.data : [];
      } catch (e) {
        submissions = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      }

      const localSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      const allSubsMap = new Map();
      [...submissions, ...localSubs].forEach(s => {
        if (s && s.id) allSubsMap.set(s.id, s);
      });
      submissions = Array.from(allSubsMap.values());

      const currentUserId = user?.id;
      const currentUserEmail = (user?.email || '').toLowerCase();
      const currentUserName = (user?.name || '').toLowerCase();

      const userSpecificSubs = submissions.filter(s => {
        if (!s) return false;
        const sId = s.userId || s.user?.id;
        const sEmail = (s.userEmail || s.user?.email || '').toLowerCase();
        const sName = (s.userName || s.user?.name || '').toLowerCase();

        if (currentUserId && sId && String(currentUserId) === String(sId)) return true;
        if (currentUserEmail && sEmail && currentUserEmail === sEmail) return true;
        if (currentUserName && sName && (sName.includes(currentUserName) || currentUserName.includes(sName))) return true;
        return false;
      });

      const solvedSet = new Set();
      userSpecificSubs.forEach(sub => {
        const statusUpper = (sub.status || '').toUpperCase();
        if (statusUpper === 'ACCEPTED') {
          const pId = sub.problem?.id || sub.problemId || sub.problemName;
          if (pId) solvedSet.add(pId);
        }
      });

      setSolvedCount(solvedSet.size);
    };
    loadProfileMetrics();
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        ...user,
        name,
        college,
        skills
      };

      // Call profile update API
      const response = await axios.put(`http://localhost:8080/api/users/${user.id}`, payload);
      
      if (response.data) {
        const updated = response.data;
        localStorage.setItem('user', JSON.stringify(updated));
        onUserUpdate(updated);
        setIsEditing(false);
      }
    } catch (err) {
      console.warn("API update failed, updating local state mock session...", err);
      // Simulate success offline
      const updated = {
        ...user,
        name,
        college,
        skills
      };
      localStorage.setItem('user', JSON.stringify(updated));
      onUserUpdate(updated);
      setIsEditing(false);
    } finally {
      setLoading(false);
    }
  };

  const skillList = skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];

  return (
    <div className="page-container fade-in">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>User Profile</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your personal details, college affiliation, and coding skills.</p>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1.2fr 2fr' }}>
        {/* Left Column: Avatar & Quick Info */}
        <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)',
            border: '4px solid rgba(99, 102, 241, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)',
            fontSize: '3.5rem',
            fontWeight: 700,
            marginBottom: '1.5rem',
            position: 'relative'
          }}>
            {name ? name.charAt(0).toUpperCase() : 'U'}
            <div style={{
              position: 'absolute',
              bottom: '0',
              right: '0',
              background: 'var(--color-primary)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              border: '2px solid var(--bg-main)'
            }}>
              <Award size={16} />
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>{name}</h2>
          <span className="pill pill-easy" style={{ marginBottom: '1.5rem' }}>Coder</span>

          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <Trophy size={20} color="var(--color-warning)" style={{ marginBottom: '0.25rem' }} />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Global Rank</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{rank === 1 ? '🥇 1' : rank === 2 ? '🥈 2' : rank === 3 ? '🥉 3' : rank}</div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <CheckCircle size={20} color="var(--color-success)" style={{ marginBottom: '0.25rem' }} />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Solved</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{solvedCount}</div>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Bio & Edit Mode */}
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Personal Information</h3>
            
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
                <Edit size={14} /> Edit Profile
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={handleSave} 
                  disabled={loading} 
                  className="btn btn-primary btn-sm" 
                  style={{ gap: '0.4rem', background: 'linear-gradient(135deg, #10b981, #059669)' }}
                >
                  <Save size={14} /> {loading ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => setIsEditing(false)} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
                  <X size={14} /> Cancel
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Full Name */}
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={14} /> Full Name
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                />
              ) : (
                <p style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-main)' }}>{name}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={14} /> Email Address
              </label>
              <p style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>{user?.email || 'N/A'}</p>
            </div>

            {/* College */}
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <GraduationCap size={14} /> College / University
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-input" 
                  value={college} 
                  onChange={(e) => setCollege(e.target.value)} 
                />
              ) : (
                <p style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-main)' }}>{college || 'No college listed yet'}</p>
              )}
            </div>

            {/* Skills */}
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={14} /> Coding Skills
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Java, React, C++"
                  value={skills} 
                  onChange={(e) => setSkills(e.target.value)} 
                />
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {skillList.length === 0 ? (
                    <span style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No skills listed yet</span>
                  ) : (
                    skillList.map((skill, idx) => (
                      <span 
                        key={idx}
                        style={{
                          background: 'rgba(99, 102, 241, 0.1)',
                          border: '1px solid rgba(99, 102, 241, 0.2)',
                          color: 'var(--text-accent)',
                          padding: '0.3rem 0.8rem',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          fontWeight: 500
                        }}
                      >
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
