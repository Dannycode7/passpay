'use client';

import type { CSSProperties } from 'react';
import type { Look } from '@/lib/types';
import { Pass, Strap } from '../pass';
import { PassStrip } from '../pass-strip';

const INKS = {
  '--c': 'var(--rod)',
  '--on': 'var(--wall)',
  '--a': 'color-mix(in oklab, var(--rod), var(--wall) 22%)',
  '--b': 'var(--wall)',
} as CSSProperties;
const LOOK: Look = { slug: '', color: '#17130a', motif: 'rayons', category: 'OTHER' };
const shown = (name: string) => name.trim() || 'Votre nom';

/** La carte du client, imprimée à son nom pendant qu'il le tape. */
export const MemberCard = ({ name }: { name: string }) => (
  <div className="swing">
    <Strap />
    <Pass name={shown(name)} look={LOOK} style={INKS}>
      <div className="pass-row">
        <span>PassPay</span>
        <span>Client</span>
      </div>
    </Pass>
  </div>
);

/** La même sur téléphone, glissée sous le carnet. */
export const MemberStrip = ({ name }: { name: string }) => (
  <PassStrip name={shown(name)} look={LOOK} style={INKS} />
);
