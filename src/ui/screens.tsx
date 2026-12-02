import { useState, type FormEvent, type ReactNode } from 'react';
import {
  helpCalls as initialHelpCalls,
  meetups,
  myExamplePlace,
  opportunities,
  requests,
  topicLabels,
  workshopIdeas,
} from '../data/examples';
import { applyDecision, distanceKm, matchRequest, rankRequests } from '../domain/matching';
import { ABOUT_MAX, exportMemberData, grant, hasConsent, publicView, setAbout, withdraw } from '../domain/privacy';
import { avatarShapes } from '../domain/avatar';
import { addPartner, confirmPartner, issueToken, revokeToken, tokenStatus, toggleScope } from '../domain/federation';
import { blipAngle, groupByRing } from '../domain/radar';
import type { Partnership, Purpose, Ring, Scope } from '../domain/types';
import type { Ctx } from './App';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <>
      <header className="page-head">
        <h1>{title}</h1>
        <p>{lead}</p>
      </header>
      {children}
    </>
  );
}

const Chip = ({ children }: { children: ReactNode }) => <span className="chip">{children}</span>;

/** Abstrakter Avatar als Platzhalter für ein Profilbild, in den Farben des Themes. */
function Avatar({ seed, name }: { seed: string; name: string }) {
  const { background, shapes } = avatarShapes(seed);
  const fill = (c: string) => ({ fill: `var(--a26-${c})` });
  return (
    <svg className="avatar" viewBox="0 0 100 100" role="img" aria-label={`Avatar von ${name}`}>
      <rect width="100" height="100" style={fill(background)} />
      {shapes.map((sh, i) => {
        const r = sh.size / 2;
        const transform = `rotate(${sh.rotate} ${sh.x} ${sh.y})`;
        if (sh.kind === 'circle') return <circle key={i} cx={sh.x} cy={sh.y} r={r} style={fill(sh.color)} />;
        if (sh.kind === 'square')
          return <rect key={i} x={sh.x - r} y={sh.y - r} width={sh.size} height={sh.size} transform={transform} style={fill(sh.color)} />;
        return <polygon key={i} points={`${sh.x},${sh.y - r} ${sh.x + r},${sh.y + r} ${sh.x - r},${sh.y + r}`} transform={transform} style={fill(sh.color)} />;
      })}
    </svg>
  );
}

const newSeed = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');

/* ---------- Start ---------- */

export function Start({ instance, t, nav, go, member, decisions }: Ctx) {
  const open = rankRequests(requests, member, decisions).length;
  const hints: Record<string, string> = {
    finder: hasConsent(member, 'matching')
      ? `${open} passende ${t('request', open)} und ${t('offer', 2)} warten auf dich`
      : 'Ausgeschaltet, bis du es im Profil erlaubst',
    radar: `${opportunities.length} Möglichkeiten: eigene, von Partnern, von Dritten`,
    hilfe: 'Stell eine Frage ans Netzwerk oder hilf anderen weiter',
    treffen: `${meetups.length} Termine vor Ort und online`,
    werkstatt: `${workshopIdeas.length} Ideen suchen Mitstreiter:innen`,
    themen: 'Nachrichten nur zu dem, was dich interessiert',
    partner: 'Verwaltung: mit welchen Instanzen ihr Einträge teilt',
    profil: 'Du bestimmst, was andere von dir sehen',
  };
  return (
    <Page
      title={`Willkommen im ${t('network')} der ${instance.name}`}
      lead={`Hier finden ${t('member', 2)} zueinander: für ${t('project', 2)}, ${t('meetup', 2)} und gegenseitige Hilfe.`}
    >
      <ul className="tiles">
        {nav
          .filter((n) => n.route !== 'start')
          .map((n) => (
            <li key={n.route}>
              <button type="button" className="tile" onClick={() => go(n.route)}>
                <span className="tile-title">{n.label}</span>
                <span className="tile-hint">{hints[n.route]}</span>
              </button>
            </li>
          ))}
      </ul>
      <section className="note">
        <h2>Woher diese Bereiche kommen</h2>
        <p>
          Jeder Bereich geht auf einen Papier-Prototyp aus dem Design-Thinking-Workshop im November 2026 zurück. Welche
          Bereiche eine Organisation nutzt, wie sie heißen und wie alles aussieht, legt sie in einer Konfigurationsdatei
          fest. Probier es oben mit „Organisation“ und „Theme“ aus.
        </p>
      </section>
    </Page>
  );
}

