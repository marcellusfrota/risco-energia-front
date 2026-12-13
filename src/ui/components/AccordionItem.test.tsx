import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AccordionItem } from './AccordionItem.tsx';

describe('acordeão de perguntas', () => {
  it('começa fechado, abre e fecha pelo botão do título', async () => {
    const user = userEvent.setup();
    render(<AccordionItem question="Isso é oficial?"><p>Não.</p></AccordionItem>);
    const button = screen.getByRole('button', { name: 'Isso é oficial?' });
    expect(screen.getByRole('heading', { level: 3, name: 'Isso é oficial?' })).toContainElement(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Não.')).not.toBeVisible();

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Isso é oficial?' })).toHaveTextContent('Não.');
    expect(screen.getByText('Não.')).toBeVisible();

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Não.')).not.toBeVisible();
  });
});
