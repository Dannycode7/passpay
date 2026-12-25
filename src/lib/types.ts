export type Category = 'STREAMING' | 'MUSIC' | 'SOFTWARE' | 'GAMING' | 'OTHER';
export type OrderStatus = 'PENDING' | 'PAID' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'MPESA' | 'AIRTEL' | 'ORANGE' | 'AFRIMONEY' | 'OTHER';
export type TicketKind = 'PASSWORD' | 'PROFILE' | 'SCREENS' | 'OTHER';

/** Ce qu'il faut pour dessiner un pass. */
export type Look = {
  slug: string;
  color: string;
  motif: string;
  category: Category;
};

export type Plan = {
  id: string;
  name: string;
  features: string[];
  priceCents: number;
  durationDays: number;
};

export type Service = Look & {
  name: string;
  description: string;
  plans: Plan[];
};

export type Shop = {
  whatsapp: string;
  cdfRate: number | null;
  notice: string;
  paymentMethods: PaymentMethod[];
};

export type PaymentAccount = {
  method: PaymentMethod;
  number: string;
  holder: string;
};

export type Credentials = {
  email: string;
  password: string;
  profile?: string;
  pin?: string;
  instructions?: string;
};

/** Ce que voit le client, avec son lien privé ou dans son compte. */
export type Order = {
  token: string;
  reference: string;
  status: OrderStatus;
  serviceName: string;
  planName: string;
  /** Vide si la formule n'est plus en vente. */
  planId: string | null;
  service: Look | null;
  priceCents: number;
  durationDays: number;
  customerName: string;
  customerPhone: string;
  note: string | null;
  createdAt: string;
  paidAt: string | null;
  deliveredAt: string | null;
  expiresAt: string | null;
  expired: boolean;
  hasAccount: boolean;
  credentials: Credentials | null;
  payment: {
    method: PaymentMethod;
    reference: string;
    claimedAt: string;
  } | null;
  ticket: {
    kind: TicketKind;
    message: string | null;
    reply: string | null;
    createdAt: string;
    closedAt: string | null;
  } | null;
  renews: { token: string; reference: string } | null;
  renewal: { token: string; status: OrderStatus } | null;
};

export type TrackedOrder = Order & { payments: PaymentAccount[] };

export type Account = {
  name: string;
  phone: string;
  createdAt: string;
  orders: Order[];
};

export type Device = {
  id: string;
  userAgent: string;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
};

export const CATEGORIES: Record<Category, string> = {
  STREAMING: 'Films et vidéos',
  MUSIC: 'Musique',
  SOFTWARE: 'Logiciels',
  GAMING: 'Jeux',
  OTHER: 'Autres',
};

export const PAYMENTS: Record<PaymentMethod, string> = {
  MPESA: 'M-Pesa',
  AIRTEL: 'Airtel Money',
  ORANGE: 'Orange Money',
  AFRIMONEY: 'Afrimoney',
  OTHER: 'Autre moyen',
};

export const TICKETS: Record<TicketKind, string> = {
  PASSWORD: 'Le mot de passe est refusé',
  PROFILE: 'Mon profil est pris ou a disparu',
  SCREENS: 'Trop d’écrans utilisés en même temps',
  OTHER: 'Autre chose',
};
