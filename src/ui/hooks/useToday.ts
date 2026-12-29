import { useSyncExternalStore } from 'react';
import { toIsoDay } from '../../domain/format/dates.ts';

function subscribe(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** O dia de hoje no aparelho da pessoa, em ISO; confere de novo quando ela volta a uma página que ficou aberta. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toIsoDay(new Date()));
}
