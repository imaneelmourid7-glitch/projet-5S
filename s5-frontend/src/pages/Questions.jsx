import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const STANDARD_QUESTIONS = [
    "S1 : Le poste de travail est-il débarrassé des objets inutiles (outils, pièces, cartons) ?",
    "S2 : Chaque outil ou équipement a-t-il un emplacement défini et est-il à sa place ?",
    "S3 : Le poste de travail (sol, machines, établis) est-il propre et sans fuite/déchet ?",
    "S4 : Les zones de stockage, allées et poubelles sont-elles clairement identifiées et respectées ?",
    "S5 : L'opérateur respecte-t-il les standards 5S et porte-t-il ses EPI correctement ?"
];

const OPEN_SPACE_QUESTIONS = [
    "S1 : L'employé comprend-il ce que signifie « 5S » et ses bénéfices ?",
    "S1 : Les critères de tri (nécessaire vs inutile) sont-ils définis ?",
    "S1 : Les règles sont-elles respectées au niveau des zones de stockage (physique et info) ?",
    "S1 : Le bureau est-il exempt d'objets, documents ou déchets inutiles ?",
    "S1 : Y-a-t-il des documents obsolètes ou des informations non à jour ?",
    "S1 : Les postes et voies de circulation sont-ils libres de tout obstacle ?",
    "S1 : Existe-t-il différents types de déchets séparés (tri sélectif) ?",
    "S2 : Les éléments du bureau sont-ils bien placés et identifiés pour tous ?",
    "S2 : La zone est-elle organisée pour minimiser les gaspillages (mouvements, attentes) ?",
    "S2 : Les instructions et standards sont-ils visuels et accessibles ?",
    "S2 : Les fichiers informatiques sont-ils bien organisés et faciles à trouver ?",
    "S3 : Existe-t-il des règles de nettoyage définies ?",
    "S3 : Le kit de nettoyage est-il disponible et accessible ?",
    "S3 : Les sols, équipements et bureaux sont-ils propres et en bon état ?",
    "S3 : Les notes d'instructions, étiquettes et dossiers sont-ils en bon état ?",
    "S4 : Les normes de travail pour les 3S sont-elles disponibles pour tous ?",
    "S4 : Chaque personne connaît-elle son rôle par rapport aux activités 5S ?",
    "S4 : Existe-t-il un système pour évaluer le niveau 5S atteint ?",
    "S4 : Les responsables 5S sont-ils clairement définis pour toutes les zones ?",
    "S5 : Les résultats des 3S sont-ils au moins de 16 points sur les 2 derniers mois ?",
    "S5 : Les employés font-ils régulièrement des suggestions d'amélioration 5S ?",
    "S5 : Y-a-t-il une communication régulière sur les 5S ?",
    "S5 : Une équipe 5S s'occupe-t-elle des audits selon le planning ?",
    "S5 : Les résultats et écarts sont-ils visualisés et suivis en permanence ?"
];