/* ---------- Finder ---------- */

export function Finder({ member, decisions, setDecisions, t, go }: Ctx) {
  if (!hasConsent(member, 'matching')) {
    return (
      <Page title="Finder" lead="Matchmaking für Engagement im Netzwerk">
        <section className="note">
          <h2>Der Finder ist ausgeschaltet</h2>
          <p>Du hast dem Finder nicht erlaubt, dir Vorschläge zu machen. Deshalb zeigt er nichts an.</p>
          <button type="button" className="btn" onClick={() => go('profil')}>
            Einwilligungen ansehen
          </button>
        </section>
      </Page>
    );
  }

  const queue = rankRequests(requests, member, decisions);
  const current = queue[0];
  const matches = requests.filter((r) => decisions[r.id] === 'interested');
  const decide = (d: 'interested' | 'pass') => current && setDecisions(applyDecision(decisions, current.id, d));

  let reason = '';
  if (current) {
    const m = matchRequest(current, member);
    const shared = m.sharedTopics.map((id) => topicLabels[id]).join(', ');
    const far =
      current.place && member.place && hasConsent(member, 'location')
        ? `, rund ${Math.round(distanceKm(member.place, current.place))} km von dir`
        : current.online
          ? ', online möglich'
          : '';
    reason = shared ? `Gemeinsames ${t('topic')}: ${shared}${far}` : `Erreichbar für dich${far}`;
  }

  return (
    <Page
      title="Finder"
      lead={`${t('request', 2)} und ${t('offer', 2)} aus dem ${t('network')}, die zu deinen ${t('topic', 2)} und deinem Ort passen.`}
    >
      <div className="finder">
        {current ? (
          <article className="match-card" aria-live="polite">
            <div className="sticky">
              <span className="silhouette" aria-hidden="true" />
              <p className="sticky-name">
                {current.memberName}, {current.organisationName}
              </p>
            </div>
            <p className="tag">{current.kind === 'request' ? 'Ich suche' : 'Ich biete'}</p>
            <h2>{current.headline}</h2>
            <dl>
              <div>
                <dt>Ort</dt>
                <dd>{current.online ? 'Online' : `${current.place?.name}, Radius ${current.radiusKm} km`}</dd>
              </div>
              <div>
                <dt>Beschreibung</dt>
                <dd>{current.description}</dd>
              </div>
              <div>
                <dt>Zeitlicher Aufwand</dt>
                <dd>{current.effort}</dd>
              </div>
            </dl>
            <p className="reason">{reason}</p>
            <div className="match-actions">
              <button type="button" className="btn ghost" onClick={() => decide('pass')}>
                Kein Match
                <small>Passt gerade nicht</small>
              </button>
              <button type="button" className="btn" onClick={() => decide('interested')}>
                Match
                <small>Ich bin interessiert</small>
              </button>
            </div>
          </article>
        ) : (
          <section className="note">
            <h2>Das war alles für heute</h2>
            <p>Gerade gibt es nichts Neues, das zu deinen Angaben passt.</p>
            <button type="button" className="btn ghost" onClick={() => setDecisions({})}>
              Prototyp zurücksetzen
            </button>
          </section>
        )}

        <aside className="side">
          <h2>
            {matches.length} {matches.length === 1 ? 'Match' : 'Matches'} bisher
          </h2>
          {matches.length === 0 ? (
            <p className="muted">Sobald du Interesse zeigst, erfährt die andere Person davon und kann dich anschreiben.</p>
          ) : (
            <ul className="plain">
              {matches.map((r) => (
                <li key={r.id}>
                  <strong>{r.memberName}</strong>
                  <span>{r.headline}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="muted small">Noch {queue.length} {queue.length === 1 ? 'Vorschlag' : 'Vorschläge'} offen. Wer ablehnt, bleibt unsichtbar: Niemand sieht ein „Kein Match“.</p>
        </aside>
      </div>
    </Page>
  );
}

/* ---------- Radar ---------- */

const RING_LABEL: Record<Ring, string> = {
  own: 'Eigene Angebote',
  partner: 'Partnerangebote',
  third: 'Angebote Dritter',
};
const RING_RADIUS: Record<Ring, number> = { own: 44, partner: 96, third: 146 };

export function Radar({ instance }: Ctx) {
  const grouped = groupByRing(opportunities, instance);
  const rings: Ring[] = ['own', 'partner', 'third'];
  let n = 0;
  const numbered = rings.map((ring) => ({ ring, items: grouped[ring].map((o) => ({ o, n: ++n })) }));

  return (
    <Page
      title="Möglichkeiten-Radar"
      lead="Was es gerade gibt: innen die eigenen Angebote, in der Mitte die der Partner, außen alles Weitere."
    >
      <div className="radar">
        <svg viewBox="0 0 320 320" role="img" aria-label="Radar mit drei Ringen, Zahlen verweisen auf die Liste daneben">
          {[160, 110, 60].map((r) => (
            <circle key={r} cx="160" cy="160" r={r - 4} className="ring" />
          ))}
          <line x1="160" y1="160" x2="160" y2="4" className="sweep" />
          {numbered.flatMap(({ ring, items }, ri) =>
            items.map(({ o, n: num }, i) => {
              const angle = blipAngle(i, items.length, ri);
              const x = 160 + Math.cos(angle) * RING_RADIUS[ring] * (ring === 'own' ? 0.75 : 0.88);
              const y = 160 + Math.sin(angle) * RING_RADIUS[ring] * (ring === 'own' ? 0.75 : 0.88);
              return (
                <g key={o.id} className={`blip blip-${ring}`}>
                  <circle cx={x} cy={y} r="11" />
                  <text x={x} y={y + 4} textAnchor="middle">
                    {num}
                  </text>
                </g>
              );
            }),
          )}
        </svg>
        <div className="radar-lists">
          {numbered.map(({ ring, items }) => (
            <section key={ring}>
              <h2>{RING_LABEL[ring]}</h2>
              {items.length === 0 && <p className="muted">Zurzeit nichts eingetragen.</p>}
              <ol className="plain">
                {items.map(({ o, n: num }) => (
                  <li key={o.id}>
                    <span className={`num num-${ring}`}>{num}</span>
                    <div>
                      <strong>{o.title}</strong>
                      <span>
                        {o.providerName} · {o.summary}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* ---------- Hilfe-Ruf ---------- */

export function Help({ t, myQuestions, setMyQuestions }: Ctx) {
  const calls = [...myQuestions, ...initialHelpCalls];
  const [text, setText] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMyQuestions([{ id: `h-me-${myQuestions.length + 1}`, from: 'Du', question: text.trim(), topic: 'ehrenamt', answers: 0, open: true }, ...myQuestions]);
    setText('');
  };
  return (
    <Page title="Hilfe-Ruf" lead={`Sich gegenseitig bei Herausforderungen helfen: eine Frage stellen, das ${t('network')} antwortet.`}>
      <form className="ask" onSubmit={submit}>
        <label htmlFor="help-question">Wobei brauchst du Hilfe?</label>
        <textarea
          id="help-question"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Zum Beispiel: Wer kennt sich mit Fördermittelabrechnung aus?"
        />
        <button type="submit" className="btn">
          Frage stellen
        </button>
      </form>
      <ul className="cards">
        {calls.map((c) => (
          <li key={c.id} className="card">
            <p className="card-meta">
              <span className={c.open ? 'state open' : 'state'}>{c.open ? 'Offen' : 'Gelöst'}</span>
              {c.from} · <Chip>{topicLabels[c.topic]}</Chip>
            </p>
            <p className="card-title">{c.question}</p>
            <p className="muted">
              {c.answers === 0 ? 'Noch keine Antwort' : `${c.answers} ${c.answers === 1 ? 'Antwort' : 'Antworten'}`}
            </p>
          </li>
        ))}
      </ul>
    </Page>
  );
}

/* ---------- Treffen ---------- */

export function Meetups({ t, meetupSignups: joined, setMeetupSignups: setJoined }: Ctx) {
  const toggle = (id: string) => setJoined(joined.includes(id) ? joined.filter((j) => j !== id) : [...joined, id]);
  return (
    <Page
      title={t('meetup', 2)}
      lead={`Vor Ort, in der Region und online. Wer selbst einlädt, kann eine kleine Förderung für Raum und Verpflegung anfragen.`}
    >
      <ul className="cards">
        {meetups.map((m) => {
          const mine = joined.includes(m.id);
          const taken = m.taken + (mine ? 1 : 0);
          const full = taken >= m.seats && !mine;
          return (
            <li key={m.id} className="card row">
              <div>
                <p className="card-meta">
                  <Chip>{m.kind}</Chip> {formatDate(m.date)} · {m.place}
                </p>
                <p className="card-title">{m.title}</p>
                <p className="muted">
                  Eingeladen von {m.host} · {taken} von {m.seats} Plätzen belegt
                </p>
              </div>
              <button type="button" className={mine ? 'btn ghost' : 'btn'} disabled={full} onClick={() => toggle(m.id)}>
                {mine ? 'Abmelden' : full ? 'Ausgebucht' : 'Anmelden'}
              </button>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

/* ---------- Projektwerkstatt ---------- */

export function Workshop({ t, projectSupport: support, setProjectSupport: setSupport }: Ctx) {
  const stages = ['Idee', 'Team gesucht', 'In Umsetzung'] as const;
  return (
    <Page
      title={`${t('project')}werkstatt`}
      lead={`Für dezentrale Vorhaben: Aus einer Idee wird ein ${t('project')}, sobald sich Mitstreiter:innen finden.`}
    >
      <div className="board">
        {stages.map((stage) => (
          <section key={stage}>
            <h2>{stage}</h2>
            {workshopIdeas
              .filter((w) => w.stage === stage)
              .map((w) => {
                const mine = support.includes(w.id);
                return (
                  <article key={w.id} className="card">
                    <p className="card-title">{w.title}</p>
                    <p className="muted">
                      {w.owner} · braucht: {w.need}
                    </p>
                    <button
                      type="button"
                      className={mine ? 'btn ghost small' : 'btn small'}
                      onClick={() => setSupport(mine ? support.filter((s) => s !== w.id) : [...support, w.id])}
                    >
                      {mine ? 'Unterstützung zurückziehen' : 'Ich mache mit'} · {w.supporters + (mine ? 1 : 0)}
                    </button>
                  </article>
                );
              })}
          </section>
        ))}
      </div>
    </Page>
  );
}

/* ---------- Themen ---------- */

export function Topics({ member, setMember, t }: Ctx) {
  const allowed = hasConsent(member, 'newsletter');
  const toggle = (id: string) =>
    setMember({
      ...member,
      topics: member.topics.includes(id) ? member.topics.filter((x) => x !== id) : [...member.topics, id],
    });
  return (
    <Page
      title={t('topic', 2)}
      lead={`Wähle, was dich interessiert. Danach richten sich die Vorschläge im Finder und, wenn du willst, ein Newsletter nur zu diesen ${t('topic', 2)}.`}
    >
      <fieldset className="topics">
        <legend>Meine {t('topic', 2)}</legend>
        {Object.entries(topicLabels).map(([id, label]) => (
          <label key={id} className="check">
            <input id={`topic-${id}`} type="checkbox" checked={member.topics.includes(id)} onChange={() => toggle(id)} />
            {label}
          </label>
        ))}
      </fieldset>
      <section className="note">
        <h2>Newsletter zu meinen {t('topic', 2)}</h2>
        <p>
          {allowed
            ? `Du bekommst höchstens einmal im Monat eine E-Mail zu ${member.topics.length} ${t('topic', member.topics.length)}.`
            : 'Ausgeschaltet. Ohne deine ausdrückliche Zustimmung bekommst du keine E-Mails.'}
        </p>
        <button
          type="button"
          className={allowed ? 'btn ghost' : 'btn'}
          onClick={() => setMember((allowed ? withdraw : grant)(member, 'newsletter', new Date().toISOString()))}
        >
          {allowed ? 'Newsletter abbestellen' : 'Newsletter bestellen'}
        </button>
      </section>
    </Page>
  );
}

/* ---------- Partnerinstanzen (Verwaltung) ---------- */

const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

const TOKEN_TEXT = { none: 'Kein Token', valid: 'Token gültig bis', expired: 'Token abgelaufen am', revoked: 'Token widerrufen' } as const;

export function Partners({ t, partners, setPartners }: Ctx) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  // Ein neues Token lebt nur in diesem Zustand und verschwindet, sobald man die Seite verlässt.
  const [shown, setShown] = useState<{ partnerId: string; token: string } | null>(null);
  const now = () => new Date().toISOString();
  const scopes: Array<{ scope: Scope; label: string }> = [
    { scope: 'opportunities', label: 'Möglichkeiten im Radar' },
    { scope: 'projects', label: t('project', 2) },
    { scope: 'meetups', label: `Offene ${t('meetup', 2)}` },
  ];
  const update = (next: Partnership) => setPartners(partners.map((p) => (p.id === next.id ? next : p)));

  const invite = (e: FormEvent) => {
    e.preventDefault();
    const result = addPartner(partners, { name, address }, crypto.randomUUID());
    setErrors(result.errors);
    if (result.errors.length > 0) return;
    setPartners(result.partners);
    setName('');
    setAddress('');
  };

  return (
    <Page
      title="Partnerinstanzen"
      lead={`Mit welchen Instanzen ihr Möglichkeiten, ${t('project', 2)} und ${t('meetup', 2)} teilt. Geteilt werden nur Einträge der ${t('organisation')}, keine Personendaten.`}
    >
      <p className="muted small">
        Ansicht für die Verwaltung, im Prototyp für alle sichtbar. Es wird nichts versendet. Grundlage ist der Vorschlag
        in Entscheidung 0007.
      </p>
      <ul className="cards">
        {partners.map((p) => {
          const status = tokenStatus(p, now());
          return (
            <li key={p.id} className="card" aria-label={p.name}>
              <p className="card-meta">
                <Chip>{p.status === 'active' ? 'bestätigt' : 'wartet auf Bestätigung'}</Chip> {p.host}
              </p>
              <p className="card-title">{p.name}</p>
              {p.status === 'invited' ? (
                <div className="stack">
                  <p className="muted">Die andere Seite muss die Einladung bestätigen. Bis dahin wird nichts geteilt.</p>
                  <button type="button" className="btn ghost small" onClick={() => update(confirmPartner(p))}>
                    Bestätigung simulieren (Prototyp)
                  </button>
                </div>
              ) : (
                <>
                  <fieldset className="topics">
                    <legend>Wir geben frei</legend>
                    {scopes.map(({ scope, label }) => (
                      <label key={scope} className="check">
                        <input type="checkbox" checked={p.scopes.includes(scope)} onChange={() => update(toggleScope(p, scope))} />
                        {label}
                      </label>
                    ))}
                  </fieldset>
                  <label className="check">
                    <input type="checkbox" checked={p.moderation} onChange={() => update({ ...p, moderation: !p.moderation })} />
                    Einträge dieses Partners erst nach unserer Prüfung zeigen
                  </label>
                  <p className="muted">
                    {TOKEN_TEXT[status]}
                    {status === 'valid' && ` ${new Date(p.token!.expiresAt).toLocaleDateString('de-DE')}`}
                    {status === 'expired' && ` ${new Date(p.token!.expiresAt).toLocaleDateString('de-DE')}`}
                    {p.token && ` · endet auf …${p.token.hint}`}
                  </p>
                  {shown?.partnerId === p.id && (
                    <div className="note">
                      <p>
                        <strong>Neues Token, nur jetzt sichtbar.</strong> Gib es der Partnerinstanz auf sicherem Weg
                        weiter. Gespeichert werden nur die letzten vier Zeichen.
                      </p>
                      <code data-testid="new-token">{shown.token}</code>
                    </div>
                  )}
                  <div className="inline">
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => {
                        const token = newToken();
                        update(issueToken(p, token, now()));
                        setShown({ partnerId: p.id, token });
                      }}
                    >
                      {p.token ? 'Neues Token erzeugen' : 'Token erzeugen'}
                    </button>
                    {status === 'valid' && (
                      <button type="button" className="btn ghost small" onClick={() => update(revokeToken(p, now()))}>
                        Token widerrufen
                      </button>
                    )}
                  </div>
                </>
              )}
              <div className="inline">
                <button type="button" className="btn ghost small" onClick={() => setPartners(partners.filter((x) => x.id !== p.id))}>
                  Partnerschaft beenden
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <section className="note">
        <h2>Partnerinstanz einladen</h2>
        <form className="stack" onSubmit={invite}>
          <label htmlFor="partner-name">Name der Partnerinstanz</label>
          <div className="inline">
            <input id="partner-name" type="text" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          </div>
          <label htmlFor="partner-address">Adresse</label>
          <div className="inline">
            <input
              id="partner-address"
              type="text"
              value={address}
              maxLength={200}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Zum Beispiel: alumni.beispielverein.example"
            />
          </div>
          {errors.length > 0 && (
            <ul role="alert" className="plain">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <button type="submit" className="btn">
            Einladen
          </button>
        </form>
        <p className="muted small">Nur https und öffentliche Domainnamen. Neue Partner geben zunächst nichts frei.</p>
      </section>
    </Page>
  );
}

/* ---------- Profil und Datenschutz ---------- */

const PURPOSES: Array<{ purpose: Purpose; label: string; text: string }> = [
  { purpose: 'directory', label: 'Im Verzeichnis erscheinen', text: 'Andere sehen deinen Namen, dein Bild, „Über mich“, deine Themen und deinen Steckbrief. Ohne Haken bist du für andere unsichtbar.' },
  { purpose: 'matching', label: 'Finder: Vorschläge erhalten', text: 'Deine Themen werden mit Gesuchen und Angeboten abgeglichen. Der Abgleich läuft automatisch, entschieden wird nichts ohne dich.' },
  { purpose: 'location', label: 'Meinen Ort verwenden', text: 'Dein Ort dient dazu, Entfernungen zu berechnen. Andere sehen höchstens den Ortsnamen, nie eine Adresse.' },
  { purpose: 'newsletter', label: 'Newsletter per E-Mail', text: 'Höchstens einmal im Monat, nur zu deinen Themen. Jederzeit abbestellbar.' },
];

export function Profile({ member, setMember, decisions, meetupSignups, projectSupport, myQuestions }: Ctx) {
  const [showExport, setShowExport] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [strength, setStrength] = useState('');
  const addStrength = (e: FormEvent) => {
    e.preventDefault();
    const value = strength.trim();
    if (!value || member.strengths.includes(value)) return;
    setMember({ ...member, strengths: [...member.strengths, value] });
    setStrength('');
  };
  const [about, setAboutDraft] = useState(member.about ?? '');
  const view = publicView(member);
  const now = () => new Date().toISOString();

  return (
    <Page title="Profil und Datenschutz" lead="Alles ist zunächst aus. Du schaltest ein, was du möchtest, und kannst es jederzeit wieder ausschalten.">
      <div className="profile">
        <section className="profile-main">
          <h2>Mein Profil</h2>
          <div className="about">
            <div className="avatar-pick">
              <Avatar seed={member.avatarSeed ?? member.id} name={member.displayName} />
              <button type="button" className="btn ghost small" onClick={() => setMember({ ...member, avatarSeed: newSeed() })}>
                Anderes Bild
              </button>
            </div>
            <div className="about-fields">
              <p>
                <span className="muted small">Vorname</span>
                <br />
                <strong>{member.displayName}</strong>
              </p>
              <label htmlFor="profile-lastname">Nachname</label>
              <input
                id="profile-lastname"
                type="text"
                maxLength={60}
                value={member.lastName ?? ''}
                onChange={(e) => setMember({ ...member, lastName: e.target.value })}
              />
              <label className="check">
                <input
                  id="profile-show-lastname"
                  type="checkbox"
                  checked={!!member.showLastName}
                  onChange={() => setMember({ ...member, showLastName: !member.showLastName })}
                />
                Nachnamen zeigen
              </label>
              <p className="muted small">Ohne Haken sehen andere nur deinen Vornamen.</p>
            </div>
          </div>
          <label htmlFor="profile-about">Über mich</label>
          <textarea
            id="profile-about"
            rows={3}
            maxLength={ABOUT_MAX}
            value={about}
            onChange={(e) => setAboutDraft(e.target.value)}
            onBlur={() => setMember(setAbout(member, about))}
            placeholder="Ein, zwei Sätze, was dich bewegt"
          />
          <p className="muted small">
            <span>{about.length}/{ABOUT_MAX}</span> · Bitte nichts über Gesundheit, Religion, politische Haltung oder über andere Menschen.
          </p>

          <h2>Mein Steckbrief</h2>
          <form className="strengths" onSubmit={addStrength}>
            <label htmlFor="profile-strength">Dabei helfe ich gern</label>
            <p className="muted small">In deinen Worten. Es gibt keine Punkte, keine Abzeichen und keine Ranglisten.</p>
            <ul className="chips">
              {member.strengths.map((s) => (
                <li key={s}>
                  <span className="chip">{s}</span>
                  <button
                    type="button"
                    className="chip-x"
                    aria-label={`${s} entfernen`}
                    onClick={() => setMember({ ...member, strengths: member.strengths.filter((x) => x !== s) })}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <div className="inline">
              <input
                id="profile-strength"
                type="text"
                value={strength}
                maxLength={60}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="Zum Beispiel: Vereinsrecht, Moderation"
              />
              <button type="submit" className="btn small">
                Hinzufügen
              </button>
            </div>
          </form>

          <h2>Meine Einwilligungen</h2>
          <ul className="consents">
            {PURPOSES.map(({ purpose, label, text }) => {
              const on = hasConsent(member, purpose);
              const record = member.consents.filter((c) => c.purpose === purpose).at(-1);
              return (
                <li key={purpose}>
                  <label className="check">
                    <input
                      id={`consent-${purpose}`}
                      type="checkbox"
                      checked={on}
                      onChange={() => {
                        const next = (on ? withdraw : grant)(member, purpose, now());
                        // shortcut: der Prototyp trägt einen festen Beispielort ein; echt fragt hier ein Ortsfeld nach dem Ort
                        setMember(!on && purpose === 'location' ? { ...next, place: myExamplePlace } : next);
                      }}
                    />
                    {label}
                  </label>
                  <p className="muted">{text}</p>
                  {record && (
                    <p className="muted small">
                      {record.withdrawnAt
                        ? `Widerrufen am ${new Date(record.withdrawnAt).toLocaleDateString('de-DE')}`
                        : `Erteilt am ${new Date(record.grantedAt).toLocaleDateString('de-DE')}`}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <div className="profile-side">
          <section className="note" role="region" aria-label="So sehen dich andere">
            <h2>So sehen dich andere</h2>
            {view ? (
              <>
                <div className="preview-head">
                  <Avatar seed={view.avatarSeed} name={view.displayName} />
                  <p className="card-title">{view.displayName}</p>
                </div>
                {view.about && <p>{view.about}</p>}
                <p>{view.topics.map((id) => topicLabels[id]).join(', ') || 'Keine Themen gewählt'}</p>
                {view.strengths.length > 0 && <p>Hilft gern bei: {view.strengths.join(', ')}</p>}
                <p className="muted">{view.placeName ? `Ort: ${view.placeName}` : 'Ort nicht sichtbar'}</p>
              </>
            ) : (
              <p>Gar nicht. Du erscheinst nicht im Verzeichnis.</p>
            )}
          </section>

          <section>
            <h2>Meine Daten</h2>
            <div className="stack">
              <button type="button" className="btn ghost" onClick={() => setShowExport(!showExport)}>
                {showExport ? 'Auskunft schließen' : 'Alle gespeicherten Daten anzeigen'}
              </button>
              {showExport && (
                <pre className="export">
                  {exportMemberData(member, now(), {
                    finderAnswers: decisions,
                    meetupSignups,
                    projectSupport,
                    questions: myQuestions.map(({ id, question, topic }) => ({ id, question, topic })),
                  })}
                </pre>
              )}
              {confirmDelete ? (
                <div className="danger">
                  <p>
                    Dein Profil, deine Gesuche und deine Anmeldungen werden endgültig gelöscht. Das lässt sich nicht
                    rückgängig machen.
                  </p>
                  <button type="button" className="btn ghost" onClick={() => setConfirmDelete(false)}>
                    Doch nicht
                  </button>
                  <button type="button" className="btn warn" onClick={() => setConfirmDelete(false)}>
                    Endgültig löschen (im Prototyp ohne Wirkung)
                  </button>
                </div>
              ) : (
                <button type="button" className="btn ghost" onClick={() => setConfirmDelete(true)}>
                  Konto und alle Daten löschen
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </Page>
  );
}
