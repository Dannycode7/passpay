export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path
          fill="var(--color-brand)"
          d="M6 4h20a4 4 0 0 1 4 4v4.5a3.5 3.5 0 0 0 0 7V24a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-4.500a3.500 3.500 0 0 0 0-7V8a4 4 0 0 1 4-4Z"
        />
        <path
          fill="#fff"
          d="M11 9h6.500a5 5 0 0 1 0 10H14.500v4H11Zm3.500 3.200v3.600h2.700a1.800 1.800 0 0 0 0-3.600Z"
        />
      </svg>
      PassPay
    </span>
  );
}
