'use client';

import React from 'react';
import { Search, Zap, ShieldCheck, Smartphone } from 'lucide-react';

interface HeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function Hero({ searchQuery, setSearchQuery }: HeroProps) {
  return (
    <section className="relative overflow-hidden pt-8 pb-8 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-20">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[140px] pointer-events-none" />

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 sm:px-3.5 sm:py-1 text-xs font-medium text-indigo-300">
          <Zap className="h-3.5 w-3.5 text-cyan-400" />
          <span>Payez vos abonnements en Mobile Money ou Carte</span>
        </div>

        {/* Titre */}
        <h1 className="mt-4 sm:mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Vos Abonnements Préférés, <br />
          <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
            Accessibles en RDC
          </span>
        </h1>

        {/* Sous-titre */}
        <p className="mx-auto mt-3 sm:mt-4 max-w-2xl text-xs sm:text-base text-zinc-400">
          Netflix, Spotify, ChatGPT Plus, Canva Pro et jeux vidéo. Activez vos accès instantanément avec{' '}
          <strong className="text-zinc-200">M-Pesa, Orange Money, Airtel Money</strong> via{' '}
          <span className="text-emerald-400 font-semibold">MaishaPay</span>.
        </p>

        {/* Barre de recherche */}
        <div className="mx-auto mt-6 sm:mt-8 max-w-xl">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-4 w-4 sm:h-5 sm:w-5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un service (Netflix, Spotify, ChatGPT...)"
              className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 py-3 sm:py-3.5 pl-11 sm:pl-12 pr-4 text-xs sm:text-sm text-white placeholder-zinc-500 shadow-2xl backdrop-blur-md outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Avantages de confiance */}
        <div className="mt-6 sm:mt-10 flex gap-2 sm:grid sm:grid-cols-3 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
          <div className="flex shrink-0 sm:shrink items-center justify-center gap-2 sm:gap-2.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-2.5 sm:p-3 text-[11px] sm:text-xs text-zinc-300">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            <span>Paiement Direct Mobile Money</span>
          </div>
          <div className="flex shrink-0 sm:shrink items-center justify-center gap-2 sm:gap-2.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-2.5 sm:p-3 text-[11px] sm:text-xs text-zinc-300">
            <Zap className="h-4 w-4 text-indigo-400" />
            <span>Livraison Immédiate</span>
          </div>
          <div className="flex shrink-0 sm:shrink items-center justify-center gap-2 sm:gap-2.5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-2.5 sm:p-3 text-[11px] sm:text-xs text-zinc-300">
            <ShieldCheck className="h-4 w-4 text-cyan-400" />
            <span>100% Garanti & Sécurisé</span>
          </div>
        </div>
      </div>
    </section>
  );
}
