import type { DistributorRef } from '../../domain/models/distributors.ts';

interface Props {
  readonly items: readonly DistributorRef[];
  /** O endereço de cada uma, a partir do código. */
  readonly hrefOf: (code: string) => string;
  /** `id` do texto que dá nome à lista. */
  readonly labelledBy: string;
}

/** Distribuidoras para escolher, uma por linha. */
export function DistributorLinks({ items, hrefOf, labelledBy }: Props) {
  return (
    <ul aria-labelledby={labelledBy} className="grid">
      {items.map((item) => (
        <li key={item.code} className="border-b border-line">
          <a href={hrefOf(item.code)} className="flex min-h-12 items-center py-2 font-bold">
            {item.name}
          </a>
        </li>
      ))}
    </ul>
  );
}
