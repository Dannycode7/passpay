import 'server-only';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { drawMotif, inksOf, motifOf } from './art';
import { fitName, widthOf } from './fit';
import type { Service } from './types';

export const size = { width: 1200, height: 630 };
const INK = '#17130a';
const WALL = '#ffc51f';

const font = (file: string) => readFile(join(process.cwd(), 'src/assets', file));

/** Un pass dessiné pour les aperçus de lien, sans les effets réservés au navigateur. */
function PassImage({ service, width }: { service: Service; width: number }) {
  const { on, a, b, c } = inksOf(service.color);
  const art = drawMotif(motifOf(service.motif, service.category, service.name), { a, b, c });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250">${art}</svg>`;
  const { lines } = fitName(service.name);
  const text = Math.min(
    width * 0.17,
    (width * 0.85) / Math.max(...lines.map((line) => widthOf(line, 125))),
  );
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width,
        borderRadius: width * 0.05,
        overflow: 'hidden',
        background: c,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        width={width}
        height={(width * 250) / 300}
        src={`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`}
      />
      <div
        style={{
          position: 'absolute',
          top: width * 0.05,
          left: width * 0.39,
          width: width * 0.22,
          height: width * 0.06,
          borderRadius: width,
          background: WALL,
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          height: width * 0.46,
          padding: `0 ${width * 0.07}px ${width * 0.08}px`,
          color: on,
          fontFamily: 'Large',
          fontSize: text,
          letterSpacing: '-0.03em',
          lineHeight: 1,
        }}
      >
        {lines.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
    </div>
  );
}

/** Aperçu partagé sur WhatsApp : le texte à gauche, les pass sur leur tringle. */
export async function preview({
  lines,
  foot,
  passes,
}: {
  lines: string[];
  foot: string;
  passes: Service[];
}) {
  const [large, normal] = await Promise.all([
    font('special-gothic-large.ttf'),
    font('special-gothic.ttf'),
  ]);
  const text = Math.min(
    104,
    620 / Math.max(...lines.map((line) => widthOf(line, 125))),
  );
  const width = passes.length > 1 ? 280 : 360;
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          background: WALL,
          color: INK,
          fontFamily: 'Normal',
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 16, background: INK }} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 740,
            padding: '72px 0 64px 72px',
          }}
        >
          <div style={{ fontFamily: 'Large', fontSize: 44, letterSpacing: '-0.045em' }}>PassPay</div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'Large',
              fontSize: text,
              letterSpacing: '-0.035em',
              lineHeight: 1,
            }}
          >
            {lines.map((line) => (
              <div key={line}>{line}</div>
            ))}
            <div
              style={{
                marginTop: 34,
                fontFamily: 'Normal',
                fontSize: 36,
                letterSpacing: 0,
                lineHeight: 1.25,
              }}
            >
              {foot}
            </div>
          </div>
        </div>
        {passes.map((service, i) => (
          <div
            key={service.slug}
            style={{
              position: 'absolute',
              display: 'flex',
              top: passes.length > 1 ? 84 + i * 30 : 62,
              left: passes.length > 1 ? 712 + i * 86 : 772,
              transform: `rotate(${passes.length > 1 ? -7 + i * 7 : 4}deg)`,
            }}
          >
            <PassImage service={service} width={width} />
          </div>
        ))}
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Large', data: large, weight: 700 },
        { name: 'Normal', data: normal, weight: 500 },
      ],
    },
  );
}
