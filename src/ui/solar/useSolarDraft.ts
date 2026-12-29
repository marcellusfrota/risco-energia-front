import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSolarDraftStore } from '../../application/SolarDraftContext.tsx';
import type { ApplianceType } from '../../domain/models/appliance.ts';
import { type Draft, EMPTY_DRAFT, readDraft } from '../../domain/rules/solar/draft.ts';
import { type DraftAction, reduceDraft } from '../../domain/rules/solar/draftActions.ts';
import type { Item } from '../../domain/rules/solar/items.ts';
import { startingList } from '../../domain/rules/solar/startingList.ts';

export interface SolarDraft {
  readonly draft: Draft;
  /** A lista da pessoa ou, antes da primeira mudança, a do começo. */
  readonly items: readonly Item[];
  readonly dispatch: (action: DraftAction) => void;
}

/** A lista da pessoa, lida do aparelho ao abrir e guardada nele a cada mudança. */
export function useSolarDraft(types: readonly ApplianceType[]): SolarDraft {
  const store = useSolarDraftStore();
  const starting = useMemo(() => startingList(types), [types]);
  const [draft, setDraft] = useState(() => readDraft(store.load()) ?? EMPTY_DRAFT);
  const saved = useRef(draft);

  useEffect(() => {
    if (saved.current === draft) return;
    saved.current = draft;
    store.save(draft);
  }, [draft, store]);

  const dispatch = useCallback((action: DraftAction) => { setDraft((current) => reduceDraft(current, action, starting)); }, [starting]);
  return { draft, items: draft.items ?? starting, dispatch };
}
