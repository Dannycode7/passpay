'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Home,
  Search,
  ShoppingBag,
  User,
  LogIn,
} from 'lucide-react';

export default function BottomNav() {
  const {
    user,
    setIsAuthModalOpen,
    setAuthModalMode,
    setIsOrdersModalOpen,
  } = useAuth();

  const handleAuthClick = () => {
    if (user) {
      setIsOrdersModalOpen(true);
    } else {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCatalog = () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-800/80 bg-zinc-950/95 backdrop-blur-xl pb-safe md:hidden">
      <div className="mx-auto max-w-lg flex items-center justify-around px-2 pt-2 pb-1.5">
        <button
          onClick={scrollToTop}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-400 active:text-white transition-colors cursor-pointer"
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-medium">Accueil</span>
        </button>

        <button
          onClick={scrollToCatalog}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-400 active:text-white transition-colors cursor-pointer"
        >
          <Search className="h-5 w-5" />
          <span className="text-[10px] font-medium">Catalogue</span>
        </button>

        {user && (
          <button
            onClick={() => setIsOrdersModalOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-400 active:text-white transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-[10px] font-medium">Mes Pass</span>
          </button>
        )}

        <button
          onClick={handleAuthClick}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-zinc-400 active:text-white transition-colors cursor-pointer"
        >
          {user ? (
            <>
              <User className="h-5 w-5" />
              <span className="text-[10px] font-medium">Profil</span>
            </>
          ) : (
            <>
              <LogIn className="h-5 w-5" />
              <span className="text-[10px] font-medium">Connexion</span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
}
