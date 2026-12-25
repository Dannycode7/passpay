import { Catalogue } from '@/components/catalogue';
import { getServices } from '@/lib/api';

export const revalidate = 60;

const STEPS = [
  ['Vous commandez', 'Choisissez une formule, laissez votre nom et votre numéro WhatsApp. Pas de compte à créer.'],
  ['On convient du paiement', 'Nous vous répondons sur WhatsApp avec le numéro Mobile Money à utiliser.'],
  ['Vous recevez vos accès', 'E-mail, mot de passe, profil et code PIN s’affichent sur votre page de commande privée.'],
];

const QUESTIONS = [
  ['Où trouver mes identifiants ?', 'Sur la page de votre commande, dont le lien n’est connu que de vous. Retrouvez-la dans « Mes commandes » sur le téléphone utilisé pour commander, ou avec le lien envoyé sur WhatsApp.'],
  ['Comment payer ?', 'Par Mobile Money. Le numéro vous est donné sur WhatsApp après la commande. Ne payez jamais un numéro reçu autrement.'],
  ['Puis-je changer le mot de passe du compte ?', 'Non, sauf si votre formule est un compte complet ou privé. Sur un profil partagé, cela couperait l’accès aux autres personnes.'],
  ['Mon accès ne marche plus, que faire ?', 'Écrivez-nous sur WhatsApp avec la référence de votre commande, qui commence par PP.'],
];

export default async function HomePage() {
  const services = await getServices();
  return (
    <>
      <section className="py-12 sm:py-16">
        <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] sm:text-6xl">
          Vos abonnements, sans carte bancaire
        </h1>
        <p className="mt-5 max-w-xl text-lg text-soft">
          Choisissez un pass, payez par Mobile Money et recevez vos accès. Tout se règle sur WhatsApp.
        </p>
      </section>
      <section aria-label="Abonnements disponibles">
        <Catalogue services={services} />
      </section>

      <section className="mt-20">
        <h2 className="text-3xl font-bold">Comment ça marche</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-2 border-ink pt-4">
              <h3 className="text-lg font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-2 text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="aide" className="mt-20 scroll-mt-6">
        <h2 className="text-3xl font-bold">Questions fréquentes</h2>
        <div className="panel mt-6 divide-y divide-line">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="px-5 sm:px-6">
              <summary className="py-4 text-lg font-medium">{question}</summary>
              <p className="max-w-2xl pb-5 text-soft">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
