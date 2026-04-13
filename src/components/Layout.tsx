import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, PieChart, Target, Trophy, CreditCard, MessageSquare, TrendingUp } from 'lucide-react';
import '../styles/dashboard.css';
import { getFinanceScore } from '../services/transactionService';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [userName, setUserName] = useState('User');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    const savedUser = localStorage.getItem('finz_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (user.fullName) {
          setUserName(user.fullName.split(' ')[0]); // Use first name for sidebar
        }
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  // Determine active states
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className={`dashboard ${mounted ? 'mounted' : ''}`}>
      {/* Background container globally applied */}
      <div className="bg-container">
        {/* ... */}
      </div>

      {/* Persistent Left Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-inner">
          <div className="sidebar-logo">
            {/* ... */}
          </div>

          <div className="profile-card">
            <h3>{userName}<br />Explorer</h3>
            <div className="score-container">
              <svg viewBox="0 0 100 100" className="score-ring">
                <circle cx="50" cy="50" r="44" className="score-bg" />
                <circle cx="50" cy="50" r="44" className="score-progress" style={{ strokeDasharray: `${(getFinanceScore()/100) * 276.32}px 276.32px` }} />
              </svg>
              <div className="score-center">
                <div className="score-value">{getFinanceScore()}</div>
                <div className="score-label">/100</div>
              </div>
            </div>
            <p className="score-text">Finance score</p>
            <p className="score-change">Based on balance</p>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-group">
              <p className="nav-group-label">OVERVIEW</p>
              <ul>
                <li className={`nav-item ${isActive('/') ? 'active' : ''}`} onClick={() => navigate('/')}>
                  <span className="nav-dot"></span> <Home size={14} style={{ marginRight: '4px' }} /> Home
                </li>
                <li className={`nav-item ${isActive('/expenses') ? 'active' : ''}`} onClick={() => navigate('/expenses')}>
                  <span className="nav-dot"></span> <PieChart size={14} style={{ marginRight: '4px' }} /> Expense Tracking
                </li>
                <li className={`nav-item ${isActive('/goals') ? 'active' : ''}`} onClick={() => navigate('/goals')}>
                  <span className="nav-dot"></span> <Target size={14} style={{ marginRight: '4px' }} /> Goals
                </li>
                <li className={`nav-item ${isActive('/achievements') ? 'active' : ''}`} onClick={() => navigate('/achievements')}>
                  <span className="nav-dot"></span> <Trophy size={14} style={{ marginRight: '4px' }} /> Achievements
                </li>
              </ul>
            </div>
            <div className="nav-group">
              <p className="nav-group-label">SMART ASSISTANT</p>
              <ul>
                <li className={`nav-item ${isActive('/chatbot') ? 'active' : ''}`} onClick={() => navigate('/chatbot')}>
                  <span className="nav-dot"></span> <MessageSquare size={14} style={{ marginRight: '4px' }} /> AI Advisor <span className="nav-badge">New</span>
                </li>
              </ul>
            </div>
            <div className="nav-group">
              <p className="nav-group-label">FINANCE</p>
              <ul>
                <li className={`nav-item ${isActive('/pay') ? 'active' : ''}`} onClick={() => navigate('/pay')}>
                  <span className="nav-dot"></span> <CreditCard size={14} style={{ marginRight: '4px' }} /> Transfer <span className="nav-badge">Fast Pay</span>
                </li>
                <li className={`nav-item ${isActive('/investing') ? 'active' : ''}`} onClick={() => navigate('/investing')}>
                  <span className="nav-dot"></span> <TrendingUp size={14} style={{ marginRight: '4px' }} /> Investing <span className="nav-badge green">+9%</span>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Top navbar has been globally disabled per user request */}
        
        {/* Dynamic Route Content */}
        <div className="scroll-container" style={{ position: 'relative' }}>
          {location.pathname === '/' && (
            <button 
              className="sidebar-toggle" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ position: 'absolute', top: 12, left: 24, zIndex: 100, background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <svg width="24" height="24" viewBox="0 0 18 14" fill="none">
                <path d="M1 1h16M1 7h12M1 13h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          )}
          
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ minHeight: '100%', paddingTop: '12px' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Layout;
