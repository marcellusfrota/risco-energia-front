import { outageHash } from '../../domain/rules/outage/links.ts';
import { OUTAGE_TITLE } from '../../domain/rules/outage/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';

/** Entrada para quem está sem luz agora. */
export function OutageButton() {
  return (
    <a href={outageHash()} className={OUTLINE_BUTTON}>
      <Icon name="raio" className="size-[1.2em]" />
      {OUTAGE_TITLE}
    </a>
  );
}
