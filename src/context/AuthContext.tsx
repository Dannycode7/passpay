'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';

export interface User {
  id: number;
  supabaseId: string;
  email: string;
  role: string;
  profile?: {
    username?: string;
    avatarUrl?: string;
  };
}

export interface Wallet {
  id: number;
  currency: string;
  balance: number;
  transactions?: any[];
}

interface AuthContextType {
  user: User | null;
  wallet: Wallet | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
  refreshWallet: () => Promise<void>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'signup';
  setAuthModalMode: (mode: 'login' | 'signup') => void;
  isDepositModalOpen: boolean;
  setIsDepositModalOpen: (open: boolean) => void;
  isOrdersModalOpen: boolean;
  setIsOrdersModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

  const refreshWallet = useCallback(async () => {
    try {
      const data = await api.getMyWallet();
      setWallet(data);
    } catch {
      // Non connecté ou erreur
    }
  }, []);

  const loadCurrentUser = useCallback(async () => {
    const savedToken = localStorage.getItem('passpayback_token');
    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    setToken(savedToken);
    try {
      const me = await api.getMe();
      setUser(me);
      await refreshWallet();
    } catch {
      localStorage.removeItem('passpayback_token');
      setToken(null);
      setUser(null);
      setWallet(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshWallet]);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    localStorage.setItem('passpayback_token', res.session.accessToken);
    setToken(res.session.accessToken);
    setUser(res.user);
    if (res.user.wallet) {
      setWallet({
        id: res.user.wallet.id,
        currency: res.user.wallet.currency,
        balance: 0,
      });
    }
    await refreshWallet();
    setIsAuthModalOpen(false);
  };

  const signup = async (email: string, password: string, username: string) => {
    await api.signup({ email, password, username });
    // Connexion automatique après inscription
    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('passpayback_token');
    setToken(null);
    setUser(null);
    setWallet(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        token,
        isLoading,
        login,
        signup,
        logout,
        refreshWallet,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        isDepositModalOpen,
        setIsDepositModalOpen,
        isOrdersModalOpen,
        setIsOrdersModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
