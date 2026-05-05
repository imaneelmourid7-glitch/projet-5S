import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';
import Questions from './pages/Questions';
import AuditDetails from './pages/AuditDetails';
import Summary from './pages/Summary';
import Login from './pages/Login';
import Register from './pages/Register';

function ProtectedRoute({ children }) {
    const token = localStorage.getItem('s5_token');
    if (!token) return <Navigate to="/login" />;
    return children;
}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/audit/setup" element={
                    <ProtectedRoute>
                        <Setup />
                    </ProtectedRoute>
                } />
                <Route path="/audit/questions" element={
                    <ProtectedRoute>
                        <Questions />
                    </ProtectedRoute>
                } />
                <Route path="/audit/review" element={
                    <ProtectedRoute>
                        <AuditDetails />
                    </ProtectedRoute>
                } />
                <Route path="/audit/results/new" element={
                    <ProtectedRoute>
                        <Summary />
                    </ProtectedRoute>
                } />
                <Route path="/audit/results/:id" element={
                    <ProtectedRoute>
                        <AuditDetails />
                    </ProtectedRoute>
                } />
                <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
        </Router>
    );
}

export default App;
