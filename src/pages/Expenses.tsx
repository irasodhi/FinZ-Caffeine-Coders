import React from "react";
import { Link } from "react-router-dom";
import { getChain, getWeeklyStats } from "../services/transactionService";

const Expenses = () => {
  const chain = getChain();
  const stats = getWeeklyStats();

  // Reverse chain to show latest transactions first
  const reversedChain = [...chain].reverse();

  return (
    <div style={{ 
      background: "#080808", 
      minHeight: "100vh", 
      color: "white", 
      padding: "24px", 
      fontFamily: 'sans-serif',
      paddingBottom: "100px" 
    }}>
      
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "30px" }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#666', marginRight: '15px', fontSize: '20px' }}>←</Link>
        <h1 style={{ fontSize: "24px", margin: 0 }}>Analytics & History</h1>
      </div>

      {/* Summary Card */}
      <div style={{ 
        background: "linear-gradient(135deg, #1e1e1e 0%, #121212 100%)", 
        padding: "20px", 
        borderRadius: "20px", 
        border: "1px solid #222",
        marginBottom: "30px"
      }}>
        <p style={{ color: "#888", fontSize: "14px", margin: "0 0 10px 0" }}>Total Spent (Last 7 Days)</p>
        <h2 style={{ fontSize: "32px", margin: 0 }}>₹{stats.total.toLocaleString('en-IN')}</h2>
        <div style={{ marginTop: "15px", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ 
            background: "rgba(76, 175, 80, 0.1)", 
            color: "#4CAF50", 
            padding: "4px 10px", 
            borderRadius: "20px", 
            fontSize: "12px" 
          }}>
            {stats.count} Transactions
          </div>
          <span style={{ color: "#666", fontSize: "12px" }}>Mostly on {stats.percent > 0 ? 'Food 🍔' : 'General'}</span>
        </div>
      </div>

      {/* Transaction List */}
      <h3 style={{ fontSize: "18px", marginBottom: "15px" }}>Transaction History</h3>
      
      {reversedChain.length === 0 ? (
        <p style={{ color: "#444", textAlign: "center", marginTop: "40px" }}>No transactions yet. <br/> Start spending to see magic! ✨</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {reversedChain.map((block, i) => (
            <div key={i} style={itemStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <div style={{ 
                    background: "#1a1a1a", 
                    width: "45px", 
                    height: "45px", 
                    borderRadius: "12px", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center",
                    fontSize: "20px"
                  }}>
                    {block.category.split(' ')[1] || "💸"}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "16px" }}>{block.receiver}</h4>
                    <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                      {new Date(block.timestamp).toLocaleDateString()} • {new Date(block.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <h4 style={{ margin: 0, color: "#ff4d4d" }}>- ₹{block.amount}</h4>
              </div>
              
              {/* Micro Hash Tag */}
              <div style={{ 
                marginTop: "10px", 
                paddingTop: "10px", 
                borderTop: "1px solid #1a1a1a", 
                fontSize: "10px", 
                color: "#333", 
                fontFamily: "monospace",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}>
                HASH: {block.hash}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Navigation */}
      <div style={navBarStyle}>
        <Link to="/" style={navIconStyle}>🏠</Link>
        <Link to="/expenses" style={activeNavIconStyle}>📊</Link>
        <Link to="/chain" style={navIconStyle}>⛓️</Link>
        <Link to="#" style={navIconStyle}>👤</Link>
      </div>
    </div>
  );
};

const itemStyle: React.CSSProperties = {
  background: "#121212",
  padding: "16px",
  borderRadius: "18px",
  border: "1px solid #1a1a1a"
};

const navBarStyle: React.CSSProperties = {
  position: "fixed", bottom: "20px", left: "50%", transform: "translateX(-50%)",
  background: "rgba(30, 30, 30, 0.8)", backdropFilter: "blur(15px)",
  padding: "15px 40px", borderRadius: "40px", display: "flex", gap: "50px",
  border: "1px solid rgba(255,255,255,0.08)", zIndex: 100
};

const navIconStyle: React.CSSProperties = { textDecoration: 'none', color: "#666", fontSize: "20px" };
const activeNavIconStyle: React.CSSProperties = { ...navIconStyle, color: "#A020F0" };

export default Expenses;