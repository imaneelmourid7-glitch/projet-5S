import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Setup() {
    const [niveau, setNiveau] = useState('');
    const [section, setSection] = useState('');
    const [ligne, setLigne] = useState('');
    const [currentTime, setCurrentTime] = useState('');
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('s5_user') || '{}');

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            const time = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = now.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
            setCurrentTime(`${time} — ${dateStr.charAt(0).toUpperCase() + dateStr.slice(1)}`);
        };
        updateClock();
        const clockInterval = setInterval(updateClock, 1000);
        return () => clearInterval(clockInterval);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('s5_token');
        localStorage.removeItem('s5_user');
        navigate('/login');
    };

    const sections = niveau === 'Open Space' 
        ? ['Opex Management', 'Engineering Management', 'Value Chain Management', 'Quality Management'] 
        : ['Section CRA', 'Section WPA', 'Section PDB', 'Section LOWDASH', 'Section EGR', 'Section ENGINE', 'Section Smalls+Nissan'];

    const handleStart = (e) => {
        e.preventDefault();
        // Skip validation if not complete
        if (!niveau || !section || ((niveau === 'Shift Leader' || niveau === 'Responsable Segment') && !ligne)) {
            return;
        }
        navigate('/audit/questions', { state: { setupData: { niveau, section, ligne } } });
    };

    return (
        <div id="view-audit-setup" className="view active">
            <header className="setup-header">
                <div className="header-logo">
                    <div className="header-dot">5S</div>
                    <div>
                        <div className="header-title">LEONI — Audit S5</div>
                        <div className="header-sub">Plant Bouznika Dashboard Global</div>
                    </div>
                </div>
                <div className="dash-clock">{currentTime}</div>
                <div className="header-right">
                    <div className="user-chip">
                        <div className="user-icon">{user.name ? user.name.substring(0, 2).toUpperCase() : 'US'}</div>
                        <div>
                            <div className="user-name">{user.name || 'Admin'}</div>
                            <div className="user-role">Auditeur S5</div>
                        </div>
                    </div>
                    <button className="btn btn-danger" style={{ padding: '8px', width: '36px', height: '36px', display: 'flex', padding: '0', justifyContent: 'center', alignItems: 'center' }} onClick={handleLogout}>
                        <svg style={{ width: '16px', height: '16px', stroke: 'currentColor', strokeWidth: 2.5, fill: 'none' }}>
                            <use href="#icon-logout"></use>
                        </svg>
                    </button>
                </div>
            </header>

            <div className="setup-content">
                <div className="card setup-card">
                    <div className="setup-card-header">
                        <div className="setup-icon-box">
                            <svg><use href="#icon-plus"></use></svg>
                        </div>
                        <div>
                            <h2>Initialisation d'Audit</h2>
                            <p className="sub">Veuillez définir le périmètre d'inspection</p>
                        </div>
                    </div>

                    <form onSubmit={handleStart}>
                        <div className="ig">
                            <label>Couche hiérarchique *</label>
                            <select 
                                value={niveau} 
                                onChange={(e) => { setNiveau(e.target.value); setSection(''); setLigne(''); }} 
                                required
                            >
                                <option value="">Sélectionner Niveau</option>
                                <option>CODIR</option>
                                <option>Responsable Segment</option>
                                <option>Shift Leader</option>
                                <option>Open Space</option>
                            </select>
                        </div>

                        {niveau && (
                            <div className="ig">
                                <label>Département / Section *</label>
                                <select 
                                    value={section} 
                                    onChange={(e) => setSection(e.target.value)} 
                                    required
                                >
                                    <option value="">Sélectionner Section</option>
                                    {sections.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        )}

                        {(niveau === 'Shift Leader' || niveau === 'Responsable Segment') && section && (
                            <div className="ig">
                                <label>Ligne de production *</label>
                                <select 
                                    value={ligne} 
                                    onChange={(e) => setLigne(e.target.value)} 
                                    required
                                >
                                    <option value="">Sélectionner Ligne</option>
                                    {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>Ligne {n}</option>)}
                                </select>
                            </div>
                        )}

                        <div className="setup-btn-row" style={{ marginTop: '30px' }}>
                            <Link to="/dashboard" className="btn btn-outline" style={{ width: '120px', textAlign: 'center', boxSizing: 'border-box' }}>Dashboard</Link>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Démarrer l'inspection</button>
                        </div>
                    </form>
                </div>
            </div>

            <footer className="setup-footer">
                <span>© 2026 LEONI Bouznika — Developed by Imane El Mourid</span>
                <span>Plant Bouznika · Audit</span>
            </footer>
        </div>
    );
}
