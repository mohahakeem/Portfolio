import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { getErrorMessage } from '../../services/api.js';

export default function AdminLogin() {
  const { admin, checking, login } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (checking) return <div className="screen-state">Checking your session…</div>;
  if (admin) return <Navigate to="/admin/dashboard" replace />;

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      await login(Object.fromEntries(new FormData(form).entries()));
      toast.success('Welcome back.');
      navigate('/admin/dashboard', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <a className="login-back" href="/">
        <ArrowLeft size={16} /> Back to portfolio
      </a>
      <div className="login-panel">
        <span className="login-symbol">
          <LockKeyhole size={23} />
        </span>
        <span className="eyebrow">CONTENT STUDIO</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your portfolio content.</p>
        <form onSubmit={submit}>
          <label className="form-field">
            <span>Email address</span>
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          {error && (
            <div className="inline-error" role="alert">
              <KeyRound size={15} />
              {error}
            </div>
          )}
          <button className="button login-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'} <ArrowLeft className="login-arrow" size={16} />
          </button>
        </form>
        <small>For authorised person only</small>
      </div>
      <span className="login-footer">A secure space to manage your portfolio, projects and professional presence.</span>
    </main>
  );
}
