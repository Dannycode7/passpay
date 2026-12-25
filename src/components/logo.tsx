import Link from 'next/link';

export const Logo = ({ href = '/' }: { href?: string }) => (
  <Link
    href={href}
    className="tap text-[1.55rem] leading-none font-bold tracking-[-0.045em] [font-stretch:125%]"
  >
    PassPay
  </Link>
);
