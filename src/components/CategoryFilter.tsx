'use client';

import React from 'react';
import { Film, Music, Bot, Gamepad2, Layers } from 'lucide-react';

interface CategoryFilterProps {
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
}

export default function CategoryFilter({
  activeCategory,
  setActiveCategory,
}: CategoryFilterProps) {
  const categories = [
    { id: 'ALL', label: 'Tous les Pass', icon: Layers },
    { id: 'STREAMING', label: 'Films & Séries', icon: Film },
    { id: 'MUSIC', label: 'Musique', icon: Music },
    { id: 'SOFTWARE', label: 'IA & Outils Pro', icon: Bot },
    { id: 'GAMING', label: 'Jeux Vidéo', icon: Gamepad2 },
  ];

  return (
    <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-3 pt-2 no-scrollbar">
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
              isActive
                ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25'
                : 'border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
