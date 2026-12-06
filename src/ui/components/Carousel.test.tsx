import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel.tsx';

function renderCarousel() {
  return render(
    <Carousel id="lista" label="Produtos">
      {['A', 'B', 'C'].map((n) => (
        <li key={n}>
          <a href={`https://loja.example/${n}`}>{`Produto ${n}`}</a>
        </li>
      ))}
    </Carousel>,
  );
}

/** O jsdom não faz layout: as medidas da lista são simuladas. */
function measure({ scrollWidth, clientWidth, scrollLeft }: { scrollWidth: number; clientWidth: number; scrollLeft: number }) {
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
  return vi.spyOn(Element.prototype, 'scrollLeft', 'get').mockReturnValue(scrollLeft);
}

describe('carrossel', () => {
  it('sem setas quando tudo cabe', () => {
    measure({ scrollWidth: 600, clientWidth: 600, scrollLeft: 0 });
    renderCarousel();
    expect(screen.getByRole('list', { name: 'Produtos' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próximos produtos' })).not.toBeInTheDocument();
  });

  it('setas pelo teclado; nas pontas ficam aria-disabled e continuam focáveis', async () => {
    const user = userEvent.setup();
    const scrollLeft = measure({ scrollWidth: 1000, clientWidth: 300, scrollLeft: 0 });
    renderCarousel();
    const list = screen.getByRole('list', { name: 'Produtos' });
    const previous = screen.getByRole('button', { name: 'Produtos anteriores' });
    const next = screen.getByRole('button', { name: 'Próximos produtos' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('aria-controls', 'lista');
    expect(next).toHaveAttribute('aria-disabled', 'false');

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(previous).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(list.scrollBy).not.toHaveBeenCalled();

    await user.tab();
    expect(next).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(list.scrollBy).toHaveBeenCalledWith({ left: 270, behavior: 'smooth' });

    scrollLeft.mockReturnValue(700);
    fireEvent.scroll(list);
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('aria-disabled', 'false');
  });
});
