export interface ServicePlan {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: 'USD' | 'CDF';
  durationDays: number;
  isPopular?: boolean;
  features: string[];
}

export interface ServiceItem {
  id: number;
  name: string;
  slug: string;
  category: 'STREAMING' | 'MUSIC' | 'SOFTWARE' | 'GAMING' | 'OTHER';
  tagline: string;
  badge?: string;
  color: string;
  accentColor: string;
  iconName: string;
  plans: ServicePlan[];
}

export const POPULAR_SERVICES: ServiceItem[] = [
  {
    id: 1,
    name: 'Netflix Premium',
    slug: 'netflix-premium',
    category: 'STREAMING',
    tagline: 'Ultra HD 4K + HDR, 4 écrans simultanés & téléchargements illimités.',
    badge: 'Plus Vendu',
    color: 'from-red-600 to-rose-900',
    accentColor: '#E50914',
    iconName: 'Film',
    plans: [
      {
        id: 101,
        name: 'Profil Personnel 1 Mois',
        description: 'Accès individuel sécurisé avec code PIN personnel.',
        price: 4.99,
        currency: 'USD',
        durationDays: 30,
        isPopular: true,
        features: ['Ultra HD 4K', '1 Écran dédié', 'Audio spatial', 'Garantie 30 jours'],
      },
      {
        id: 102,
        name: 'Compte Complet 1 Mois',
        description: 'Votre propre compte privé complet avec vos 5 profils.',
        price: 15.99,
        currency: 'USD',
        durationDays: 30,
        features: ['5 Profils privés', '4 Écrans simultanés', 'Email personnalisable', 'Support prioritaire'],
      },
    ],
  },
  {
    id: 2,
    name: 'Spotify Premium',
    slug: 'spotify-premium',
    category: 'MUSIC',
    tagline: 'Musique sans pub, qualité audio maximale et écoute hors ligne.',
    badge: 'Populaire',
    color: 'from-emerald-500 to-teal-900',
    accentColor: '#1DB954',
    iconName: 'Music',
    plans: [
      {
        id: 201,
        name: 'Individuel 1 Mois',
        description: 'Compte individuel activé sur votre propre compte ou nouveau compte.',
        price: 2.99,
        currency: 'USD',
        durationDays: 30,
        features: ['Sans interruptions', 'Écoute hors ligne', 'Qualité sonore Très Élevée', 'Sauts illimités'],
      },
      {
        id: 202,
        name: 'Individuel 3 Mois',
        description: 'Économisez avec notre formule trimestrielle.',
        price: 7.99,
        currency: 'USD',
        durationDays: 90,
        isPopular: true,
        features: ['3 Mois garantis', 'Pas de renouvellement manuel', 'Garantie continue', 'Multi-appareils'],
      },
    ],
  },
  {
    id: 3,
    name: 'ChatGPT Plus (GPT-4o)',
    slug: 'chatgpt-plus',
    category: 'SOFTWARE',
    tagline: 'Accès prioritaire à GPT-4o, génération d’images DALL·E 3 et Canvas.',
    badge: 'IA Tendance',
    color: 'from-emerald-600 to-cyan-900',
    accentColor: '#10A37F',
    iconName: 'Bot',
    plans: [
      {
        id: 301,
        name: 'Accès Partagé 1 Mois',
        description: 'Accès abordable à GPT-4o avec mémoire et plugins illimités.',
        price: 6.99,
        currency: 'USD',
        durationDays: 30,
        isPopular: true,
        features: ['Modèle GPT-4o illimité', 'Génération d’images DALL-E', 'Navigation Web & Code', 'Support instantané'],
      },
      {
        id: 302,
        name: 'Compte Privé 1 Mois',
        description: 'Votre propre compte OpenAI avec abonnement officiel Plus.',
        price: 21.99,
        currency: 'USD',
        durationDays: 30,
        features: ['100% Privé à votre email', 'Accès Voice Mode Avancé', 'O1 reasoning models', 'Garantie officielle'],
      },
    ],
  },
  {
    id: 4,
    name: 'Canva Pro',
    slug: 'canva-pro',
    category: 'SOFTWARE',
    tagline: 'Plus de 100M de photos, vidéos et éléments premium + suppression d’arrière-plan.',
    badge: 'Indispensable',
    color: 'from-cyan-500 to-blue-800',
    accentColor: '#00C4CC',
    iconName: 'Palette',
    plans: [
      {
        id: 401,
        name: 'Licence Pro 1 Mois',
        description: 'Activation sur votre propre email sans perdre vos designs.',
        price: 2.5,
        currency: 'USD',
        durationDays: 30,
        features: ['Détourage en 1 clic', 'Kit de marque illimité', '100M+ Photos & Vidéos', '1 To de stockage cloud'],
      },
      {
        id: 402,
        name: 'Licence Pro 1 An',
        description: 'La meilleure offre pour les graphistes et créateurs de contenu.',
        price: 14.99,
        currency: 'USD',
        durationDays: 365,
        isPopular: true,
        features: ['Valable 365 jours', 'Activation sur votre compte personnel', 'Outils IA Magic Studio', 'Support technique dédié'],
      },
    ],
  },
  {
    id: 5,
    name: 'YouTube Premium',
    slug: 'youtube-premium',
    category: 'STREAMING',
    tagline: 'Vidéos sans publicité, lecture en arrière-plan et YouTube Music Premium inclus.',
    color: 'from-rose-600 to-red-900',
    accentColor: '#FF0000',
    iconName: 'PlaySquare',
    plans: [
      {
        id: 501,
        name: 'Personnel 1 Mois',
        description: 'Activation directe via invitation familiale ou compte dédié.',
        price: 2.99,
        currency: 'USD',
        durationDays: 30,
        isPopular: true,
        features: ['Zéro pub sur TV & Mobile', 'Lecture écran éteint', 'YouTube Music inclus', 'Téléchargements HD'],
      },
    ],
  },
  {
    id: 6,
    name: 'PlayStation Plus Deluxe',
    slug: 'playstation-plus',
    category: 'GAMING',
    tagline: 'Catalogue de jeux PS4/PS5, multijoueur en ligne et classiques PlayStation.',
    badge: 'Gamer',
    color: 'from-blue-600 to-indigo-950',
    accentColor: '#003791',
    iconName: 'Gamepad2',
    plans: [
      {
        id: 601,
        name: 'Abonnement 1 Mois',
        description: 'Compte principal pour télécharger et jouer sur votre console.',
        price: 9.99,
        currency: 'USD',
        durationDays: 30,
        features: ['400+ Jeux téléchargeables', 'Multijoueur en ligne PSN', 'Jeux mensuels gratuits', 'Sauvegardes Cloud'],
      },
    ],
  },
  {
    id: 7,
    name: 'Crunchyroll Mega Fan',
    slug: 'crunchyroll-mega-fan',
    category: 'STREAMING',
    tagline: 'Le plus grand catalogue d’animés en simulcast 1h après le Japon sans pub.',
    color: 'from-amber-500 to-orange-800',
    accentColor: '#F47521',
    iconName: 'Tv',
    plans: [
      {
        id: 701,
        name: 'Mega Fan 1 Mois',
        description: 'Accès 4 écrans simultanés et mode hors-ligne.',
        price: 3.49,
        currency: 'USD',
        durationDays: 30,
        isPopular: true,
        features: ['Simulcasts immédiats', 'Sans aucune pub', '4 Écrans simultanés', 'Audio VF & VOSTFR'],
      },
    ],
  },
  {
    id: 8,
    name: 'NordVPN Complete',
    slug: 'nordvpn-complete',
    category: 'SOFTWARE',
    tagline: 'Sécurité en ligne, protection anti-menaces, gestionnaire de mots de passe et 1 To cloud.',
    badge: 'Sécurité',
    color: 'from-indigo-600 to-blue-900',
    accentColor: '#4687FF',
    iconName: 'ShieldCheck',
    plans: [
      {
        id: 801,
        name: 'Abonnement 1 Mois',
        description: 'Protégez jusqu’à 10 appareils en simultané.',
        price: 3.99,
        currency: 'USD',
        durationDays: 30,
        isPopular: true,
        features: ['6000+ Serveurs rapides', 'Déblocage Streaming Mondial', 'Protection anti-malware', 'Kill Switch automatique'],
      },
    ],
  },
];
