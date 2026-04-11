import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lock, CheckCircle2, Loader2, Send, ShieldAlert } from "lucide-react";
import { addTransaction, getBalance } from "../services/transactionService";

const Payment = () => {
  const [amount, setAmount] = useState<string>("");
  const [receiver, setReceiver] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "success">("idle");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const validateUPI = (id: string) => {
    const upiRegex = /[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}/;
    return upiRegex.test(id);
  };

  const handlePay = () => {
    setError("");
    
    if (!validateUPI(receiver)) {
      setError("Please enter a valid UPI ID (e.g. name@bank)");
      return;
    }
    
    if (Number(amount) <= 0 || Number(amount) > getBalance()) {
      setError("Invalid amount or insufficient balance.");
      return;
    }

    setStatus("processing");

    setTimeout(() => {
      try {
        addTransaction(Number(amount), receiver);
        setStatus("success");
        setTimeout(() => navigate('/expenses'), 1500);
      } catch (e: any) {
        setError(e.message);
        setStatus("idle");
      }
    }, 2000);
  };

  return (
    <div style={{ padding: "24px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "40px" }}>
        <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", fontSize: "16px", padding: 0 }}>
          <ArrowLeft size={24} /> Back
        </button>
      </div>

      <AnimatePresence mode="wait">
        {status === "idle" && (
          <motion.div 
            key="form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            style={{ flex: 1 }}
          >
            <div style={{ marginBottom: "32px" }}>
              <h1 style={{ fontSize: "36px", fontWeight: "800", margin: "0 0 8px 0" }}>Transfer</h1>
              <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "14px" }}>Send funds securely via the blockchain.</p>
            </div>

            <div className="glass-panel" style={{ padding: "24px", borderRadius: "24px", marginBottom: "32px" }}>
              {/* UPI ID Input */}
              <div style={{ marginBottom: "24px" }}>
                <label style={labelStyle}>PAYEE VPA (UPI ID)</label>
                <input 
                  placeholder="example@okaxis" 
                  autoComplete="off"
                  style={{ ...inputStyle, borderColor: error && !validateUPI(receiver) ? "var(--danger)" : "var(--border-glass)" }}
                  value={receiver}
                  onChange={(e) => setReceiver(e.target.value)}
                  className="modern-input"
                />
              </div>

              {/* Amount Input */}
              <div style={{ marginBottom: "16px" }}>
                <label style={labelStyle}>AMOUNT (INR)</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "20px", top: "16px", fontSize: "24px", fontWeight: "800", color: "var(--primary)" }}>₹</span>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    style={{ ...inputStyle, paddingLeft: "50px", fontSize: "32px", fontWeight: "800", height: "70px", borderColor: error && Number(amount) <= 0 ? "var(--danger)" : "var(--border-glass)" }}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="modern-input"
                  />
                </div>
              </div>

              {/* Balance display below amount input */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '13px', color: 'var(--text-muted)' }}>
                  Balance: ₹{getBalance().toLocaleString('en-IN')}
              </div>

              {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: "var(--danger)", fontSize: "13px", marginTop: "16px", fontWeight: "500", display: "flex", alignItems: "center", gap: "6px" }}><ShieldAlert size={14}/> {error}</motion.p>}
            </div>

            <motion.button 
              onClick={handlePay} 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="neon-gradient-bg"
              style={payBtn}
            >
              <Send size={20} /> Secure Pay
            </motion.button>
            
            <div style={{ marginTop: "24px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", color: "var(--primary)", fontSize: "12px", opacity: 0.8 }}>
              <Lock size={14} /> <span>Encrypted & Decentralized</span>
            </div>
          </motion.div>
        )}

        {status === "processing" && (
          <motion.div 
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            style={statusScreenStyle}
          >
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              style={{ padding: "20px", borderRadius: "50%", background: "rgba(99, 102, 241, 0.1)", marginBottom: "20px" }}
            >
              <Loader2 size={64} color="var(--primary)" />
            </motion.div>
            <h2 style={{ fontSize: "24px", margin: "0 0 8px 0" }}>Processing...</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>Mining transaction into the blockchain</p>
          </motion.div>
        )}

        {status === "success" && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={statusScreenStyle}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 10, stiffness: 100 }}
              style={{ marginBottom: "20px" }}
            >
              <CheckCircle2 size={80} color="var(--success)" />
            </motion.div>
            <h2 style={{ fontSize: "32px", margin: "0 0 8px 0", color: "var(--success)" }}>Sent!</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "16px" }}>₹{amount} to {receiver}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .modern-input:focus {
          border-color: var(--primary) !important;
          box-shadow: 0 0 0 2px var(--primary-glow);
        }
      `}</style>
    </div>
  );
};

// Styles
const labelStyle: React.CSSProperties = { display: "block", fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", marginBottom: "10px", letterSpacing: "1px" };

const inputStyle: React.CSSProperties = {
  width: "100%", background: "rgba(0, 0, 0, 0.2)", border: "1px solid var(--border-glass)", padding: "16px 20px", 
  borderRadius: "16px", color: "white", fontSize: "16px", outline: "none", boxSizing: "border-box", transition: "all 0.3s ease"
};

const payBtn: React.CSSProperties = {
  width: "100%", padding: "20px", borderRadius: "20px", border: "none", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px",
  color: "white", fontWeight: "700", fontSize: "18px", cursor: "pointer", boxShadow: "var(--shadow-primary)"
};

const statusScreenStyle: React.CSSProperties = {
  flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center"
};

export default Payment;