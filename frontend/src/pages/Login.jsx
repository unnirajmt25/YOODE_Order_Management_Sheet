import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { User, Lock } from 'lucide-react';
import './Login.css';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card-wrapper">
        
        {/* Left Panel - Orange Abstract */}
        <div 
          className="login-left-panel"
          style={{ backgroundImage: "url('/orange_abstract.png')" }}
        >
          <div className="login-left-content">
            <h1 className="login-left-title">Welcome back!</h1>
            <p className="login-left-subtitle">
              You can sign in to access with your existing account.
            </p>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="login-right-panel">
          <div className="login-title-section">
            <h2 className="login-title">Sign In</h2>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            {error && <div style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600 }}>{error}</div>}
            
            <div className="login-input-group">
              <div className="login-input-icon">
                <User size={16} />
              </div>
              <input 
                className="login-input"
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                placeholder="Username or email" 
              />
            </div>

            <div>
              <div className="login-input-group">
                <div className="login-input-icon">
                  <Lock size={16} />
                </div>
                <input 
                  type="password"
                  className="login-input"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="Password" 
                />
              </div>
            </div>

            <div className="login-options">
              <label className="login-remember">
                <input type="checkbox" defaultChecked />
                <span>Remember me</span>
              </label>
              <div className="login-forgot">
                <a href="#">Forgot password?</a>
              </div>
            </div>

            <button type="submit" className="login-btn">
              Sign In
            </button>
          </form>

          <div className="login-footer">
            New here? <a href="#">Create an Account</a>
          </div>
        </div>

      </div>
    </div>
  );
};
