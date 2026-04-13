// src/services/transactionService.ts
import CryptoJS from 'crypto-js';

export interface Transaction {
  amount: number;
  receiver: string;
  category: string;
  timestamp: string;
  prevHash: string;
  hash: string;
}
export const getFinanceScore = () => {
  const b = getBalance();
  const score = Math.min(100, Math.max(0, Math.floor((b / INITIAL_BALANCE) * 100)));
  return score;
};
export const getTotalSpent = () => {

  return chain.reduce((acc, block) => acc + block.amount, 0);
};
export const verifyChainIntegrity = () => {

  for (let i = 1; i < chain.length; i++) {
    const currentBlock = chain[i];
    const prevBlock = chain[i - 1];

    // Check if current block's prevHash matches actual hash of previous block
    if (currentBlock.prevHash !== prevBlock.hash) {
      return { status: false, error: `Block ${i} is corrupted!` };
    }

    // Re-calculate hash to see if data inside was changed
    const rawData = `${currentBlock.prevHash}${currentBlock.timestamp}${currentBlock.amount}${currentBlock.receiver}`;
    const recalculatedHash = CryptoJS.SHA256(rawData).toString();
    
    if (currentBlock.hash !== recalculatedHash) {
      return { status: false, error: `Data in Block ${i} was tampered!` };
    }
  }
  return { status: true };
};
const INITIAL_BALANCE = 80000;

// Helper: Get chain from localStorage safely
const getStoredChain = (): Transaction[] => {
  try {
    const stored = localStorage.getItem("blockchain");
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to parse blockchain from localStorage", e);
    return [];
  }
};

// State (In-memory cache)
let chain: Transaction[] = getStoredChain();

export const getChain = () => chain;

export const getBalance = () => {
  const totalSpent = chain.reduce((acc, block) => acc + block.amount, 0);
  return INITIAL_BALANCE - totalSpent;
};

// transactionService.ts mein detectCategory ko update karo
const detectCategory = (receiver: string) => {
  const r = receiver.toLowerCase();
  
  // UPI handle based detection
  if (r.includes("swiggy") || r.includes("zomato") || r.includes("food")) return "Food 🍔";
  if (r.includes("uber") || r.includes("ola") || r.includes("irctc")) return "Travel 🚕";
  if (r.includes("amazon") || r.includes("flipkart") || r.includes("myntra")) return "Shopping 🛍️";
  
  return "Personal 💸"; // Default for peer-to-peer UPI transfers
};

export const addTransaction = (amount: number, receiver: string, manualCategory?: string, customDate?: string) => {
  const currentBalance = getBalance();
  if (amount > currentBalance) throw new Error("Paise khatam! Insufficient Balance.");

  const prevHash = chain.length > 0 ? chain[chain.length - 1].hash : "0000_GENESIS";
  const category = manualCategory || detectCategory(receiver);
  const timestamp = customDate ? new Date(customDate).toISOString() : new Date().toISOString();
  
  // Secure Blockchain Hashing (Keeping the original structure for simplicity)
  const rawData = `${prevHash}${timestamp}${amount}${receiver}`;
  const hash = CryptoJS.SHA256(rawData).toString();

  const newBlock: Transaction = { amount, receiver, category, timestamp, prevHash, hash };
  
  chain.push(newBlock);
  
  // Sort chain by timestamp to maintain chronological order in the ledger
  chain.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  
  localStorage.setItem("blockchain", JSON.stringify(chain));
  
  return newBlock;
};


export const getCategoryDistribution = () => {
  const distribution: Record<string, number> = {};
  chain.forEach(block => {
    const cat = block.category || "Other";
    distribution[cat] = (distribution[cat] || 0) + block.amount;
  });
  return Object.entries(distribution).map(([label, value]) => ({ label, value }));
};

export const getDailySpending = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daily = [0, 0, 0, 0, 0, 0, 0];
  
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  chain.filter(b => new Date(b.timestamp) >= weekAgo).forEach(b => {
    const dayIndex = new Date(b.timestamp).getDay();
    daily[dayIndex] += b.amount;
  });
  
  return { daily, labels: days };
};

export const getMonthlyTrend = () => {
  // Hardcoded historical data for trend visualization if the chain is short
  const historical = [
    { month: 'Jan', spending: 9100, category: 'actual' },
    { month: 'Feb', spending: 11200, category: 'actual' },
    { month: 'Mar', spending: 12740, category: 'actual' },
  ];
  
  const now = new Date();
  const currentMonthName = now.toLocaleString('default', { month: 'short' });
  const spentThisMonth = chain
    .filter(b => new Date(b.timestamp).getMonth() === now.getMonth())
    .reduce((acc, b) => acc + b.amount, 0);
    
  // Combine historical with actual current month
  const actual = [...historical, { month: currentMonthName, spending: spentThisMonth, category: 'actual' }];
  
  // Predict next 3 months (simple linear projection or fixed for demo)
  const predicted = [
    { month: 'May', spending: spentThisMonth * 1.05 + 500, category: 'predicted' },
    { month: 'Jun', spending: spentThisMonth * 1.1 + 800, category: 'predicted' },
    { month: 'Jul', spending: spentThisMonth * 1.15 + 1200, category: 'predicted' },
  ];
  
  return [...actual, ...predicted];
};

export const getWeeklyStats = () => {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const weeklyData = chain.filter(block => new Date(block.timestamp) >= weekAgo);

  let total = 0;
  let food = 0;

  weeklyData.forEach(block => {
    total += block.amount;
    if (block.category.includes("Food")) food += block.amount;
  });

  const percent = total > 0 ? Math.round((food / total) * 100) : 0;

  return { total, percent, count: weeklyData.length };
};