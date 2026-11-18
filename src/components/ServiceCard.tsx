'use client';

import React, { useState } from 'react';
import { ServiceItem, ServicePlan } from '@/data/catalog';
import {
  Check,
  Zap,
  Film,
  Music,
  Bot,
  Palette,
  PlaySquare,
  Gamepad2,
  Tv,
  ShieldCheck,
} from 'lucide-react';

interface ServiceCardProps {
  service: ServiceItem;
  onSelectPlan: (service: ServiceItem, plan: ServicePlan) => void;
}

const iconMap: Record<string, any> = {
  Film,
  Music,
  Bot,
  Palette,
  PlaySquare,
  Gamepad2,
  Tv,
  ShieldCheck,
};

export default function ServiceCard({ service, onSelectPlan }: ServiceCardProps) {
  const [selectedPlanIndex, setSelectedPlanIndex] = useState(0);
  const currentPlan = service.plans[selectedPlanIndex] || service.plans[0];
  const IconComponent = iconMap[service.iconName] || Zap;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-4 sm:p-6 transition-all duration-300 hover:border-zinc-700 hover:bg-zinc-900/80 hover:shadow-2xl hover:shadow-indigo-500/10 active:scale-[0.99] sm:active:scale-100">
      <div>
        {/* Header avec Icône et Badge */}
        <div className="flex items-center justify-between">
          <div
            className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-tr ${service.color} text-white shadow-lg`}
          >
            <IconComponent className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>

          {service.badge && (
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold tracking-wide text-indigo-300">
              {service.badge}
            </span>
          )}
        </div>

        {/* Titre et description */}
        <h3 className="mt-3 sm:mt-4 text-base sm:text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
          {service.name}
        </h3>
        <p className="mt-1 text-xs text-zinc-400 leading-relaxed min-h-[32px] sm:min-h-[36px]">
          {service.tagline}
        </p>

        {/* Sélecteur de formules */}
        {service.plans.length > 1 && (
          <div className="mt-3 sm:mt-4 flex rounded-xl border border-zinc-800 bg-zinc-950/60 p-1">
            {service.plans.map((plan, index) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlanIndex(index)}
                className={`flex-1 rounded-lg py-1 sm:py-1.5 text-center text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  selectedPlanIndex === index
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {plan.name.includes('1 Mois')
                  ? '1 Mois'
                  : plan.name.includes('3 Mois')
                    ? '3 Mois'
                    : plan.name.includes('1 An')
                      ? '1 An'
                      : plan.name}
              </button>
            ))}
          </div>
        )}

        {/* Prix */}
        <div className="mt-3 sm:mt-5 flex items-baseline gap-1.5">
          <span className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            ${currentPlan.price.toFixed(2)}
          </span>
          <span className="text-xs font-medium text-zinc-400">
            /{currentPlan.durationDays >= 365 ? 'an' : 'mois'}
          </span>
        </div>

        {/* Fonctionnalités */}
        <div className="mt-3 sm:mt-5 space-y-2 sm:space-y-2.5 border-t border-zinc-800/80 pt-3 sm:pt-4">
          {currentPlan.features.slice(0, 3).map((feature, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-zinc-300">
              <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </div>
              <span className="truncate">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={() => onSelectPlan(service, currentPlan)}
        className="mt-4 sm:mt-6 flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-500 py-2.5 sm:py-3 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-400 hover:to-cyan-400 active:scale-95 transition-all cursor-pointer"
      >
        <Zap className="h-4 w-4" />
        <span>Prendre ce pass</span>
      </button>
    </div>
  );
}
