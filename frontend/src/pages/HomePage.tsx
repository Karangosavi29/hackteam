import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { hackathonApi } from '@/api/hackathon.api';
import { useAuthStore } from '@/store/auth.store';
import SkillNetwork from '@/components/home/SkillNetwork';

const roster = [
  { role: 'Frontend', skills: 'React, TypeScript' },
  { role: 'Backend', skills: 'Node.js, MongoDB' },
  { role: 'Design', skills: 'Figma, prototyping' },
];

const candidates = [
  { role: 'Machine learning', skills: 'Python, PyTorch' },
  { role: 'DevOps', skills: 'Docker, CI/CD' },
  { role: 'Full stack', skills: 'Next.js, Postgres' },
];

// Tilts the roster toward the pointer
const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
};

// The open seat fills and empties until the visitor takes over
function Roster() {
  const [pick, setPick] = useState<number | null>(null);
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!auto) return;
    let step = 0;
    const id = setInterval(() => {
      step = (step + 1) % (candidates.length * 2);
      setPick(step % 2 ? (step - 1) / 2 : null);
    }, 1800);
    return () => clearInterval(id);
  }, [auto]);

  const filled = pick === null ? null : candidates[pick];

  return (
    <div className="rise [animation-delay:.3s]">
      <div className="float">
        <figure
          onPointerMove={tilt}
          onPointerLeave={(e) => { e.currentTarget.style.transform = ''; }}
          className="rounded-3xl border border-white/15 bg-white/5 p-4 shadow-2xl shadow-violet-600/30 transition-transform duration-200 sm:p-6"
        >
          <figcaption className="mb-4 flex justify-between text-sm text-white/70">
            <span>Example team</span>
            <span>{filled ? 4 : 3} of 4 seats filled</span>
          </figcaption>
          <ul className="space-y-2">
            {roster.map((m, i) => (
              <li key={m.role} style={{ animationDelay: `${0.6 + i * 0.2}s` }} className="join flex justify-between gap-3 rounded-xl bg-white/10 px-4 py-3">
                <span className="font-semibold">{m.role}</span>
                <span className="text-right text-sm text-white/70">{m.skills}</span>
              </li>
            ))}
            <li key={pick ?? 'open'} className={filled
              ? 'join flex justify-between gap-3 rounded-xl border-2 border-seat bg-seat px-4 py-3 text-[#17132b]'
              : 'pulse-seat flex justify-between gap-3 rounded-xl border-2 border-dashed border-seat px-4 py-3 text-seat'}>
              <span className="font-semibold">{filled?.role ?? 'Open seat'}</span>
              <span className="text-sm">{filled?.skills ?? 'Who joins next?'}</span>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Try filling the open seat">
            {candidates.map((c, i) => (
              <button key={c.role} type="button" aria-pressed={pick === i}
                onClick={() => { setAuto(false); setPick(i); }}
                className="rounded-full border border-white/25 px-3 py-1.5 text-sm transition hover:-translate-y-0.5 hover:border-seat hover:text-seat aria-pressed:border-seat aria-pressed:text-seat">
                Add {c.role}
              </button>
            ))}
          </div>
        </figure>
      </div>
    </div>
  );
}

const primary = 'inline-flex h-12 items-center btn-glow rounded-full px-7 font-semibold text-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-600/50';
const secondary = 'inline-flex h-12 items-center rounded-full border border-white/25 px-7 font-semibold transition hover:-translate-y-1 hover:border-cyan-300 hover:text-cyan-300';

function Feature({ title, text, to, action, children }: { title: string; text: string; to: string; action: string; children: ReactNode }) {
  return (
    <section className="reveal hairline mx-auto grid max-w-6xl items-center gap-10 px-4 py-24 md:grid-cols-2">
      <div>
        <h2 className="text-3xl font-extrabold sm:text-5xl">{title}</h2>
        <p className="mb-7 mt-4 max-w-md text-lg text-white/70">{text}</p>
        <Link to={to} className={secondary}>{action}</Link>
      </div>
      {children}
    </section>
  );
}

