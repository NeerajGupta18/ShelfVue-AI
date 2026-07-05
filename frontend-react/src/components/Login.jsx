import React, { useState } from 'react';
import { login, register } from '../api.js';

export default function Login({ onLoggedIn }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', storeName: '', role: 'owner' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      localStorage.setItem('shelfvue_token', data.token);
      onLoggedIn(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>{mode === 'login' ? 'Log in to ShelfVue' : 'Create your store account'}</h2>
      <p className="muted">
        Demo login: <code>owner@shelfvue.test</code> / <code>password123</code> (after seeding)
      </p>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <>
            <div className="field">
              <label>Name</label>
              <input value={form.name} onChange={update('name')} required />
            </div>
            <div className="field">
              <label>Store name</label>
              <input value={form.storeName} onChange={update('storeName')} placeholder="My Retail Store" />
            </div>
            <div className="field">
              <label>Role</label>
              <select value={form.role} onChange={update('role')}>
                <option value="owner">Owner</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </>
        )}
        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={update('email')} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={update('password')} required />
        </div>

        {error && <div className="error-text">{error}</div>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>

      <p style={{ marginTop: 14 }}>
        {mode === 'login' ? (
          <>
            New here?{' '}
            <button className="btn link" onClick={() => setMode('register')}>
              Create an account
            </button>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <button className="btn link" onClick={() => setMode('login')}>
              Log in
            </button>
          </>
        )}
      </p>
    </div>
  );
}
