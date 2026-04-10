import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, PieChart, Link as ChainIcon } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', Icon: Home, label: 'Home' },
    { path: '/expenses', Icon: PieChart, label: 'Analytics' },
    { path: '/chain', Icon: ChainIcon, label: 'Ledger' },
  ];

  // We hide nav on payment page to focus on the task
  const showNav = location.pathname !== '/pay';

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingBottom: showNav ? '100px' : '0' }}>
      
      {/* Route Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{ minHeight: '100%' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* Modern Glassmorphic Bottom Navigation */}
      {showNav && (
        <div style={navWrapperStyle}>
          <div className="glass-panel" style={navInnerStyle}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <item.Icon 
                    size={26} 
                    strokeWidth={isActive ? 2.5 : 2}
                    color={isActive ? "var(--primary)" : "var(--text-muted)"} 
                    style={{ transition: 'all 0.3s ease', transform: isActive ? 'scale(1.1)' : 'scale(1)' }}
                  />
                  {isActive && (
                    <motion.div 
                      layoutId="navIndicator" 
                      style={{ marginTop: '6px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)', boxShadow: 'var(--shadow-neon)' }} 
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const navWrapperStyle: React.CSSProperties = {
  position: "fixed", 
  bottom: "20px", 
  left: "50%", 
  transform: "translateX(-50%)", 
  zIndex: 1000,
  width: "calc(100% - 48px)",
  maxWidth: "400px"
};

const navInnerStyle: React.CSSProperties = {
  padding: "16px 40px", 
  borderRadius: "30px", 
  display: "flex", 
  justifyContent: "space-between",
  alignItems: 'center'
};

export default Layout;
