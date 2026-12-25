import type { Metadata } from 'next';
import Link from 'next/link';
import { Prose } from '@/components/prose';
import { whatsappLink } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { getShop } from '@/lib/server';

export const metadata: Metadata = {
  title: 'Confidentialité',
  description: 'Les informations que PassPay garde, pourquoi, et comment les faire effacer.',
  alternates: { canonical: '/confidentialite' },
};

export default async function PrivacyPage() {
  const { whatsapp } = await getShop();
  return (
    <Prose title="Confidentialité" updated="25 décembre 2026">
      <section>
        <h2>Ce que nous gardons</h2>
        <ul>
          <li>Pour une commande : votre nom, votre numéro WhatsApp et la précision ajoutée.</li>
          <li>Pour le paiement : l’opérateur et le numéro de la transaction que vous indiquez.</li>
          <li>Pour l’après-vente : les problèmes que vous signalez et nos réponses.</li>
          <li>
            Avec un compte : le type de navigateur de vos appareils connectés et leur dernière
            visite. Votre mot de passe est chiffré de façon irréversible, nous ne pouvons pas le
            lire.
          </li>
          <li>
            Si vous activez les notifications : l’adresse technique que votre navigateur fournit
            pour les recevoir.
          </li>
        </ul>
        <p>Nous ne voyons jamais votre code Mobile Money ni le solde de votre compte.</p>
      </section>
      <section>
        <h2>À quoi cela sert</h2>
        <p>
          À livrer vos pass, à vérifier vos paiements et à vous répondre. Il n’y a ni publicité, ni
          mesure d’audience, ni revente de vos informations.
        </p>
      </section>
      <section>
        <h2>Où c’est enregistré</h2>
        <p>
          Chez nos hébergeurs, hors de la République démocratique du Congo : Vercel pour le site,
          Render pour le service qui traite les commandes et Neon, à Londres, pour la base de
          données. Les identifiants des pass y sont chiffrés.
        </p>
        <p>
          Quand vous nous écrivez sur WhatsApp, ce sont les règles de WhatsApp qui s’appliquent à la
          conversation.
        </p>
      </section>
      <section>
        <h2>Sur votre appareil</h2>
        <p>
          Un seul cookie, posé quand vous vous connectez, pour garder votre session ouverte pendant
          60 jours. Votre navigateur retient aussi le lien de vos commandes, votre nom et votre
          numéro pour remplir le bon, et la couleur choisie pour le site. Vider les données du site
          efface tout cela.
        </p>
      </section>
      <section>
        <h2>Corriger ou effacer</h2>
        <p>
          Votre nom et votre numéro se changent dans les{' '}
          <Link href="/compte/reglages" className="link">
            réglages du compte
          </Link>
          , où vous pouvez aussi le fermer. Nous gardons la trace des ventes. Pour toute autre
          demande, écrivez-nous au{' '}
          <a
            className="link"
            href={whatsappLink(whatsapp, 'Bonjour, à propos de mes informations personnelles : ')}
          >
            {formatPhone(whatsapp)}
          </a>
          .
        </p>
      </section>
    </Prose>
  );
}
