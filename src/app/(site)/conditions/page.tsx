import type { Metadata } from 'next';
import { Prose } from '@/components/prose';
import { whatsappLink } from '@/lib/api';
import { formatPhone } from '@/lib/format';
import { getShop } from '@/lib/server';

export const metadata: Metadata = {
  title: 'Conditions de vente',
  description: 'Ce que vous achetez sur PassPay, comment vous payez et quand vous le recevez.',
  alternates: { canonical: '/conditions' },
};

export default async function TermsPage() {
  const { whatsapp } = await getShop();
  return (
    <Prose title="Conditions de vente" updated="25 décembre 2026">
      <section>
        <h2>Ce que vous achetez</h2>
        <p>
          Un pass donne accès à un service (films, musique, logiciel, jeu) pendant la durée indiquée
          sur la formule. Selon la formule, c’est un profil sur un compte partagé ou un compte
          entier : c’est écrit avant de commander.
        </p>
        <p>
          PassPay est un revendeur indépendant. Nous n’éditons pas ces services et leurs éditeurs ne
          sont pas nos partenaires. Leurs propres règles d’utilisation s’appliquent aussi à vous.
        </p>
      </section>
      <section>
        <h2>Prix et paiement</h2>
        <p>
          Les prix sont en dollars américains. Le montant en francs congolais, quand il est affiché,
          est une estimation au taux du jour de la boutique.
        </p>
        <p>
          Vous payez par Mobile Money, au numéro affiché sur votre commande et à aucun autre. Vous
          indiquez ensuite le numéro de la transaction, et nous vérifions le paiement avant de
          livrer.
        </p>
      </section>
      <section>
        <h2>Livraison</h2>
        <p>
          Vos identifiants s’affichent sur la page privée de votre commande une fois le paiement
          vérifié. La durée du pass commence à cette livraison. Pour un renouvellement, elle
          commence à la fin du pass en cours. Le pass reste valable jusqu’à la fin du dernier jour, à
          l’heure de Kinshasa.
        </p>
      </section>
      <section>
        <h2>Bien utiliser votre pass</h2>
        <ul>
          <li>Gardez vos identifiants pour vous et respectez le nombre d’écrans prévu.</li>
          <li>
            Sur un compte partagé, ne changez ni l’e-mail, ni le mot de passe, ni les autres
            profils.
          </li>
          <li>Un accès utilisé autrement peut être coupé.</li>
        </ul>
      </section>
      <section>
        <h2>Si quelque chose ne marche pas</h2>
        <p>
          Signalez-le depuis votre pass, avec « Signaler un problème ». Nous vérifions l’accès et
          vous répondons au même endroit, avec de nouveaux identifiants s’ils ont changé.
        </p>
        <p>
          Une commande qui n’est pas encore payée s’annule depuis sa page. Pour une annulation après
          paiement ou une demande de remboursement, écrivez-nous avec votre référence au{' '}
          <a className="link" href={whatsappLink(whatsapp, 'Bonjour, à propos de ma commande ')}>
            {formatPhone(whatsapp)}
          </a>
          .
        </p>
      </section>
    </Prose>
  );
}