export default function Questions() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const setupData = state?.setupData || null;

    const questions = setupData?.niveau === 'Open Space' ? OPEN_SPACE_QUESTIONS : STANDARD_QUESTIONS;

    const [currentIdx, setCurrentIdx] = useState(0);
    const [responses, setResponses] = useState(
        Array(questions.length).fill(null).map((_, i) => ({
            question: questions[i],
            response: null,
            comment: ''
        }))
    );

    useEffect(() => {
        if (!setupData) {
            navigate('/audit/setup');
        } else {
            // Re-initialize responses if questions list changed (shouldn't happen often)
            setResponses(questions.map((q, i) => ({
                question: q,
                response: null,
                comment: ''
            })));
        }
    }, [setupData, navigate, questions]);

    if (!setupData) return null;

    const currentEntry = responses[currentIdx];

    const handleAnswer = (answer) => {
        const updated = [...responses];
        updated[currentIdx] = { ...updated[currentIdx], response: answer };
        // Clear comment if not NON OK
        if (answer !== 'NON OK') {
            updated[currentIdx].comment = '';
        }
        setResponses(updated);
    };

    const handleComment = (e) => {
        const updated = [...responses];
        updated[currentIdx] = { ...updated[currentIdx], comment: e.target.value };
        setResponses(updated);
    };

    const handleNext = () => {
        if (!currentEntry.response) return;
        if (currentIdx < questions.length - 1) {
            setCurrentIdx(currentIdx + 1);
        } else {
            // Go to review page before submitting
            navigate('/audit/review', { state: { setupData, responses } });
        }
    };

    const handlePrev = () => {
        if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
    };

    const answeredCount = responses.filter(r => r.response !== null).length;
    const progressPct = (answeredCount / questions.length) * 100;
    const isLast = currentIdx === questions.length - 1;

    return (
        <div id="view-audit-questions" className="view active">
            <header className="aq-header">
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <svg className="aq-header-icon"><use href="#icon-list"></use></svg>
                    Standard 5S Plant Bouznika
                </h2>
                <div className="progress-wrap">
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progressPct}%` }}></div>
                    </div>
                    <div className="progress-txt">{answeredCount} / {questions.length} Complété</div>
                </div>
            </header>

            <div className="question-view">
                <div className="question-card-big" style={{ position: 'relative' }}>
                    <div className="q-number-badge">Point de contrôle {currentIdx + 1} / {questions.length}</div>
                    <p className="q-text-big">{questions[currentIdx]}</p>

                    <div className="q-response-row">
                        <button
                            className={`q-btn-big ${currentEntry.response === 'OK' ? 'selected-ok' : ''}`}
                            onClick={() => handleAnswer('OK')}
                            style={currentEntry.response === 'OK' ? { borderColor: 'var(--success)', background: 'rgba(34,197,94,0.1)' } : {}}
                        >
                            <svg className="btn-icon"><use href="#icon-check"></use></svg> Conforme
                        </button>
                        <button
                            className={`q-btn-big ${currentEntry.response === 'NON OK' ? 'selected-nok' : ''}`}
                            onClick={() => handleAnswer('NON OK')}
                            style={currentEntry.response === 'NON OK' ? { borderColor: 'var(--danger)', background: 'rgba(239,68,68,0.1)' } : {}}
                        >
                            <svg className="btn-icon"><use href="#icon-x"></use></svg> Écart Constaté
                        </button>
                        <button
                            className={`q-btn-big ${currentEntry.response === 'NA' ? 'selected-na' : ''}`}
                            onClick={() => handleAnswer('NA')}
                            style={currentEntry.response === 'NA' ? { borderColor: 'var(--warning)', background: 'rgba(234,179,8,0.1)' } : {}}
                        >
                            <svg className="btn-icon"><use href="#icon-na"></use></svg> Non Applicable
                        </button>
                    </div>

                    {currentEntry.response === 'NON OK' && (
                        <div className="nok-comment" style={{ display: 'block' }}>
                            <input
                                type="text"
                                placeholder="Décrivez l'écart constaté pour l'action corrective..."
                                value={currentEntry.comment}
                                onChange={handleComment}
                            />
                        </div>
                    )}

                    <div className="q-nav-row">
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className="btn btn-outline"
                                style={{ padding: '10px 16px', fontSize: '0.8rem', visibility: currentIdx === 0 ? 'hidden' : 'visible' }}
                                onClick={handlePrev}
                            >
                                Précédent
                            </button>
                            <button
                                className="btn btn-outline"
                                style={{ padding: '10px 16px', fontSize: '0.8rem', borderColor: 'rgba(0,0,0,0.08)' }}
                                onClick={() => {
                                    if (window.confirm("Quitter l'audit en cours ?")) navigate('/dashboard');
                                }}
                            >
                                Dashboard
                            </button>
                        </div>
                        <div className="q-nav-ctr">
                            {questions.map((_, i) => (
                                <div
                                    key={i}
                                    className={`nav-dot ${i === currentIdx ? 'active' : ''} ${responses[i].response ? 'answered' : ''}`}
                                    style={responses[i].response ? { background: 'var(--primary)', opacity: 0.5 } : {}}
                                ></div>
                            ))}
                        </div>
                        <button
                            className={`btn ${isLast ? 'btn-success' : 'btn-primary'}`}
                            style={{ padding: '10px 16px', fontSize: '0.8rem' }}
                            onClick={handleNext}
                            disabled={!currentEntry.response}
                        >
                            {isLast ? (
                                <>
                                    <svg style={{ width: '16px', height: '16px', stroke: 'currentColor', strokeWidth: 2.5, fill: 'none', marginRight: '6px', verticalAlign: 'middle' }}>
                                        <use href="#icon-check"></use>
                                    </svg>
                                    Réviser les réponses
                                </>
                            ) : 'Suivant'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="aq-footer">
                <div className="copyright-text">
                    © 2026 LEONI Bouznika — Developed by Imane El Mourid
                </div>
            </div>
        </div>
    );
}
