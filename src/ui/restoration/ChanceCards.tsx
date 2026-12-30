import type { ChanceCard } from '../../domain/rules/restoration/answer.ts';
import { CHANCES_TITLE } from '../../domain/rules/restoration/texts.ts';

const CARD = 'grid content-center justify-items-center rounded-card px-2 py-4 text-center leading-[1.15]';
// O mais próximo é o maior. Os dois cabem lado a lado no celular e descem um para baixo do outro com a letra aumentada.
const NEAREST = `${CARD} flex-[3_1_8rem] bg-data text-white`;
const NEXT = `${CARD} flex-[2_1_6rem] border-2 border-data bg-paper`;

/** A chance de a luz voltar até cada horário. */
export function ChanceCards({ cards }: { cards: readonly ChanceCard[] }) {
  return (
    <div className="grid gap-3">
      <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">{CHANCES_TITLE}</h2>
      <ul className="flex flex-wrap gap-3">
        {cards.map(({ percent, until }, i) => (
          <li key={i} className={i === 0 ? NEAREST : NEXT}>
            <strong
              className={`font-title font-bold [font-variant-numeric:lining-nums] ${i === 0 ? 'text-[clamp(3rem,2.2rem+4vw,4.5rem)]' : 'text-[clamp(2rem,1.6rem+2vw,2.75rem)]'}`}
            >
              {`${percent}%`}
            </strong>{' '}
            <span className="text-rot font-bold">{until}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
