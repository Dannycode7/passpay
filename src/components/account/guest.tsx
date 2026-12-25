'use client';

import Link from 'next/link';
import { formatShortDay } from '@/lib/format';
import { forgetOrder, useSavedOrders } from '@/lib/saved-orders';
import { Cross } from '../icons';

/** Sans compte : les commandes dont cet appareil a gardé le lien. */
export function Guest() {
  const orders = useSavedOrders();
  return (
    <div className="wrap grid flex-1 content-start gap-x-[clamp(2rem,7vw,7rem)] gap-y-12 pt-6 pb-[clamp(4rem,9vw,8rem)] md:grid-cols-2 md:pt-12">
      <section>
        <h1 className="display title">Mes pass</h1>
        <p className="lead mt-5">
          Connectez-vous pour retrouver vos accès, vos dates de fin et vos anciennes commandes.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/connexion" className="btn">
            Me connecter
          </Link>
          <Link href="/inscription" className="btn btn-line">
            Créer mon compte
          </Link>
        </div>
      </section>
      <section>
        <h2 className="border-t-[7px] border-(--rod) pt-4 text-xl">Sur cet appareil</h2>
        {orders?.length ? (
          <ul>
            {orders.map(({ token, title, reference, createdAt }) => (
              <li key={token} className="flex items-center gap-2 border-b-2 border-ink/20">
                <Link href={`/commande/${token}`} className="min-w-0 flex-1 py-3.5 hover:underline">
                  <b className="block truncate text-lg">{title}</b>
                  <span className="text-[0.9375rem] text-soft">
                    {reference}, le {formatShortDay(createdAt)}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label={`Oublier ${reference} sur cet appareil`}
                  className="grid size-11 flex-none place-items-center rounded-[3px] hover:bg-ink/10"
                  onClick={() => forgetOrder(token)}
                >
                  <Cross size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 max-w-[44ch]">
            Aucune commande ici pour l’instant. Celles que vous passerez s’y rangeront toutes seules.
          </p>
        )}
      </section>
    </div>
  );
}
