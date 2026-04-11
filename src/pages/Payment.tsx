import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Lock, CheckCircle2, Loader2, Send, 
  ShieldCheck, Search, Plus, User, CreditCard, 
  Smartphone, Fingerprint, Receipt, Download, Share2, 
  Wallet, ExternalLink, ShieldAlert
} from "lucide-react";
import { ethers } from "ethers";
import { addTransaction, getBalance, getChain } from "../services/transactionService";

// --- TYPES ---
type Step = "RECIPIENT" | "AMOUNT" | "REVIEW" | "AUTH" | "PROCESSING" | "SUCCESS";

interface Contact {
  name: string;
  upi: string;
  avatar?: string;
  color: string;
}

const MOCK_CONTACTS: Contact[] = [
  { name: "Aarav Sharma", upi: "aarav@oksbi", color: "#8B5CF6" },
  { name: "Ishani Patel", upi: "ishani@okaxis", color: "#EC4899" },
  { name: "Kabir Singh", upi: "kabir@hdfcbank", color: "#3B82F6" },
  { name: "Zoya Khan", upi: "zoya@okicici", color: "#10B981" },
  { name: "Vihaan Gupta", upi: "vihaan@ybl", color: "#F59E0B" },
];

const MERCHANT_ADDRESS = "0x4b7b673565161BbE1AacD1CA7dF3Eadb5D1DbA77";
const ETH_CONVERSION_RATE = 250000; // 1 ETH = 250,000 INR

