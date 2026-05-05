import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import api from '../utils/api';

export default function AuditDetails() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();

    const [auditData, setAuditData] = useState(null);
    const [loading, setLoading] = useState(!!id);
    const [error, setError] = useState('');

    // Mode: "review" (before submit) or "view" (from dashboard)
    const mode = id ? 'view' : 'review';

    useEffect(() => {
        if (mode === 'view') {
            const fetchAudit = async () => {
                try {
                    const res = await api.get(`/audits/${id}`);
                    setAuditData(res.data);
                } catch (err) {
                    setError('Audit introuvable.');
                } finally {
                    setLoading(false);
                }
            };
            fetchAudit();
        } else {
            if (!state?.setupData || !state?.responses) {
                navigate('/dashboard');
            } else {
                // Construct mock audit data for review
                const { setupData, responses } = state;
                let okCount = 0;
                let nokCount = 0;
                let naCount = 0;

                responses.forEach(r => {
                    if (r.response === 'OK') okCount++;
                    if (r.response === 'NON OK') nokCount++;
                    if (r.response === 'NA') naCount++;
                });

                const denominator = okCount + nokCount;
                const compliancePct = denominator > 0 ? Math.round((okCount / denominator) * 100) : 0;
                const scoreVal = (compliancePct / 20).toFixed(1);

                setAuditData({
                    auditorSection: setupData.section,
                    niveau: setupData.niveau,
                    date: new Date().toISOString().split('T')[0],
                    created_at: new Date().toISOString(),
                    okCount,
                    nokCount,
                    naCount,
                    compliancePercentage: compliancePct,
                    scoreVal,
                    responses: responses
                });
                setLoading(false);
            }
        }
    }, [id, mode, state, navigate]);

    const handleSubmit = () => {
        navigate('/audit/results/new', { state });
    };

    if (loading) {
        return (
            <div id="view-loading" className="view active">
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
                    <div className="auth-dot" style={{ width: '50px', height: '50px', fontSize: '18px', animation: 'pulse 1.5s infinite' }}>5S</div>
                </div>
            </div>
        );
    }

    if (error || !auditData) {
        return (
            <div className="view active">
                <div className="summary-card">
                    <h2>Erreur</h2>
                    <p>{error}</p>
                    <Link to="/dashboard" className="btn btn-primary">Retour Dashboard</Link>
                </div>
            </div>
        );
    }

    const {
        auditorSection,
        niveau,
        created_at,
        okCount,
        nokCount,
        naCount,
        compliancePercentage,
        responses
    } = auditData;

    const timeStr = created_at ? new Date(created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '--:--';
    const dateStr = created_at ? new Date(created_at).toLocaleDateString('fr-FR') : '--/--/----';
    const scoreVal = (compliancePercentage / 20).toFixed(1);

    const getScoreClass = (score) => {
        if (score >= 85) return 'success';
        if (score >= 50) return 'warning';
        return 'danger';
    };

    const getScoreColor = (score) => {
        if (score >= 85) return 'var(--success)';
        if (score >= 50) return 'var(--warning)';
        return 'var(--danger)';
    };

    const scoreClass = getScoreClass(compliancePercentage);
    const scoreColor = getScoreColor(compliancePercentage);

    return (
        <div id="view-audit-details" className="view active">
            <header className="aq-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <svg className="aq-header-icon"><use href="#icon-list"></use></svg>
                    Détails des Réponses
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {mode === 'review' && (
                        <button className="btn btn-outline" style={{ padding: '7px 14px', fontSize: '0.75rem', borderRadius: '10px' }} onClick={() => navigate(-1)}>
                            Modifier
                        </button>
                    )}
                    <button 
                        className="btn btn-outline" 
                        style={{ padding: '7px 14px', fontSize: '0.75rem', borderRadius: '10px' }}
                        onClick={() => navigate('/dashboard')}
                    >
                        Dashboard
                    </button>
                </div>
            </header>

            <div className="details-body">
                <div className="details-meta-bar">
                    <div className="meta-item">
                        <span className="meta-lbl">Département</span>
                        <span className="meta-val">{auditorSection}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-lbl">Niveau</span>
                        <span className="meta-val">{niveau}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-lbl">Date</span>
                        <span className="meta-val">{dateStr}</span>
                    </div>
                    <div className="meta-item">
                        <span className="meta-lbl">Heure</span>
                        <span className="meta-val">{timeStr}</span>
                    </div>
                </div>

                <div className="details-score-strip">
                    <div className="strip-stats">
                        <div className="strip-stat-box" style={{ color: 'var(--success)', background: 'rgba(34,197,94,0.1)' }}>
                            <svg className="strip-icon"><use href="#icon-check"></use></svg>
                            <b>{okCount}</b> Conformes
                        </div>
                        <div className="strip-stat-box" style={{ color: 'var(--danger)', background: 'rgba(239,68,68,0.1)' }}>
                            <svg className="strip-icon"><use href="#icon-x"></use></svg>
                            <b>{nokCount}</b> Écarts
                        </div>
                        <div className="strip-stat-box" style={{ color: 'var(--warning)', background: 'rgba(234,179,8,0.1)' }}>
                            <svg className="strip-icon"><use href="#icon-na"></use></svg>
                            <b>{naCount}</b> N/A
                        </div>
                    </div>
                    <div className="strip-score">
                        <div className="strip-score-lbl">Score final</div>
                        <div className="strip-score-val" style={{ color: scoreColor }}>{scoreVal} / 5</div>
                    </div>
                </div>

                <div className="details-cards-list">
                    {responses && responses.map((r, i) => {
                        let badgeClass = 'na';
                        let badgeText = 'N/A';
                        
                        const responseVal = typeof r === 'string' ? r : r.response;
                        const questionText = typeof r === 'string' ? `Question ${i+1}` : r.question;
                        const commentText = typeof r === 'object' && r.comment ? r.comment : null;

                        if (responseVal === 'OK') {
                            badgeClass = 'ok';
                            badgeText = 'Conforme';
                        } else if (responseVal === 'NON OK') {
                            badgeClass = 'nok';
                            badgeText = 'Écart';
                        }

                        return (
                            <div key={i} className={`new-q-card ${badgeClass}`}>
                                <div className="nq-left">
                                    <div className="nq-num">{i + 1}</div>
                                </div>
                                <div className="nq-center">
                                    <div className="nq-text">{questionText}</div>
                                    <div className={`nq-badge ${badgeClass}`}>
                                        <span className="nq-dots">..</span> {badgeText}
                                    </div>
                                    {responseVal === 'NON OK' && commentText && (
                                        <div className="nq-comment">
                                            <strong>Commentaire: </strong>{commentText}
                                        </div>
                                    )}
                                </div>
                                {mode === 'review' && (
                                    <div className="nq-right">
                                        <button className="nq-edit-btn" title="Modifier" onClick={() => navigate(-1)}>
                                            <svg style={{ width: '16px', height: '16px', stroke: 'currentColor', strokeWidth: 2, fill: 'none' }}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="details-footer">
                {mode === 'review' ? (
                    <button className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={handleSubmit}>
                        <svg style={{ width: '18px', height: '18px', marginRight: '8px', stroke: 'currentColor', strokeWidth: 2, fill: 'none' }}><use href="#icon-check"></use></svg>
                        Valider & Soumettre le rapport
                    </button>
                ) : (
                    <Link to="/dashboard" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
                        <svg style={{ width: '18px', height: '18px', marginRight: '8px', stroke: 'currentColor', strokeWidth: 2, fill: 'none' }}><use href="#icon-chevron-left"></use></svg>
                        Retour au Dashboard
                    </Link>
                )}
            </div>
        </div>
    );
}
