import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Calendar, Tag, CreditCard, IndianRupee, ChevronDown } from 'lucide-react';
import { addTransaction } from '../services/transactionService';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [receiver, setReceiver] = useState('');
  const [category, setCategory] = useState('Personal 💸');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);


  const categories = [
    'Food 🍔',
    'Travel 🚕',
    'Shopping 🛍️',
    'Bills ⚡',
    'Entertainment 🎬',
    'Health 🏥',
    'Personal 💸'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (!receiver) {
      setError('Please enter a description/receiver.');
      return;
    }

    setIsLoading(true);
    try {
      addTransaction(parseFloat(amount), receiver, category, date);
      onSuccess();
      onClose();
      // Reset form
      setAmount('');
      setReceiver('');
      setCategory('Personal 💸');
      setDate(new Date().toISOString().split('T')[0]);
    } catch (err: any) {
      setError(err.message || 'Failed to add transaction.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            {/* Modal */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '440px',
                background: '#0d1117',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '24px',
                padding: '32px',
                position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden'
              }}
            >
              {/* Decorative Glow */}
              <div style={{
                position: 'absolute',
                top: '-50px',
                left: '-50px',
                width: '150px',
                height: '150px',
                background: 'radial-gradient(circle, rgba(108, 123, 247, 0.15) 0%, transparent 70%)',
                pointerEvents: 'none'
              }} />

              {/* Close Button */}
              <button
                onClick={onClose}
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#9ca3af',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>

              <div style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>Add Expense</h2>
                <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>Log a manual transaction to your ledger.</p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Amount */}
                <div style={inputWrapper}>
                  <label style={labelStyle}>Amount (₹)</label>
                  <div style={{ position: 'relative' }}>
                    <IndianRupee size={16} style={iconStyle} />
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      style={{ ...inputStyle, paddingLeft: '44px' }}
                      autoFocus
                    />

                  </div>
                </div>

                {/* Receiver / Note */}
                <div style={inputWrapper}>
                  <label style={labelStyle}>Paid To / Description</label>
                  <div style={{ position: 'relative' }}>
                    <CreditCard size={16} style={iconStyle} />
                    <input
                      type="text"
                      value={receiver}
                      onChange={(e) => setReceiver(e.target.value)}
                      placeholder="e.g. Lunch at Office"
                      style={{ ...inputStyle, paddingLeft: '44px' }}
                    />

                  </div>
                </div>

                {/* Category & Date Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={inputWrapper}>
                    <label style={labelStyle}>Category</label>
                    <div style={{ position: 'relative' }}>
                      <div
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        style={{
                          ...inputStyle,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingRight: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingLeft: '2px' }}>
                          <Tag size={16} style={{ color: '#6b7280' }} />
                          <span>{category}</span>
                        </div>

                        <ChevronDown 
                          size={16} 
                          style={{ 
                            transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s'
                          }} 
                        />
                      </div>

                      <AnimatePresence>
                        {isDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            style={{
                              position: 'absolute',
                              top: 'calc(100% + 8px)',
                              left: 0,
                              right: 0,
                              background: '#161b22',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '12px',
                              zIndex: 1100,
                              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                              maxHeight: '180px',
                              overflowY: 'auto'
                            }}
                            className="category-dropdown"
                          >
                            {categories.map((cat) => (
                              <div
                                key={cat}
                                onClick={() => {
                                  setCategory(cat);
                                  setIsDropdownOpen(false);
                                }}
                                style={{
                                  padding: '12px 16px',
                                  fontSize: '14px',
                                  color: category === cat ? '#6c7bf7' : '#9ca3af',
                                  background: category === cat ? 'rgba(108, 123, 247, 0.1)' : 'transparent',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                                }}
                                onMouseEnter={(e) => {
                                  if (category !== cat) e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                }}
                                onMouseLeave={(e) => {
                                  if (category !== cat) e.currentTarget.style.background = 'transparent';
                                }}
                              >
                                {cat}
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <style>{`
                        .category-dropdown::-webkit-scrollbar {
                          width: 4px;
                        }
                        .category-dropdown::-webkit-scrollbar-track {
                          background: transparent;
                        }
                        .category-dropdown::-webkit-scrollbar-thumb {
                          background: rgba(255, 255, 255, 0.1);
                          border-radius: 10px;
                        }
                        .category-dropdown::-webkit-scrollbar-thumb:hover {
                          background: rgba(255, 255, 255, 0.2);
                        }
                      `}</style>
                    </div>
                  </div>



                  <div style={inputWrapper}>
                    <label style={labelStyle}>Date</label>
                    <div style={{ position: 'relative' }}>
                      <Calendar size={16} style={iconStyle} />
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ color: '#f87171', fontSize: '13px', margin: 0, textAlign: 'center' }}
                  >
                    {error}
                  </motion.p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    background: 'linear-gradient(135deg, #6c7bf7, #a78bfa)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '14px',
                    padding: '14px',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    marginTop: '8px',
                    boxShadow: '0 10px 20px -5px rgba(108, 123, 247, 0.4)'
                  }}
                >
                  {isLoading ? 'Processing...' : (
                    <><Plus size={18} /> Add to Ledger</>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const inputWrapper: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
};

const labelStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 700,
  color: '#6b7280',
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px 12px 44px',
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color 0.2s',
  boxSizing: 'border-box'
};


const iconStyle: React.CSSProperties = {
  position: 'absolute',
  left: '14px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: '#6b7280',
  pointerEvents: 'none'
};


export default AddExpenseModal;
