import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/ui/App';

beforeEach(() => {
  window.location.hash = '';
});

const nav = () => within(screen.getByRole('navigation', { name: 'Bereiche' }));

describe('Klick-Prototyp', () => {
  it('kennzeichnet sich als Prototyp mit erfundenen Daten', () => {
    render(<App />);
    expect(screen.getByText(/erfundene Daten/i)).toBeInTheDocument();
  });

  it('zeigt im Finder das am besten passende Gesuch und danach das nächste', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Finder/ }));
    expect(screen.getByRole('heading', { name: /Generationengerechtigkeit/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ich bin interessiert/ }));
    expect(screen.queryByRole('heading', { name: /Generationengerechtigkeit/, level: 2 })).not.toBeInTheDocument();
    expect(screen.getByText(/1 Match/)).toBeInTheDocument();
  });

  it('zeigt im Finder nichts mehr, sobald die Einwilligung widerrufen ist', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Profil/ }));
    await user.click(screen.getByRole('checkbox', { name: /Finder/ }));
    await user.click(nav().getByRole('link', { name: /Finder/ }));
    expect(screen.getByText(/Der Finder ist ausgeschaltet/)).toBeInTheDocument();
  });

  it('blendet Module aus, die eine Organisation nicht nutzt, und verwendet deren Begriffe', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(nav().getByRole('link', { name: /Radar/ })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Organisation'), 'org-b');
    expect(nav().queryByRole('link', { name: /Radar/ })).not.toBeInTheDocument();
    expect(nav().getByRole('link', { name: /Stammtische/ })).toBeInTheDocument();
  });

  it('wechselt das Theme über CSS-Variablen', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const shell = container.querySelector('.a26') as HTMLElement;
    const before = shell.style.getPropertyValue('--a26-accent');
    await user.selectOptions(screen.getByLabelText('Theme'), 'nacht');
    expect(shell.style.getPropertyValue('--a26-accent')).not.toBe(before);
  });

  it('zeigt in der Vorschau „So sehen dich andere“ keine E-Mail-Adresse', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Profil/ }));
    const preview = screen.getByRole('region', { name: /So sehen dich andere/ });
    expect(preview).not.toHaveTextContent('example.org');
  });

  it('übernimmt eine neue Stärke aus dem Steckbrief in die Vorschau', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Profil/ }));
    await user.type(screen.getByLabelText(/Dabei helfe ich gern/), 'Satzungen lesen');
    await user.click(screen.getByRole('button', { name: 'Hinzufügen' }));
    expect(screen.getByRole('region', { name: /So sehen dich andere/ })).toHaveTextContent('Satzungen lesen');
  });
});
