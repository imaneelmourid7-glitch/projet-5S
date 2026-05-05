import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password_confirmation, setPassword_confirmation] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (password !== password_confirmation) {
            return setError('Les mots de passe ne correspondent pas.');
        }
        
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/register', { 
                name, 
                email, 
                password, 
                password_confirmation 
            });
            localStorage.setItem('s5_token', res.data.token);
            localStorage.setItem('s5_user', JSON.stringify(res.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'inscription.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="view-register" className="view active">
            <div className="auth-glass-card">
                <div className="auth-logo">
                    <div className="auth-dot">5S</div>
                    <div className="auth-title-block">
                        <h1>Créer un profil</h1>
                        <p>Audit 5S — LEONI Bouznika</p>
                    </div>
                </div>
                
                <div className="auth-form">
                    <div className="ig">
                        <label>Nom Complet</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Ahmed Benali" 
                        />
                    </div>

                    <div className="ig">
                        <label>Email Institutionnel</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="votre@leoni.com" 
                        />
                    </div>
                    
                    <div className="ig">
                        <label>Mot de passe Sécurisé (8+ char)</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••" 
                        />
                    </div>
                    
                    <div className="ig">
                        <label>Confirmer le mot de passe</label>
                        <input 
                            type="password" 
                            value={password_confirmation}
                            onChange={(e) => setPassword_confirmation(e.target.value)}
                            placeholder="••••••••" 
                        />
                    </div>
                    
                    {error && <div className="err" id="register-error">{error}</div>}
                    
                    <button 
                        className="btn btn-primary" 
                        style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '16px', borderRadius: '12px' }}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? 'Création en cours...' : 'Enregistrer mon profil'}
                    </button>
                </div>
                
                <p className="auth-switch">
                    Déjà inscrit ? <Link to="/login">Se connecter</Link>
                </p>
                
                <div className="copyright-text">
                    © 2026 LEONI Bouznika — Developed by Imane El Mourid
                </div>
            </div>
        </div>
    );
}
