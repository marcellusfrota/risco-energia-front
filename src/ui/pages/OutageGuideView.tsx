import { formatDate } from '../../domain/format/dates.ts';
import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import { damagedAppliances } from '../../domain/rules/damagedAppliances.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import {
  appLine, COMPLAINT_SOURCE, complaintSteps, guideNotice, guidePageTitle, guideTitle, HAVE_BILL, SAFETY,
} from '../../domain/rules/outage/texts.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { SourceLinks } from '../components/SourceLinks.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import { DurationLink } from '../duration/DurationLink.tsx';
import { changeDistributor } from '../layout/barPlace.ts';
import { ChannelButton } from '../outage/ChannelButton.tsx';
import { OfflineNote } from '../outage/OfflineNote.tsx';
import { usePageDistributors, useRememberDistributor } from '../outage/OutageEntry.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { RightsLink } from '../outage/RightsLink.tsx';
import { SafetyNotice } from '../outage/SafetyNotice.tsx';

const HEADING = 'font-title text-[1.5rem] leading-[1.2] font-semibold';

interface Props {
  readonly guide: OutageGuide;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Guia de uma distribuidora. Não usa a API: abre mesmo com ela fora do ar. */
export function OutageGuideView({ guide, moveFocus, navigationId }: Props) {
  const app = appLine(guide);
  const appliances = damagedAppliances([guide.name]);
  usePageDistributors([guide.code]);
  useRememberDistributor(guide.code);
  return (
    <OutageSection
      title={guideTitle(guide.name)}
      documentTitle={guidePageTitle(guide.name)}
      place={changeDistributor(guide.name, outageHash())}
      current="outage"
      moveFocus={moveFocus}
      navigationId={navigationId}
    >
      <OfflineNote guide={guide} />
      <SafetyNotice />
      <div className="grid gap-4">
        <h2 id="titulo-canais" className={HEADING}>{`Avise a ${guide.name}`}</h2>
        <Paragraph>{HAVE_BILL}</Paragraph>
        <ul aria-labelledby="titulo-canais" className="grid gap-3">
          {guide.channels.map((channel) => (
            <li key={`${channel.kind}-${channel.value}`}>
              <ChannelButton channel={channel} />
            </li>
          ))}
        </ul>
        {app !== null && <Paragraph>{app}</Paragraph>}
      </div>
      <div className="grid gap-3">
        <h2 className={HEADING}>Depois de avisar</h2>
        <ol className="grid max-w-[38rem] list-decimal gap-2 pl-6">
          {complaintSteps(guide).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <AccordionItem question={appliances.question}>
          <p>{appliances.answer}</p>
          {appliances.sources && <SourceLinks sources={appliances.sources} />}
        </AccordionItem>
        <div className="grid">
          <RightsLink />
          <DurationLink />
        </div>
      </div>
      <div className="grid gap-3">
        <Note>{`Contatos conferidos em ${formatDate(guide.checkedOn)}.`}</Note>
        <SourceLinks sources={[...guide.sources, ...SAFETY.sources, COMPLAINT_SOURCE]} />
        <Note>{guideNotice(guide.name)}</Note>
        <a href={outageHash()} className="inline-block justify-self-start py-[0.55rem] font-bold">
          Escolher outra distribuidora
        </a>
      </div>
    </OutageSection>
  );
}
