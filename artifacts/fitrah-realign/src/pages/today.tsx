import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import {
  FEELINGS,
  STRUGGLES,
  WELCOME_BACK,
  WELCOME_FIRST_VISIT,
  WELCOME_RETURN,
  WHY_I_MADE_THIS,
  WRITE_PROMPT,
  getReply,
  getStruggle,
  type FeelingId,
  type ReasonId,
  type StruggleId,
} from '@/data/replies';
import { daysBetween, formatDate, getGarden, getProfile, isFlower, useGarden, useProfile } from '@/lib/store';
import { Plant } from '@/components/botanicals';

type Step = 'onboard' | 'feeling' | 'positive' | 'struggle' | 'reason' | 'reply' | 'write' | 'done';

const ease = [0.22, 1, 0.36, 1] as const;

function Panel({ children, k }: { children: ReactNode; k: string }) {
  return (
    <motion.section
      key={k}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.7, ease }}
    >
      {children}
    </motion.section>
  );
}

function Question({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-[1.75rem] leading-snug mb-6 text-foreground">{children}</h2>;
}

function Back({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} data-testid="button-back" className="inline-flex items-center gap-1.5 text-quiet mb-5 text-[1rem] hover:text-foreground transition-colors">
      <ArrowLeft className="w-4 h-4" /> Back
    </button>
  );
}

