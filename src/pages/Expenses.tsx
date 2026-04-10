import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Coffee, ShoppingBag, Zap, CreditCard, Beef, Utensils, Hash } from "lucide-react";
import { getChain, getWeeklyStats } from "../services/transactionService";

const Expenses = () => {
  const chain = getChain();
  const stats = getWeeklyStats();
  const reversedChain = [...chain].reverse();

  // Helper to get an icon based on category/memo
  const getIcon = (category: string) => {
    const catLower = category.toLowerCase();
    if (catLower.includes('food') || catLower.includes('burger')) return <Utensils size={20} color="#ff9800" />;
    if (catLower.includes('coffee')) return <Coffee size={20} color="#795548" />;
    if (catLower.includes('shopping')) return <ShoppingBag size={20} color="#e91e63" />;
    if (catLower.includes('electricity') || catLower.includes('utility')) return <Zap size={20} color="#ffeb3b" />;
    if (catLower.includes('meat') || catLower.includes('beef')) return <Beef size={20} color="#f44336" />;
    return <CreditCard size={20} color="var(--primary)" />;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div style={{ padding: "24px", minHeight: "100vh" }}>
      
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "30px" }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-muted)', marginRight: '16px', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={24} />
        </Link>
        <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800" }}>Analytics</h1>
      </div>

      {/* Summary Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel"
        style={{ padding: "24px", borderRadius: "24px", marginBottom: "32px", background: "linear-gradient(135deg, rgba(30,30,30,0.6) 0%, rgba(15,15,15,0.6) 100%)" }}
      >
        <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: "0 0 12px 0", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>7 Day Output</p>
        <h2 style={{ fontSize: "40px", margin: 0, fontWeight: "800" }}>
          <span style={{color: 'var(--primary)'}}>₹</span>{stats.total.toLocaleString('en-IN')}
        </h2>
        <div style={{ marginTop: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ background: "rgba(99, 102, 241, 0.15)", color: "var(--primary)", padding: "6px 14px", borderRadius: "20px", fontSize: "13px", fontWeight: "700" }}>
            {stats.count} Transfers
          </div>
          <span style={{ color: "var(--text-muted)", fontSize: "13px", fontWeight: "500" }}>Top: {stats.percent > 0 ? 'Food Category' : 'General'}</span>
        </div>
      </motion.div>

      {/* Transaction List */}
      <h3 style={{ fontSize: "18px", marginBottom: "20px", fontWeight: "700", color: "var(--text-main)" }}>Past Transactions</h3>
      
      {reversedChain.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: "center", marginTop: "60px", color: "var(--text-muted)" }}>
          <CreditCard size={48} opacity={0.2} style={{ marginBottom: "16px" }} />
          <p style={{ margin: 0, fontSize: "16px", fontWeight: "500" }}>No transactions yet.</p>
        </motion.div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {reversedChain.map((block, i) => (
            <motion.div key={i} variants={itemVariants} className="glass-panel" style={{ padding: "16px 20px", borderRadius: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <div style={{ background: "rgba(0,0,0,0.3)", width: "48px", height: "48px", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--border-glass)" }}>
                    {getIcon(block.category)}
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>{block.receiver}</h4>
                    <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)", fontWeight: "500" }}>
                      {new Date(block.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric'})} • {new Date(block.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <h4 style={{ margin: 0, color: "var(--text-main)", fontSize: "16px", fontWeight: "800" }}>-₹{block.amount}</h4>

              </div>
              
              {/* Hash tag subtle display */}
              <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px dashed var(--border-glass)", display: "flex", alignItems: "center", gap: "6px", fontSize: "10px", color: "var(--text-dim)", fontFamily: "'Consolas', monospace" }}>
                <Hash size={12} color="var(--primary)" /> {block.hash.substring(0, 32)}...
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

    </div>
  );
};

export default Expenses;