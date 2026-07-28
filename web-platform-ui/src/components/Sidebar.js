import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Code2, 
  History, 
  Trophy, 
  UserCircle, 
  LogOut, 
  FolderGit, 
  Users, 
  Settings,
  Calendar,
  Award
} from 'lucide-react';

export default function Sidebar({ user, onLogout, sidebarOpen, closeSidebar }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const userLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Problems', path: '/problems', icon: <Code2 size={20} /> },
    { name: 'Contests', path: '/contests', icon: <Calendar size={20} /> },
    { name: 'Get Certified', path: '/certifications', icon: <Award size={20} /> },
    { name: 'Submissions', path: '/submissions', icon: <History size={20} /> },
    { name: 'Leaderboard', path: '/leaderboard', icon: <Trophy size={20} /> },
    { name: 'Compiler Workspace', path: '/workspace', icon: <FolderGit size={20} /> },
    { name: 'Profile', path: '/profile', icon: <UserCircle size={20} /> },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Manage Problems', path: '/admin/problems', icon: <Code2 size={20} /> },
    { name: 'Manage Contests', path: '/admin/contests', icon: <Calendar size={20} /> },
    { name: 'Certifications', path: '/admin/certifications', icon: <Award size={20} /> },
    { name: 'Manage Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Submissions', path: '/admin/submissions', icon: <History size={20} /> },
  ];

  const links = user?.role === 'ADMIN' ? adminLinks : userLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          onClick={closeSidebar}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 90,
          }}
          className="mobile-backdrop"
        />
      )}

      <aside 
        style={{
          width: 'var(--sidebar-width)',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          background: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100,
          padding: '2rem 1rem',
          transform: sidebarOpen ? 'translateX(0)' : undefined,
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
        className={`sidebar-aside ${sidebarOpen ? 'open' : ''}`}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
          <img 
            src="/logo.png" 
            alt="SkillHub Logo" 
            style={{ width: '32px', height: '32px', objectFit: 'contain' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.025em' }}>
            SKILL<span style={{ color: '#22c55e' }}>HUB</span>
          </span>
        </div>

        <nav style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === '/admin' || link.path === '/dashboard'}
              onClick={closeSidebar}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.95rem',
                borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                transition: 'all 0.2s ease'
              })}
            >
              {link.icon}
              {link.name}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: 'auto' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              color: 'var(--color-danger)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.95rem',
              textAlign: 'left',
              transition: 'background 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.08)'}
            onMouseLeave={(e) => e.target.style.background = 'transparent'}
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
