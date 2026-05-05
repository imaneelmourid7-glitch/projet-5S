import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [filter, setFilter] = useState('Tous');
    const [activePerfTab, setActivePerfTab] = useState('PROD');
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

        const fetchStats = async () => {
            try {
                const res = await api.get('/dashboard/stats');
                setStats(res.data);
            } catch (err) {
                if (err.response?.status === 401) navigate('/login');
            }
        };
        fetchStats();
        const dataInterval = setInterval(fetchStats, 30000);

        return () => {
            clearInterval(clockInterval);
            clearInterval(dataInterval);
        };
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('s5_token');
        localStorage.removeItem('s5_user');
        navigate('/login');
    };

    if (!stats) return (
        <div id="view-loading" className="view active">
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
                <div className="auth-dot" style={{ width: '50px', height: '50px', fontSize: '18px', animation: 'pulse 1.5s infinite' }}>5S</div>
            </div>
        </div>
    );

    const filteredAudits = stats.recentAudits?.filter(a => {
        if (filter === 'Tous') return true;
        return a.niveau === filter;
    }) || [];

    const getScoreClass = (score) => {
        if (score >= 85) return 'success';
        if (score >= 50) return 'warning';
        return 'danger';
    };

    const openSpaceSectionsNames = ['Opex Management', 'Engineering Management', 'Value Chain Management', 'Quality Management'];
    
    const standardPerf = stats.sectionPerformance.filter(s => !openSpaceSectionsNames.includes(s.name)).sort((a, b) => b.score - a.score);
    const openSpacePerf = stats.sectionPerformance.filter(s => openSpaceSectionsNames.includes(s.name)).sort((a, b) => b.score - a.score);

    const renderPerfRow = (s, i) => {
        let fillClass = 'fill-gray';
        if (s.score >= 85) fillClass = 'fill-green';
        else if (s.score >= 50) fillClass = 'fill-orange';
        else if (s.score > 0) fillClass = 'fill-red';

        return (
            <div key={i} className="perf-row">
                <div className="perf-left">
                    <div className="perf-rank-badge">#{i + 1}</div>
                    <div className="perf-name-text">{s.name}</div>
                </div>
                <div className="perf-center">
                    <div className={`perf-progress-fill ${fillClass}`} style={{ width: `${Math.max(s.score, 5)}%` }}></div>
                </div>
                <div className="perf-right">
                    <div className="perf-score-bold">{s.count > 0 ? `${s.ok_count} / ${s.total_count}` : '-'}</div>
                    <div className="perf-audits-count">{s.count} Audit{s.count !== 1 ? 's' : ''}</div>
                </div>
            </div>
        );
    };

    return (
        <div id="view-dashboard" className="view active">
            <header className="dash-header">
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
                    {/* Add new audit button specific to react implementation but matching style */}
                    <Link to="/audit/setup" className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.85rem' }}>Nouvel Audit</Link>
                </div>
            </header>

            <div className="dash-ticker-wrap">
                <div className="ticker-label">
                    <img src="/assets/opex_logo.png" alt="OPEX" className="ticker-logo opex-logo" />
                </div>
                <div className="ticker-track">
                    <div className="ticker-items">
                        <span className="ticker-item">LEONI Bouznika — Excellence Center</span>
                        <span className="ticker-item">|</span>
                        <span className="ticker-item">Score du jour: {stats.stats?.globalScore || 0}/5</span>
                        <span className="ticker-item">|</span>
                        <span className="ticker-item">Meilleure zone: {stats.stats?.bestSection || 'N/A'}</span>
                    </div>
                </div>
                <div className="ticker-end-label">
                    <img src="/assets/Leoni_AG_Logo.svg.png" alt="LEONI" className="ticker-logo leoni-logo" />
                </div>
            </div>

            <div className="dash-grid">
                {/* KPI 1 */}
                <div className="kpi-card kpi-1 success">
                    <div className="kpi-header-row">
                        <svg className="kpi-icon-svg"><use href="#icon-trend"></use></svg>
                        <div className="kpi-label">Indice Global du Jour</div>
                    </div>
                    <div className="kpi-val">{stats.stats?.globalScore || 0} / 5</div>
                    <div className="kpi-sub">Tendances générales</div>
                </div>

                {/* KPI 2 */}
                <div className="kpi-card kpi-2">
                    <div className="kpi-header-row">
                        <svg className="kpi-icon-svg"><use href="#icon-list"></use></svg>
                        <div className="kpi-label">Audits Validés (Jour)</div>
                    </div>
                    <div className="kpi-val">{stats.stats?.auditsCount || 0}</div>
                    <div className="kpi-sub">Sur l'ensemble du périmètre</div>
                </div>

                {/* KPI 3 */}
                <div className="kpi-card kpi-3 warning">
                    <div className="kpi-header-row">
                        <svg className="kpi-icon-svg"><use href="#icon-award"></use></svg>
                        <div className="kpi-label">Section Championne</div>
                    </div>
                    <div className="kpi-val" style={{ fontSize: '1.2rem' }}>{stats.stats?.bestSection || 'N/A'}</div>
                    <div className="kpi-sub">{stats.stats?.bestOk || 0} / {stats.stats?.bestTotal || 5} points conformes</div>
                </div>

                {/* KPI 4 */}
                <div className="kpi-card kpi-4 danger">
                    <div className="kpi-header-row">
                        <svg className="kpi-icon-svg"><use href="#icon-alert"></use></svg>
                        <div className="kpi-label">Points d'Attention</div>
                    </div>
                    <div className="kpi-val">{stats.stats?.pendingCount || 0}</div>
                    <div className="kpi-sub">Sections sans audit ce jour</div>
                </div>

                {/* Performance Chart List */}
                <div className="panel performance-area">
                    <div className="panel-header" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <h3 className="panel-title" style={{ margin: 0 }}><svg className="panel-title-icon"><use href="#icon-trend"></use></svg> PERFORMANCE DES SECTIONS</h3>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                                className={`btn ${activePerfTab === 'PROD' ? 'btn-primary' : 'btn-outline'}`}
                                style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '20px' }}
                                onClick={() => setActivePerfTab('PROD')}
                            >
                                PROD
                            </button>
                            <button 
                                className={`btn ${activePerfTab === 'OPEN_SPACE' ? 'btn-primary' : 'btn-outline'}`}
                                style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '20px' }}
                                onClick={() => setActivePerfTab('OPEN_SPACE')}
                            >
                                OPEN SPACE
                            </button>
                        </div>
                    </div>
                    <div className="perf-list" style={{ overflowY: 'auto' }}>
                        {activePerfTab === 'PROD' ? standardPerf.map(renderPerfRow) : openSpacePerf.map(renderPerfRow)}
                    </div>
                </div>

                {/* Audits Today */}
                <div className="audits-today-area">
                    <div className="audits-today-header">
                        <h3 className="audits-today-title">
                            <svg className="panel-title-icon"><use href="#icon-list"></use></svg> AUDITS DU JOUR
                        </h3>
                        <div className="audits-today-count">{filteredAudits.length}</div>
                    </div>
                    <div className="audits-today-filters">
                        {['Tous', 'Shift Leader', 'Responsable Segment', 'CODIR', 'Open Space'].map(tab => (
                            <button 
                                key={tab} 
                                className={`audit-filter-btn ${filter === tab ? 'active' : ''}`}
                                onClick={() => setFilter(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <div className="audits-today-list">
                        {filteredAudits.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Aucun audit trouvé.</div>
                        ) : (
                            filteredAudits.map((audit, i) => {
                                const timeStr = new Date(audit.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                                const scoreValue = (audit.compliancePercentage / 20).toFixed(1);
                                const scoreClass = getScoreClass(audit.compliancePercentage);

                                return (
                                    <div key={i} className="audit-today-item">
                                        <div className="audit-today-avatar" style={{ 
                                            background: scoreClass === 'success' ? 'rgba(16, 185, 129, 0.15)' : scoreClass === 'warning' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)' 
                                        }}>
                                            <div className="audit-today-avatar-inner" style={{
                                                background: scoreClass === 'success' ? 'var(--green)' : scoreClass === 'warning' ? 'var(--yellow)' : 'var(--red)',
                                                fontSize: '0.65rem',
                                                fontWeight: 'bold',
                                                width: '100%',
                                                height: '100%',
                                                borderRadius: '50%'
                                            }}>
                                                {scoreValue}
                                            </div>
                                        </div>
                                        <div className="audit-today-info">
                                            <div className="audit-today-name">{audit.auditorSection}</div>
                                            <div className="audit-today-meta">{audit.niveau} {audit.lineNumber ? `— Ligne ${audit.lineNumber}` : ''} • {timeStr}</div>
                                        </div>
                                        <div className="audit-today-right">
                                            <Link to={`/audit/results/${audit.id}`} className="btn" style={{ background: '#f1f5f9', color: '#0f172a', fontWeight: '600', padding: '6px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', borderRadius: '10px', textDecoration: 'none', border: '1px solid #e2e8f0', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                                                <svg style={{ width: '12px', height: '12px', stroke: 'currentColor', strokeWidth: 2.5, fill: 'none' }}>
                                                    <use href="#icon-check"></use>
                                                </svg>
                                                Réviser
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>



            </div>

            <footer className="setup-footer">
                <span>© 2026 LEONI Bouznika — Developed by Imane El Mourid</span>
                <span>Plant Bouznika · Audit</span>
            </footer>
        </div>
    );
}
