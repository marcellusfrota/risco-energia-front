import { describe, expect, it } from 'vitest';
import { guidesByState } from './byState.ts';
import { cityGuides } from './cityGuides.ts';
import { guideByCode, OUTAGE_GUIDES } from './guides/index.ts';
import { outageHash, outageLinks, outagePath } from './links.ts';
import { appLine, complaintSteps, guideNotice, guideTitle, OUTAGE_LEAD, OUTAGE_NOTICE, SAFETY } from './texts.ts';

const enelCe = guideByCode('enel_ce') ?? OUTAGE_GUIDES[0];

describe('textos do guia', () => {
  it('título, segurança e reclamação, com o número da ouvidoria inteiro na mesma linha', () => {
    expect(guideTitle('Enel CE')).toBe('Sem luz na área da Enel CE');
    expect(SAFETY.text).toMatch(/Não chegue perto nem toque/);
    expect(SAFETY.sources.length).toBeGreaterThan(0);
    expect(enelCe && complaintSteps(enelCe)).toEqual([
      'Guarde o número do protocolo: a ouvidoria pede esse número.',
      'Se não resolver, fale com a ouvidoria da Enel CE: 0800\u00a0280\u00a04100, de segunda a sexta, das 8h às 18h, menos feriados.',
      'Se ainda assim não resolver, reclame na ANEEL: telefone 167, de segunda a sábado, das 8h às 20h.',
    ]);
  });

  it('a abertura diz os estados cobertos', () => {
    expect(OUTAGE_LEAD).toMatch(/Por enquanto, só no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo\.$/);
  });

  it('sem telefone conferido da ouvidoria, aponta só a ouvidoria', () => {
    const energisa = guideByCode('energisa_sul_sudeste');
    expect(energisa && complaintSteps(energisa)[1]).toBe('Se não resolver, fale com a ouvidoria da Energisa Sul-Sudeste.');
  });

  it('o aviso diz que o projeto não é a distribuidora e não registra a falta', () => {
    expect(guideNotice('Enel CE')).toBe(
      'O Luzômetro é um projeto independente, sem relação com a Enel CE. Não registramos a falta de luz, não sabemos ' +
        'quando ela volta e não pedimos seus dados.',
    );
    expect(OUTAGE_NOTICE).toMatch(/^O Luzômetro é um projeto independente, sem relação com as distribuidoras\. Não registramos/);
  });

  it('o caminho no aplicativo, só quando a distribuidora o descreve', () => {
    expect(enelCe && appLine(enelCe)).toBe(
      'No aplicativo da Enel CE, entre na sua conta, abra Serviços e escolha Informar falta de energia.',
    );
    const edp = guideByCode('edp_sp');
    expect(edp && appLine(edp)).toBeNull();
  });
});

describe('WhatsApp da Enel', () => {
  it('explica o DDD do Rio nos dois estados', () => {
    for (const code of ['enel_ce', 'enel_sp']) {
      const whatsapp = guideByCode(code)?.channels.find((c) => c.kind === 'whatsapp');
      expect(whatsapp).toMatchObject({
        value: '(21) 99601-9608',
        note: 'O DDD é 21 mesmo: a Enel usa este número no Ceará e em São Paulo.',
      });
    }
  });
});

describe('lista por estado', () => {
  it('os quatro estados em ordem alfabética, cada guia uma vez só', () => {
    const groups = guidesByState();
    expect(groups.map((g) => [g.name, g.guides.length])).toEqual([
      ['Ceará', 1], ['Distrito Federal', 1], ['Espírito Santo', 2], ['São Paulo', 7],
    ]);
    expect(groups.flatMap((g) => g.guides)).toHaveLength(OUTAGE_GUIDES.length);
  });
});

describe('guia da cidade', () => {
  it('uma distribuidora: vai direto ao guia dela', () => {
    expect(cityGuides({ name: 'Sobral', state: 'ce', distributors: ['enel_ce'] })).toMatchObject({ message: null, guides: [{ code: 'enel_ce' }] });
  });

  it('duas distribuidoras: mostra as duas e manda olhar a conta', () => {
    const found = cityGuides({ name: 'Amparo', state: 'sp', distributors: ['cpfl_paulista', 'elektro'] });
    expect(found.guides.map((g) => g.name)).toEqual(['CPFL Paulista', 'Neoenergia Elektro']);
    expect(found.message).toBe('Duas distribuidoras atendem Amparo. Veja na conta de luz qual é a sua.');
  });

  it('nenhuma na base: as do estado, e manda olhar a conta', () => {
    const found = cityGuides({ name: 'Holambra', state: 'sp', distributors: [] });
    expect(found.guides).toHaveLength(7);
    expect(found.message).toBe('Não temos a distribuidora de Holambra na nossa base. Veja o nome na conta de luz e escolha na lista.');
  });
});

describe('endereços', () => {
  it('página de escolha e página de cada distribuidora', () => {
    expect(outageHash()).toBe('#sem-luz');
    expect(outageHash('enel_ce')).toBe('#sem-luz=enel-ce');
    expect(outagePath()).toBe('/sem-luz');
    expect(outagePath('enel_ce')).toBe('/sem-luz/enel-ce');
  });

  it('links para a cidade: um por distribuidora; sem nenhuma, a página de escolha', () => {
    expect(outageLinks(['enel_ce'])).toEqual([{ href: '#sem-luz=enel-ce', text: 'Está sem luz? Veja como avisar a Enel CE' }]);
    expect(outageLinks(['edp_sp', 'elektro']).map((l) => l.href)).toEqual(['#sem-luz=edp-sp', '#sem-luz=elektro']);
    expect(outageLinks([])).toEqual([{ href: '#sem-luz', text: 'Está sem luz? Veja como avisar a distribuidora' }]);
  });
});
