import { formatNumber, formatPercent } from '../../domain/format/numbers.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

interface CardProps {
  readonly icon: IconName;
  readonly value: string;
  readonly unit?: string;
  readonly label: string;
}

function Card({ icon, value, unit, label }: CardProps) {
  return (
    <li className="grid content-start gap-[0.35rem] rounded-card border border-line bg-white px-5 py-[1.1rem]">
      <Icon name={icon} className="size-[1.6rem]" />
      <p className="font-title text-[2.75rem] leading-none font-bold">
        {value}
        {unit && <span className="ml-[0.06em] text-[0.45em]">{unit}</span>}
      </p>
      <p className="text-[1.0625rem] text-ink-2">{label}</p>
    </li>
  );
}

/** Os três números do Ceará na tela inicial. */
export function StateCards({ state, monthLabel }: { state: StateOverview; monthLabel: string }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3">
      <Card icon="raio" value={formatNumber(state.hours)} unit="h" label="sem energia por consumidor em 12 meses" />
      <Card
        icon="semana"
        value={formatPercent(state.chances.week)}
        label="de chance de interrupção relevante na próxima semana"
      />
      <Card icon="mes" value={formatPercent(state.chances.month)} label={`de chance em ${monthLabel}`} />
    </ul>
  );
}
