'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Hero from '@/components/Hero';
import CategoryFilter from '@/components/CategoryFilter';
import ServiceCard from '@/components/ServiceCard';
import BuyModal from '@/components/BuyModal';
import { POPULAR_SERVICES, ServiceItem, ServicePlan } from '@/data/catalog';
import { api } from '@/lib/api';
import {
  Sparkles,
  Zap,
  Smartphone,
  CheckCircle,
} from 'lucide-react';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [services, setServices] = useState<ServiceItem[]>(POPULAR_SERVICES);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<ServicePlan | null>(null);

  useEffect(() => {
    api
      .getServices()
      .then((backendServices) => {
        if (backendServices && backendServices.length > 0) {
          const mapped: ServiceItem[] = backendServices.map((bs: any) => {
            const fallback = POPULAR_SERVICES.find(
              (p) => p.slug === bs.slug || p.name.toLowerCase() === bs.name.toLowerCase(),
            );
            return {
              id: bs.id,
              name: bs.name,
              slug: bs.slug,
              category: bs.category || 'STREAMING',
              tagline: bs.description || fallback?.tagline || 'Abonnement premium garanti.',
              badge: fallback?.badge,
              color: fallback?.color || 'from-indigo-600 to-cyan-800',
              accentColor: fallback?.accentColor || '#6366F1',
              iconName: fallback?.iconName || 'Film',
              plans: bs.plans?.length
                ? bs.plans.map((p: any) => ({
                    id: p.id,
                    name: p.name,
                    description: p.description || '',
                    price: Number(p.price),
                    currency: p.currency || 'USD',
                    durationDays: p.durationDays || 30,
                    features: fallback?.plans?.[0]?.features || [
                      'Accès garanti',
                      'Support 7j/7',
                      'Livraison rapide',
                    ],
                  }))
                : fallback?.plans || [],
            };
          });
          setServices(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((srv) => {
      const matchesCategory =
        activeCategory === 'ALL' || srv.category === activeCategory;
      const matchesSearch =
        srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [services, activeCategory, searchQuery]);

  const handleSelectPlan = (service: ServiceItem, plan: ServicePlan) => {
    setSelectedService(service);
    setSelectedPlan(plan);
  };

  const handleCloseBuyModal = () => {
    setSelectedService(null);
    setSelectedPlan(null);
  };

  return (
    <div>
      {/* Hero Section */}
      <Hero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {/* Catalogue Section */}
      <section id="catalogue" className="mx-auto max-w-7xl px-4 py-6 sm:py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Catalogue d'accès officiels</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Choisissez votre formule
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400 max-w-md">
            Des prix imbattables et une activation immédiate après paiement.
          </p>
        </div>

        {/* Filtres de catégories */}
        <div className="mt-6">
          <CategoryFilter
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />
        </div>

        {/* Grille responsive: 1 col sur petit mobile, 2 sur tablette, 3-4 sur grand écran */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onSelectPlan={handleSelectPlan}
            />
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="py-16 text-center text-zinc-400">
            <p className="text-sm">Aucun abonnement trouvé pour "{searchQuery}".</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
              className="mt-3 text-xs font-semibold text-indigo-400 hover:underline cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </section>

      {/* Comment ça marche */}
      <section id="comment-ca-marche" className="border-t border-zinc-900 bg-zinc-950/60 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-xl sm:text-3xl font-bold text-white">
              Comment ça fonctionne ?
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-zinc-400">
              Activez votre pass numérique en 3 étapes simples.
            </p>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
            <div className="rounded-2xl sm:rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-6 text-center">
              <div className="mx-auto flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">
                <Zap className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="mt-3 sm:mt-4 inline-block text-[11px] sm:text-xs font-bold text-indigo-400">
                ÉTAPE 1
              </span>
              <h3 className="mt-1 text-sm sm:text-base font-bold text-white">
                Choisissez votre Pass
              </h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Parcourez Netflix, Spotify, ChatGPT ou Canva et sélectionnez la formule qui vous convient.
              </p>
            </div>

            <div className="rounded-2xl sm:rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-6 text-center">
              <div className="mx-auto flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <Smartphone className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="mt-3 sm:mt-4 inline-block text-[11px] sm:text-xs font-bold text-emerald-400">
                ÉTAPE 2
              </span>
              <h3 className="mt-1 text-sm sm:text-base font-bold text-white">
                Payez en Mobile Money
              </h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Rechargez votre portefeuille avec Vodacom M-Pesa, Orange Money, Airtel Money ou Carte via MaishaPay.
              </p>
            </div>

            <div className="rounded-2xl sm:rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-5 sm:p-6 text-center">
              <div className="mx-auto flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="mt-3 sm:mt-4 inline-block text-[11px] sm:text-xs font-bold text-cyan-400">
                ÉTAPE 3
              </span>
              <h3 className="mt-1 text-sm sm:text-base font-bold text-white">
                Accès Immédiat
              </h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Vos accès et identifiants sécurisés sont assignés instantanément dans votre espace "Mes Pass".
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modal d'Achat */}
      <BuyModal
        service={selectedService}
        plan={selectedPlan}
        onClose={handleCloseBuyModal}
      />
    </div>
  );
}
