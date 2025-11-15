import React, { createContext, useState, useContext, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, verificarSessao } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedSessionId = localStorage.getItem('sessionId');
    const savedUsuario = localStorage.getItem('usuario');

    if (savedSessionId && savedUsuario) {
      verificarSessao(savedSessionId)
        .then((data) => {
          if (data.valida) {
            setSessionId(savedSessionId);
            setUsuario(JSON.parse(savedUsuario));
          } else {
            localStorage.removeItem('sessionId');
            localStorage.removeItem('usuario');
          }
        })
        .catch(() => {
          localStorage.removeItem('sessionId');
          localStorage.removeItem('usuario');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (nome, tipo) => {
    try {
      const data = await apiLogin(nome, tipo);

      setUsuario(data.usuario);
      setSessionId(data.sessionId);

      localStorage.setItem('sessionId', data.sessionId);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      if (sessionId) {
        await apiLogout(sessionId);
      }
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setUsuario(null);
      setSessionId(null);
      localStorage.removeItem('sessionId');
      localStorage.removeItem('usuario');
    }
  };

  const isAdmin = () => {
    return usuario && usuario.tipo === 'admin';
  };

  const isAluno = () => {
    return usuario && usuario.tipo === 'aluno';
  };

  const isAuthenticated = () => {
    return usuario !== null && sessionId !== null;
  };

  const value = {
    usuario,
    sessionId,
    loading,
    login,
    logout,
    isAdmin,
    isAluno,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export default AuthContext;
