import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Database, CheckCircle, AlertTriangle, Key } from "lucide-react";
import { getChain, verifyChainIntegrity } from "../services/transactionService";

const BlockchainView = () => {
  const chain = getChain();
  const [audit, setAudit] = useState<{ status: boolean; error?: string }>({ status: true, error: "" });

  useEffect(() => {
    setAudit(verifyChainIntegrity());
  }, [chain]);

  return (
    <div style={{ padding: "24px", minHeight: "100vh" }}>
      
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-muted)', marginRight: '16px', display: 'flex', alignItems: 'center' }}>
            <ArrowLeft size={24} />
          </Link>
          <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800", display: "flex", alignItems: "center", gap: "10px" }}>
            <Database size={24} color="var(--primary)" /> Ledger
          </h1>
        </div>
        
        {/* Status Badge */}
        <div style={{ 
          padding: "8px 16px", borderRadius: "30px", fontSize: "12px", fontWeight: "700", display: "flex", alignItems: "center", gap: "6px",
          background: audit.status ? "rgba(76, 175, 80, 0.1)" : "rgba(255, 82, 82, 0.1)",
          color: audit.status ? "var(--success)" : "var(--danger)",
          border: `1px solid ${audit.status ? 'rgba(76, 175, 80, 0.3)' : 'rgba(255, 82, 82, 0.3)'}`
        }}>
          {audit.status ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
          {audit.status ? "VALIDATED" : "CORRUPTED"}
        </div>
      </div>

      {!audit.status && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ color: "var(--danger)", background: "rgba(255, 82, 82, 0.1)", padding: "16px", borderRadius: "12px", marginBottom: "24px", fontSize: "14px", fontWeight: "500", border: "1px dashed var(--danger)" }}>
          <AlertTriangle size={16} style={{ marginBottom: "-3px", marginRight: "6px" }}/> {audit.error}
        </motion.div>
      )}

      <div style={{ position: "relative", paddingLeft: "16px", marginTop: "20px" }}>
        
        {/* Main Chain Line */}
        <div style={{ position: "absolute", left: "28px", top: "0", bottom: "0", width: "2px", background: "var(--border-glass)", borderRadius: "2px" }} />

        {chain.length === 0 ? (
          <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: "50px", fontSize: "16px", fontWeight: "500" }}>Connecting to nodes...</p>
        ) : (
          chain.map((b, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{ position: "relative", marginBottom: "40px", paddingLeft: "40px" }}
            >
              
              {/* Glowing Node Dot */}
              <div className="pulse-glow" style={{ position: "absolute", left: "5px", top: "20px", width: "14px", height: "14px", borderRadius: "50%", background: "var(--primary)", border: "3px solid var(--bg-color)" }} />

              <div className="glass-panel" style={{ padding: "24px", borderRadius: "20px", position: "relative", overflow: "hidden" }}>
                
                {/* Highlight bar inside card */}
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3px", background: i === 0 ? "var(--success)" : "var(--primary)" }} />

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", alignItems: "center" }}>
                  <span style={{ color: i === 0 ? "var(--success)" : "var(--primary)", fontSize: "12px", fontWeight: "800", letterSpacing: "1px" }}>
                    {i === 0 ? "GENESIS BLOCK" : `BLOCK #${i}`}
                  </span>
                  <span style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: "500" }}>{new Date(b.timestamp).toLocaleTimeString()}</span>
                </div>

                <div style={{ fontSize: "20px", fontWeight: "800", marginBottom: "20px", color: "var(--text-main)" }}>
                  {i === 0 ? "Initialization" : (
                    <>₹{b.amount} <span style={{ color: "var(--text-muted)", margin: "0 8px", fontSize: "16px" }}>→</span> <span style={{ color: "var(--secondary)" }}>{b.receiver}</span></>
                  )}
                </div>

                <div style={{ background: "rgba(0,0,0,0.4)", borderRadius: "12px", padding: "16px", border: "1px solid var(--border-glass)" }}>
                  <div style={hashBox}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "10px", fontWeight: "800", letterSpacing: "1px", marginBottom: "6px" }}>
                      <Key size={12} /> HASH
                    </div>
                    <div style={{ color: "var(--primary)", fontSize: "11px", wordBreak: "break-all", lineHeight: 1.5 }}>
                      {b.hash}
                    </div>
                  </div>

                  <div style={{ ...hashBox, marginTop: "16px", borderTop: "1px dashed var(--border-glass)", paddingTop: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "10px", fontWeight: "800", letterSpacing: "1px", marginBottom: "6px" }}>
                      <Key size={12} opacity={0.5} /> PREVIOUS HASH
                    </div>
                    <div style={{ color: "var(--text-dim)", fontSize: "11px", wordBreak: "break-all", lineHeight: 1.5 }}>
                      {b.prevHash}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

const hashBox = { fontFamily: "'Consolas', monospace" };

export default BlockchainView;