export default function TodayPage() {
  const { update } = useProfile();
  const { add } = useGarden();

  // Snapshot of the profile as it was when she arrived.
  const [arrival] = useState(() => {
    const p = getProfile();
    const gap = p.lastVisitIso ? daysBetween(p.lastVisitIso, new Date()) > 3 : false;
    return { first: !p.hasCompletedOnboarding, name: p.name, gap };
  });

  useEffect(() => {
    if (!arrival.first) update({ lastVisitIso: new Date().toISOString() });
  }, [arrival.first, update]);

  const [step, setStep] = useState<Step>(arrival.first ? 'onboard' : 'feeling');
  const [history, setHistory] = useState<Step[]>([]);
  const [nameInput, setNameInput] = useState('');
  const [feeling, setFeeling] = useState<FeelingId | null>(null);
  const [notPraying, setNotPraying] = useState(false);
  const [struggleId, setStruggleId] = useState<StruggleId | null>(null);
  const [reasonId, setReasonId] = useState<ReasonId | null>(null);
  const [text, setText] = useState('');
  const [planted, setPlanted] = useState<{ flower: boolean; feeling: FeelingId } | null>(null);

  const go = (s: Step) => {
    setHistory((h) => [...h, step]);
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const back = () => {
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) setStep(prev);
      return h.slice(0, -1);
    });
  };

  const reply = struggleId && reasonId ? getReply(struggleId, reasonId, notPraying) : '';
  const struggle = getStruggle(struggleId ?? undefined);

  const echo = useMemo(() => {
    if (!struggleId) return null;
    const written = getGarden().filter((e) => e.struggleId === struggleId && isFlower(e));
    const exact = written.filter((e) => e.reasonId === reasonId);
    const pool = exact.length ? exact : written;
    return pool.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso))[0] ?? null;
  }, [struggleId, reasonId]);

  const beginFromOnboarding = () => {
    update({ name: nameInput.trim() || undefined, hasCompletedOnboarding: true, lastVisitIso: new Date().toISOString() });
    go('feeling');
  };

  const plant = (reflection?: string) => {
    if (!feeling) return;
    const positive = feeling === 'Peaceful' || feeling === 'Grateful';
    add({
      feeling,
      ...(positive
        ? {}
        : { notPrayingToday: notPraying || undefined, struggleId: struggleId ?? undefined, reasonId: reasonId ?? undefined, replyText: reply || undefined }),
      reflection,
    });
    setPlanted({ flower: !!reflection?.trim(), feeling });
    setHistory([]);
    setStep('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restart = () => {
    setFeeling(null);
    setNotPraying(false);
    setStruggleId(null);
    setReasonId(null);
    setText('');
    setPlanted(null);
    setHistory([]);
    setStep('feeling');
  };

  const greeting = arrival.first ? null : (
    <div className="text-center mb-9" data-testid="text-greeting">
      {arrival.gap && <p className="font-display italic text-[1.2rem] text-primary mb-1">{WELCOME_BACK}</p>}
      <p className="font-display text-[1.35rem]">
        {WELCOME_RETURN}
        {arrival.name ? <span className="block text-quiet text-[1.05rem] mt-1">It's good to see you, {arrival.name}.</span> : null}
      </p>
    </div>
  );

  return (
    <div>
      {step === 'feeling' && greeting}
      <AnimatePresence mode="wait">
        {step === 'onboard' && (
          <Panel k="onboard">
            <p className="font-display text-[1.6rem] leading-snug mb-8" data-testid="text-welcome">{WELCOME_FIRST_VISIT}</p>
            <div className="paper p-6 mb-6">
              <p className="text-[0.82rem] uppercase tracking-[0.18em] text-quiet mb-3">Why I made this</p>
              {WHY_I_MADE_THIS.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className="font-display text-[1.12rem] leading-relaxed mb-3 last:mb-0" data-testid={`text-why-${i}`}>{p}</p>
              ))}
            </div>
            <label className="block mb-2 text-[1.05rem]" htmlFor="name">What may I call you? <span className="text-quiet">(optional)</span></label>
            <input
              id="name"
              className="field mb-6"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your first name"
              autoComplete="given-name"
              data-testid="input-name"
            />
            <button className="btn-primary" onClick={beginFromOnboarding} data-testid="button-begin">Begin today's check-in</button>
          </Panel>
        )}

        {step === 'feeling' && (
          <Panel k="feeling">
            <Question>How is your heart today?</Question>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FEELINGS.map((f, i) => (
                <motion.button
                  key={f}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i, duration: 0.6, ease }}
                  className="choice"
                  data-testid={`button-feeling-${f.toLowerCase()}`}
                  onClick={() => {
                    setFeeling(f);
                    setStruggleId(null);
                    setReasonId(null);
                    setText('');
                    go(f === 'Peaceful' || f === 'Grateful' ? 'positive' : 'struggle');
                  }}
                >
                  {f}
                </motion.button>
              ))}
            </div>
          </Panel>
        )}

        {step === 'positive' && feeling && (
          <Panel k="positive">
            <Back onClick={back} />
            <Question>What helped you feel this way?</Question>
            <textarea className="journal mb-5" value={text} onChange={(e) => setText(e.target.value)} placeholder="A word, a moment, a person..." data-testid="input-positive-reflection" />
            <div className="flex flex-col gap-3">
              <button className="btn-primary" disabled={!text.trim()} onClick={() => plant(text)} data-testid="button-save-reflection">Plant this in my garden</button>
              <button className="btn-soft" onClick={() => plant()} data-testid="button-save-moment">Just save this moment</button>
            </div>
          </Panel>
        )}

        {step === 'struggle' && (
          <Panel k="struggle">
            <Back onClick={back} />
            <button
              role="switch"
              aria-checked={notPraying}
              onClick={() => setNotPraying((v) => !v)}
              data-testid="toggle-not-praying"
              className="w-full flex items-center justify-between gap-4 paper px-5 py-4 mb-8 text-left"
            >
              <span className="text-[1.05rem]">I'm not able to pray today</span>
              <span className={`relative w-12 h-7 rounded-full transition-colors duration-500 shrink-0 ${notPraying ? 'bg-primary' : 'bg-muted'}`}>
                <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-card shadow transition-transform duration-500 ${notPraying ? 'translate-x-5' : ''}`} />
              </span>
            </button>
            <Question>What's hard right now?</Question>
            <div className="flex flex-col gap-3">
              {STRUGGLES.map((s) => (
                <button key={s.id} className="choice" data-testid={`button-struggle-${s.id}`} onClick={() => { setStruggleId(s.id); setReasonId(null); go('reason'); }}>
                  {notPraying ? s.labelNotPraying : s.label}
                </button>
              ))}
            </div>
          </Panel>
        )}

        {step === 'reason' && struggle && (
          <Panel k="reason">
            <Back onClick={back} />
            <p className="text-quiet mb-1">{notPraying ? struggle.labelNotPraying : struggle.label}</p>
            <Question>Why?</Question>
            <div className="flex flex-col gap-3">
              {struggle.reasons.map((r) => (
                <button key={r.id} className="choice" data-testid={`button-reason-${r.id}`} onClick={() => { setReasonId(r.id); setText(''); go('reply'); }}>
                  {r.label}
                </button>
              ))}
            </div>
          </Panel>
        )}

        {step === 'reply' && reply && (
          <Panel k="reply">
            <Back onClick={back} />
            <div className="relative paper p-7 mb-8 overflow-hidden">
              <div className="absolute -right-6 -top-4 opacity-25 pointer-events-none"><Plant feeling={feeling ?? 'Unsure'} bloomed seed={3} size={90} /></div>
              <p className="font-display text-[1.28rem] leading-[1.75] relative whitespace-pre-line" data-testid="text-reply">{reply}</p>
            </div>
            {echo && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1.2 }} className="mb-8 border-l-2 border-accent pl-5" data-testid="section-memory-echo">
                <p className="font-display italic text-[1.1rem] text-primary">Last time, you wrote this.</p>
                <p className="text-[0.9rem] text-quiet mb-2">{formatDate(echo.createdAtIso)}</p>
                <p className="font-display text-[1.15rem] leading-relaxed whitespace-pre-line" data-testid="text-memory-echo">{echo.reflection}</p>
              </motion.div>
            )}
            <div className="flex flex-col gap-3">
              <button className="btn-primary" onClick={() => plant()} data-testid="button-carry">I'll carry this with me</button>
              <button className="btn-soft" onClick={() => go('write')} data-testid="button-want-write">I want to write something</button>
            </div>
          </Panel>
        )}

        {step === 'write' && (
          <Panel k="write">
            <Back onClick={back} />
            <Question>{WRITE_PROMPT}</Question>
            <textarea autoFocus className="journal mb-5" value={text} onChange={(e) => setText(e.target.value)} data-testid="input-reflection" />
            <button className="btn-primary" disabled={!text.trim()} onClick={() => plant(text)} data-testid="button-plant-flower">Plant this in my garden</button>
          </Panel>
        )}

        {step === 'done' && planted && (
          <Panel k="done">
            <div className="flex flex-col items-center text-center pt-4">
              <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.2, ease }}>
                <Plant feeling={planted.feeling} bloomed={planted.flower} seed={5} size={120} animateBloom />
              </motion.div>
              <p className="font-display text-[1.6rem] mt-4 mb-2" data-testid="text-confirmation">
                {planted.flower ? 'Your words are planted.' : 'A bud, safely kept.'}
              </p>
              <p className="text-quiet text-[1.05rem] mb-8 max-w-sm">
                {planted.flower ? 'They will be here whenever you need them.' : 'It will wait for you, and bloom whenever you choose to write.'}
              </p>
              <Link href="/garden" className="btn-primary mb-3" data-testid="link-visit-garden">Visit my Heart Garden</Link>
              <button className="text-quiet underline underline-offset-4 mt-2" onClick={restart} data-testid="button-restart">Check in again</button>
            </div>
          </Panel>
        )}
      </AnimatePresence>
    </div>
  );
}
