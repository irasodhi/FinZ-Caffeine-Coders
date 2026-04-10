import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getChain, verifyChainIntegrity } from "../services/transactionService";

const BlockchainView = () => {
  const chain = getChain();
  const [audit, setAudit] = useState({ status: true, error: "" });

  useEffect(() => {
    setAudit(verifyChainIntegrity());
  }, [chain]);

  return (
    <div style={{ background: "#080808", minHeight: "100vh", color: "white", padding: "24px", paddingBottom: "100px" }}>
      
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#666', marginRight: '15px', fontSize: '24px' }}>←</Link>
          <h1 style={{ fontSize: "24px", margin: 0 }}>Ledger Explorer</h1>
        </div>
        
        {/* Status Badge */}
        <div style={{ 
          padding: "6px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold",
          background: audit.status ? "rgba(76, 175, 80, 0.1)" : "rgba(255, 82, 82, 0.1)",
          color: audit.status ? "#4CAF50" : "#FF5252",
          border: `1px solid ${audit.status ? "#4CAF50" : "#FF5252"}`
        }}>
          {audit.status ? "AUDIT PASSED" : "CORRUPTED"}
        </div>
      </div>

      {!audit.status && <div style={{ color: "#FF5252", marginBottom: "20px", fontSize: "14px" }}>⚠️ {audit.error}</div>}

      <div style={{ position: "relative" }}>
        {chain.length === 0 ? (
          <p style={{ color: "#444", textAlign: "center", marginTop: "50px" }}>No blocks mined yet...</p>
        ) : (
          chain.map((b, i) => (
            <div key={i} style={{ position: "relative", marginBottom: "30px" }}>
              {/* Connector */}
              {i !== chain.length - 1 && <div style={connectorStyle} />}

              <div style={blockStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                  <span style={{ color: "#A020F0", fontSize: "12px", fontWeight: "bold" }}>BLOCK #{i}</span>
                  <span style={{ color: "#666", fontSize: "10px" }}>{new Date(b.timestamp).toLocaleTimeString()}</span>
                </div>

                <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "15px" }}>
                  ₹{b.amount} → <span style={{ color: "#4facfe" }}>{b.receiver}</span>
                </div>

                <div style={hashBox}>
                  <div style={{ color: "#444", fontSize: "9px" }}>CURRENT HASH</div>
                  <div style={{ color: "#A020F0", fontSize: "10px", wordBreak: "break-all" }}>{b.hash}</div>
                </div>

                <div style={{ ...hashBox, marginTop: "10px", borderTop: "1px solid #1a1a1a", paddingTop: "10px" }}>
                  <div style={{ color: "#444", fontSize: "9px" }}>PREVIOUS HASH</div>
                  <div style={{ color: "#555", fontSize: "10px", wordBreak: "break-all" }}>{b.prevHash}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Nav */}
      <div style={navBarStyle}>
        <Link to="/" style={iconStyle}>🏠</Link>
        <Link to="/expenses" style={iconStyle}>📊</Link>
        <Link to="/chain" style={{ ...iconStyle, color: "#A020F0" }}>⛓️</Link>
        <Link to="#" style={iconStyle}>👤</Link>
      </div>
    </div>
  );
};

const blockStyle: React.CSSProperties = {
  background: "#121212", padding: "20px", borderRadius: "20px", border: "1px solid #1f1f1f"
};

const hashBox = { fontFamily: "monospace" };

const connectorStyle: React.CSSProperties = {
  position: "absolute", left: "20px", top: "100%", height: "30px", width: "2px", 
  background: "linear-gradient(to bottom, #A020F0, transparent)"
};

const navBarStyle: React.CSSProperties = {
  position: "fixed", bottom: "25px", left: "50%", transform: "translateX(-50%)",
  background: "rgba(20, 20, 20, 0.8)", backdropFilter: "blur(20px)",
  padding: "18px 45px", borderRadius: "50px", display: "flex", gap: "45px", border: "1px solid rgba(255,255,255,0.05)"
};

const iconStyle = { textDecoration: 'none', color: "#555", fontSize: "22px" };

export default BlockchainView;