import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { statePhrases } from '../../domain/rules/states.ts';
import { BUTTON_TEXT_LIMIT } from './buttonStyles.ts';
import { Icon } from './Icon.tsx';
import { PageLink } from './PageLink.tsx';

function linkTo(href: string) {
  const { unmount } = render(<PageLink href={href}>Ir</PageLink>);
  const link = screen.getByRole('link', { name: /^Ir/ });
  const shape = { button: link.classList.contains('border-data'), icon: link.querySelector('svg') !== null };
  unmount();
  return shape;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('link para outra página', () => {
  it.each(['#busca', '#m=2304400', '#d=enel-ce', '#sem-luz', '#sem-luz=enel-ce', '#tempo-sem-luz', '#cidade=2304400', '#calculadora-solar', '#prepare-seu-negocio', '#relatorio-do-municipio', '#comparar-cidades', '#comparar=2312908,2304400'])(
    '%s, onde a pessoa escolhe ou preenche: botão com ícone', (href) => {
      expect(linkTo(href)).toEqual({ button: true, icon: true });
    },
  );

  it.each([
    '#direitos', '#taxacao-do-sol', '#mcp', '#empresas', '#prefeituras', '#sobre', '#privacidade', '#distribuidoras=sp',
    'mailto:oi@exemplo.com', 'https://exemplo.com/',
  ])('%s, que é só para ler ou é de fora: link simples', (href) => {
    expect(linkTo(href)).toEqual({ button: false, icon: false });
  });

  it('quem troca o que a página mostra escolhe o ícone de troca, e não o do destino', () => {
    const { container } = render(
      <>
        <PageLink href="#sem-luz" icon="trocar">Escolher outra</PageLink>
        <Icon name="trocar" />
      </>,
    );
    const [button, expected] = container.querySelectorAll('svg');
    expect(button?.innerHTML).toBe(expected?.innerHTML);
  });

  it('texto comprido demais para um botão é erro de quem escreve a página; no link simples, não', () => {
    const long = 'Horas sem luz, causas e a chance de faltar luz em cada cidade';
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<PageLink href="#busca">{long}</PageLink>)).toThrow(/mais de 33 letras/);
    expect(() => render(<PageLink href="#direitos">{long}</PageLink>)).not.toThrow();
  });

  it('os botões com o nome do estado cabem no limite em todos os estados', () => {
    for (const code of ['ce', 'df', 'es', 'sp']) {
      const { of, nameOf } = statePhrases({ code, name: code });
      expect(`Página ${of}`.length).toBeLessThanOrEqual(BUTTON_TEXT_LIMIT);
      expect(`Ver histórico ${nameOf}`.length).toBeLessThanOrEqual(BUTTON_TEXT_LIMIT);
    }
  });
});
