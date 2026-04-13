import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Lock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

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
  transition: 'border-color 0.2s, box-shadow 0.2s',
  fontFamily: 'inherit',
};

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

const LoginPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { fullName: '', email: '', password: '' }
  });

  const getInputStyle = (field: string, hasError?: boolean): React.CSSProperties => ({
    ...inputStyle,
    borderColor: hasError ? '#f85149' : focusedField === field ? '#58a6ff' : '#30363d',
    boxShadow: focusedField === field && !hasError ? '0 0 0 3px rgba(88,166,255,0.1)' : 'none',
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('http://localhost:8000/api/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Login failed');
      }

      // Store token and user data
      localStorage.setItem('finz_token', result.token);
      localStorage.setItem('finz_user', JSON.stringify({
        ...result.user,
        // We might want to keep the existing wallet address if it was stored locally
        createdAt: new Date().toISOString()
      }));

      // Trigger auth change event for the app
      window.dispatchEvent(new Event('auth-change'));
      window.location.href = '/';
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };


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
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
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
              color: '#fff', fontWeight: 900, fontSize: 20,
              boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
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
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#e6edf3', margin: '0 0 8px' }}>Welcome Back</h1>
            <p style={{ fontSize: 13.5, color: '#8b949e', margin: 0, lineHeight: 1.5 }}>
              Sign in to your Finz account.{' '}
              <span
                onClick={() => window.location.href = '/signup'}
                style={{ color: '#58a6ff', cursor: 'pointer', fontWeight: 600 }}
              >
                Don't have an account?
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
              {/* Full Name */}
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

              {/* Email */}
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

              {/* Password */}
              <Field
                label="Password"
                icon={<Lock size={15} />}
                error={errors.password?.message}
                input={
                  <div style={{ position: 'relative', width: '100%' }}>
                    <input
                      {...register('password', { required: 'Password is required' })}
                      placeholder="Your password"
                      type={showPass ? 'text' : 'password'}
                      style={{ ...getInputStyle('password', !!errors.password), paddingRight: 40 }}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', color: '#484f58', cursor: 'pointer',
                        padding: 0, display: 'flex', fontSize: 16,
                      }}
                    >
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                }
              />
            </div>

            {/* Error message */}
            {errorMsg && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.25)',
                borderRadius: 8, padding: '10px 14px',
                fontSize: 12, color: '#f85149', fontWeight: 600, marginBottom: 16,
              }}>
                <AlertCircle size={14} /> {errorMsg}
              </div>
            )}

            {/* Submit */}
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
                  <span style={{
                    width: 14, height: 14, border: '2px solid #58a6ff',
                    borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block',
                    animation: 'spin 0.7s linear infinite'
                  }} />
                  Signing In...
                </span>
              ) : (
                <>Sign In <span style={{ fontSize: 18 }}>→</span></>
              )}
            </button>

            {/* Footer */}
            <p style={{ textAlign: 'center', fontSize: 11, color: '#484f58', marginTop: 16, lineHeight: 1.6 }}>
              By signing in you agree to our{' '}
              <span style={{ color: '#8b949e', cursor: 'pointer', textDecoration: 'underline' }}>Terms of Service</span>
              {' '}and{' '}
              <span style={{ color: '#8b949e', cursor: 'pointer', textDecoration: 'underline' }}>Privacy Policy</span>.
            </p>
          </form>
        </div>
      </motion.div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #484f58; }
        input { font-family: inherit; }
      `}</style>
    </div>
  );
};

export default LoginPage;
