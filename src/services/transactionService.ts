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

export const addTransaction = (amount: number, receiver: string) => {
  const currentBalance = getBalance();
  if (amount > currentBalance) throw new Error("Paise khatam! Insufficient Balance.");

  const prevHash = chain.length > 0 ? chain[chain.length - 1].hash : "0000_GENESIS";
  const category = detectCategory(receiver);
  const timestamp = new Date().toISOString();
  
  // Secure Blockchain Hashing
  const rawData = `${prevHash}${timestamp}${amount}${receiver}`;
  const hash = CryptoJS.SHA256(rawData).toString();

  const newBlock: Transaction = { amount, receiver, category, timestamp, prevHash, hash };
  
  chain.push(newBlock);
  localStorage.setItem("blockchain", JSON.stringify(chain));
  
  return newBlock;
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