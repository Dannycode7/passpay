import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl font-bold">Page introuvable</h1>
      <p className="mt-3 text-lg text-soft">Ce lien n’existe pas, ou l’abonnement n’est plus vendu.</p>
      <Link href="/" className="btn mt-6">
        Voir les abonnements
      </Link>
    </main>
  );
}
