'use client';

import { type SubmitEvent, useState } from 'react';
import { api, errorText, whatsappLink } from '@/lib/api';
import { formatFrancs, formatPhone, formatPrice } from '@/lib/format';
import { PAYMENTS, type Shop, type TrackedOrder } from '@/lib/types';
import { CopyButton } from '../copy-button';
import { WhatsApp } from '../icons';
import { Notify } from '../notify';

type Props = {
  order: TrackedOrder;
  shop: Shop;
  onChange: (order: TrackedOrder) => void;
};

/** Exemplaire jaune : combien envoyer, à qui, et la preuve du paiement. */
export function PaymentSheet({ order, shop, onChange }: Props) {
  const [correcting, setCorrecting] = useState(false);
  const { payment } = order;
  return (
    <section className="paper pad pad-yellow">
      <h2 className="pad-title">Paiement</h2>
      {payment && !correcting ? (
        <>
          <p className="mt-3">
            Nous cherchons votre paiement chez{' '}
            <span className="whitespace-nowrap">{PAYMENTS[payment.method]}</span>. Cette page se met
            à jour toute seule.
          </p>
          <dl className="mt-4">
            <div className="entry">
              <dt>Montant</dt>
              <dd>{formatPrice(order.priceCents)}</dd>
            </div>
            <div className="entry">
              <dt>Transaction</dt>
              <dd className="code">{payment.reference}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Notify
              path={`/orders/${order.token}/push`}
              label="Me prévenir"
              done="Vous serez prévenu sur cet appareil"
            />
            <button type="button" className="link tap" onClick={() => setCorrecting(true)}>
              Corriger le numéro
            </button>
          </div>
        </>
      ) : order.payments.length ? (
        <Transfer
          order={order}
          shop={shop}
          onChange={(next) => {
            setCorrecting(false);
            onChange(next);
          }}
        />
      ) : (
        <ByMessage order={order} shop={shop} />
      )}
    </section>
  );
}

const Amount = ({ order, shop }: Omit<Props, 'onChange'>) => (
  <p className="mt-3 text-[clamp(2.4rem,14cqw,4.25rem)] leading-none font-bold tracking-[-0.05em] [font-stretch:125%]">
    {formatPrice(order.priceCents)}
    {shop.cdfRate && (
      <span className="mt-2 block text-lg font-medium tracking-normal [font-stretch:100%]">
        environ {formatFrancs(order.priceCents, shop.cdfRate)}
      </span>
    )}
  </p>
);

/** Le vendeur n'a pas encore indiqué de numéro : le paiement se convient par message. */
const ByMessage = ({ order, shop }: Omit<Props, 'onChange'>) => (
  <>
    <Amount order={order} shop={shop} />
    <p className="mt-4 max-w-[48ch]">
      Nous vous écrivons sur WhatsApp, au {formatPhone(order.customerPhone)}, pour le paiement. Vous
      pouvez aussi faire le premier pas.
    </p>
    <a
      className="btn mt-5"
      href={whatsappLink(
        shop.whatsapp,
        `Bonjour, je veux payer ma commande ${order.reference} : ${order.serviceName}, ${order.planName}, ${formatPrice(order.priceCents)}.`,
      )}
    >
      <WhatsApp /> Écrire sur WhatsApp
    </a>
  </>
);

function Transfer({ order, shop, onChange }: Props) {
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      order.payments.findIndex(({ method }) => method === order.payment?.method),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { method, number, holder } = order.payments[at];

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const reference = new FormData(event.currentTarget).get('reference');
    setBusy(true);
    setError('');
    try {
      onChange(
        await api<TrackedOrder>(`/orders/${order.token}/payment`, 'POST', { method, reference }),
      );
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <Amount order={order} shop={shop} />
      <fieldset className="mt-5">
        <legend className="field-label">Envoyer avec</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {order.payments.map((option, i) => (
            <label
              key={`${option.method}${option.number}`}
              className="grid min-h-11 cursor-pointer place-items-center rounded-[3px] px-4 font-semibold shadow-[inset_0_0_0_2px_#17130a] has-checked:bg-[#17130a] has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
            >
              <input
                type="radio"
                name="method"
                className="sr-only"
                checked={i === at}
                onChange={() => setAt(i)}
              />
              {PAYMENTS[option.method]}
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="mt-4">
        <div className="entry items-center">
          <dt>{method === 'OTHER' ? 'Consigne' : 'Au numéro'}</dt>
          <dd className="flex items-center gap-1 text-xl">
            {number}
            <CopyButton value={number} label="le numéro" />
          </dd>
        </div>
        {holder && (
          <div className="entry">
            <dt>Nom affiché</dt>
            <dd>{holder}</dd>
          </div>
        )}
      </dl>
      {holder && (
        <p className="mt-3 text-[0.9375rem]">
          Si un autre nom s’affiche au moment d’envoyer, arrêtez-vous et écrivez-nous.
        </p>
      )}
      <label className="field mt-6">
        <span className="field-label">Numéro de la transaction</span>
        <input
          name="reference"
          required
          minLength={3}
          maxLength={60}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          defaultValue={order.payment?.reference}
          className="input code"
        />
        <span className="field-hint">Il est dans le message reçu après l’envoi.</span>
      </label>
      {error && (
        <p role="alert" className="mt-4 bg-[#17130a] p-4 font-medium text-white">
          {error}
        </p>
      )}
      <button className="btn mt-5 w-full sm:w-auto" disabled={busy} aria-busy={busy}>
        {busy ? 'Envoi' : 'J’ai payé'}
      </button>
    </form>
  );
}
