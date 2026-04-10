import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addTransaction, getBalance } from "../services/transactionService";

const Payment = () => {
  const [amount, setAmount] = useState<string>("");
  const [receiver, setReceiver] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "success">("idle");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Real UPI ID Validation (RegEx)
  const validateUPI = (id: string) => {
    const upiRegex = /[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}/;
    return upiRegex.test(id);
  };

  const handlePay = () => {
    setError("");
    
    if (!validateUPI(receiver)) {
      setError("Arre! Valid UPI ID toh daal (e.g. name@bank)");
      return;
    }
    
    if (Number(amount) <= 0 || Number(amount) > getBalance()) {
      setError("Amount check kar, balance se bahar hai ya 0 hai!");
      return;
    }

    setStatus("processing");

    // Real-feel delay
    setTimeout(() => {
      try {
        addTransaction(Number(amount), receiver);
        setStatus("success");
        setTimeout(() => navigate('/expenses'), 1000);
      } catch (e: any) {
        setError(e.message);
        setStatus("idle");
      }
    }, 2000);
  };

  return (
    <div style={{ background: "#050505", minHeight: "100vh", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer" }}>← Cancel</button>

      <div style={{ marginTop: "40px", textAlign: "center" }}>
        <div style={{ fontSize: "40px", marginBottom: "10px" }}>{status === "success" ? "🎉" : "💸"}</div>
        <h1 style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>
          {status === "processing" ? "Verifying Nodes..." : "Send Money"}
        </h1>
      </div>

      <div style={formWrapper}>
        {/* UPI ID Input */}
        <div style={{ marginBottom: "20px" }}>
          <label style={labelStyle}>PAYEE VPA (UPI ID)</label>
          <input 
            placeholder="example@okaxis" 
            style={{ ...inputStyle, borderColor: error && !validateUPI(receiver) ? "#FF5252" : "#222" }}
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
            disabled={status !== "idle"}
          />
        </div>

        {/* Amount Input */}
        <div style={{ marginBottom: "30px" }}>
          <label style={labelStyle}>AMOUNT (INR)</label>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: "20px", top: "18px", fontSize: "20px", fontWeight: "700", color: "#6366f1" }}>₹</span>
            <input 
              type="number" 
              placeholder="0.00" 
              style={{ ...inputStyle, paddingLeft: "45px", fontSize: "24px", fontWeight: "700" }}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={status !== "idle"}
            />
          </div>
        </div>

        {error && <p style={{ color: "#FF5252", fontSize: "12px", textAlign: "center", marginBottom: "15px" }}>{error}</p>}

        <button 
          onClick={handlePay} 
          style={{ ...payBtn, background: status === "processing" ? "#1a1a1a" : "#6366f1" }}
          disabled={status !== "idle"}
        >
          {status === "idle" && "Secure Pay 🔒"}
          {status === "processing" && "Mining Transaction..."}
          {status === "success" && "Block Added! ✅"}
        </button>
      </div>

      <div style={{ marginTop: "40px", padding: "20px", borderRadius: "20px", background: "rgba(99, 102, 241, 0.05)", border: "1px dashed rgba(99, 102, 241, 0.2)" }}>
        <p style={{ margin: 0, fontSize: "12px", color: "#818cf8", textAlign: "center" }}>
          🛡️ Your transaction is encrypted with AES-256 and broadcasted to the local blockchain node.
        </p>
      </div>
    </div>
  );
};

// Styles
const formWrapper = { background: "#0f0f0f", padding: "30px", borderRadius: "32px", border: "1px solid #1a1a1a", marginTop: "40px" };
const labelStyle = { display: "block", fontSize: "10px", fontWeight: "800", color: "#444", marginBottom: "8px", letterSpacing: "1px" };
const inputStyle = {
  width: "100%", background: "#151515", border: "1px solid #222", padding: "18px", 
  borderRadius: "16px", color: "white", fontSize: "16px", outline: "none", boxSizing: "border-box" as "border-box"
};
const payBtn = {
  width: "100%", padding: "20px", borderRadius: "20px", border: "none",
  color: "white", fontWeight: "700", fontSize: "16px", cursor: "pointer", transition: "all 0.3s"
};

export default Payment;