const Payment = () => {
  const [step, setStep] = useState<Step>("RECIPIENT");
  const [amount, setAmount] = useState<string>("");
  const [receiver, setReceiver] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");
  const [recentContacts, setRecentContacts] = useState<Contact[]>(MOCK_CONTACTS);
  const [account, setAccount] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const balance = getBalance();

  useEffect(() => {
    // Check if wallet is already connected
    checkWalletConnection();
    
    // Extract recent unique receivers from blockchain if available
    const chain = getChain();
    if (chain.length > 0) {
      const uniqueReceivers = Array.from(new Set(chain.map(t => t.receiver))).slice(0, 5);
      const fromChain = uniqueReceivers.map(upi => ({
        name: upi.split('@')[0],
        upi,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`
      }));
      if (fromChain.length > 0) setRecentContacts([...fromChain, ...MOCK_CONTACTS].slice(0, 6));
    }
  }, []);

  const checkWalletConnection = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts.length > 0) setAccount(accounts[0]);
      } catch (err) {
        console.error("Wallet connection error:", err);
      }
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setAccount(accounts[0]);
      } catch (err: any) {
        setError(err.message || "Failed to connect wallet");
      }
    } else {
      setError("Please install MetaMask to use Web3 features.");
    }
  };

  const validateUPI = (id: string) => {
    const upiRegex = /[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}/;
    return upiRegex.test(id);
  };

  const calculateEth = (inr: string) => {
    return (Number(inr) / ETH_CONVERSION_RATE).toFixed(6);
  };

  const handleNextStep = () => {
    setError("");
    if (step === "RECIPIENT") {
      if (!validateUPI(receiver)) {
        setError("Invalid UPI ID format");
        return;
      }
      setStep("AMOUNT");
    } else if (step === "AMOUNT") {
      const val = Number(amount);
      if (isNaN(val) || val <= 0) {
        setError("Enter a valid amount");
        return;
      }
      if (val > balance) {
        setError("Insufficient balance");
        return;
      }
      setStep("REVIEW");
    }
  };

  const startPayment = async () => {
    if (!account) {
      await connectWallet();
      return;
    }

    setStep("AUTH");
    
    try {
      // 1. Convert INR to ETH
      const ethAmount = calculateEth(amount);
      
      // 2. Trigger MetaMask Transaction
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const tx = await signer.sendTransaction({
        to: MERCHANT_ADDRESS,
        value: ethers.parseEther(ethAmount)
      });

      setStep("PROCESSING");
      setTxHash(tx.hash);

      // 3. Wait for confirmation
      await tx.wait();

      // 4. Update Internal App Ledger
      addTransaction(Number(amount), receiver);
      setStep("SUCCESS");
      
    } catch (err: any) {
      console.error(err);
      setError(err.reason || err.message || "Transaction failed");
      setStep("REVIEW");
    }
  };

  const selectContact = (c: Contact) => {
    setReceiver(c.upi);
    setReceiverName(c.name);
    setStep("AMOUNT");
  };

  return (
    <div style={containerStyle}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { font-family: 'Outfit', sans-serif; }
        .glass-panel {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 32px;
        }
        .contact-pill:hover { background: rgba(255, 255, 255, 0.08); transform: translateY(-2px); }
        .amount-chip:hover { background: rgba(139, 92, 246, 0.2); border-color: #8B5CF6; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>

      {/* --- HEADER --- */}
      <div style={headerStyle}>
        <motion.button 
          whileHover={{ x: -3 }}
          onClick={() => {
            if (step === "RECIPIENT") navigate(-1);
            else if (step === "AMOUNT") setStep("RECIPIENT");
            else if (step === "REVIEW") setStep("AMOUNT");
            else if (step === "SUCCESS") navigate('/expenses');
            else if (step === "PROCESSING" || step === "AUTH") return;
          }} 
          style={backBtn}
        >
          <ArrowLeft size={22} />
        </motion.button>
        <span style={{ fontSize: "18px", fontWeight: 600, color: "white" }}>
          {step === "SUCCESS" ? "Receipt" : "Web3 Payment"}
        </span>
        <div style={walletBadge}>
          <Wallet size={14} color={account ? "#10B981" : "#F59E0B"} />
          <span style={{ fontSize: 10, fontWeight: 700 }}>{account ? "CONNECTED" : "OFFLINE"}</span>
        </div>
      </div>

      <div style={contentWrapper}>
        <AnimatePresence mode="wait">
          
          {/* STEP 1: RECIPIENT */}
          {step === "RECIPIENT" && (
            <motion.div 
              key="step-recipient"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ width: "100%" }}
            >
              <h2 style={titleStyle}>Send money <br /><span style={{ color: "var(--primary)" }}>via Ethereum</span></h2>
              
              <div style={{ marginBottom: 32 }}>
                <p style={labelStyle}>RECENT CONTACTS</p>
                <div style={recentContainer}>
                  {recentContacts.map((c, i) => (
                    <motion.div 
                      key={i} 
                      whileTap={{ scale: 0.95 }}
                      onClick={() => selectContact(c)}
                      className="contact-pill"
                      style={contactCard}
                    >
                      <div style={{ ...avatarCircle, background: c.color }}>
                        {c.name.charAt(0)}
                      </div>
                      <span style={contactNameShort}>{c.name.split(' ')[0]}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="glass-panel" style={{ padding: "24px", marginBottom: 32 }}>
                <p style={labelStyle}>PAYEE UPI ID</p>
                <div style={inputContainer}>
                  <Search size={18} style={inputIcon} />
                  <input 
                    placeholder="Enter Name or UPI ID"
                    style={fullInput}
                    value={receiver}
                    onChange={(e) => setReceiver(e.target.value)}
                  />
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNextStep}
                style={primaryBtn}
              >
                Continue
              </motion.button>
              
              <p style={{ marginTop: 24, fontSize: 11, color: "rgba(255,255,255,0.4)", textAlign: "center" }}>
                Funds will be converted from INR to ETH and sent to the merchant portal.
              </p>
            </motion.div>
          )}

          {/* STEP 2: AMOUNT */}
          {step === "AMOUNT" && (
            <motion.div 
              key="step-amount"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ width: "100%", textAlign: "center" }}
            >
              <div style={{ marginBottom: 40 }}>
                <div style={{ ...avatarCircleFull, margin: "0 auto 12px", background: "#8B5CF6" }}>
                  {receiver.charAt(0).toUpperCase()}
                </div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{receiverName || receiver.split('@')[0]}</h3>
                <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13 }}>{receiver}</p>
              </div>

              <div style={{ marginBottom: 40 }}>
                <div style={amountDisplay}>
                  <span style={currencySymbol}>₹</span>
                  <input 
                    type="number"
                    autoFocus
                    placeholder="0"
                    style={amountInput}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                {amount && <p style={{ fontSize: 14, color: "var(--primary)", fontWeight: 600, marginTop: 8 }}>≈ {calculateEth(amount)} ETH</p>}
                {error && <p style={errorText}>{error}</p>}
                
                <div style={chipContainer}>
                  {["100", "500", "1000", "5000"].map(val => (
                    <button key={val} className="amount-chip" onClick={() => setAmount(val)} style={chipStyle}>+₹{val}</button>
                  ))}
                </div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleNextStep} style={primaryBtn}>Review & Convert</motion.button>
            </motion.div>
          )}

          {/* STEP 3: REVIEW */}
          {step === "REVIEW" && (
            <motion.div 
              key="step-review"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              style={{ width: "100%" }}
            >
              <h2 style={titleStyle}>Review <br /><span style={{ color: "var(--primary)" }}>Transaction</span></h2>
              
              <div className="glass-panel" style={{ padding: "28px", marginBottom: 32, position: "relative", overflow: "hidden" }}>
                <div style={cardGlow} />
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 30 }}>
                  <Wallet size={32} color="rgba(99, 102, 241, 0.6)" />
                  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>WEB3 WALLET (METAMASK)</span>
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 4 }}>{calculateEth(amount)} ETH</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>Value in INR: ₹{Number(amount).toLocaleString()}</div>
                
                <div style={{ marginTop: 40, borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 20 }}>
                  <p style={{ margin: "0 0 4px 0", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>RECIPIENT ADDRESS</p>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 600, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis" }}>{MERCHANT_ADDRESS}</p>
                </div>
              </div>

              {error && <p style={{ ...errorText, textAlign: "center", marginBottom: 16 }}>{error}</p>}

              <motion.button 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={startPayment}
                style={{ ...primaryBtn, background: "linear-gradient(135deg, #7C3AED, #DB2777)" }}
              >
                {!account ? "Connect MetaMask" : "Send ETH via MetaMask"}
              </motion.button>
            </motion.div>
          )}

          {/* STEP 4: AUTH / PENDING SIMULATION */}
          {(step === "AUTH" || step === "PROCESSING") && (
            <motion.div 
              key="step-processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={statusFullPage}
            >
              <div style={authCircle}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                  {step === "AUTH" ? <Wallet size={64} color="var(--primary)" /> : <Loader2 size={64} color="var(--primary)" />}
                </motion.div>
                {step === "AUTH" && <div style={scanningBar} />}
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
                {step === "AUTH" ? "Waiting for MetaMask..." : "Processing Transaction"}
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: 14, maxWidth: 280, margin: "0 auto" }}>
                {step === "AUTH" 
                  ? "Please confirm the transaction popup in your MetaMask extension." 
                  : "Deducting ETH from your wallet and updating the ledger."}
              </p>
              
              {txHash && (
                <a 
                  href={`https://sepolia.etherscan.io/tx/${txHash}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ marginTop: 20, color: "var(--primary)", fontSize: 12, display: "flex", alignItems: "center", gap: 6, justifyContent: "center", textDecoration: "none" }}
                >
                  View on Etherscan <ExternalLink size={12} />
                </a>
              )}
            </motion.div>
          )}

          {/* STEP 5: SUCCESS RECEIPT */}
          {step === "SUCCESS" && (
            <motion.div key="step-success" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ width: "100%" }}>
              <div style={{ textAlign: "center", marginBottom: 32 }}>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", damping: 10, stiffness: 100, delay: 0.2 }} style={successIconBox}>
                  <CheckCircle2 size={64} color="#10B981" />
                </motion.div>
                <h2 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 6px 0" }}>Transfer Successful</h2>
                <p style={{ color: "#10B981", fontWeight: 600, fontSize: 14 }}>Blockchain transaction confirmed</p>
              </div>

              <div className="glass-panel" style={{ padding: "32px", marginBottom: 24 }}>
                <div style={{ textAlign: "center", marginBottom: 28, borderBottom: "1px dashed rgba(255,255,255,0.1)", paddingBottom: 20 }}>
                   <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 4 }}>₹{Number(amount).toLocaleString()}</div>
                   <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>Value Deducted ({calculateEth(amount)} ETH)</p>
                </div>

                <div style={receiptDetail}><p style={recLabel}>RECIPIENT</p><p style={recValue}>{receiverName || receiver}</p></div>
                <div style={receiptDetail}><p style={recLabel}>TRANSACTION HASH</p><p style={{ ...recValue, fontSize: 10, color: "var(--primary)", overflow: "hidden", textOverflow: "ellipsis" }}>{txHash}</p></div>
                <div style={receiptDetail}><p style={recLabel}>NETWORK</p><p style={recValue}>Ethereum (Sepolia Testnet)</p></div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate('/expenses')} style={primaryBtn}>Back to Dashboard</motion.button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      <div style={footerStyle}>
        <ShieldCheck size={14} color="#10B981" />
        <span>WEB3 PROTOCOL V1 • SEPOLIA NETWORK</span>
      </div>
    </div>
  );
};

