import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { instances, themes } from '../config';
import { examplePartners, me as initialMe, type HelpCall } from '../data/examples';
import { enabledModules } from '../domain/instance';
import { createTerms, type TermFn } from '../domain/terms';
import { themeToCssVars } from '../domain/theme';
import type { Decision, InstanceConfig, Member, ModuleId, Partnership } from '../domain/types';
import { Finder, Help, Meetups, Partners, Profile, Radar, Start, Topics, Workshop } from './screens';

export type Route = 'start' | 'finder' | 'radar' | 'hilfe' | 'treffen' | 'werkstatt' | 'themen' | 'partner' | 'profil';

const MODULE_ROUTE: Record<ModuleId, Route> = {
  finder: 'finder',
  radar: 'radar',
  help: 'hilfe',
  meetups: 'treffen',
  workshop: 'werkstatt',
  topics: 'themen',
  partners: 'partner',
};

export interface Ctx {
  instance: InstanceConfig;
  t: TermFn;
  member: Member;
  setMember: (m: Member) => void;
  decisions: Record<string, Decision>;
  setDecisions: (d: Record<string, Decision>) => void;
  partners: Partnership[];
  setPartners: (p: Partnership[]) => void;
  meetupSignups: string[];
  setMeetupSignups: (ids: string[]) => void;
  projectSupport: string[];
  setProjectSupport: (ids: string[]) => void;
  myQuestions: HelpCall[];
  setMyQuestions: (q: HelpCall[]) => void;
  go: (r: Route) => void;
  nav: Array<{ route: Route; label: string }>;
}

const readRoute = (): Route => (window.location.hash.replace('#', '') as Route) || 'start';

export function App() {
  const [instanceId, setInstanceId] = useState(instances[0].id);
  const instance = instances.find((i) => i.id === instanceId)!;
  const [themeId, setThemeId] = useState(instance.themeId);
  const [route, setRoute] = useState<Route>(readRoute);
  const [member, setMember] = useState<Member>(initialMe);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  // Alles, was die Person tut, liegt hier, damit die Auskunft im Profil es vollständig zeigt (#2).
  const [meetupSignups, setMeetupSignups] = useState<string[]>([]);
  const [projectSupport, setProjectSupport] = useState<string[]>([]);
  const [myQuestions, setMyQuestions] = useState<HelpCall[]>([]);
  const [partnersByInstance, setPartnersByInstance] = useState<Record<string, Partnership[]>>({});
  const partners =
    partnersByInstance[instance.id] ??
    examplePartners(instance.partnerIds, (id) => instances.find((i) => i.id === id)?.name ?? id);
  const setPartners = (p: Partnership[]) => setPartnersByInstance({ ...partnersByInstance, [instance.id]: p });

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const t = useMemo(() => createTerms(instance.terms), [instance]);
  const theme = themes.find((th) => th.id === themeId) ?? themes[0];

  const labels: Record<ModuleId, string> = {
    finder: 'Finder',
    radar: 'Radar',
    help: 'Hilfe-Ruf',
    meetups: t('meetup', 2),
    workshop: `${t('project')}werkstatt`,
    topics: t('topic', 2),
    partners: 'Partnerinstanzen',
  };
  const nav: Ctx['nav'] = [
    { route: 'start', label: 'Start' },
    ...enabledModules(instance).map((m) => ({ route: MODULE_ROUTE[m], label: labels[m] })),
    { route: 'profil', label: 'Profil und Datenschutz' },
  ];
  const active = nav.some((n) => n.route === route) ? route : 'start';

  const go = (r: Route) => {
    window.location.hash = r;
    setRoute(r);
  };

  const ctx: Ctx = {
    instance,
    t,
    member,
    setMember,
    decisions,
    setDecisions,
    partners,
    setPartners,
    meetupSignups,
    setMeetupSignups,
    projectSupport,
    setProjectSupport,
    myQuestions,
    setMyQuestions,
    go,
    nav,
  };

  return (
    <div className="a26" style={themeToCssVars(theme) as CSSProperties}>
      <aside className="proto" aria-label="Hinweis zum Prototyp">
        <p>
          <strong>Klick-Prototyp.</strong> Alles hier sind erfundene Daten, nichts wird gespeichert oder versendet.
        </p>
        <div className="proto-controls">
          <label>
            <span>Organisation</span>
            <select
              id="proto-instance"
              value={instanceId}
              onChange={(e) => {
                const next = instances.find((i) => i.id === e.target.value)!;
                setInstanceId(next.id);
                setThemeId(next.themeId);
              }}
            >
              {instances.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Theme</span>
            <select id="proto-theme" value={themeId} onChange={(e) => setThemeId(e.target.value)}>
              {themes.map((th) => (
                <option key={th.id} value={th.id}>
                  {th.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </aside>

      <div className="shell">
        <header className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <p className="brand-name">{instance.name}</p>
            <p className="brand-claim">{instance.claim}</p>
          </div>
        </header>

        <nav className="nav" aria-label="Bereiche">
          {nav.map((n) => (
            <a
              key={n.route}
              href={`#${n.route}`}
              aria-current={active === n.route ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(n.route);
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <main className="main">
          {active === 'start' && <Start {...ctx} />}
          {active === 'finder' && <Finder {...ctx} />}
          {active === 'radar' && <Radar {...ctx} />}
          {active === 'hilfe' && <Help {...ctx} />}
          {active === 'treffen' && <Meetups {...ctx} />}
          {active === 'werkstatt' && <Workshop {...ctx} />}
          {active === 'themen' && <Topics {...ctx} />}
          {active === 'partner' && <Partners {...ctx} />}
          {active === 'profil' && <Profile {...ctx} />}
        </main>
      </div>
    </div>
  );
}
