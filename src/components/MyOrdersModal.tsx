'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  X,
  ShoppingBag,
  KeyRound,
  Calendar,
} from 'lucide-react';

export default function MyOrdersModal() {
  const { isOrdersModalOpen, setIsOrdersModalOpen, user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOrdersModalOpen && user) {
      setIsLoading(true);
      api
        .getMyOrders()
        .then((data) => setOrders(data))
        .catch(() => setOrders([]))
        .finally(() => setIsLoading(false));
    }
  }, [isOrdersModalOpen, user]);

  if (!isOrdersModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-zinc-800 bg-zinc-900 p-6 pb-8 sm:pb-6 shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Poignée tactile mobile */}
        <div className="mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white shadow-md">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Mes Pass & Abonnements</h3>
              <p className="text-xs text-zinc-400">
                Consultez vos accès, identifiants et dates d'expiration
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOrdersModalOpen(false)}
            className="rounded-xl border border-zinc-800 bg-zinc-800/50 p-2 text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contenu avec défilement */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              Chargement de vos abonnements...
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h4 className="mt-3 text-sm font-semibold text-white">
                Aucun pass actif pour le moment
              </h4>
              <p className="mt-1 text-xs text-zinc-400 max-w-xs mx-auto">
                Choisissez un abonnement dans notre catalogue pour activer votre premier pass.
              </p>
              <button
                onClick={() => setIsOrdersModalOpen(false)}
                className="mt-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Explorer le catalogue
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const plan = order.plan;
              const service = plan?.service;
              const access = order.accessGrant;

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 transition-all hover:border-zinc-700"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white">
                          {service?.name || 'Abonnement'}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Formule : <strong className="text-zinc-200">{plan?.name}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-white">
                        ${Number(order.amount).toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  {/* Détails d'accès & identifiants */}
                  {access && (
                    <div className="mt-3.5 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3 space-y-1.5 text-xs">
                      <div className="flex items-center gap-1.5 text-indigo-300 font-semibold text-[11px] uppercase tracking-wider">
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Identifiants & Instructions</span>
                      </div>
                      <p className="text-zinc-200 text-xs">
                        {access.instructions || 'Identifiants en cours de synchronisation par nos serveurs.'}
                      </p>
                      {access.expiresAt && (
                        <div className="flex items-center gap-1 text-[11px] text-zinc-400 pt-1">
                          <Calendar className="h-3 w-3" />
                          <span>
                            Expire le : {new Date(access.expiresAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
