'use client';

import type { CSSProperties, ReactNode } from 'react';
import { drawMotif, motifOf } from '@/lib/art';
import type { Look } from '@/lib/types';
import { Fitted, inkStyle } from './pass';

const UNKNOWN: Look = { slug: '', color: '#2a2fb8', motif: '', category: 'OTHER' };

/** Le haut d'un pass rangé dans la pile : son nom, son motif et une information. */
export function PassStrip({
  name,
  look,
  aside,
  style,
}: {
  name: string;
  look: Look | null;
  aside?: ReactNode;
  /** Remplace les encres tirées de la couleur du service. */
  style?: CSSProperties;
}) {
  const { color, motif, category } = look ?? UNKNOWN;
  return (
    <div className="strip" style={style ?? inkStyle(color)}>
      <svg
        className="strip-art"
        viewBox="0 40 300 110"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        dangerouslySetInnerHTML={{ __html: drawMotif(motifOf(motif, category, name)) }}
      />
      <div className="strip-text">
        <div className="min-w-0 flex-1 [container-type:inline-size]">
          <Fitted text={name} size={11.5} max={13} className="leading-[1.05] font-bold tracking-[-0.03em]" />
        </div>
        {aside && <span className="strip-aside">{aside}</span>}
      </div>
    </div>
  );
}
