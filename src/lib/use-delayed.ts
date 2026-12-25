'use client';

import { useEffect, useState } from 'react';

/** La valeur, une fois que la personne a fini de taper. */
export function useDelayed(value: string, delay = 350) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
