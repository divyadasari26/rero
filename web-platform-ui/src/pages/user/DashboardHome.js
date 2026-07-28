import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { NavLink } from 'react-router-dom';
import { 
  Trophy, 
  CheckCircle, 
  Percent, 
  BookOpen, 
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  Flame,
  Calendar as CalendarIcon,
  Users
} from 'lucide-react';

import { defaultContests } from './ContestList';

export default function DashboardHome({ user }) {
  const [stats, setStats] = useState({
    totalProblems: 0,
    solvedProblems: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    rank: 1,
    accuracy: 0,
    currentStreak: 0
  });
  const [calendarGrid, setCalendarGrid] = useState([]);
  const [currentMonthName, setCurrentMonthName] = useState('');
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [topSolvers, setTopSolvers] = useState([]);
  const [activeContests, setActiveContests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch total published problems
        let problems = [];
        try {
          const probRes = await axios.get('http://localhost:8080/api/problems');
          problems = Array.isArray(probRes.data) ? probRes.data : (probRes.data?.content || []);
        } catch (e) {
          console.warn("Could not fetch problems count from backend");
        }

        if (problems.length === 0) {
          const savedAdminProblems = localStorage.getItem('admin_problems');
          if (savedAdminProblems !== null) {
            problems = JSON.parse(savedAdminProblems);
          } else {
            problems = [];
          }
        }
        const totalProblemsCount = problems.length;

        // Map problem IDs to difficulty
        const problemDifficultyMap = {};
        problems.forEach(p => {
          if (p.id) {
            problemDifficultyMap[p.id] = p.difficulty || 'Easy';
          }
        });

        // 2. Fetch user submissions and local solved dates
        let submissions = [];
        try {
          const subRes = await axios.get(`http://localhost:8080/api/submissions/user/${user.id}`);
          submissions = Array.isArray(subRes.data) ? subRes.data : [];
        } catch (e) {
          console.warn("Could not fetch user submissions from API, using local storage");
          submissions = JSON.parse(localStorage.getItem('user_submissions') || '[]');
        }

        // Merge local storage user submissions if available
        const localSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
        const allSubsMap = new Map();
        [...submissions, ...localSubs].forEach(s => {
          if (s && s.id) allSubsMap.set(s.id, s);
        });
        submissions = Array.from(allSubsMap.values());

        // Filter submissions for current user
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
          if (currentUserName && sName && currentUserName === sName) return true;
          return false;
        });

        // Load explicit solved dates for active user
        const storedSolvedDates = JSON.parse(localStorage.getItem(`solved_dates_${currentUserId}`) || '[]');
        const activeDates = new Set(storedSolvedDates);

        const solvedMap = new Set();
        let easySolved = 0;
        let mediumSolved = 0;
        let hardSolved = 0;
        let acceptedCount = 0;

        userSpecificSubs.forEach(sub => {
          const statusUpper = (sub.status || '').toUpperCase();
          const timeVal = sub.submissionTime || sub.createdAt;
          if (timeVal && statusUpper === 'ACCEPTED') {
            const dateStr = new Date(timeVal).toISOString().split('T')[0];
            activeDates.add(dateStr);
          }

          if (statusUpper === 'ACCEPTED') {
            acceptedCount++;
            const pId = sub.problem?.id || sub.problemId || sub.problemName;
            if (pId && !solvedMap.has(pId)) {
              solvedMap.add(pId);
              const rawDiff = sub.problem?.difficulty || problemDifficultyMap[pId] || sub.difficulty || 'Easy';
              const diff = rawDiff.charAt(0).toUpperCase() + rawDiff.slice(1).toLowerCase();
              
              if (diff === 'Easy') easySolved++;
              else if (diff === 'Medium') mediumSolved++;
              else if (diff === 'Hard') hardSolved++;
              else easySolved++;
            }
          }
        });

        const totalAttempts = userSpecificSubs.length;
        const isUserAdmin = user?.role === 'ADMIN' || currentUserEmail === 'admin@gmail.com';
        const userSolvedCount = isUserAdmin ? 0 : (solvedMap.size > 0 ? solvedMap.size : (user?.solvedCount || 1));
        const userScore = isUserAdmin ? 0 : (userSolvedCount * 10);
        const accuracy = totalAttempts > 0 ? Math.round((acceptedCount / totalAttempts) * 100) : (userSolvedCount > 0 ? 100 : 0);

        // Update local session storage with accurate solved count and score
        const activeUserObj = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedSession = {
          ...activeUserObj,
          solvedCount: userSolvedCount,
          score: userScore
        };
        localStorage.setItem('user', JSON.stringify(updatedSession));

        // 3. Strict Daily Streak & Reset Calculation
        const todayStr = new Date().toISOString().split('T')[0];
        const yesterdayObj = new Date();
        yesterdayObj.setDate(yesterdayObj.getDate() - 1);
        const yesterdayStr = yesterdayObj.toISOString().split('T')[0];

        const hasSolvedToday = activeDates.has(todayStr);
        const hasSolvedYesterday = activeDates.has(yesterdayStr);

        let streakCount = 0;
        if (!hasSolvedToday && !hasSolvedYesterday) {
          streakCount = 0;
        } else {
          let checkDate = new Date();
          if (!hasSolvedToday && hasSolvedYesterday) {
            checkDate.setDate(checkDate.getDate() - 1);
          }

          while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            if (activeDates.has(dateStr)) {
              streakCount++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else {
              break;
            }
          }
        }

        // 4. Synchronized Leaderboard Rank & Top 3 Solvers across User and Admin
        let platformUsers = JSON.parse(localStorage.getItem('platform_users') || '[]');
        if (platformUsers.length === 0) {
          platformUsers = JSON.parse(localStorage.getItem('admin_users') || '[]');
        }

        const isFalseUser = (email) => {
          if (!email) return true;
          const e = email.toLowerCase();
          return e.includes('@tech.edu') || e.includes('@stanford.edu') || e.includes('@iit.ac.in') || e === 'admin@platform.com';
        };

        platformUsers = platformUsers.filter(u => u && u.email && !isFalseUser(u.email));

        // Ensure active user is present in platformUsers with updated score & solvedCount
        const matchIdx = platformUsers.findIndex(u => (currentUserId && u.id === currentUserId) || (u.email && currentUserEmail && u.email.toLowerCase() === currentUserEmail));
        if (matchIdx !== -1) {
          platformUsers[matchIdx] = {
            ...platformUsers[matchIdx],
            score: userScore,
            solvedCount: userSolvedCount
          };
        } else if (user) {
          platformUsers.push({
            id: currentUserId || Date.now(),
            name: activeUserObj.name || user.name || 'User',
            email: currentUserEmail || user.email,
            score: userScore,
            solvedCount: userSolvedCount,
            college: activeUserObj.college || user.college || 'Platform Coder'
          });
        }

        // Sort platform users by score descending, solvedCount descending, id ascending (exact same as Leaderboard)
        platformUsers.sort((a, b) => (b.score || 0) - (a.score || 0) || (b.solvedCount || 0) - (a.solvedCount || 0) || ((a.id || 0) - (b.id || 0)));
        localStorage.setItem('platform_users', JSON.stringify(platformUsers));

        const userRankIdx = platformUsers.findIndex(u => (currentUserId && u.id === currentUserId) || (u.email && currentUserEmail && u.email.toLowerCase() === currentUserEmail));
        const currentRank = userRankIdx !== -1 ? userRankIdx + 1 : 1;
        const solvers = platformUsers.slice(0, 3);

        // 5. Generate Full Monthly Calendar View for Current Month
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth(); // 0-indexed
        const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        setCurrentMonthName(monthLabel);

        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun
        const totalDaysInMonth = lastDayOfMonth.getDate();

        const gridDays = [];

        // Empty padding cells before 1st of month
        for (let i = 0; i < startingDayOfWeek; i++) {
          gridDays.push({ isEmpty: true, id: `pad-${i}` });
        }

        // Days of current month with GREEN DOT for solved dates
        for (let day = 1; day <= totalDaysInMonth; day++) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isActive = activeDates.has(dateStr);
          const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();

          gridDays.push({
            isEmpty: false,
            dayNum: day,
            dateStr,
            isActive,
            isToday,
            id: `day-${day}`
          });
        }

        setStats({
          totalProblems: totalProblemsCount,
          solvedProblems: userSolvedCount,
          easySolved,
          mediumSolved,
          hardSolved,
          rank: currentRank,
          accuracy,
          currentStreak: streakCount
        });
        // Fetch active contests dynamically for User Dashboard (Sync 1:1 preserving 3 Live, 2 Upcoming, 1 Past)
        let loadedContests = [];
        try {
          const cRes = await axios.get('http://localhost:8080/api/contests');
          loadedContests = Array.isArray(cRes.data) && cRes.data.length > 0 ? cRes.data : [];
        } catch (e) {
          console.warn("Could not fetch contests from server for DashboardHome");
        }

        const savedAdminContests = JSON.parse(localStorage.getItem('admin_contests') || '[]');
        const allMap = new Map();
        [...defaultContests, ...savedAdminContests, ...loadedContests].forEach(c => {
          if (c && (c.id || c.title)) {
            const key = String(c.id || c.title);
            allMap.set(key, c);
          }
        });

        const finalContests = Array.from(allMap.values());
        setActiveContests(finalContests);

        setCalendarGrid(gridDays);
        setRecentSubmissions(userSpecificSubs.slice(0, 5));
        setTopSolvers(solvers);
      } catch (err) {
        console.warn("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading your dashboard metrics...</p>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '2.5rem',
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 700 }}>Welcome back, {user?.name}!</span>
            <Sparkles size={24} color="#f59e0b" style={{ animation: 'bounce 2s infinite' }} />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '600px' }}>
            Ready to push your programming skills further today? Solve problems, submit codes, and compete on the global leaderboard!
          </p>
        </div>
        <NavLink to="/problems" className="btn btn-primary">
          Explore Problems <ArrowRight size={18} />
        </NavLink>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Current Rank</h3>
            <p>{stats.rank === 1 ? '🥇 1' : stats.rank === 2 ? '🥈 2' : stats.rank === 3 ? '🥉 3' : stats.rank}</p>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}>
            <Trophy size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Problems Solved</h3>
            <p>{stats.solvedProblems}</p>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Submission Accuracy</h3>
            <p>{stats.accuracy}%</p>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--color-info)' }}>
            <Percent size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Total Platform Problems</h3>
            <p>{stats.totalProblems}</p>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)' }}>
            <BookOpen size={24} />
          </div>
        </div>
      </div>

      {/* Monthly Calendar Daily Streak Tracker Widget */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', display: 'flex' }}>
              <CalendarIcon size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Daily Streak Tracker — {currentMonthName}
              </h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Keep your momentum active! Highlighted days represent dates you submitted or solved coding tasks.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(245, 158, 11, 0.12)', padding: '0.5rem 1.25rem', borderRadius: '20px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
            <Flame size={22} color="#f59e0b" fill="#f59e0b" />
            <span style={{ fontWeight: 700, color: '#f59e0b', fontSize: '1.1rem' }}>
              {stats.currentStreak} {stats.currentStreak === 1 ? 'Day' : 'Days'} Streak
            </span>
          </div>
        </div>

        {/* Days of Week Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center', marginBottom: '0.5rem' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName, dIdx) => (
            <div key={dIdx} style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', padding: '0.25rem 0' }}>
              {dayName}
            </div>
          ))}
        </div>

        {/* Monthly Calendar Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
          {calendarGrid.map(item => {
            if (item.isEmpty) {
              return <div key={item.id} style={{ height: '48px', borderRadius: '8px', background: 'transparent' }} />;
            }
            return (
              <div
                key={item.id}
                style={{
                  height: '48px',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: item.isActive
                    ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.25) 0%, rgba(16, 185, 129, 0.15) 100%)'
                    : 'rgba(255, 255, 255, 0.02)',
                  border: item.isToday
                    ? '2px solid var(--color-primary)'
                    : item.isActive
                    ? '1px solid rgba(34, 197, 94, 0.4)'
                    : '1px solid var(--border-color)',
                  position: 'relative'
                }}
              >
                <span style={{
                  fontSize: '0.9rem',
                  fontWeight: item.isToday || item.isActive ? 700 : 500,
                  color: item.isActive ? 'var(--color-success)' : 'var(--text-main)'
                }}>
                  {item.dayNum}
                </span>
                {item.isActive && (
                  <div style={{ position: 'absolute', bottom: '3px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-success)' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Contests Arena Widget on User Dashboard Home */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', borderRadius: '20px', borderLeft: '6px solid #10b981' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)' }}>
              <Trophy size={22} color="#f59e0b" /> Active Contest Arena ({activeContests.length} Contests)
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Real-time competitive matches synced with Admin Portal
            </span>
          </div>

          <NavLink to="/contests" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', fontWeight: 700 }}>
            View All Contests <ArrowRight size={16} />
          </NavLink>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {activeContests.map(c => {
            const now = new Date();
            const start = new Date(c.startTime);
            const end = new Date(c.endTime);
            let statusTag = 'UPCOMING';
            let pillClass = 'pill-easy';
            let borderColor = 'var(--color-primary)';
            let btnText = 'Register Now';

            if (now >= start && now <= end) {
              statusTag = '● LIVE NOW';
              pillClass = 'pill-danger';
              borderColor = '#ef4444';
              btnText = 'Enter Contest';
            } else if (now > end) {
              statusTag = 'ENDED';
              pillClass = 'pill-hard';
              borderColor = '#64748b';
              btnText = 'Practice Problems';
            }

            const rawMcq = c.mcqs || c.mcqList || [];
            const mcqCount = rawMcq.length;
            const isMcqOnly = c.challengeType === 'MCQ';
            const isCodingOnly = c.challengeType === 'CODING';
            const hasCode = !isMcqOnly && (Boolean(c.codingProblem) || (c.problems && c.problems.length > 0) || isCodingOnly);
            const codeCount = c.codingProblem ? 1 : (c.problems ? c.problems.length : (hasCode ? 1 : 0));

            let challengeInfo = '1 Challenge';
            if (codeCount > 0 && mcqCount > 0) {
              challengeInfo = `${codeCount} Coding + ${mcqCount} MCQs`;
            } else if (mcqCount > 0) {
              challengeInfo = `${mcqCount} MCQ Question${mcqCount > 1 ? 's' : ''}`;
            } else if (codeCount > 0) {
              challengeInfo = `${codeCount} Coding Problem${codeCount > 1 ? 's' : ''}`;
            }

            return (
              <div key={c.id} style={{ padding: '1.25rem', borderRadius: '14px', background: 'var(--bg-panel)', border: '1px solid var(--border-color)', borderLeft: `4px solid ${borderColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className={`pill ${pillClass}`} style={{ fontSize: '0.7rem', fontWeight: 800 }}>{statusTag}</span>
                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>{challengeInfo}</span>
                </div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--text-main)' }}>{c.title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.25rem 0 1rem' }}>{c.description ? c.description.substring(0, 70) + '...' : 'Scheduled competition.'}</p>
                <NavLink to={`/contests?contestId=${c.id}`} className={`btn ${statusTag === '● LIVE NOW' ? 'btn-primary' : 'btn-secondary'} btn-sm`} style={{ width: '100%', justifyContent: 'center' }}>
                  {btnText}
                </NavLink>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-Column layout: Difficulty breakdown, Top 3 Solvers, Recent Submissions */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Difficulty Progress */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} color="var(--color-primary)" /> Difficulty Progress
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>Easy Problems Solved</span>
                <span>{stats.easySolved} Solved</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-button-trans)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(stats.easySolved > 0 ? 15 : 0, Math.min(100, stats.easySolved * 25))}%`, height: '100%', background: 'var(--color-success)', borderRadius: '4px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-warning)' }}>Medium Problems Solved</span>
                <span>{stats.mediumSolved} Solved</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-button-trans)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(stats.mediumSolved > 0 ? 15 : 0, Math.min(100, stats.mediumSolved * 35))}%`, height: '100%', background: 'var(--color-warning)', borderRadius: '4px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>Hard Problems Solved</span>
                <span>{stats.hardSolved} Solved</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-button-trans)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(stats.hardSolved > 0 ? 15 : 0, Math.min(100, stats.hardSolved * 50))}%`, height: '100%', background: 'var(--color-danger)', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Top 3 Solvers */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--color-warning)" /> Top Solvers
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {topSolvers.map((solver, index) => (
              <div 
                key={solver.id || index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  background: (solver.id === user.id || solver.email === user.email) ? 'rgba(34, 197, 94, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                  border: (solver.id === user.id || solver.email === user.email) ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid var(--border-color)',
                  borderRadius: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    minWidth: '40px',
                    color: 'var(--text-main)'
                  }}>
                    {index === 0 ? '🥇 1' : index === 1 ? '🥈 2' : index === 2 ? '🥉 3' : (index + 1)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                      {solver.name} {(solver.id === user.id || solver.email === user.email) && '(You)'}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {solver.college || 'Platform Coder'}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-info)' }}>
                    {solver.score || 0} pts
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {solver.solvedCount || 0} solved
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} color="var(--color-primary)" /> Recent Activity
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentSubmissions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
                No submissions made yet. Start coding to track your solutions!
              </p>
            ) : (
              recentSubmissions.map((sub, index) => (
                <div 
                  key={sub.id || index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.15rem' }}>
                      {sub.problemName || sub.problem?.title}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {sub.language} • {sub.runtime || 'N/A'}
                    </span>
                  </div>
                  <span className={`pill ${(sub.status || '').toUpperCase() === 'ACCEPTED' ? 'pill-easy' : 'pill-hard'}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.7rem' }}>
                    {sub.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