function UpcomingHackathons() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['hackathons', 'home'],
    queryFn: () => hackathonApi.getAll({ startAfter: new Date().toISOString(), limit: 3 }),
  });
  const events = data?.data?.hackathons ?? [];
  const box = 'spot rounded-2xl border border-white/10 bg-white/5 p-5';

  if (isPending) return <div role="status" className={`${box} h-48 animate-pulse`}><span className="sr-only">Loading hackathons</span></div>;
  if (isError) return (
    <div role="alert" className={box}>
      <p>Hackathons could not be loaded.</p>
      <button type="button" onClick={() => refetch()} className="mt-2 text-cyan-300 underline">Try again</button>
    </div>
  );
  if (!events.length) return <p className={box}>No upcoming hackathons are listed yet.</p>;

  return (
    <ul className="space-y-3">
      {events.map((h) => (
        <li key={h._id}>
          <Link to={`/hackathons/${h._id}`} className={`${box} block transition hover:translate-x-2 hover:border-cyan-300`}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="capitalize text-cyan-300">{h.mode}</span>
              <time dateTime={h.startDate} className="text-white/60">{new Date(h.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</time>
            </div>
            <h3 className="mt-2 text-lg font-bold">{h.title}</h3>
            <p className="mt-1 text-sm text-white/60">{h.tags?.slice(0, 3).join(', ')}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const skills = ['React', 'Python', 'Figma', 'Node.js', 'Docker', 'TypeScript', 'MongoDB', 'PyTorch', 'Flutter', 'Rust'];

const complements = [
  { you: 'Frontend', them: ['Backend', 'UI/UX', 'DevOps'] },
  { you: 'Backend', them: ['Frontend', 'UI/UX', 'AI'] },
  { you: 'AI', them: ['Backend', 'Frontend', 'Data'] },
];

// Illustrates the idea of complementary roles; deliberately shows no scores
function MatchDemo() {
  const [active, setActive] = useState(0);
  return (
    <div className="spot rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.02] p-6">
      <p className="mb-3 text-sm text-white/60">Example: pick your role</p>
      <div className="flex gap-2">
        {complements.map((c, i) => (
          <button key={c.you} type="button" aria-pressed={active === i} onClick={() => setActive(i)}
            className="rounded-full border border-white/25 px-4 py-2 text-sm aria-pressed:border-violet-600 aria-pressed:bg-violet-600">
            {c.you}
          </button>
        ))}
      </div>
      <ul key={active} aria-live="polite" className="ml-6 mt-4 border-l-2 border-cyan-300/50">
        {complements[active].them.map((role, i) => (
          <li key={role} style={{ animationDelay: `${i * 0.12}s` }} className="join flex items-center py-2">
            <span className="h-0.5 w-10 bg-cyan-300/50" />
            <span className="rounded-xl bg-white/10 px-4 py-2 font-semibold">{role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// One listener moves the highlight on whichever .spot card is under the pointer
const spotlight = (e: PointerEvent<HTMLElement>) => {
  const card = (e.target as Element).closest<HTMLElement>('.spot');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - box.left}px`);
  card.style.setProperty('--y', `${e.clientY - box.top}px`);
};

// Made-up examples of what happens on the platform, not real activity
const tags = [
  'Looking for a designer', 'Backend wants to join', 'New hackathon this week', 'Team is 3 of 4',
  'ML teammate needed', 'Invite sent', 'React developer is free', 'Ready to build',
];
const spots = ['left-0 top-6', 'bottom-8 right-0', 'right-0 top-14 hidden sm:block', 'bottom-2 left-0 hidden sm:block'];
const dots = ['bg-cyan-300', 'bg-seat', 'bg-violet-100', 'bg-emerald-400'];

function FloatingTags() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {spots.map((spot, i) => {
        // One spot changes per tick, in turn
        const round = Math.floor((tick + 3 - i) / 4);
        const message = tags[(i + round * 4) % tags.length];
        return (
          <span key={spot} className={`chip ${spot}`} style={{ animationDelay: `${i * -1.5}s` }}>
            <span key={message} className="join flex items-center gap-2">
              <span className={`size-2 rounded-full ${dots[i]}`} />
              {message}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export default function HomePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const start = isAuthenticated ? '/match' : '/register';

  return (
    <div onPointerMove={spotlight} className="mx-[calc(50%-50vw)] -my-6 overflow-hidden bg-[#0b0a1f] text-white">
      <section className="home-hero mx-auto grid max-w-6xl items-center gap-6 px-4 py-12 lg:min-h-[85vh] lg:grid-cols-2">
        <div>
          <h1 className="home-title rise text-5xl font-extrabold leading-[1.02] sm:text-7xl">Find your hackathon dream team.</h1>
          <p className="rise mt-5 text-2xl font-bold text-cyan-300 [animation-delay:.1s]">Build together. Win together.</p>
          <p className="rise mt-4 max-w-md text-lg text-white/70 [animation-delay:.2s]">
            HackTeam matches students with complementary skills so you spend less time finding a team and more time building something great.
          </p>
          <div className="rise mt-8 flex flex-wrap gap-3 [animation-delay:.3s]">
            <Link to={start} className={primary}>{isAuthenticated ? 'Find teammates' : 'Get Started'}</Link>
            <Link to="/hackathons" className={secondary}>Browse Hackathons</Link>
          </div>
        </div>
        <div className="relative">
          <SkillNetwork />
          <FloatingTags />
        </div>
      </section>

      <div aria-hidden="true" className="space-y-3 py-6 text-3xl font-extrabold">
        {['', 'ticker-back'].map((direction) => (
          <div key={direction} className={`ticker ${direction} flex w-max ${direction ? 'text-cyan-300/70' : 'text-white/25'}`}>
            {[...skills, ...skills].map((skill, i) => <span key={i} className="px-6">{skill}</span>)}
          </div>
        ))}
      </div>

      <Feature title="Find your next big opportunity." text="Find online and offline hackathons filtered by date, mode, and tags. Never miss an opportunity." to="/hackathons" action="Browse hackathons">
        <UpcomingHackathons />
      </Feature>
      <Feature title="Great ideas need great teams." text="Create a team, define what roles you need, and send or receive join requests instantly." to="/teams" action="Explore teams">
        <Roster />
      </Feature>
      <Feature title="Meet your perfect collaborators." text="Our algorithm scores teammates by skill overlap, complementary roles, and college proximity." to={start} action="Get matched">
        <MatchDemo />
      </Feature>

      <ul className="reveal mx-auto grid max-w-6xl gap-8 border-y border-white/10 px-4 py-12 sm:grid-cols-3">
        {[['100%', 'Free to use'], ['Skill-based', 'Smart matching'], ['Open', 'Source & community']].map(([big, small]) => (
          <li key={big}>
            <p className="text-4xl font-extrabold text-cyan-300">{big}</p>
            <p className="mt-1 text-white/70">{small}</p>
          </li>
        ))}
      </ul>

      <section className="relative isolate px-4 py-32 text-center">
        <div aria-hidden="true" className="cta-glow absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute inset-0 -z-10 flex items-center opacity-30">
          <SkillNetwork center="" />
        </div>
        <h2 className="reveal text-4xl font-extrabold sm:text-6xl">Ready to find your team?</h2>
        <p className="mb-8 mt-4 text-lg text-white/70">Join a community of student builders on HackTeam.</p>
        <Link to={start} className={primary}>{isAuthenticated ? 'See your matches' : 'Create Free Account'}</Link>
      </section>
    </div>
  );
}