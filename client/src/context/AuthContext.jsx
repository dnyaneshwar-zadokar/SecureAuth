import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('accessToken') || null);
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refreshToken') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      try {
        if (accessToken) {
          const res = await api.get('/auth/me');
          setUser(res.data.data);
        }
      } catch (err) {
        // If 401, the api.js interceptor will try to refresh the token.
        // If it still fails, it means the refresh token is invalid.
        setAccessToken(null);
        setRefreshToken(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkUserLoggedIn();
  }, [accessToken]);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      
      const { accessToken: accToken, refreshToken: refToken, user: userData } = res.data;
      
      localStorage.setItem('accessToken', accToken);
      localStorage.setItem('refreshToken', refToken);
      setAccessToken(accToken);
      setRefreshToken(refToken);
      setUser(userData);
      
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
      return false;
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      
      const { accessToken: accToken, refreshToken: refToken, user: userData } = res.data;
      
      localStorage.setItem('accessToken', accToken);
      localStorage.setItem('refreshToken', refToken);
      setAccessToken(accToken);
      setRefreshToken(refToken);
      setUser(userData);
      
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, refreshToken, loading, error, login, register, logout, setError }}>
      {children}
    </AuthContext.Provider>
  );
};
