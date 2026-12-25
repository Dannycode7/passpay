export type Category = 'STREAMING' | 'MUSIC' | 'SOFTWARE' | 'GAMING' | 'OTHER';
export type OrderStatus = 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELLED';

export type Plan = {
  id: string;
  name: string;
  features: string[];
  priceCents: number;
  durationDays: number;
};

export type Service = {
  name: string;
  slug: string;
  category: Category;
  description: string;
  color: string;
  plans: Plan[];
};

export type Credentials = {
  email: string;
  password: string;
  profile?: string;
  pin?: string;
  instructions?: string;
};

/** Ce que voit le client avec son lien privé. */
export type TrackedOrder = {
  token: string;
  reference: string;
  status: OrderStatus;
  serviceName: string;
  planName: string;
  priceCents: number;
  durationDays: number;
  createdAt: string;
  expiresAt: string | null;
  expired: boolean;
  credentials: Credentials | null;
};

export type AdminOrder = Omit<TrackedOrder, 'expired' | 'credentials'> & {
  id: string;
  customerName: string;
  customerPhone: string;
  note: string | null;
  deliveredAt: string | null;
  notifiedAt: string | null;
  hasCredentials: boolean;
  credentials?: Credentials | null;
};

export type AdminPlan = Omit<Plan, 'id'> & { id?: string; isActive: boolean };
export type AdminService = Omit<Service, 'plans'> & {
  id: string;
  isActive: boolean;
  plans: AdminPlan[];
};

export type Stats = {
  pending: number;
  paid: number;
  expiring: number;
  delivered30d: number;
  revenue30dCents: number;
  autoAlert: boolean;
};

export const CATEGORIES: Record<Category, string> = {
  STREAMING: 'Films et vidéos',
  MUSIC: 'Musique',
  SOFTWARE: 'Logiciels',
  GAMING: 'Jeux',
  OTHER: 'Autres',
};

export const STATUS: Record<OrderStatus, string> = {
  PENDING: 'En attente',
  PAID: 'Payée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};
