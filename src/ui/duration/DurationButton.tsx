import { durationHash } from '../../domain/rules/duration/links.ts';
import { DURATION_BUTTON } from '../../domain/rules/duration/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';
import { Icon } from '../components/Icon.tsx';

/** Entrada da tela inicial para o tempo que a luz demora para voltar. */
export function DurationButton() {
  return (
    <a href={durationHash()} className={OUTLINE_BUTTON}>
      <Icon name="relogio" className="size-[1.2em]" />
      {DURATION_BUTTON}
    </a>
  );
}
