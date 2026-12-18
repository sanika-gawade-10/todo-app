import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Auth({ mode }) {
  const { login, register } = useAuth();
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await (isLogin ? login(form) : register(form)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <section className="auth-pitch">
        <h1>Tasklane</h1>
        <p>Calm focus, clear lanes. Every task stays private to your account.</p>
        <ul className="lane-demo" aria-hidden="true">
          <li className="high">Send invoice to client</li>
          <li className="medium">Book dentist</li>
          <li className="low done">Renew library card</li>
        </ul>
      </section>
      <form className="auth-card" onSubmit={submit}>
        <h2>{isLogin ? 'Sign in' : 'Create your account'}</h2>
        {!isLogin && (
          <label>Name<input value={form.name} onChange={set('name')} required autoComplete="name" /></label>
        )}
        <label>Email<input type="email" value={form.email} onChange={set('email')} required autoComplete="email" /></label>
        <label>
          Password
          <input type="password" value={form.password} onChange={set('password')} required minLength={isLogin ? 1 : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'} />
          {!isLogin && <small>At least 8 characters</small>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}</button>
        <p className="switch">
          {isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already registered? <Link to="/login">Sign in</Link></>}
        </p>
      </form>
    </div>
  );
}
