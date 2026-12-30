import { OUTAGE_TITLE } from '../../domain/rules/outage/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';
import { useOutageHref } from '../outage/OutageEntry.tsx';

/** Entrada para quem está sem luz agora. */
export function OutageButton() {
  return (
    <a href={useOutageHref()} className={OUTLINE_BUTTON}>
      <Icon name="raio" className="size-[1.2em]" />
      {OUTAGE_TITLE}
    </a>
  );
}
