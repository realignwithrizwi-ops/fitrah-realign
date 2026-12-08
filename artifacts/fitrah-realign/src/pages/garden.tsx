import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { Link } from 'wouter';
import { Plant } from '@/components/botanicals';
import { WRITE_PROMPT, reasonLabel, struggleLabel } from '@/data/replies';
import { downloadReflections, formatDate, isFlower, useGarden, type GardenEntry } from '@/lib/store';

function seedOf(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export default function GardenPage() {
  const { garden, setReflection } = useGarden();
  const [openId, setOpenId] = useState<string | null>(null);
  const [justBloomed, setJustBloomed] = useState<string | null>(null);
  const open = garden.find((e) => e.id === openId) ?? null;
  const sorted = [...garden].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="font-display text-[2rem] leading-tight">Your Heart Garden</h1>
        <p className="text-quiet text-[1.05rem] mt-2">Nothing here wilts. Everything you plant stays.</p>
      </div>

      {sorted.length === 0 ? (
        <div className="paper p-8 text-center flex flex-col items-center" data-testid="state-empty-garden">
          <div className="opacity-70"><Plant feeling="Peaceful" bloomed={false} seed={2} size={80} /></div>
          <p className="font-display text-[1.35rem] mt-3 mb-2">The soil is ready.</p>
          <p className="text-quiet mb-6">When you check in, a bud or a flower will grow here, quietly, just for you.</p>
          <Link href="/" className="btn-primary" data-testid="link-start-checkin">Begin today's check-in</Link>
        </div>
      ) : (
        <>
          <div className="relative rounded-[2rem] px-3 pt-6 pb-4 overflow-hidden"
            style={{ background: 'linear-gradient(180deg, hsl(36 70% 90% / .7), hsl(88 22% 80% / .55))' }}>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-1 gap-y-2 items-end">
              {sorted.map((e, i) => (
                <motion.button
                  key={e.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 12) * 0.05, duration: 0.8 }}
                  onClick={() => setOpenId(e.id)}
                  className="flex flex-col items-center rounded-2xl pt-2 hover:bg-card/50 transition-colors"
                  aria-label={`${isFlower(e) ? 'Flower' : 'Bud'}: ${e.feeling}, ${formatDate(e.createdAtIso)}`}
                  data-testid={`button-plant-${e.id}`}
                >
                  <Plant feeling={e.feeling} bloomed={isFlower(e)} seed={seedOf(e.id)} size={64} animateBloom={justBloomed === e.id} />
                  <span className="text-[0.78rem] text-quiet mt-1">{e.feeling}</span>
                </motion.button>
              ))}
            </div>
            <div className="h-3 mt-2 rounded-full" style={{ background: 'hsl(30 30% 55% / .25)' }} />
          </div>
          <p className="text-center text-quiet text-[0.95rem] mt-4">Tap a bud or flower to open it.</p>
        </>
      )}

      <button className="btn-soft mt-8" onClick={downloadReflections} data-testid="button-download">
        <Download className="w-4 h-4" /> Download my reflections
      </button>

      <AnimatePresence>
        {open && (
          <EntrySheet
            key={open.id}
            entry={open}
            onClose={() => setOpenId(null)}
            onSave={(t) => {
              if (!isFlower(open) && t.trim()) setJustBloomed(open.id);
              setReflection(open.id, t);
            }}
            bloomNow={justBloomed === open.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function EntrySheet({ entry, onClose, onSave, bloomNow }: { entry: GardenEntry; onClose: () => void; onSave: (t: string) => void; bloomNow: boolean }) {
  const flower = isFlower(entry);
  const [editing, setEditing] = useState(!flower);
  const [text, setText] = useState(entry.reflection ?? '');

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[hsl(340_30%_15%/0.35)] backdrop-blur-[2px]" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[560px] max-h-[90dvh] overflow-y-auto bg-card rounded-t-[2rem] sm:rounded-[2rem] px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] border border-card-border"
        data-testid="sheet-entry"
      >
        <button onClick={onClose} className="absolute right-4 top-4 p-2 rounded-full text-quiet hover:bg-muted" aria-label="Close" data-testid="button-close-sheet">
          <X className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center text-center">
          <Plant feeling={entry.feeling} bloomed={flower} seed={seedOf(entry.id)} size={84} animateBloom={bloomNow} />
          <p className="text-quiet text-[0.95rem] mt-2" data-testid="text-entry-date">{formatDate(entry.createdAtIso)}</p>
          <p className="font-display text-[1.5rem]" data-testid="text-entry-feeling">{entry.feeling}</p>
          {entry.struggleId && (
            <p className="text-[1rem] text-quiet mt-1" data-testid="text-entry-struggle">
              {struggleLabel(entry.struggleId, entry.notPrayingToday)}
              {entry.reasonId ? ` · ${reasonLabel(entry.struggleId, entry.reasonId)}` : ''}
            </p>
          )}
        </div>

        {entry.replyText && (
          <div className="mt-6 rounded-2xl bg-muted/60 p-5">
            <p className="text-[0.8rem] uppercase tracking-[0.16em] text-quiet mb-2">The reply you received</p>
            <p className="font-display text-[1.1rem] leading-relaxed" data-testid="text-entry-reply">{entry.replyText}</p>
          </div>
        )}

        <div className="mt-6">
          {editing ? (
            <>
              <p className="font-display text-[1.25rem] mb-3">{WRITE_PROMPT}</p>
              <textarea className="journal mb-4" value={text} onChange={(e) => setText(e.target.value)} data-testid="input-entry-reflection" />
              <button
                className="btn-primary"
                disabled={!flower && !text.trim()}
                onClick={() => { onSave(text); setEditing(false); }}
                data-testid="button-save-entry"
              >
                {flower ? 'Save my words' : 'Let it bloom'}
              </button>
              {flower && <button className="w-full text-quiet mt-3" onClick={() => { setText(entry.reflection ?? ''); setEditing(false); }} data-testid="button-cancel-edit">Cancel</button>}
            </>
          ) : (
            <>
              <p className="text-[0.8rem] uppercase tracking-[0.16em] text-quiet mb-2">Your words</p>
              <p className="font-display text-[1.2rem] leading-[1.75] whitespace-pre-line" data-testid="text-entry-reflection">{entry.reflection}</p>
              <button className="btn-soft mt-5" onClick={() => setEditing(true)} data-testid="button-edit-entry">Add to or edit my words</button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
