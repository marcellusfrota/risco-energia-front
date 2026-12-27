import type { ReactNode } from 'react';
import type { ConnectWay } from '../../domain/rules/assistant/texts.ts';

interface Props {
  readonly id: string;
  readonly way: ConnectWay;
  /** O que vem entre o título e os passos: o botão ou o endereço para copiar. */
  readonly children: ReactNode;
}

/** Uma das formas de ligar o Luzômetro ao assistente, em passos numerados. */
export function ConnectSteps({ id, way, children }: Props) {
  return (
    <div className="grid gap-3">
      <h3 id={id} className="text-txt font-bold">{way.title}</h3>
      {children}
      <ol aria-labelledby={id} className="grid max-w-[38rem] list-decimal gap-2 pl-6">
        {way.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
