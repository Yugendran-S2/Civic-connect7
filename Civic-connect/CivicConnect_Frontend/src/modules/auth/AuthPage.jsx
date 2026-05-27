import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login as loginAPI, registerCitizen, forgotPassword, verifySecurityAnswer, resetPasswordWithToken } from '../../services/api';
import { toast } from 'react-toastify';
import { FieldError } from '../../components/ui';
import { validate, required, email as emailRule, minLen, exactDigits, passwordStrength, dobAtLeast } from '../../utils/validators';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

function PasswordInput({ id, name, value, onChange, placeholder, autoComplete, hasError }) {
  const [show, setShow] = useState(false);
  return (
    <div className="gov-pw-wrap">
      <input
        id={id}
        name={name}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={hasError ? 'input-error gov-pw-input' : 'gov-pw-input'}
      />
      <button
              type="button"
              className="gov-pw-toggle"
              onClick={() => setShow(s => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {show ? (

                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <line x1="2" y1="2" x2="22" y2="22" />
                </svg>
              ) : (

                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
    </div>
  );
}

function getPasswordStrength(pw) {
  if (!pw) return { label: '', color: '#94a3b8', percent: 0 };
  let score = 0;
  if (pw.length >= 8)               score++;
  if (pw.length >= 12)              score++;
  if (/[A-Z]/.test(pw))             score++;
  if (/[a-z]/.test(pw))             score++;
  if (/[0-9]/.test(pw))             score++;
  if (/[^A-Za-z0-9]/.test(pw))      score++;
  if (score <= 2) return { label: 'Weak',   color: '#dc2626', percent: 25 };
  if (score <= 3) return { label: 'Fair',   color: '#ea580c', percent: 50 };
  if (score <= 4) return { label: 'Good',   color: '#d97706', percent: 75 };
  return            { label: 'Strong', color: '#059669', percent: 100 };
}

export default function AuthPage({ initialTab = 'login' }) {
  const [tab, setTab] = useState(initialTab);
  return (
    <div className="gov-auth-shell">
      <div className="gov-auth-card">
        <div className="gov-auth-card__strip" aria-hidden="true" />
        <AuthTabs current={tab} onChange={setTab} />
        <div className="gov-auth-body">
          {tab === 'login'    && <LoginForm    onSwitchToRegister={() => setTab('register')} />}
          {tab === 'register' && <RegisterForm onSwitchToLogin={()    => setTab('login')} />}
        </div>
      </div>
    </div>
  );
}

function AuthTabs({ current, onChange }) {
  return (
    <div className="gov-auth-tabs" role="tablist">
      <button
        role="tab"
        aria-selected={current === 'login'}
        onClick={() => onChange('login')}
        className={`gov-auth-tab ${current === 'login' ? 'gov-auth-tab--active' : ''}`}
      >
        Login
      </button>
      <button
        role="tab"
        aria-selected={current === 'register'}
        onClick={() => onChange('register')}
        className={`gov-auth-tab ${current === 'register' ? 'gov-auth-tab--active' : ''}`}
      >
        Register
      </button>
    </div>
  );
}

function LoginForm({ onSwitchToRegister }) {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [showForgot, setShowForgot] = useState(false);

  const RULES = {
    email:    [required('Email'), emailRule()],
    password: [required('Password')],
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validate({ email, password }, RULES);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setError('');
    setLoading(true);
    try {
      const res = await loginAPI(email, password);
      loginUser(res.data);
      toast.success(`Welcome back, ${res.data.name}!`);
      if (res.data.mustChangePassword) {
        navigate('/force-change-password');
        return;
      }
      const landingByRole = {
        CITY_ADMINISTRATOR: '/admin',
        DEPARTMENT_HEAD:    '/reports',
        SERVICE_OFFICER:    '/officer/dashboard',
        COMPLIANCE_OFFICER: '/compliance',
        CITIZEN:            '/service-requests',
      };
      navigate(landingByRole[res.data.role] || '/profile');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Login failed. Check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="gov-auth-title">Sign in to your account</h2>
      <p className="gov-auth-subtitle">Access civic services and track your requests.</p>

      {error && <div className="gov-auth-error"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}

      <form onSubmit={handleSubmit} className="gov-auth-form" noValidate>
        <div className="form-group">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email" type="email" value={email}
            onChange={e => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: undefined }); }}
            placeholder="you@example.com" autoComplete="email"
            className={errors.email ? 'input-error' : ''}
          />
          <FieldError message={errors.email} />
        </div>
        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={e => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: undefined }); }}
            placeholder="Enter your password"
            autoComplete="current-password"
            hasError={!!errors.password}
          />
          <FieldError message={errors.password} />
        </div>
        <button type="submit" className="gov-auth-submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="gov-auth-aux">
        <button type="button" className="gov-auth-link" onClick={() => setShowForgot(v => !v)}>
          {showForgot ? 'Hide' : 'Forgot password?'}
        </button>
        <span style={{ color: 'var(--gov-text-muted)' }}>
          New here?{' '}
          <button type="button" className="gov-auth-link" onClick={onSwitchToRegister}>
            Create an account
          </button>
        </span>
      </div>

      {showForgot && <ForgotPasswordPanel onDone={() => setShowForgot(false)} />}
    </>
  );
}

