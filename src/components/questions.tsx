import type { Question } from '@/lib/questions';

export const Questions = ({ items }: { items: Question[] }) => (
  <div className="questions">
    {items.map(({ id, q, a }) => (
      <details key={id} id={id} name="questions">
        <summary>{q}</summary>
        <div className="space-y-3">
          {a.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </details>
    ))}
  </div>
);
