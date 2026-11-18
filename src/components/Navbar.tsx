'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Wallet,
  PlusCircle,
  KeyRound,
  LogOut,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';

export default function Navbar() {
  const {
    user,
    wallet,
    logout,
    setIsAuthModalOpen,
    setAuthModalMode,
    setIsDepositModalOpen,
    setIsOrdersModalOpen,
  } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/25">
            <Sparkles className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-white" />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-black tracking-tight text-white">
              Pass<span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Payback</span>
            </span>
            <span className="ml-2 hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-300 md:inline-block">
              RDC & AFRIQUE
            </span>
          </div>
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          <a href="#catalogue" className="hover:text-white transition-colors">
            Catalogue
          </a>
          <a href="#comment-ca-marche" className="hover:text-white transition-colors">
            Comment ça marche
          </a>
        </nav>

        {/* User actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {/* Wallet badge */}
              <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border border-zinc-800 bg-zinc-900/90 p-1 pl-2.5 sm:p-1.5 sm:pl-3">
                <div className="flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-emerald-400" />
                  <span className="hidden sm:inline text-xs text-zinc-400">Solde:</span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {wallet ? `${wallet.balance.toFixed(2)} $` : '0.00 $'}
                  </span>
                </div>
                <button
                  onClick={() => setIsDepositModalOpen(true)}
                  className="flex items-center gap-1 rounded-lg sm:rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-2 py-1 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-white shadow-sm hover:from-emerald-400 hover:to-teal-500 active:scale-95 transition-all cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Recharger</span>
                </button>
              </div>

              {/* Desktop Orders button */}
              <button
                onClick={() => setIsOrdersModalOpen(true)}
                className="hidden md:flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-all cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-indigo-400" />
                <span>Mes Pass</span>
              </button>

              {/* User dropdown (Desktop & Mobile) */}
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 text-xs sm:text-sm font-bold text-white hover:border-zinc-600 active:scale-95 transition-all cursor-pointer"
                >
                  {user.profile?.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                    <div className="border-b border-zinc-800 px-3 py-2">
                      <p className="text-xs font-semibold text-white truncate">
                        {user.profile?.username || 'Client PassPayback'}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => {
                        setIsOrdersModalOpen(true);
                        setIsDropdownOpen(false);
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
                    >
                      <KeyRound className="h-4 w-4 text-indigo-400" />
                      <span>Mes Abonnements & Accès</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsDepositModalOpen(true);
                        setIsDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4 text-emerald-400" />
                      <span>Recharger avec MaishaPay</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setIsDropdownOpen(false);
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Se déconnecter</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white transition-all cursor-pointer"
              >
                Connexion
              </button>

              <button
                onClick={() => {
                  setAuthModalMode('signup');
                  setIsAuthModalOpen(true);
                }}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-cyan-400 transition-all cursor-pointer"
              >
                <span className="hidden sm:inline">Créer un compte</span>
                <span className="sm:hidden">S'inscrire</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
