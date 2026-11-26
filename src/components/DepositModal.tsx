'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import {
  X,
  Smartphone,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

export default function DepositModal() {
  const {
    user,
    isDepositModalOpen,
    setIsDepositModalOpen,
    refreshWallet,
    setIsAuthModalOpen,
    setAuthModalMode,
  } = useAuth();

  const [amount, setAmount] = useState<number>(10);
  const [currency, setCurrency] = useState<'USD' | 'CDF'>('USD');
  const [phone, setPhone] = useState<string>('+243810000001'); // Numéro sandbox par défaut
  const [channel, setChannel] = useState<string>('MPESA');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [paymentInitiated, setPaymentInitiated] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isPaidSuccess, setIsPaidSuccess] = useState<boolean>(false);

  if (!isDepositModalOpen) return null;

  const operators = [
    { id: 'MPESA', name: 'Vodacom M-Pesa' },
    { id: 'ORANGE_MONEY', name: 'Orange Money' },
    { id: 'AIRTEL_MONEY', name: 'Airtel Money' },
    { id: 'AFRIMONEY', name: 'Africell Afrimoney' },
    { id: 'CARD', name: 'Carte Visa / Mastercard' },
  ];

  const presetAmounts = [5, 10, 20, 50, 100];

  const handleInitiatePayment = async () => {
    if (!user) {
      setIsDepositModalOpen(false);
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }

    if (!amount || amount <= 0) {
      setErrorMessage('Le montant doit être supérieur à zéro.');
      return;
    }

    if (!phone || phone.length < 9) {
      setErrorMessage('Veuillez entrer un numéro de téléphone valide.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await api.initiateDeposit({
        amount,
        currency,
        phone,
        channel,
        provider:
          channel === 'ORANGE_MONEY'
            ? 'ORANGE'
            : channel === 'AIRTEL_MONEY'
              ? 'AIRTEL'
              : channel === 'AFRIMONEY'
                ? 'AFRICEL'
                : channel === 'CARD'
                  ? 'CARD'
                  : 'MPESA',
        description: `Recharge portefeuille PassPayback (${amount} ${currency})`,
      });

      setPaymentInitiated(res);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de l’initiation MaishaPay.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!paymentInitiated?.depositRequest?.reference) return;

    setIsVerifying(true);
    setErrorMessage('');

    try {
      const res = await api.verifyDeposit(paymentInitiated.depositRequest.reference);
      if (res.isPaid || res.status === 'SUCCESS' || res.status === 'COMPLETED') {
        setIsPaidSuccess(true);
        await refreshWallet();
      } else {
        setErrorMessage(
          'Paiement en attente de confirmation. Veuillez valider le code PIN sur votre téléphone.',
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la vérification.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleClose = () => {
    setIsDepositModalOpen(false);
    setPaymentInitiated(null);
    setIsPaidSuccess(false);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-zinc-800 bg-zinc-900 p-6 pb-8 sm:pb-6 shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Poignée tactile mobile */}
        <div className="mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-xl border border-zinc-800 bg-zinc-800/50 p-2 text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {isPaidSuccess ? (
          /* Succès de recharge */
          <div className="text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-2xl font-bold text-white">
              Recharge Réussie ! 🎉
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-300">
              Votre portefeuille a été crédité de{' '}
              <strong className="text-emerald-400">
                +{amount} {currency}
              </strong>{' '}
              via MaishaPay.
            </p>

            <button
              onClick={handleClose}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              Voir mon solde & Acheter
            </button>
          </div>
        ) : paymentInitiated ? (
          /* Écran d'attente de validation USSD / MaishaPay */
          <div className="text-center py-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-lg shadow-indigo-500/20">
              <Smartphone className="h-8 w-8 animate-pulse" />
            </div>

            <h3 className="mt-4 text-xl font-bold text-white">
              Validation sur votre téléphone
            </h3>
            <p className="mt-2 text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Une notification USSD a été envoyée au{' '}
              <strong className="text-white">{phone}</strong>. Saisissez votre code PIN Mobile Money pour approuver les{' '}
              <strong className="text-emerald-400">{amount} {currency}</strong>.
            </p>

            <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3.5 text-left text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Réf. PassPayback :</span>
                <span className="font-mono text-zinc-300">
                  {paymentInitiated.depositRequest?.reference}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-900">
                <span className="text-zinc-500">Passerelle :</span>
                <span className="font-semibold text-emerald-400">MaishaPay Gateway</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500">Montant net :</span>
                <span className="font-bold text-white">
                  {amount} {currency}
                </span>
              </div>
            </div>

            {paymentInitiated.maishapayResponse?.paymentUrl && (
              <a
                href={paymentInitiated.maishapayResponse.paymentUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex items-center justify-center gap-1.5 text-xs text-cyan-400 hover:underline"
              >
                <span>Ouvrir la page de paiement MaishaPay</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {errorMessage && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300 flex items-center gap-2 text-left">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${isVerifying ? 'animate-spin' : ''}`} />
                <span>{isVerifying ? 'Vérification...' : 'J’ai tapé mon code PIN'}</span>
              </button>

              <button
                onClick={handleClose}
                className="rounded-2xl border border-zinc-800 bg-zinc-800 px-4 py-3 text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          /* Formulaire de recharge */
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-md">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Recharger mon Portefeuille
                </h3>
                <p className="text-xs text-zinc-400">
                  Paiement instantané via <span className="text-emerald-400 font-semibold">MaishaPay</span>
                </p>
              </div>
            </div>

            {/* Choix de l'opérateur */}
            <div className="mt-5">
              <label className="text-xs font-medium text-zinc-400">
                Mode de paiement :
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {operators.map((op) => {
                  const isSelected = channel === op.id;
                  return (
                    <button
                      key={op.id}
                      onClick={() => setChannel(op.id)}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all cursor-pointer active:scale-95 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-md shadow-emerald-500/15'
                          : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span className="text-xs font-bold">{op.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Montants prédéfinis */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-400">
                  Montant de la recharge :
                </label>
                <div className="flex rounded-lg border border-zinc-800 bg-zinc-950/80 p-0.5">
                  <button
                    onClick={() => setCurrency('USD')}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    USD ($)
                  </button>
                  <button
                    onClick={() => setCurrency('CDF')}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                      currency === 'CDF'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    CDF (FC)
                  </button>
                </div>
              </div>

              <div className="mt-2 flex gap-1.5 sm:gap-2">
                {presetAmounts.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(amt)}
                    className={`flex-1 rounded-xl border py-2 text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                      amount === amt
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {currency === 'USD' ? `$${amt}` : `${amt * 2800} FC`}
                  </button>
                ))}
              </div>

              <div className="mt-2 relative">
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 py-2.5 pl-4 pr-16 text-sm font-bold text-white outline-none focus:border-emerald-500"
                  placeholder="Autre montant..."
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-zinc-500">
                  {currency}
                </span>
              </div>
            </div>

            {/* Numéro de téléphone Mobile Money */}
            <div className="mt-5">
              <label className="text-xs font-medium text-zinc-400">
                Numéro Mobile Money (RDC) :
              </label>
              <div className="mt-1.5 relative">
                <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+243810000001"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 py-2.5 pl-10 pr-4 text-sm font-medium text-white outline-none focus:border-emerald-500"
                />
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                💡 <span className="text-zinc-400">Mode Sandbox actif :</span> utilisez{' '}
                <code className="text-emerald-400 font-mono">+243810000001</code> pour un test réussi.
              </p>
            </div>

            {errorMessage && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Bouton de confirmation */}
            <button
              onClick={handleInitiatePayment}
              disabled={isLoading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-500 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-cyan-400 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{isLoading ? 'Connexion MaishaPay...' : `Recharger $${amount} USD`}</span>
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Paiement crypté et sécurisé par MaishaPay</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
