import { useEffect, useRef } from 'react';
import type { CityGuides } from '../../domain/rules/outage/cityGuides.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import { DistributorLinks } from '../components/DistributorLinks.tsx';

/** Resposta para a cidade com mais de uma distribuidora, ou com nenhuma na base. Recebe o foco ao aparecer. */
export function CityAnswer({ answer }: { answer: CityGuides }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, [answer]);
  return (
    <div className="grid gap-3">
      <p id="resposta-cidade" ref={ref} tabIndex={-1} className="border-l-4 border-sun pl-3 font-bold">
        {answer.message}
      </p>
      <DistributorLinks items={answer.guides} hrefOf={outageHash} labelledBy="resposta-cidade" />
    </div>
  );
}