// --- STYLES ---
const containerStyle: React.CSSProperties = { padding: "20px 24px", minHeight: "100vh", background: "#050507", color: "white", display: "flex", flexDirection: "column", overflowX: "hidden" };
const headerStyle: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, height: 48 };
const backBtn: React.CSSProperties = { width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "none", color: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
const walletBadge: React.CSSProperties = { display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.05)", padding: "8px 16px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.1)" };
const contentWrapper: React.CSSProperties = { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 600, margin: "0 auto", width: "100%" };
const titleStyle: React.CSSProperties = { fontSize: 42, fontWeight: 800, letterSpacing: "-1px", lineHeight: 1, margin: "20px 0 40px", textAlign: "left" };
const labelStyle: React.CSSProperties = { fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", letterSpacing: 2, marginBottom: 16 };
const recentContainer: React.CSSProperties = { display: "flex", gap: 16, overflowX: "auto", paddingBottom: 10, msOverflowStyle: "none", scrollbarWidth: "none" };
const contactCard: React.CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, minWidth: 70, cursor: "pointer" };
const avatarCircle: React.CSSProperties = { width: 56, height: 56, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "white", boxShadow: "0 8px 16px rgba(0,0,0,0.3)" };
const avatarCircleFull: React.CSSProperties = { width: 80, height: 80, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700, color: "white", boxShadow: "0 12px 24px rgba(0,0,0,0.4)" };
const contactNameShort: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.8)" };
const inputContainer: React.CSSProperties = { position: "relative", display: "flex", alignItems: "center" };
const inputIcon: React.CSSProperties = { position: "absolute", left: 16, color: "rgba(255,255,255,0.4)" };
const fullInput: React.CSSProperties = { width: "100%", height: 56, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 16, padding: "0 20px 0 52px", color: "white", fontSize: 15, outline: "none" };
const primaryBtn: React.CSSProperties = { width: "100%", height: 60, borderRadius: 20, background: "var(--primary)", border: "none", color: "white", fontSize: 18, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 40px rgba(99, 102, 241, 0.2)" };
const amountDisplay: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 4 };
const currencySymbol: React.CSSProperties = { fontSize: 40, fontWeight: 300, color: "rgba(255,255,255,0.4)" };
const amountInput: React.CSSProperties = { background: "none", border: "none", color: "white", fontSize: 72, fontWeight: 800, width: "auto", textAlign: "center", outline: "none" };
const chipContainer: React.CSSProperties = { display: "flex", justifyContent: "center", gap: 10, marginTop: 24 };
const chipStyle: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "8px 16px", color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer" };
const errorText: React.CSSProperties = { color: "#FF4D4D", fontSize: 13, marginTop: 8, fontWeight: 500 };
const cardGlow: React.CSSProperties = { position: "absolute", top: -50, right: -50, width: 200, height: 200, background: "radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 70%)", pointerEvents: "none" };
const statusFullPage: React.CSSProperties = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "#050507", zIndex: 1000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" };
const authCircle: React.CSSProperties = { width: 140, height: 140, borderRadius: "50%", background: "rgba(99, 102, 241, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32, position: "relative", overflow: "hidden" };
const scanningBar: React.CSSProperties = { position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "#8B5CF6", boxShadow: "0 0 15px #8B5CF6", animation: "scan 2s ease-in-out infinite" };
const successIconBox: React.CSSProperties = { width: 120, height: 120, borderRadius: "50%", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" };
const receiptDetail: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, marginBottom: 20, textAlign: "left" };
const recLabel: React.CSSProperties = { margin: 0, color: "var(--text-muted)", fontSize: 11, fontWeight: 700, letterSpacing: 1 };
const recValue: React.CSSProperties = { margin: 0, fontWeight: 600, fontSize: 14 };
const footerStyle: React.CSSProperties = { marginTop: "auto", padding: "20px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 10, fontWeight: 800, color: "rgba(255,255,255,0.3)", letterSpacing: 1.5 };

export default Payment;