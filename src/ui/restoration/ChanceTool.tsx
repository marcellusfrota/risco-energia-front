import { useState } from 'react';
import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import { CHANCE_OFF } from '../../domain/rules/restoration/texts.ts';
import { isSoleCityState } from '../../domain/rules/soleCity.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { ChanceBox } from './ChanceBox.tsx';
import { ChancePanel } from './ChancePanel.tsx';
import { useChanceBase } from './useChanceBase.ts';

// A altura do formulário, para o aviso de segurança não pular quando ele chegar.
const FORM_HEIGHT = 'min-h-[20.25rem] @min-[17rem]:min-h-[14.5rem] @min-[38rem]:min-h-[4.75rem]';
const WITHOUT_CITY_HEIGHT = 'min-h-[14.25rem] @min-[17rem]:min-h-[8.75rem] @min-[38rem]:min-h-[4.75rem]';

/** A chance de a luz voltar, na página da distribuidora. Sem os dados ela some ou avisa, e a página continua. */
export function ChanceTool({ guide }: { guide: OutageGuide }) {
  const base = useChanceBase(guide);
  const online = useOnline();
  const [retried, setRetried] = useState(false);
  if (base.status === 'ready') {
    return base.data === null ? null : <ChancePanel base={base.data} distributor={guide.name} moveFocus={retried} />;
  }
  if (base.status === 'loading' && !retried) {
    return <ChanceBox busy><div className={isSoleCityState(guide.state) ? WITHOUT_CITY_HEIGHT : FORM_HEIGHT} /></ChanceBox>;
  }
  // Sem internet, o aviso da página já diz o que funciona.
  if (!online) return null;
  const retry = () => {
    if (base.status !== 'error') return;
    setRetried(true);
    base.retry();
  };
  // O botão fica na tela durante a nova tentativa: ele tem o foco, que depois passa ao formulário.
  return (
    <div aria-busy={base.status === 'loading' || undefined} className="grid justify-items-start gap-3">
      <Note>{CHANCE_OFF}</Note>
      <RetryButton onRetry={retry} />
    </div>
  );
}
