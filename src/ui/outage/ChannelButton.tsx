import { useId } from 'react';
import type { ChannelKind, OutageChannel } from '../../domain/models/outageGuide.ts';
import { CHANNEL_LABELS } from '../../domain/rules/outage/texts.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

const ICONS: Readonly<Record<ChannelKind, IconName>> = {
  whatsapp: 'conversa',
  phone: 'telefone',
  site: 'site',
  sms: 'conversa',
  accessible: 'telefone',
};

/** Só o WhatsApp e o site abrem outra página; telefone e SMS abrem o aplicativo do aparelho. */
const NEW_TAB: readonly ChannelKind[] = ['whatsapp', 'site'];

/** Um canal da distribuidora: um botão grande, para tocar no celular, e o que ele pede. */
export function ChannelButton({ channel }: { channel: OutageChannel }) {
  const noteId = useId();
  const newTab = NEW_TAB.includes(channel.kind);
  return (
    <>
      <a
        href={channel.href}
        {...(newTab ? { target: '_blank', rel: 'noopener' } : {})}
        aria-describedby={channel.note === undefined ? undefined : noteId}
        className="flex min-h-[3.75rem] items-center gap-4 rounded-[0.9rem] border-2 border-data bg-white px-5 py-3 text-data no-underline hover:bg-data hover:text-white"
      >
        <Icon name={ICONS[channel.kind]} />
        <span className="grid min-w-0">
          <span className="text-note">{CHANNEL_LABELS[channel.kind]} </span>
          <span className="font-bold">{channel.value}</span>
        </span>
        {newTab && <span className="sr-only"> (abre em nova aba)</span>}
      </a>
      {channel.note !== undefined && (
        <p id={noteId} className="mt-1 px-1 text-note text-ink-2">
          {channel.note}
        </p>
      )}
    </>
  );
}
