import React, { useState } from 'react';
import { adminCredentials } from '../../utils/storage';

const AuthPage = ({ onLogin, onSignUp }) => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mode === 'signup') {
      const result = onSignUp(form);
      setMessage(result.message);
      if (result.ok) {
        setForm({ name: '', email: '', password: '' });
        setMode('login');
      }
      return;
    }

    const result = onLogin({ email: form.email, password: form.password });
    setMessage(result.message || '');
  };

  const fillAdmin = () => {
    setMode('login');
    setForm({ name: '', email: adminCredentials.email, password: adminCredentials.password });
    setMessage('Admin credentials filled. Click login.');
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <h1>FocusFlow+</h1>
        <p className="muted">Focus tracking + rental marketplace in one app.</p>

        <div className="auth-toggle">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
            Login
          </button>
          <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          {mode === 'signup' && (
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
          )}

          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <button type="submit">{mode === 'signup' ? 'Create Account' : 'Login'}</button>
        </form>

        <button className="outline" onClick={fillAdmin}>
          Quick Admin Login
        </button>

        {message && <p className="status-text">{message}</p>}
      </div>
    </div>
  );
};

export default AuthPage;
