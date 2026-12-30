import { formatDate } from '../../../domain/format/dates.ts';
import { formatInteger } from '../../../domain/format/numbers.ts';
import { placeHash } from '../../../domain/rules/addresses.ts';
import { DISTRIBUTOR_NOTICE, openingParagraphs } from '../../../domain/rules/distributor/opening.ts';
import { statePhrases } from '../../../domain/rules/states.ts';
import { LinkRow } from '../../components/LinkRow.tsx';
import { PageLink } from '../../components/PageLink.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Chip, Note, Paragraph } from '../../components/text.tsx';
import { OutageButton } from '../../outage/OutageButton.tsx';
import type { DistributorData } from './distributorData.ts';

/** Primeira tela: quem é a distribuidora, as cidades que ela atende e o aviso fixo. */
export function OpeningScreen({ data }: { data: DistributorData }) {
  const { page, state } = data;
  const { header } = page;
  return (
    <Screen id="abertura" label="Distribuidora" icon="poste" title={page.name}>
      {openingParagraphs(page, state).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
      <Chip centered>
        {`${formatInteger(header.circuits)} circuitos e ${formatInteger(header.customers)} consumidores na base da ANEEL de 31/12/2025.`}
      </Chip>
      <Note>{`Dados até ${formatDate(page.dataQuality.dataUntil)}.`}</Note>
      <Note>{DISTRIBUTOR_NOTICE}</Note>
      <LinkRow centered>
        <OutageButton />
        <PageLink href={placeHash(state.code)}>{`Ver a página ${statePhrases(state).of}`}</PageLink>
      </LinkRow>
    </Screen>
  );
}
