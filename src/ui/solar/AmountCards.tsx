import type { Amount } from '../../domain/rules/solar/facts.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

const ICONS: Readonly<Record<Amount['id'], IconName>> = { month: 'mes', year: 'ano', decade: 'moedas' };

// Pela largura do lugar: os três lado a lado; no celular, o do mês em cima e os outros dois embaixo; no mais estreito, um por linha.
const CARD =
  'grid content-start justify-items-center rounded-card border border-line bg-paper px-2 py-4 text-center ' +
  '@min-[18rem]:first:col-span-2 @min-[30rem]:first:col-span-1';

/** O gasto de hoje por mês, por ano e em 10 anos, um cartão para cada, na largura toda. */
export function AmountCards({ amounts }: { amounts: readonly Amount[] }) {
  if (amounts.length === 0) return null;
  return (
    <div className="@container">
      <ul aria-label="Gasto com energia hoje" className="grid gap-3 @min-[18rem]:grid-cols-2 @min-[30rem]:grid-cols-3">
        {amounts.map(({ id, value, detail }) => (
          <li key={id} className={CARD}>
            <Icon name={ICONS[id]} className="mb-2 size-9 text-data" />
            <span className="font-title text-[1.375rem] leading-tight font-bold @min-[36rem]:text-[1.75rem]">{value}</span>
            <span className="text-note text-ink-2">{detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
