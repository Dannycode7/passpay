import { firstName, formatDay, formatPrice } from './format';
import type { Credentials } from './types';

/** Messages prêts à envoyer au client sur WhatsApp. */
type About = {
  customerName: string;
  serviceName: string;
  reference: string;
  priceCents: number;
  token: string;
  expiresAt: string | null;
};

const link = (token: string) => `${location.origin}/commande/${token}`;
const hello = (name: string) => `Bonjour ${firstName(name)}, ici PassPay.`;

export const askPayment = (o: About) =>
  `${hello(o.customerName)} Votre commande ${o.reference} (${o.serviceName}, ${formatPrice(o.priceCents)}) attend votre paiement. Le numéro où envoyer et la suite sont sur cette page : ${link(o.token)}`;

export const paymentMissing = (o: About) =>
  `${hello(o.customerName)} Je ne trouve pas votre paiement pour la commande ${o.reference}. Pouvez-vous vérifier le numéro de la transaction ? Vous pouvez le corriger ici : ${link(o.token)}`;

export const passReady = (o: About) =>
  `${hello(o.customerName)} Votre pass ${o.serviceName} est prêt. Vos accès sont sur votre page privée : ${link(o.token)}`;

export const accessChanged = (o: Pick<About, 'customerName' | 'serviceName' | 'token'>) =>
  `${hello(o.customerName)} Vos accès ${o.serviceName} ont changé. Les nouveaux sont sur votre page privée : ${link(o.token)}`;

export const fullAccess = (o: About, access: Credentials) =>
  [
    `${hello(o.customerName)} Voici vos accès ${o.serviceName}.`,
    '',
    `E-mail : ${access.email}`,
    `Mot de passe : ${access.password}`,
    access.profile && `Profil : ${access.profile}`,
    access.pin && `Code PIN : ${access.pin}`,
    access.instructions && `\n${access.instructions}`,
    '',
    o.expiresAt && `Valable jusqu’au ${formatDay(o.expiresAt)}.`,
    `Votre page : ${link(o.token)}`,
  ]
    .filter((line) => line !== null && line !== undefined)
    .join('\n');

export const endingSoon = (o: About) =>
  `${hello(o.customerName)} Votre pass ${o.serviceName} se termine le ${formatDay(o.expiresAt!)}. Pour le garder, renouvelez-le ici : ${link(o.token)}`;

export const resetLink = (name: string, token: string, hours: number) =>
  `${hello(name)} Voici le lien pour choisir un nouveau mot de passe : ${location.origin}/nouveau-mot-de-passe/${token}\n\nIl sert une seule fois et dure ${hours} heures.`;
