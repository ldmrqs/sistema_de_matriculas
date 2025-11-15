import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/authContext';

import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminTurmas from './pages/AdminTurmas';
import AlunoTurmas from './pages/AlunoTurmas';
import AlunoMatriculas from './pages/AlunoMatriculas';
import AlunoDashboard from './pages/AlunoDashboard';

import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/App.css';

const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/aluno/turmas" replace />;
  }

  return children;
};

const ProtectedAlunoRoute = ({ children }) => {
  const { isAuthenticated, isAluno, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (!isAluno()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Login />} />

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/turmas"
              element={
                <ProtectedAdminRoute>
                  <AdminTurmas />
                </ProtectedAdminRoute>
              }
            />

            <Route
              path="/aluno/turmas"
              element={
                <ProtectedAlunoRoute>
                  <AlunoTurmas />
                </ProtectedAlunoRoute>
              }
            />
            <Route
              path="/aluno/minhas-matriculas"
              element={
                <ProtectedAlunoRoute>
                  <AlunoMatriculas />
                </ProtectedAlunoRoute>
              }
            />
            <Route
              path="/aluno/dashboard"
              element={
                <ProtectedAlunoRoute>
                  <AlunoDashboard />
                </ProtectedAlunoRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
