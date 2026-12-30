import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import { CHANCE_OFF } from '../../domain/rules/restoration/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { ChanceBox } from './ChanceBox.tsx';
import { ChancePanel } from './ChancePanel.tsx';
import { useChanceBase } from './useChanceBase.ts';

/** A chance de a luz voltar, na página da distribuidora. Sem os dados ela some ou avisa, e a página continua. */
export function ChanceTool({ guide }: { guide: OutageGuide }) {
  const base = useChanceBase(guide);
  const online = useOnline();
  switch (base.status) {
    case 'loading':
      // A altura do formulário, para o aviso de segurança não pular quando ele chegar.
      return <ChanceBox busy><div className="min-h-[20.25rem] @min-[17rem]:min-h-[14.5rem] @min-[38rem]:min-h-[4.75rem]" /></ChanceBox>;
    case 'error':
      // Sem internet, o aviso da página já diz o que funciona.
      if (!online) return null;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{CHANCE_OFF}</Note>
          <RetryButton onRetry={base.retry} />
        </div>
      );
    case 'ready':
      return base.data === null ? null : <ChancePanel base={base.data} distributor={guide.name} />;
  }
}
