import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function Summary() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(true);
    const [audit, setAudit] = useState(null);
    const [error, setError] = useState('');
    const submittedRef = useRef(false);

    useEffect(() => {
        if (!state?.setupData || !state?.responses) {
            navigate('/dashboard');
        } else if (!submittedRef.current) {
            submittedRef.current = true;
            submitAudit();
        }
        // eslint-disable-next-line
    }, []);

    const submitAudit = async () => {
        try {
            const payload = {
                ...state.setupData,
                responses: state.responses
            };
            const res = await api.post('/audits', payload);
            setAudit(res.data);
        } catch (err) {
            setError("Erreur lors de la soumission de l'audit.");
        } finally {
            setSubmitting(false);
        }
    };

    if (submitting) {
        return (
            <div id="view-loading" className="view active">
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
                    <div className="auth-dot" style={{ width: '50px', height: '50px', fontSize: '18px', animation: 'pulse 1.5s infinite' }}>5S</div>
                </div>
            </div>
        );
    }

    if (error || !audit) {
        return (
            <div id="view-audit-summary" className="view active">
                <div className="summary-card">
                    <h2>Erreur</h2>
                    <p>{error}</p>
                    <Link to="/dashboard" className="btn btn-primary">Retour Dashboard</Link>
                </div>
            </div>
        );
    }

    const { okCount, nokCount, naCount, compliancePercentage, status, auditorSection, niveau } = audit;
    const isConforme = status === 'Conforme';
    const scoreVal = (compliancePercentage / 20).toFixed(1);

    return (
        <div id="view-audit-summary" className="view active">
            <div className="summary-card">
                <div className="summary-icon-huge" style={{ color: isConforme ? 'var(--success)' : 'var(--danger)', background: isConforme ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }}>
                    <svg><use href={isConforme ? '#icon-check' : '#icon-x'}></use></svg>
                </div>
                <h2>Rapport Validé</h2>
                <p className="sub">L'inspection 5S a été synchronisée avec le système central.</p>

                <div className="summary-score-block">
                    <div className="summary-score-lbl">Indice de Conformité</div>
                    <div className="summary-score-big" style={{ color: isConforme ? 'var(--success)' : 'var(--danger)' }}>
                        {scoreVal} / 5
                    </div>
                    <div className="summary-status" style={{ background: isConforme ? 'var(--success)' : 'var(--danger)' }}>
                        <svg style={{ width: '16px', height: '16px', stroke: 'currentColor', strokeWidth: 2.5, fill: 'none' }}>
                            <use href={isConforme ? '#icon-check' : '#icon-x'}></use>
                        </svg>
                        <span>{status}</span>
                    </div>
                </div>

                <div className="summary-stats-grid">
                    <div className="stat-box ok">
                        <div className="stat-val">{okCount}</div>
                        <div className="stat-lbl">Conformes</div>
                    </div>
                    <div className="stat-box nok">
                        <div className="stat-val">{nokCount}</div>
                        <div className="stat-lbl">Écarts</div>
                    </div>
                    <div className="stat-box na">
                        <div className="stat-val">{naCount}</div>
                        <div className="stat-lbl">N / A</div>
                    </div>
                </div>

                <div className="summary-meta">
                    <div><strong>Département</strong> <span>{auditorSection}</span></div>
                    <div style={{ marginTop: '4px' }}><strong>Grade</strong> <span>{niveau}</span></div>
                </div>

                <div className="summary-btn-row">
                    <Link to="/dashboard" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Retour Dashboard</Link>
                    <Link to="/audit/setup" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Nouvelle Inspection</Link>
                </div>
                
                <div className="copyright-text">
                    © 2026 LEONI Bouznika — Developed by Imane El Mourid
                </div>
            </div>
        </div>
    );
}
