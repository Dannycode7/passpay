import type { ReactNode } from 'react';
import { PAYMENTS, type Shop } from '@/lib/types';
import { Scratch } from './scratch';

const Entry = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="entry">
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

/** Le bon de commande en trois exemplaires : blanc, jaune, rose. */
export function How({ shop }: { shop: Shop }) {
  const [method = 'MPESA'] = shop.paymentMethods;
  return (
    <section className="wrap">
      <h2 className="display title">Du bon de commande au code PIN</h2>
      <ol className="mt-[clamp(2rem,5vw,4.5rem)] grid items-start gap-x-[clamp(1.25rem,3vw,3rem)] gap-y-12 md:grid-cols-3">
        <li className="pad-host">
          <div className="paper pad rotate-[-1.2deg]" aria-hidden>
            <p className="pad-title mb-3">Bon de commande</p>
            <dl>
              <Entry label="Pass">Netflix Premium</Entry>
              <Entry label="Formule">Profil personnel</Entry>
              <Entry label="Nom">Awa</Entry>
              <Entry label="WhatsApp">085 555 01 23</Entry>
            </dl>
          </div>
          <h3 className="mt-7 text-xl">Vous commandez</h3>
          <p className="mt-1 max-w-[34ch]">
            Un pass, votre nom, votre numéro WhatsApp. Rien d’autre à remplir.
          </p>
        </li>
        <li className="pad-host">
          <div className="paper pad pad-yellow rotate-[0.9deg]" aria-hidden>
            <p className="pad-title mb-3">Paiement</p>
            <dl>
              <Entry label="À envoyer">4,99 $</Entry>
              <Entry label="Par">{PAYMENTS[method]}</Entry>
              <Entry label="Transaction">CLP5K7Q2</Entry>
              <Entry label="Reçu par">
                <span className="stamp absolute right-4 bottom-4">Payé</span>
                &nbsp;
              </Entry>
            </dl>
          </div>
          <h3 className="mt-7 text-xl">Vous payez par Mobile Money</h3>
          <p className="mt-1 max-w-[34ch]">
            Depuis votre téléphone. Collez ensuite le numéro de la transaction.
          </p>
        </li>
        <li className="pad-host">
          <div className="paper pad pad-pink rotate-[-0.6deg]">
            <p className="pad-title mb-3">Vos accès</p>
            <dl>
              <Entry label="E-mail">awa@exemple.com</Entry>
              <Entry label="Profil">Awa</Entry>
            </dl>
            <p className="mt-3 mb-1 text-[0.9375rem]">Code PIN</p>
            <Scratch value="4821" label="le code PIN d’exemple" />
          </div>
          <h3 className="mt-7 text-xl">Vous vous connectez</h3>
          <p className="mt-1 max-w-[34ch]">
            Vos identifiants arrivent sur votre page privée. Essayez : grattez ce code.
          </p>
        </li>
      </ol>
    </section>
  );
}
