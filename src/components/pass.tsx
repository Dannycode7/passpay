'use client';

import type { CSSProperties, ReactNode } from 'react';
import { drawMotif, inksOf, motifOf } from '@/lib/art';
import { fitLine, fitName } from '@/lib/fit';
import type { Look } from '@/lib/types';

const UNKNOWN: Look = { slug: '', color: '#2a2fb8', motif: '', category: 'OTHER' };

export function inkStyle(color: string) {
  const { on, a, b, c } = inksOf(color);
  return { '--c': c, '--on': on, '--a': a, '--b': b } as CSSProperties;
}

/** Un pass imprimé : motif et couleurs du service, nom composé à la largeur. */
export function Pass({
  name,
  look,
  children,
  as: Name = 'p',
  className = '',
  style,
}: {
  name: string;
  look: Look | null;
  /** Remplace les encres tirées de la couleur du service. */
  style?: CSSProperties;
  children?: ReactNode;
  as?: 'p' | 'h1' | 'h3';
  className?: string;
}) {
  const { color, motif, category } = look ?? UNKNOWN;
  const { lines, size, stretch } = fitName(name);
  return (
    <div className={`pass ${className}`} style={style ?? inkStyle(color)}>
      <div className="pass-face">
        <svg
          className="pass-art"
          viewBox="0 0 300 250"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: drawMotif(motifOf(motif, category, name)) }}
        />
        <span className="pass-slot" />
        <Name
          className="pass-name"
          style={{ fontSize: `${size}cqw`, fontStretch: `${stretch}%` }}
        >
          {lines.map((line, i) => (
            <span key={i}>
              {line}
              {i < lines.length - 1 && ' '}
            </span>
          ))}
        </Name>
      </div>
      {children && <div className="pass-stub">{children}</div>}
    </div>
  );
}

/** Texte étiré pour occuper toute la largeur du cadre (`container-type` requis). */
export function Fitted({
  text,
  size,
  max,
  room,
  as: Tag = 'span',
  className = '',
}: {
  text: string;
  size: number;
  max?: number;
  room?: number;
  as?: 'span' | 'h1' | 'h2' | 'p';
  className?: string;
}) {
  const fit = fitLine(text, size, room, max);
  return (
    <Tag
      className={`block whitespace-nowrap ${className}`}
      style={{ fontSize: `${fit.size}cqw`, fontStretch: `${fit.stretch}%` }}
    >
      {text}
    </Tag>
  );
}

/** Le tour de cou qui porte le grand pass. */
export const Strap = () => (
  <svg className="strap" viewBox="0 0 200 180" aria-hidden>
    <path d="M14 0H56L110 158H90Z" fill="var(--rod)" />
    <path d="M186 0H144L90 158H110Z" fill="color-mix(in oklab, var(--rod), var(--wall) 16%)" />
    <path d="M88 150h24v16a12 12 0 0 1-24 0z" fill="#7d786b" />
    <path d="M96 158h8v20h-8z" fill="#55513f" />
  </svg>
);
