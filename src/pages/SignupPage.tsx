import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Lock, IndianRupee, CreditCard, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

// ─── Inline mini UI components (no dependency on global styles) ───────────────

const Field: React.FC<{
  label: string;
  icon: React.ReactNode;
  input: React.ReactNode;
  error?: string;
}> = ({ label, icon, input, error }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: 13, color: '#8b949e', fontWeight: 500 }}>{label}</label>
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <span style={{
        position: 'absolute', left: 12, color: '#484f58',
        display: 'flex', alignItems: 'center', pointerEvents: 'none', zIndex: 1
      }}>
        {icon}
      </span>
      {input}
    </div>
    {error && (
      <span style={{ fontSize: 11, color: '#f85149', display: 'flex', alignItems: 'center', gap: 4 }}>
        <AlertCircle size={10} /> {error}
      </span>
    )}
  </div>
);

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: 8,
  padding: '10px 14px 10px 38px',
  color: '#c9d1d9',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
  fontFamily: 'inherit',
};

const SectionDivider: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 4px' }}>
    <span style={{
      fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
      letterSpacing: '0.1em', color: '#484f58', whiteSpace: 'nowrap'
    }}>
      {title}
    </span>
    <div style={{ height: 1, flex: 1, background: '#21262d' }} />
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const SignupPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletError, setWalletError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { fullName: '', email: '', password: '', monthlyIncome: '', currentBalance: '' }
  });

  const getInputStyle = (field: string, hasError?: boolean): React.CSSProperties => ({
    ...inputStyle,
    borderColor: hasError ? '#f85149' : focusedField === field ? '#58a6ff' : '#30363d',
    boxShadow: focusedField === field && !hasError ? '0 0 0 3px rgba(88,166,255,0.1)' : 'none',
  });

  const connectWallet = async () => {
    setWalletError('');
    setIsConnecting(true);
    if (typeof window.ethereum === 'undefined') {
      setWalletError('MetaMask is not installed.');
      setIsConnecting(false);
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' }) as string[];
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setWalletConnected(true);
      }
    } catch (e: any) {
      setWalletError(e.code === 4001 ? 'Connection rejected.' : 'Failed to connect.');
    }
    setIsConnecting(false);
  };

  // Listen for MetaMask account changes
  React.useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setWalletConnected(true);
        } else {
          setWalletAddress('');
          setWalletConnected(false);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setWalletError('');

    try {
      const response = await fetch('http://localhost:8000/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          // Optional financial data can be sent here if the backend is updated to store it
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Signup failed');
      }

      // After successful signup, log in immediately
      localStorage.setItem('finz_token', result.token);
      localStorage.setItem('finz_user', JSON.stringify({
        ...result.user,
        walletAddress,
        monthlyIncome: data.monthlyIncome,
        currentBalance: data.currentBalance,
        createdAt: new Date().toISOString()
      }));

      // Trigger auth change event for the app
      window.dispatchEvent(new Event('auth-change'));
      window.location.href = '/';
    } catch (err: any) {
      setWalletError(err.message);
    } finally {
      setIsLoading(false);
    }
  };


  const metaMaskInstalled = typeof window.ethereum !== 'undefined';

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d1117',
      backgroundImage: `
        linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
      `,
      backgroundSize: '36px 36px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      overflowY: 'auto',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 420 }}
      >
        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 900, fontSize: 20, boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
            }}>
              F
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, color: '#e6edf3' }}>Finz</span>
          </div>
          <span style={{ fontSize: 12, color: '#58a6ff', fontWeight: 600, letterSpacing: '0.04em', cursor: 'pointer' }}>
            Web3 Finance
          </span>
        </div>

        {/* ── Card ── */}
        <div style={{
          background: '#161b22',
          border: '1px solid #30363d',
          borderRadius: 16,
          padding: '32px 32px 28px',
          boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
        }}>
          {/* Title */}
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#e6edf3', margin: '0 0 8px' }}>Create Account</h1>
            <p style={{ fontSize: 13.5, color: '#8b949e', margin: 0, lineHeight: 1.5 }}>
              Join Finz — smart finance meets Web3.{' '}
              <span
                onClick={() => window.location.href = '/login'}
                style={{ color: '#58a6ff', cursor: 'pointer', fontWeight: 600 }}
              >
                Already have an account?
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* ── Basic Details ── */}
            <SectionDivider title="Basic Details" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 8 }}>
              <Field
                label="Full Name"
                icon={<User size={15} />}
                error={errors.fullName?.message}
                input={
                  <input
                    {...register('fullName', { required: 'Full name is required' })}
                    placeholder="Arjun Sharma"
                    style={getInputStyle('fullName', !!errors.fullName)}
                    onFocus={() => setFocusedField('fullName')}
                    onBlur={() => setFocusedField(null)}
                  />
                }
              />
              <Field
                label="Email Address"
                icon={<Mail size={15} />}
                error={errors.email?.message}
                input={
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' }
                    })}
                    placeholder="arjun@example.com"
                    type="email"
                    style={getInputStyle('email', !!errors.email)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                }
              />
              <div>
                <Field
                  label="Password"
                  icon={<Lock size={15} />}
                  error={errors.password?.message}
                  input={
                    <div style={{ position: 'relative', width: '100%' }}>
                      <input
                        {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min. 8 characters' } })}
                        placeholder="Min. 8 characters"
                        type={showPass ? 'text' : 'password'}
                        style={{ ...getInputStyle('password', !!errors.password), paddingRight: 40 }}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#484f58', cursor: 'pointer', padding: 0, display: 'flex' }}
                      >
                        {showPass ? '🙈' : '👁'}
                      </button>
                    </div>
                  }
                />
              </div>
            </div>

            {/* ── Financial Details ── */}
            <SectionDivider title="Financial Details" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 8 }}>
              <Field
                label="Monthly Income"
                icon={<IndianRupee size={15} />}
                error={errors.monthlyIncome?.message}
                input={
                  <input
                    {...register('monthlyIncome', { required: 'Required' })}
                    placeholder="₹ 50000"
                    type="number"
                    style={getInputStyle('monthlyIncome', !!errors.monthlyIncome)}
                    onFocus={() => setFocusedField('monthlyIncome')}
                    onBlur={() => setFocusedField(null)}
                  />
                }
              />
              <Field
                label="Current Balance"
                icon={<CreditCard size={15} />}
                error={errors.currentBalance?.message}
                input={
                  <input
                    {...register('currentBalance', { required: 'Required' })}
                    placeholder="₹ 100000"
                    type="number"
                    style={getInputStyle('currentBalance', !!errors.currentBalance)}
                    onFocus={() => setFocusedField('currentBalance')}
                    onBlur={() => setFocusedField(null)}
                  />
                }
              />
            </div>

            {/* ── Web3 Integration ── */}
            <SectionDivider title="Web3 Integration" />
            <div style={{ marginBottom: 24 }}>
              {/* MetaMask Card */}
              <div style={{
                background: '#0d1117',
                border: '1px solid #30363d',
                borderRadius: 10,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: walletError || !metaMaskInstalled ? 8 : 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                    alt="MetaMask"
                    style={{ width: 36, height: 36 }}
                  />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#e6edf3' }}>MetaMask Wallet</div>
                    <div style={{ fontSize: 12, color: '#8b949e', marginTop: 2 }}>
                      {walletConnected
                        ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                        : 'Link your wallet for Web3 payments'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {walletConnected ? (
                    <CheckCircle2 size={20} color="#3fb950" />
                  ) : (
                    <>
                      <span style={{ fontSize: 11, color: '#8b949e', background: '#21262d', padding: '3px 8px', borderRadius: 6, border: '1px solid #30363d', fontWeight: 600 }}>
                        Not connected
                      </span>
                      <button
                        type="button"
                        onClick={connectWallet}
                        disabled={isConnecting}
                        style={{
                          fontSize: 12, fontWeight: 700, color: '#58a6ff',
                          background: 'none', border: '1px solid rgba(88,166,255,0.3)',
                          borderRadius: 6, padding: '4px 12px', cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        {isConnecting ? '...' : 'Connect'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* MetaMask Not Installed Warning */}
              {!metaMaskInstalled && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(210,153,34,0.08)',
                  border: '1px solid rgba(210,153,34,0.25)',
                  borderRadius: 8, padding: '10px 14px',
                  fontSize: 12, color: '#d29922', fontWeight: 600,
                }}>
                  <AlertCircle size={14} />
                  <span>
                    MetaMask is not installed.{' '}
                    <a href="https://metamask.io/download/" target="_blank" rel="noreferrer"
                      style={{ color: '#d29922', textDecoration: 'underline' }}>
                      Install it here →
                    </a>
                  </span>
                </div>
              )}
              {walletError && metaMaskInstalled && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.25)',
                  borderRadius: 8, padding: '10px 14px',
                  fontSize: 12, color: '#f85149', fontWeight: 600,
                }}>
                  <AlertCircle size={14} /> {walletError}
                </div>
              )}
            </div>

            {/* ── Submit ── */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%', padding: '13px 24px',
                background: isLoading ? '#21262d' : 'linear-gradient(135deg, #21262d 0%, #161b22 100%)',
                border: '1px solid #30363d',
                borderRadius: 10, color: '#e6edf3',
                fontWeight: 700, fontSize: 14, letterSpacing: '0.08em',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={e => { if (!isLoading) (e.currentTarget as HTMLButtonElement).style.background = 'linear-gradient(135deg, #30363d, #21262d)'; }}
              onMouseLeave={e => { if (!isLoading) (e.currentTarget as HTMLButtonElement).style.background = 'linear-gradient(135deg, #21262d 0%, #161b22 100%)'; }}
            >
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, border: '2px solid #58a6ff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  Creating Account...
                </span>
              ) : (
                <>Create Account <span style={{ fontSize: 18 }}>→</span></>
              )}
            </button>

            {/* ── Footer ── */}
            <p style={{ textAlign: 'center', fontSize: 11, color: '#484f58', marginTop: 16, lineHeight: 1.6 }}>
              By creating an account you agree to our{' '}
              <span style={{ color: '#8b949e', cursor: 'pointer', textDecoration: 'underline' }}>Terms of Service</span>
              {' '}and{' '}
              <span style={{ color: '#8b949e', cursor: 'pointer', textDecoration: 'underline' }}>Privacy Policy</span>.
            </p>
          </form>
        </div>
      </motion.div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        input::placeholder { color: #484f58; }
        input { font-family: inherit; }
      `}</style>
    </div>
  );
};

export default SignupPage;
