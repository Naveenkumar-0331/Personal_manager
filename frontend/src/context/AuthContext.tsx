import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { apiRequest } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lifeos_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('lifeos_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const userData = await apiRequest<User>('/auth/me');
          setUser(userData);
          localStorage.setItem('lifeos_user', JSON.stringify(userData));
        } catch (error) {
          logout();
        }
      }
      setIsLoading(false);
    };

    checkAuth();

    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth-unauthorized', handleUnauthorized);
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; userId: string; email: string; fullName: string; preferences: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const userObj: User = {
      id: res.userId,
      email: res.email,
      fullName: res.fullName,
      preferences: res.preferences,
    };

    setToken(res.token);
    setUser(userObj);
    localStorage.setItem('lifeos_token', res.token);
    localStorage.setItem('lifeos_user', JSON.stringify(userObj));
  };

  const register = async (email: string, password: string, fullName: string) => {
    const res = await apiRequest<{ token: string; userId: string; email: string; fullName: string; preferences: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    });

    const userObj: User = {
      id: res.userId,
      email: res.email,
      fullName: res.fullName,
      preferences: res.preferences,
    };

    setToken(res.token);
    setUser(userObj);
    localStorage.setItem('lifeos_token', res.token);
    localStorage.setItem('lifeos_user', JSON.stringify(userObj));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('lifeos_token');
    localStorage.removeItem('lifeos_user');
  };

  const refreshUser = async () => {
    if (token) {
      const userData = await apiRequest<User>('/auth/me');
      setUser(userData);
      localStorage.setItem('lifeos_user', JSON.stringify(userData));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
