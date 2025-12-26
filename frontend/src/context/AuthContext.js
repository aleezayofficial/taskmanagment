import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await authAPI.getCurrentUser();
          setUser(userData);
        } catch (error) {
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    try {
      console.log('AuthContext: Attempting login for user:', username);
      const response = await authAPI.login(username, password);
      
      if (!response || !response.access_token) {
        throw new Error('Invalid response from server');
      }
      
      localStorage.setItem('token', response.access_token);
      console.log('AuthContext: Login successful, fetching user data');
      
      const userData = await authAPI.getCurrentUser();
      setUser(userData);
      console.log('AuthContext: User data fetched successfully');
      
      return { success: true };
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      return { success: false, error: error.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      // Register the user
      await authAPI.register(userData);
      
      // Automatically log them in
      const loginResponse = await authAPI.login(userData.username, userData.password);
      localStorage.setItem('token', loginResponse.access_token);
      
      // Get current user info
      const currentUser = await authAPI.getCurrentUser();
      setUser(currentUser);
      
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

