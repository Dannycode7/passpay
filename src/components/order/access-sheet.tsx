'use client';

import { DAY, daysLeft, formatDay } from '@/lib/format';
import type { Order, Service, TrackedOrder } from '@/lib/types';
import { CopyButton } from '../copy-button';
import { Notify } from '../notify';
import { Punch } from '../punch';
import { Secret } from '../secret';
import { Renew, Report } from './after-sale';

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');

/** Rappel à ajouter au calendrier du téléphone, deux jours avant la fin. */
function saveReminder(order: Order) {
  const start = new Date(new Date(order.expiresAt!).getTime() - 2 * DAY);
  start.setHours(9, 0, 0, 0);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PassPay//FR',
    'BEGIN:VEVENT',
    `UID:${order.reference}@passpay`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + DAY / 48))}`,
    `SUMMARY:Renouveler ${order.serviceName} (${order.reference})`,
    `DESCRIPTION:Le pass se termine le ${formatDay(order.expiresAt!)}.`,
    `URL:${location.origin}/commande/${order.token}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Pass bientôt terminé',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `passpay-${order.reference}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Exemplaire rose : les identifiants, les jours restants et l'après-vente. */
export function AccessSheet({
  order,
  services,
  onChange,
  notifyPath,
  title = 'Vos accès',
}: {
  order: Order;
  services: Service[];
  onChange: (order: TrackedOrder) => void;
  notifyPath?: string;
  title?: string;
}) {
  const { credentials: access, expiresAt, deliveredAt } = order;
  const plans = services.find(({ slug }) => slug === order.service?.slug)?.plans ?? [];
  const soon = !!expiresAt && daysLeft(expiresAt) <= 7;

  const after = (
    <>
      {expiresAt && !order.expired && (
        <Punch from={deliveredAt ?? order.createdAt} to={expiresAt} className="mb-7" />
      )}
      <div className="no-print flex flex-wrap items-center gap-x-6 gap-y-3">
        <Renew order={order} plans={plans} prominent={soon || order.expired} />
        {access && <Report order={order} onChange={onChange} />}
        {access && (
          <button type="button" className="link tap" onClick={() => saveReminder(order)}>
            Ajouter à mon calendrier
          </button>
        )}
      </div>
      {access && notifyPath && (
        <div className="no-print mt-4">
          <Notify
            path={notifyPath}
            label="Me prévenir avant la fin"
            done="Vous serez prévenu avant la fin"
          />
        </div>
      )}
    </>
  );

  if (!access) {
    return (
      <section className="paper pad pad-pink">
        <h2 className="pad-title">{title}</h2>
        <p className="mt-3 mb-7">
          Ce pass est terminé depuis le {expiresAt && formatDay(expiresAt)}. Ses accès ne sont plus
          valables.
        </p>
        {after}
      </section>
    );
  }
  return (
    <section className="paper pad pad-pink">
      <h2 className="pad-title mb-3">{title}</h2>
      <div className="leaves">
        <div>
          <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-[#2a2fb855] py-1.5">
            <div className="min-w-0">
              <p className="text-[0.9375rem] text-[#17130ac4]">E-mail</p>
              <p className="text-lg font-semibold break-all text-carbon select-all">
                {access.email}
              </p>
            </div>
            <CopyButton value={access.email} label="l’e-mail" />
          </div>
          <Secret id={order.reference} label="Mot de passe" value={access.password} />
          {access.profile && (
            <dl className="entry">
              <dt>Profil à ouvrir</dt>
              <dd className="text-lg">{access.profile}</dd>
            </dl>
          )}
          {access.pin && (
            <Secret id={`${order.reference}-pin`} label="Code PIN" value={access.pin} />
          )}
          {access.instructions && (
            <p className="mt-4 whitespace-pre-line">{access.instructions}</p>
          )}
        </div>
        <div>{after}</div>
      </div>
    </section>
  );
}
