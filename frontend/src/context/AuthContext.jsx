import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../lib/api';
import { clearCached } from '../lib/swrCache';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'LOGOUT':
      return { user: null, token: null, isAuthenticated: false, isLoading: false };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('rentlo_token');
    const savedUser = localStorage.getItem('rentlo_user');
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    if (savedUser) {
      try {
        dispatch({ type: 'LOGIN', payload: { token, user: JSON.parse(savedUser) } });
      } catch {
        // continue to verify with /auth/me
      }
    }
    api
      .get('/auth/me')
      .then((res) => {
        const user = res.data?.data?.user;
        if (user) {
          localStorage.setItem('rentlo_user', JSON.stringify(user));
          dispatch({ type: 'LOGIN', payload: { token, user } });
        }
      })
      .catch(() => {
        localStorage.removeItem('rentlo_token');
        localStorage.removeItem('rentlo_user');
        dispatch({ type: 'LOGOUT' });
      });
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'rentlo_token' || e.key === 'rentlo_user') {
        clearCached();
        const nextToken = localStorage.getItem('rentlo_token');
        const nextUserRaw = localStorage.getItem('rentlo_user');
        if (!nextToken || !nextUserRaw) {
          dispatch({ type: 'LOGOUT' });
          return;
        }
        try {
          dispatch({ type: 'LOGIN', payload: { token: nextToken, user: JSON.parse(nextUserRaw) } });
        } catch {
          dispatch({ type: 'LOGOUT' });
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = (user, token) => {
    clearCached();
    localStorage.setItem('rentlo_token', token);
    localStorage.setItem('rentlo_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', payload: { user, token } });
  };

  const logout = () => {
    clearCached();
    localStorage.removeItem('rentlo_token');
    localStorage.removeItem('rentlo_user');
    localStorage.removeItem('rentlo_last_route');
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (updates) => {
    const updated = { ...state.user, ...updates };
    localStorage.setItem('rentlo_user', JSON.stringify(updated));
    dispatch({ type: 'UPDATE_USER', payload: updates });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
