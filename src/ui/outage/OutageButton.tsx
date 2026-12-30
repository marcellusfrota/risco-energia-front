import { OUTAGE_TITLE } from '../../domain/rules/outage/texts.ts';
import { PageLink } from '../components/PageLink.tsx';
import { useOutageHref } from './OutageEntry.tsx';

/** Entrada para quem está sem luz agora. */
export function OutageButton() {
  return <PageLink href={useOutageHref()}>{OUTAGE_TITLE}</PageLink>;
}
