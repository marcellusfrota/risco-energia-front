import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageLink } from './PageLink.tsx';

function linkTo(href: string) {
  const { unmount } = render(<PageLink href={href}>Ir</PageLink>);
  const link = screen.getByRole('link', { name: /^Ir/ });
  const shape = { button: link.classList.contains('border-data'), icon: link.querySelector('svg') !== null };
  unmount();
  return shape;
}

describe('link para outra página', () => {
  it.each(['#busca', '#m=2304400', '#d=enel-ce', '#sem-luz', '#sem-luz=enel-ce', '#tempo-sem-luz', '#cidade=2304400', '#calculadora-solar'])(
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
});
