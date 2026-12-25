import type { Service } from '@/lib/types';
import { PassStrip } from './pass-strip';

// Exemple de poche : ces jours restants servent seulement à l'illustration.
const LEFT = [18, 6, 27, 11, 23];
const TILT = ['-3deg', '2.2deg', '-1.2deg', '1.6deg', '-0.6deg'];
const INSET = ['14%', '9%', '6%', '3%', '1%'];

export const WalletPreview = ({ services }: { services: Service[] }) => (
  <div aria-hidden className="mx-auto w-[min(100%,34rem)] px-5">
    <ul>
      {services.slice(0, 5).map((service, i) => (
        <li
          key={service.slug}
          className={i ? '-mt-[1.15rem]' : ''}
          style={{ rotate: TILT[i], paddingInline: INSET[i] }}
        >
          <PassStrip name={service.name} look={service} aside={`${LEFT[i]} jours`} />
        </li>
      ))}
    </ul>
    <div className="pocket">
      <span className="pocket-tag">PassPay</span>
    </div>
  </div>
);
