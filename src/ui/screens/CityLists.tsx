import { formatNumber } from '../../domain/format/numbers.ts';
import type { RankedMunicipality } from '../../domain/models/state.ts';
import { placeHash } from '../../domain/rules/addresses.ts';

function CityList({ title, cities }: { title: string; cities: readonly RankedMunicipality[] }) {
  return (
    <div>
      <h3 className="mb-1 text-rot font-bold">{title}</h3>
      <ol>
        {cities.map((c) => (
          <li key={c.code} className="flex justify-between gap-4 border-b border-line">
            <a href={placeHash(c.code)} className="inline-block py-[0.55rem] font-bold">
              {c.name}
            </a>
            <span className="self-center whitespace-nowrap text-ink-2 tabular-nums">
              {`${formatNumber(c.hours)} h`}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** No estado: as cidades com menos e com mais horas sem energia. */
export function CityLists({ fewest, most }: { fewest: readonly RankedMunicipality[]; most: readonly RankedMunicipality[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-6 justify-self-stretch text-start">
      <CityList title="Menos horas" cities={fewest} />
      <CityList title="Mais horas" cities={most} />
    </div>
  );
}
