// src/pages/Home.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, ArrowRight, TrendingUp } from "lucide-react";
import { getBalance, getChain, verifyChainIntegrity } from "../services/transactionService";

const Home = () => {
  const balance = getBalance();
  const navigate = useNavigate();
  const chain = getChain();
  const isSecure = verifyChainIntegrity().status;

  const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const spendingData = daysOrder.map((dayName) => {
    const totalForDay = chain.filter((tx) => {
      const txDayName = new Date(tx.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
      return txDayName === dayName;
    }).reduce((sum, tx) => sum + tx.amount, 0);
    // Base height for visual appeal even if 0
    return { day: dayName, h: Math.max(Math.min(totalForDay / 50, 150), 10) };
  });

  return (
    <div style={{ padding: "24px" }}>
      
      {/* App Bar */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}
      >
        <div className="glass-panel" style={{ padding: "8px 16px", borderRadius: "30px", display: "flex", alignItems: "center", gap: "8px" }}>
          {isSecure ? <ShieldCheck size={16} color="var(--success)" /> : <ShieldAlert size={16} color="var(--danger)" />}
          <span style={{ fontSize: "14px", fontWeight: "600", color: isSecure ? "var(--success)" : "var(--danger)" }}>
            {isSecure ? "Secure Ledger" : "Breach Detected"}
          </span>
        </div>
        <div style={{ width: "45px", height: "45px", borderRadius: "16px", background: "url('https://i.pravatar.cc/150?img=33') center/cover", border: "2px solid var(--border-glass)", boxShadow: "var(--shadow-glass)" }} />
      </motion.div>

      {/* Hero Balance Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ delay: 0.1 }}
      >
        <span style={{ color: "var(--text-muted)", fontSize: "15px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase" }}>Total Balance</span>
        <h1 style={{ fontSize: "56px", margin: "8px 0 16px 0", fontWeight: "800", letterSpacing: "-2px" }}>
          <span style={{ color: "var(--primary)" }}>₹</span>
          {balance.toLocaleString('en-IN')}
        </h1>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(76, 175, 80, 0.15)", color: "var(--success)", padding: "8px 16px", borderRadius: "12px", fontSize: "14px", fontWeight: "700" }}>
          <TrendingUp size={16} /> +2.4% this month
        </div>
      </motion.div>

      {/* Stats and Charts */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 0.2 }}
        style={{ marginTop: "48px" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>Analytics</h3>
          <span style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>Last 7 Days</span>
        </div>
        
        <div className="glass-panel" style={chartContainerStyle}>
          {spendingData.map((d, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
              <div style={{ height: '150px', display: 'flex', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${d.h}px` }}
                  transition={{ delay: 0.3 + (i * 0.05), type: "spring", stiffness: 100 }}
                  style={{
                    width: "clamp(12px, 3vw, 24px)", 
                    background: "linear-gradient(180deg, var(--primary) 0%, rgba(99, 102, 241, 0.2) 100%)",
                    borderRadius: "8px"
                  }} 
                />
              </div>
              <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>{d.day}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* The Mega Transfer Button */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }}
        style={{ marginTop: "40px" }}
      >
        <motion.div 
          onClick={() => navigate('/pay')}
          whileHover={{ scale: 1.02, y: -4 }}
          whileTap={{ scale: 0.98 }}
          style={megaButtonStyle}
        >
          {/* Abstract glowing orbs in the background of the button */}
          <div style={{ position: "absolute", top: "-50%", right: "-10%", width: "150px", height: "150px", background: "radial-gradient(circle, rgba(168,85,247,0.8) 0%, transparent 70%)", filter: "blur(30px)", opacity: 0.5 }} />
          <div style={{ position: "absolute", bottom: "-40%", left: "-10%", width: "120px", height: "120px", background: "radial-gradient(circle, rgba(99,102,241,0.8) 0%, transparent 70%)", filter: "blur(20px)", opacity: 0.5 }} />

          <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <div style={{ background: "rgba(255,255,255,0.15)", padding: "6px", borderRadius: "10px", backdropFilter: "blur(10px)" }}>
                  <TrendingUp size={18} color="white" />
                </div>
                <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800", color: "#fff", letterSpacing: "0.5px" }}>Fast Transfer</h2>
              </div>
              <p style={{ margin: 0, color: "rgba(255,255,255,0.7)", fontSize: "14px", fontWeight: "500", letterSpacing: "0.2px" }}>Send funds instantly to anyone</p>
            </div>
            
            {/* Pulsing ring around icon */}
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <motion.div 
                animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }} 
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }} 
                style={{ position: "absolute", width: "100%", height: "100%", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.4)" }} 
              />
              <div style={{ background: "white", color: "#1e1b4b", width: "46px", height: "46px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" }}>
                <ArrowRight size={22} strokeWidth={3} />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

    </div>
  );
};

// Styles
const chartContainerStyle: React.CSSProperties = {
  display: "flex", 
  justifyContent: "space-between", 
  alignItems: "flex-end", 
  padding: "24px 16px", 
  borderRadius: "28px"
};

const megaButtonStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)",
  padding: "28px 24px", 
  borderRadius: "28px", 
  cursor: "pointer",
  position: "relative",
  overflow: "hidden",
  border: "1px solid rgba(255,255,255,0.1)",
  boxShadow: "0 20px 40px rgba(67, 56, 202, 0.3)"
};

export default Home;