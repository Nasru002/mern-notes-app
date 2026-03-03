import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Login.css';
import logo from '../../assets/college-logo.png';
import loginBg from '../../assets/login-bg.png';

const Login = () => {
    const [rollNumber, setRollNumber] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        const result = await login(rollNumber, password);

        if (result.success) {
            setMessage({ text: 'Access Granted. Redirecting...', type: 'success' });
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } else {
            setMessage({ text: result.error || 'Invalid Credentials', type: 'error' });
            setLoading(false);
        }
    };

    return (
        <div className="premium-login-page" style={{ backgroundImage: `url(${loginBg})` }}>
            <div className="overlay-gradient"></div>

            <div className="glass-login-container">
                {/* Branding Section */}
                <div className="brand-section">
                    <img src={logo} alt="College Logo" className="floating-logo" />
                    <h1 className="main-college-title">The New College</h1>
                    <div className="academic-badge">Est. 1951 | Autonomous</div>
                </div>

                {/* Secure Form Section */}
                <div className="auth-section">
                    <div className="auth-header">
                        <h2>Portal Authentication</h2>
                        <p>Secure Enterprise Access</p>
                    </div>

                    {message.text && (
                        <div className={`status-alert ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="premium-form">
                        <div className="input-field-group">
                            <label>Register Number</label>
                            <input
                                type="text"
                                value={rollNumber}
                                onChange={(e) => setRollNumber(e.target.value)}
                                required
                                placeholder="Enter register number"
                                disabled={loading}
                            />
                        </div>

                        <div className="input-field-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                disabled={loading}
                            />
                        </div>

                        <div className="form-utils">
                            <label className="checkbox-container">
                                <input type="checkbox" />
                                <span className="checkmark"></span>
                                Remember Me
                            </label>
                            <span className="forgot-trigger">Recovery Assistant</span>
                        </div>

                        <button type="submit" className="glass-btn-primary" disabled={loading}>
                            {loading ? <span className="loader"></span> : 'Secure Sign In'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <div className="footer-links">
                            <span>System Status</span>
                            <span className="dot"></span>
                            <span>Privacy Policy</span>
                        </div>
                        <p className="copyright-notice">© 2024 The New College Enterprise Portal</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
