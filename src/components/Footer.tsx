'use client';

import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-zinc-950 py-10 pb-28 md:pb-12 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          {/* Logo & description */}
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 text-white shadow-md">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white">
                Pass<span className="text-indigo-400">Payback</span>
              </span>
              <p className="text-[11px] text-zinc-500">
                La plateforme n°1 d'abonnements digitaux en République Démocratique du Congo.
              </p>
            </div>
          </div>

          {/* Partenaires de paiement Mobile Money & Cartes */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-zinc-300">
            <span className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
              Vodacom M-Pesa
            </span>
            <span className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
              Orange Money
            </span>
            <span className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
              Airtel Money
            </span>
            <span className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
              Africell Afrimoney
            </span>
            <span className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
              Visa / Mastercard
            </span>
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-400">
              Propulsé par MaishaPay
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-3">
          <p>© 2026 PassPayback. Tous droits réservés.</p>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Paiements sécurisés cryptés de bout en bout</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