function ForgotPasswordPanel({ onDone }) {

  const [step, setStep] = useState('email');

  const [email, setEmail] = useState('');
  const [questions, setQuestions] = useState([]);
  const [triedWrong, setTriedWrong] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitEmail = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setQuestions(res.data || []);
      setTriedWrong([]);
      setSelectedQuestion('');
      setAnswer('');
      setStep('pick');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not find your security questions.');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (!selectedQuestion) {
      setError('Please choose a question.');
      return;
    }
    if (!answer.trim()) {
      setError('Please enter your answer.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await verifySecurityAnswer(email, selectedQuestion, answer);
      setResetToken(res.data.resetToken);
      setStep('newpassword');
    } catch (err) {

      const newTried = [...triedWrong, selectedQuestion];
      setTriedWrong(newTried);
      setAnswer('');
      setSelectedQuestion('');
      if (newTried.length >= 3) {
        setStep('locked');
      } else {
        setError(err.response?.data?.message || 'Incorrect answer. Try another question.');
      }
    } finally {
      setLoading(false);
    }
  };

  const submitNewPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await resetPasswordWithToken(resetToken, newPassword);
      setStep('success');
      toast.success('Password reset successful!');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const remaining = questions.filter(q => !triedWrong.includes(q));

  return (
    <div className="gov-forgot-panel">
      <h4>Reset your password</h4>

      {error && <div className="gov-auth-error"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}

      {step === 'email' && (
        <form onSubmit={submitEmail} className="gov-auth-form" noValidate>
          <p>Enter the email address on your citizen account.</p>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>
          <button type="submit" className="gov-auth-submit" disabled={loading}>
            {loading ? 'Looking up…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'pick' && (
        <form onSubmit={submitAnswer} className="gov-auth-form" noValidate>
          <p>Pick one of your security questions and answer it. You have <strong>{remaining.length}</strong> {remaining.length === 1 ? 'try' : 'tries'} left.</p>
          <div className="form-group">
            <label>Choose a question</label>
            <select value={selectedQuestion} onChange={e => setSelectedQuestion(e.target.value)} required>
              <option value="" disabled>— Select a question —</option>
              {remaining.map(q => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Your Answer</label>
            <input type="text" value={answer} onChange={e => setAnswer(e.target.value)} required />
          </div>
          <button type="submit" className="gov-auth-submit" disabled={loading}>
            {loading ? 'Verifying…' : 'Verify Answer'}
          </button>
        </form>
      )}

      {step === 'newpassword' && (
        <form onSubmit={submitNewPassword} className="gov-auth-form" noValidate>
          <p>Answer verified. Set a new password.</p>
          <div className="form-group">
            <label>New Password</label>
            <PasswordInput value={newPassword} onChange={e => setNewPassword(e.target.value)}
              placeholder="Min 8 characters" />
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <PasswordInput value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password" />
          </div>
          <button type="submit" className="gov-auth-submit" disabled={loading}>
            {loading ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
      )}

      {step === 'success' && (
        <div className="gov-auth-success">
          <CheckCircle2 size={16} className="inline-icon" /> Password has been reset. You can sign in now.
          <div style={{ marginTop: 10 }}>
            <button type="button" className="gov-auth-link" onClick={onDone}>Close</button>
          </div>
        </div>
      )}

      {step === 'locked' && (
        <div className="gov-auth-error" style={{ padding: 16 }}>
          You answered all three security questions incorrectly. For your safety, password reset is
          not available right now. Please <strong>contact the City Administrator</strong> to recover your account.
          <div style={{ marginTop: 10 }}>
            <button type="button" className="gov-auth-link" onClick={onDone}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RegisterForm({ onSwitchToLogin }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [errors, setErrors]   = useState({});
  const [form, setForm]       = useState({
    name: '', email: '', password: '', phone: '',
    dob: '', gender: 'MALE', address: '', contactInfo: '',
  });

  const RULES = {
    name:        [required('Name'), minLen(2, 'Name')],
    email:       [required('Email'), emailRule()],
    password:    [required('Password'), passwordStrength()],
    phone:       [required('Phone'), exactDigits(10, 'Phone')],
    dob:         [required('Date of Birth'), dobAtLeast(13)],
    address:     [required('Address'), minLen(15, 'Address')],
    contactInfo: [required('Contact Info'), minLen(5, 'Contact Info')],
  };

  const onChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (errors[e.target.name]) {
      const fe = validate(next, { [e.target.name]: RULES[e.target.name] || [] });
      setErrors({ ...errors, [e.target.name]: fe[e.target.name] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validate(form, RULES);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setError('');
    setLoading(true);
    try {
      await registerCitizen(form);
      toast.success('Registration successful! Please login to continue.');
      onSwitchToLogin();
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Registration failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(form.password);

  return (
    <>
      <h2 className="gov-auth-title">Citizen registration</h2>
      <p className="gov-auth-subtitle">Create your CivicConnect citizen account.</p>

      {error && <div className="gov-auth-error"><AlertTriangle size={16} className="inline-icon" /> {error}</div>}

      <form onSubmit={handleSubmit} className="gov-auth-form" noValidate>
        <div className="gov-auth-row">
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={onChange} placeholder="John Doe"
              className={errors.name ? 'input-error' : ''} />
            <FieldError message={errors.name} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} placeholder="you@example.com"
              className={errors.email ? 'input-error' : ''} />
            <FieldError message={errors.email} />
          </div>
        </div>

        <div className="gov-auth-row">
          <div className="form-group">
            <label>Password</label>
            <PasswordInput name="password" value={form.password} onChange={onChange}
              placeholder="Min 8 characters with upper, lower, digit"
              hasError={!!errors.password} />
            <FieldError message={errors.password} />
            {form.password && !errors.password && (
              <>
                <div className="gov-pw-bar">
                  <div className="gov-pw-bar__fill" style={{ width: `${strength.percent}%`, background: strength.color }} />
                </div>
                <div className="gov-pw-label" style={{ color: strength.color }}>{strength.label}</div>
              </>
            )}
          </div>
          <div className="form-group">
            <label>Phone (10 digits)</label>
            <input name="phone" value={form.phone} onChange={onChange} maxLength={10}
              placeholder="9876543210"
              className={errors.phone ? 'input-error' : ''} />
            <FieldError message={errors.phone} />
          </div>
        </div>

        <div className="gov-auth-row">
          <div className="form-group">
            <label>Date of Birth</label>
            <input name="dob" type="date" value={form.dob} onChange={onChange}
              className={errors.dob ? 'input-error' : ''} />
            <FieldError message={errors.dob} />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select name="gender" value={form.gender} onChange={onChange}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Address</label>
          <input name="address" value={form.address} onChange={onChange}
            placeholder="123 Main Street, City, State"
            className={errors.address ? 'input-error' : ''} />
          <FieldError message={errors.address} />
        </div>
        <div className="form-group">
          <label>Contact Info</label>
          <input name="contactInfo" value={form.contactInfo} onChange={onChange}
            placeholder="Alternate phone or emergency contact"
            className={errors.contactInfo ? 'input-error' : ''} />
          <FieldError message={errors.contactInfo} />
        </div>

        <button type="submit" className="gov-auth-submit" disabled={loading}>
          {loading ? 'Registering…' : 'Create Account'}
        </button>
      </form>

      <div className="gov-auth-aux" style={{ justifyContent: 'flex-end' }}>
        <span style={{ color: 'var(--gov-text-muted)' }}>
          Already have an account?{' '}
          <button type="button" className="gov-auth-link" onClick={onSwitchToLogin}>Sign in</button>
        </span>
      </div>
    </>
  );
}
