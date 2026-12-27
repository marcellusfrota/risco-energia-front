import { useEffect } from 'react';
import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import { offlineNote } from '../../domain/rules/outage/texts.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { useOnline } from '../hooks/useOnline.ts';

/** Sem internet, quais canais do guia ainda funcionam. Quem usa leitor de tela ouve o aviso quando a internet cai. */
export function OfflineNote({ guide }: { guide: OutageGuide }) {
  const online = useOnline();
  const announce = useAnnounce();
  const text = offlineNote(guide);

  useEffect(() => {
    if (online) return;
    announce(text);
    return () => { announce(''); };
  }, [online, announce, text]);

  if (online) return null;
  return <p className="rounded-card border-l-4 border-data bg-white px-5 py-4 text-note">{text}</p>;
}
