'use client';

import { type PointerEvent, useEffect, useRef, useState } from 'react';

const BRUSH = 20;
const CLEARED = 0.42;

/**
 * Case à gratter, comme sur une carte de recharge. Le bouton « Afficher » donne
 * le même résultat au clavier, à la souris ou avec un lecteur d'écran.
 */
export function Scratch({
  value,
  label,
  onReveal,
}: {
  value: string;
  label: string;
  onReveal?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [state, setState] = useState<'hidden' | 'touched' | 'shown'>('hidden');

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || state !== 'hidden') return;
    const paint = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      element.width = width * scale;
      element.height = height * scale;
      context.scale(scale, scale);
      context.fillStyle = '#a7a294';
      context.fillRect(0, 0, width, height);
      context.strokeStyle = '#8b8677';
      context.lineWidth = 2;
      context.beginPath();
      for (let x = -height; x < width; x += 8) {
        context.moveTo(x, height);
        context.lineTo(x + height, 0);
      }
      context.stroke();
      context.fillStyle = '#17130a';
      context.font = `600 15px ${getComputedStyle(element).fontFamily}`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      const text = 'Grattez ici';
      const room = context.measureText(text).width + 22;
      context.fillStyle = '#a7a294';
      context.fillRect((width - room) / 2, height / 2 - 13, room, 26);
      context.fillStyle = '#17130a';
      context.fillText(text, width / 2, height / 2 + 1);
    };
    paint();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [state]);

  function rub(event: PointerEvent<HTMLCanvasElement>) {
    const element = event.currentTarget;
    const context = element.getContext('2d');
    const pressed = event.pointerType !== 'mouse' || event.buttons === 1;
    if (!context || !pressed) {
      last.current = null;
      return;
    }
    const { left, top } = element.getBoundingClientRect();
    const point = { x: event.clientX - left, y: event.clientY - top };
    const from = last.current ?? point;
    context.globalCompositeOperation = 'destination-out';
    context.lineWidth = BRUSH;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(point.x + 0.1, point.y);
    context.stroke();
    last.current = point;
    if (state === 'hidden') setState('touched');
  }

  function release() {
    last.current = null;
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || state !== 'touched') return;
    const { data } = context.getImageData(0, 0, element.width, element.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 97) {
      total++;
      if (data[i] < 40) clear++;
    }
    if (clear / total > CLEARED) reveal();
  }

  function reveal() {
    setState('shown');
    onReveal?.();
  }

  const shown = state === 'shown';
  return (
    <div className="scratch">
      <span
        className="code text-xl select-all"
        // Tant que rien n'est gratté, un lecteur d'écran ne lit pas le code.
        aria-hidden={!shown}
      >
        {value}
      </span>
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={rub}
        onPointerMove={rub}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        style={shown ? { opacity: 0, pointerEvents: 'none' } : undefined}
      />
      {!shown && (
        <button
          type="button"
          onClick={reveal}
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:right-2 focus-visible:bg-white focus-visible:px-3"
        >
          Afficher {label}
        </button>
      )}
    </div>
  );
}
