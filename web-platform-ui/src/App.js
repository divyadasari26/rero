import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import LandingPage from './pages/LandingPage';

// User Dashboard Pages
import DashboardHome from './pages/user/DashboardHome';
import ProblemsList from './pages/user/ProblemsList';
import ProblemDetails from './pages/user/ProblemDetails';
import Submissions from './pages/user/Submissions';
import Leaderboard from './pages/user/Leaderboard';
import Profile from './pages/user/Profile';
import Workspace from './pages/user/Workspace';
import ContestList from './pages/user/ContestList';

// Admin Dashboard Pages
import AdminDashboardHome from './pages/admin/AdminDashboardHome';
import ManageProblems from './pages/admin/ManageProblems';
import ManageUsers from './pages/admin/ManageUsers';
import AdminSubmissions from './pages/admin/AdminSubmissions';
import ManageContests from './pages/admin/ManageContests';
import ManageCertifications from './pages/admin/ManageCertifications';

// Certification Module Pages
import CertificationCatalog from './pages/certifications/CertificationCatalog';
import CertificationLanding from './pages/certifications/CertificationLanding';
import CertificationWelcome from './pages/certifications/CertificationWelcome';
import CertificationSections from './pages/certifications/CertificationSections';
import CertificationConfirmation from './pages/certifications/CertificationConfirmation';
import CertificationDashboard from './pages/certifications/CertificationDashboard';
import CertificationQuestion from './pages/certifications/CertificationQuestion';
import CertificateViewer from './pages/certifications/CertificateViewer';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setTheme('light');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route 
          path="/login" 
          element={
            !user ? (
              <Login onLoginSuccess={handleLogin} />
            ) : user.role === 'ADMIN' ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } 
        />
        
        <Route 
          path="/register" 
          element={
            !user ? (
              <Register />
            ) : user.role === 'ADMIN' ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } 
        />

        <Route 
          path="/forgot-password" 
          element={
            !user ? (
              <ForgotPassword />
            ) : user.role === 'ADMIN' ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } 
        />

        <Route 
          path="/reset-password" 
          element={
            !user ? (
              <ResetPassword />
            ) : user.role === 'ADMIN' ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } 
        />

        <Route path="/" element={<LandingPage />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/*"
          element={
            user ? (
              <div className="app-container">
                <Sidebar 
                  user={user} 
                  onLogout={handleLogout} 
                  sidebarOpen={sidebarOpen} 
                  closeSidebar={closeSidebar} 
                />
                
                <div className="main-content">
                  <Navbar user={user} toggleSidebar={toggleSidebar} theme={theme} toggleTheme={toggleTheme} />
                  <Routes>
                    {/* Admin Dashboard */}
                    {user.role === 'ADMIN' ? (
                      <>
                        <Route path="/admin" element={<AdminDashboardHome user={user} />} />
                        <Route path="/admin/problems" element={<ManageProblems />} />
                        <Route path="/admin/contests" element={<ManageContests />} />
                        <Route path="/admin/certifications" element={<ManageCertifications />} />
                        <Route path="/admin/users" element={<ManageUsers />} />
                        <Route path="/admin/submissions" element={<AdminSubmissions />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                      </>
                    ) : (
                      // User Dashboard
                      <>
                        <Route path="/dashboard" element={<DashboardHome user={user} />} />
                        <Route path="/problems" element={<ProblemsList user={user} />} />
                        <Route path="/problems/:id" element={<ProblemDetails user={user} theme={theme} />} />
                        <Route path="/contests" element={<ContestList user={user} />} />
                        <Route path="/submissions" element={<Submissions user={user} />} />
                        <Route path="/leaderboard" element={<Leaderboard currentUser={user} />} />
                        <Route path="/workspace" element={<Workspace theme={theme} toggleTheme={toggleTheme} />} />
                        <Route path="/profile" element={<Profile user={user} onUserUpdate={handleUserUpdate} />} />
                        
                        {/* Certification Module Routes */}
                        <Route path="/certifications" element={<CertificationCatalog user={user} />} />
                        <Route path="/certifications/:trackId" element={<CertificationLanding user={user} />} />
                        <Route path="/certifications/:trackId/start" element={<CertificationLanding user={user} />} />
                        <Route path="/certifications/:trackId/instructions" element={<CertificationWelcome user={user} />} />
                        <Route path="/certifications/:trackId/sections" element={<CertificationSections user={user} />} />
                        <Route path="/certifications/:trackId/confirmation" element={<CertificationConfirmation user={user} />} />
                        <Route path="/certifications/:trackId/questions" element={<CertificationDashboard user={user} />} />
                        <Route path="/certifications/:trackId/question/:id" element={<CertificationQuestion user={user} />} />
                        <Route path="/certifications/:trackId/result" element={<CertificateViewer user={user} />} />
                        
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                      </>
                    )}
                  </Routes>
                </div>
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}
