// src/pages/Home.tsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { getWeeklyStats, getBalance, getChain, verifyChainIntegrity } from "../services/transactionService";

const Home = () => {
  const stats = getWeeklyStats();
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
    return { day: dayName, h: Math.min(totalForDay / 50, 150) + 15 };
  });

  return (
    <div style={{ background: "#050505", minHeight: "100vh", color: "white", padding: "24px", fontFamily: "'Plus Jakarta Sans', sans-serif", paddingBottom: "120px" }}>
      
      {/* App Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}>
        <div style={{ background: "rgba(255,255,255,0.05)", padding: "10px 18px", borderRadius: "30px", border: "1px solid rgba(255,255,255,0.1)" }}>
          <span style={{ fontSize: "14px", fontWeight: "600", color: isSecure ? "#4CAF50" : "#FF5252" }}>
            {isSecure ? "● Secure Ledger" : "● Breach Detected"}
          </span>
        </div>
        <div style={{ width: "42px", height: "42px", borderRadius: "14px", background: "linear-gradient(45deg, #6366f1, #a855f7)", border: "2px solid #1a1a1a" }} />
      </div>

      {/* Hero Balance Card */}
      <div style={newHeroStyle}>
        <span style={{ color: "#888", fontSize: "14px", fontWeight: "500" }}>Total Balance</span>
        <h1 style={{ fontSize: "48px", margin: "8px 0", fontWeight: "700", letterSpacing: "-2px" }}>
          ₹{balance.toLocaleString('en-IN')}
        </h1>
        <div style={{ background: "rgba(99, 102, 241, 0.15)", color: "#818cf8", padding: "6px 14px", borderRadius: "10px", width: "fit-content", fontSize: "12px", fontWeight: "600" }}>
          +2.4% this month
        </div>
      </div>

      {/* Stats and Charts */}
      <div style={{ marginTop: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>Spending Analytics</h3>
          <span style={{ color: "#666", fontSize: "14px" }}>7 Days</span>
        </div>
        
        <div style={chartContainerStyle}>
          {spendingData.map((d, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "28px", height: `${d.h}px`,
                background: "linear-gradient(180deg, #818cf8 0%, rgba(129, 140, 248, 0.1) 100%)",
                borderRadius: "8px", transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
              }} />
              <span style={{ fontSize: "11px", color: "#444", fontWeight: "700" }}>{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* The Mega Transfer Button */}
      <div style={{ marginTop: "40px" }} onClick={() => navigate('/pay')}>
        <div style={megaButtonStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "700" }}>Transfer Money</h2>
              <p style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.6)", fontSize: "13px" }}>Secure Peer-to-Peer Transaction</p>
            </div>
            <div style={{ background: "white", color: "black", width: "45px", height: "45px", borderRadius: "15px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
              →
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div style={modernNavStyle}>
        <Link to="/" style={{ color: "#6366f1", fontSize: "24px" }}>🏠</Link>
        <Link to="/expenses" style={navIconStyle}>📊</Link>
        <Link to="/chain" style={navIconStyle}>⛓️</Link>
        <Link to="#" style={navIconStyle}>👤</Link>
      </div>
    </div>
  );
};

// Styles
const newHeroStyle: React.CSSProperties = { padding: "10px 0" };

const chartContainerStyle: React.CSSProperties = {
  display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: "180px",
  background: "#0a0a0a", padding: "20px", borderRadius: "28px", border: "1px solid #111"
};

const megaButtonStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
  padding: "30px", borderRadius: "30px", cursor: "pointer",
  boxShadow: "0 20px 40px rgba(99, 102, 241, 0.25)", transition: "transform 0.2s"
};

const modernNavStyle: React.CSSProperties = {
  position: "fixed", bottom: "30px", left: "24px", right: "24px",
  background: "rgba(15, 15, 15, 0.9)", backdropFilter: "blur(20px)",
  padding: "20px", borderRadius: "24px", display: "flex", justifyContent: "space-around",
  border: "1px solid rgba(255,255,255,0.05)", zIndex: 100
};

const navIconStyle = { textDecoration: 'none', color: "#444", fontSize: "24px" };

export default Home;