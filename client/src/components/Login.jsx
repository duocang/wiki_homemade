import React, { useState } from 'react';
import { login } from '../api';
import { translations } from '../translations';
import './Login.css';

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [lang, setLang] = useState('en');

  const t = (key) => translations[lang][key] || key;

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'zh' : 'en'));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(username, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      setIsLoggingOut(true);
      setTimeout(() => {
        onLoginSuccess();
      }, 500);
    } catch (err) {
      setError(err.response?.data?.error || t('loginFailed'));
      setLoading(false);
    }
  };

  return (
    <div className={`login-container ${isLoggingOut ? 'fade-out' : ''}`}>
      <div className={`login-box ${isLoggingOut ? 'fade-out' : ''}`}>
        <div className="login-header">
          <h1>{t('loginTitle')}</h1>
          <p>{t('loginSubtitle')}</p>
          <button
            type="button"
            onClick={toggleLang}
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              background: 'none',
              border: '1px solid #ddd',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#666',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.color = '#667eea';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#ddd';
              e.target.style.color = '#666';
            }}
          >
            <span style={{ fontSize: lang === 'zh' ? '16px' : '12px', fontWeight: lang === 'zh' ? 'bold' : 'normal' }}>汉</span>
                        <span style={{ fontSize: lang === 'en' ? '16px' : '12px', fontWeight: lang === 'en' ? 'bold' : 'normal' }}>/EN</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">{t('username')}</label>
            <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder={t('usernamePlaceholder')} required />
          </div>
          <div className="form-group">
            <label htmlFor="password">{t('password')}</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('passwordPlaceholder')} required />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? t('loggingIn') : t('loginButton')}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
