import { useEffect } from 'react';

/** A screen reached from far down another one begins at its top. */
export function useTopOfPage(): void {
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, []);
}
