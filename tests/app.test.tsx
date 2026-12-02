import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/ui/App';

beforeEach(() => {
  window.location.hash = '';
});

const nav = () => within(screen.getByRole('navigation', { name: 'Bereiche' }));

const allow = async (user: ReturnType<typeof userEvent.setup>, ...labels: RegExp[]) => {
  await user.click(nav().getByRole('link', { name: /Profil/ }));
  for (const label of labels) await user.click(screen.getByRole('checkbox', { name: label }));
};

describe('Klick-Prototyp', () => {
  it('kennzeichnet sich als Prototyp mit erfundenen Daten', () => {
    render(<App />);
    expect(screen.getByText(/erfundene Daten/i)).toBeInTheDocument();
  });

  it('startet das Beispielprofil ohne Einwilligungen und ohne Ort: Alles ist zunächst aus', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Profil/ }));
    for (const box of screen.getAllByRole('checkbox')) expect(box).not.toBeChecked();
    expect(screen.getByRole('region', { name: /So sehen dich andere/ })).toHaveTextContent(/nicht im Verzeichnis/);
    await user.click(nav().getByRole('link', { name: /Finder/ }));
    expect(screen.getByText(/Der Finder ist ausgeschaltet/)).toBeInTheDocument();
  });

  it('verwendet den Ort erst nach der Einwilligung „Ort“', async () => {
    const user = userEvent.setup();
    render(<App />);
    await allow(user, /Im Verzeichnis/, /Meinen Ort/);
    expect(screen.getByRole('region', { name: /So sehen dich andere/ })).toHaveTextContent('Ort: Potsdam');
    await user.click(screen.getByRole('checkbox', { name: /Meinen Ort/ }));
    expect(screen.getByRole('region', { name: /So sehen dich andere/ })).toHaveTextContent('Ort nicht sichtbar');
  });

  it('zeigt im Finder das am besten passende Gesuch und danach das nächste', async () => {
    const user = userEvent.setup();
    render(<App />);
    await allow(user, /Finder/, /Meinen Ort/);
    await user.click(nav().getByRole('link', { name: /Finder/ }));
    expect(screen.getByRole('heading', { name: /Generationengerechtigkeit/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ich bin interessiert/ }));
    expect(screen.queryByRole('heading', { name: /Generationengerechtigkeit/, level: 2 })).not.toBeInTheDocument();
    expect(screen.getByText(/1 Match/)).toBeInTheDocument();
  });

  it('zeigt im Finder nichts mehr, sobald die Einwilligung widerrufen ist', async () => {
    const user = userEvent.setup();
    render(<App />);
    await allow(user, /Finder/);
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

  it('lädt eine Partnerinstanz ein und zeigt ein neues Token nur einmal', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Partnerinstanzen/ }));
    await user.type(screen.getByLabelText('Name der Partnerinstanz'), 'Testverein');
    await user.type(screen.getByLabelText('Adresse'), 'http://testverein.example');
    await user.click(screen.getByRole('button', { name: 'Einladen' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/https/);

    await user.clear(screen.getByLabelText('Adresse'));
    await user.type(screen.getByLabelText('Adresse'), 'testverein.example');
    await user.click(screen.getByRole('button', { name: 'Einladen' }));
    const card = within(screen.getByRole('listitem', { name: 'Testverein' }));
    expect(card.getByText(/wartet auf Bestätigung/)).toBeInTheDocument();
    expect(card.queryByRole('button', { name: /Token erzeugen/ })).not.toBeInTheDocument();

    await user.click(card.getByRole('button', { name: /Bestätigung simulieren/ }));
    await user.click(card.getByRole('button', { name: /Token erzeugen/ }));
    const token = card.getByTestId('new-token').textContent!;
    expect(token).toMatch(/^[0-9a-f]{32}$/);

    await user.click(nav().getByRole('link', { name: /Start/ }));
    await user.click(nav().getByRole('link', { name: /Partnerinstanzen/ }));
    expect(screen.queryByText(token)).not.toBeInTheDocument();
    expect(within(screen.getByRole('listitem', { name: 'Testverein' })).getByText(new RegExp(`…${token.slice(-4)}`))).toBeInTheDocument();
  });

  it('nimmt Anmeldungen, Unterstützungen und eigene Fragen in die Auskunft auf', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(nav().getByRole('link', { name: /Treffen/ }));
    await user.click(screen.getAllByRole('button', { name: 'Anmelden' })[0]);
    await user.click(nav().getByRole('link', { name: /werkstatt/ }));
    await user.click(screen.getAllByRole('button', { name: /Ich mache mit/ })[0]);
    await user.click(nav().getByRole('link', { name: /Hilfe-Ruf/ }));
    await user.type(screen.getByLabelText(/Wobei brauchst du Hilfe/), 'Wer kennt sich mit Satzungen aus?');
    await user.click(screen.getByRole('button', { name: 'Frage stellen' }));

    await user.click(nav().getByRole('link', { name: /Profil/ }));
    await user.click(screen.getByRole('button', { name: /Alle gespeicherten Daten/ }));
    const activity = JSON.parse(document.querySelector('pre.export')!.textContent!).activity;
    expect(activity.meetupSignups).toHaveLength(1);
    expect(activity.projectSupport).toHaveLength(1);
    expect(activity.questions[0].question).toBe('Wer kennt sich mit Satzungen aus?');
  });

  it('zeigt Nachname, „Über mich“ und Avatar nur so, wie die Person es will', async () => {
    const user = userEvent.setup();
    render(<App />);
    await allow(user, /Im Verzeichnis/);
    const preview = () => screen.getByRole('region', { name: /So sehen dich andere/ });

    await user.type(screen.getByLabelText('Nachname'), 'Muster');
    expect(preview()).not.toHaveTextContent('Muster');
    await user.click(screen.getByRole('checkbox', { name: /Nachnamen zeigen/ }));
    expect(preview()).toHaveTextContent('Muster');

    await user.type(screen.getByLabelText('Über mich'), 'Ich organisiere gern Treffen.');
    await user.tab();
    expect(preview()).toHaveTextContent('Ich organisiere gern Treffen.');
    expect(screen.getByText('29/240')).toBeInTheDocument();

    const avatar = () => within(preview()).getByRole('img', { name: /Avatar/ }).innerHTML;
    const before = avatar();
    await user.click(screen.getByRole('button', { name: 'Anderes Bild' }));
    expect(avatar()).not.toBe(before);
  });

  it('übernimmt eine neue Stärke aus dem Steckbrief in die Vorschau', async () => {
    const user = userEvent.setup();
    render(<App />);
    await allow(user, /Im Verzeichnis/);
    await user.type(screen.getByLabelText(/Dabei helfe ich gern/), 'Satzungen lesen');
    await user.click(screen.getByRole('button', { name: 'Hinzufügen' }));
    expect(screen.getByRole('region', { name: /So sehen dich andere/ })).toHaveTextContent('Satzungen lesen');
  });
});
