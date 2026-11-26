'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ServiceItem, ServicePlan } from '@/data/catalog';
import ServiceLogo from '@/components/ServiceLogo';
import { api } from '@/lib/api';
import {
  X,
  Wallet,
  Zap,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ShieldCheck,
  MessageCircle,
} from 'lucide-react';

interface BuyModalProps {
  service: ServiceItem | null;
  plan: ServicePlan | null;
  onClose: () => void;
}

export default function BuyModal({ service, plan, onClose }: BuyModalProps) {
  const {
    user,
    wallet,
    refreshWallet,
    setIsAuthModalOpen,
    setAuthModalMode,
    setIsDepositModalOpen,
  } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!service || !plan) return null;

  const currentBalance = wallet ? wallet.balance : 0;
  const isBalanceEnough = currentBalance >= plan.price;
  const missingAmount = Math.max(0, plan.price - currentBalance);

  const getWhatsAppUrl = () => {
    const adminPhone = '243853387189';
    const text = `Bonjour PassPayback ! Je souhaite acheter l'abonnement *${service.name}* (Formule : *${plan.name}*, Prix : *${plan.price}$*). Mon email : ${user?.email || 'Nouveau client'}. Pouvez-vous valider ma commande et m'envoyer mes accès ?`;
    return `https://wa.me/${adminPhone}?text=${encodeURIComponent(text)}`;
  };

  const handlePurchase = async () => {
    const whatsappUrl = getWhatsAppUrl();

    if (!user) {
      window.open(whatsappUrl, '_blank');
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }

    if (!isBalanceEnough) {
      window.open(whatsappUrl, '_blank');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await api.createOrder(plan.id);
      setSuccessOrder(res.order);
      await refreshWallet();
      // Ouvre WhatsApp automatiquement pour alerter directement le numéro 0853387189
      window.open(whatsappUrl, '_blank');
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la validation.');
      window.open(whatsappUrl, '_blank');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-zinc-800 bg-zinc-900 p-6 pb-8 sm:pb-6 shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Poignée tactile mobile */}
        <div className="mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

        {/* Bouton fermer */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border border-zinc-800 bg-zinc-800/50 p-2 text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {successOrder ? (
          /* Confirmation de succès */
          <div className="text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-2xl font-bold text-white">
              Commande Validée ! 🎉
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
              Votre accès à <strong className="text-white">{service.name}</strong> a été activé avec succès.
            </p>

            <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                Instructions d'accès :
              </p>
              <p className="mt-1.5 text-xs text-zinc-200 leading-relaxed">
                {successOrder.accessGrant?.instructions ||
                  'Vos identifiants et le profil vous ont été assignés. Rendez-vous dans "Mes Pass" pour les consulter.'}
              </p>
            </div>

            {/* Notification WhatsApp automatique / manuelle vers l'admin */}
            <a
              href={
                successOrder.whatsappNotification?.whatsappDirectUrl ||
                `https://wa.me/243853387189?text=${encodeURIComponent(
                  `Bonjour PassPayback ! Je viens d'acheter l'abonnement *${service.name}* (Formule : *${plan.name}*) pour *${plan.price}$*. Réf Commande : #${successOrder.id || 'CONFIRME'}. Mon email : ${user?.email}. Merci d'activer mes accès !`,
                )}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-600/25 active:scale-95 transition-all cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Envoyer ma commande sur WhatsApp 💬</span>
            </a>

            <button
              onClick={onClose}
              className="mt-2.5 w-full rounded-2xl border border-zinc-800 bg-zinc-800/80 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white active:scale-95 transition-all cursor-pointer"
            >
              Fermer
            </button>
          </div>
        ) : (
          /* Écran récapitulatif de paiement */
          <div>
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 border border-zinc-800 p-2 shadow-md"
              >
                <ServiceLogo
                  slug={service.slug}
                  name={service.name}
                  size={30}
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{service.name}</h3>
                <p className="text-xs text-zinc-400">{plan.name}</p>
              </div>
            </div>

            {/* Détails du plan */}
            <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Durée de l'accès :</span>
                <span className="font-semibold text-white">
                  {plan.durationDays} jours
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Prix de l'abonnement :</span>
                <span className="text-base font-extrabold text-white">
                  ${plan.price.toFixed(2)} USD
                </span>
              </div>
            </div>

            {/* État du portefeuille */}
            {user ? (
              <div className="mt-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs text-zinc-300">Votre Solde Actuel :</span>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      isBalanceEnough ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    ${currentBalance.toFixed(2)} USD
                  </span>
                </div>

                {!isBalanceEnough && (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5">
                    <div className="flex items-center gap-2 text-xs text-rose-300">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Manque : ${missingAmount.toFixed(2)} USD</span>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        setIsDepositModalOpen(true);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white active:scale-95 transition-all cursor-pointer"
                    >
                      <PlusCircle className="h-3 w-3" />
                      <span>Recharger avec MaishaPay</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4 text-center">
                <p className="text-xs text-indigo-300">
                  Connectez-vous ou créez un compte pour payer avec votre portefeuille.
                </p>
              </div>
            )}

            {/* Message d'erreur éventuel */}
            {errorMessage && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Option WhatsApp direct */}
            <div className="mt-4">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 py-3 text-xs sm:text-sm font-bold text-emerald-400 active:scale-95 transition-all cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Commander directement sur WhatsApp (0853387189)</span>
              </a>
            </div>

            {/* Bouton de confirmation */}
            <div className="mt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 rounded-2xl border border-zinc-800 bg-zinc-800 py-3 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer"
              >
                Annuler
              </button>

              <button
                onClick={handlePurchase}
                disabled={isLoading || (user !== null && !isBalanceEnough)}
                className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-cyan-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <span>Traitement en cours...</span>
                ) : !user ? (
                  <span>Se connecter pour payer</span>
                ) : isBalanceEnough ? (
                  <span>Payer (${plan.price.toFixed(2)})</span>
                ) : (
                  <span>Solde insuffisant</span>
                )}
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Garantie PassPayback & Authentification Sécurisée</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
