import type { ReactNode } from 'react';

/** Page de texte : une colonne étroite, un titre par sujet. */
export const Prose = ({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) => (
  <div className="wrap pt-6 pb-[clamp(4rem,9vw,8rem)] md:pt-12">
    <h1 className="display title">{title}</h1>
    <p className="mt-3 text-soft">Version du {updated}</p>
    <div className="mt-10 max-w-[68ch] space-y-10 [&_h2]:mb-2 [&_h2]:border-t-[3px] [&_h2]:border-(--rod) [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:tracking-[-0.02em] [&_li]:ml-5 [&_li]:list-disc [&_a]:whitespace-nowrap [&_p+p]:mt-3 [&_ul+p]:mt-3 [&_ul]:mt-3 [&_ul]:space-y-1.5">
      {children}
    </div>
  </div>
);
