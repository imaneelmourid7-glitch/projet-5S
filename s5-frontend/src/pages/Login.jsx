import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e?.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/login', { email, password });
            localStorage.setItem('s5_token', res.data.token);
            localStorage.setItem('s5_user', JSON.stringify(res.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError('Email ou mot de passe incorrect.');
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <div id="view-login" className="view active">
            <div className="auth-glass-card">
                <div className="auth-logo">
                    <div className="auth-dot">5S</div>
                    <div className="auth-title-block">
                        <h1>LEONI Bouznika</h1>
                        <p>Système d'Audit 5S Plant</p>
                    </div>
                </div>
                
                <div className="auth-form">
                    <div className="ig">
                        <label>Email Institutionnel</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="votre@leoni.com" 
                            onKeyDown={handleKeyDown} 
                        />
                    </div>
                    
                    <div className="ig">
                        <label>Mot de passe</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            onKeyDown={handleKeyDown} 
                        />
                    </div>
                    
                    {error && <div className="err" id="login-error">{error}</div>}
                    
                    <button 
                        className="btn btn-primary" 
                        style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '16px', borderRadius: '12px' }}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? 'Connexion en cours...' : "Se connecter"}
                    </button>
                </div>
                
                <p className="auth-switch">
                    Nouveau profil auditeur ? <Link to="/register">S'inscrire</Link>
                </p>
                
                <div className="copyright-text">
                    © 2026 LEONI Bouznika — Developed by Imane El Mourid
                </div>
            </div>
        </div>
    );
}
