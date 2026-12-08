import { useEffect, useState, type ReactNode } from 'react';
import { Download } from 'lucide-react';
import { SUPPORT_NOTE, WHY_I_MADE_THIS } from '@/data/replies';
import { downloadReflections, useProfile } from '@/lib/store';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

function Section({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section className="paper p-6 mb-5" data-testid={`section-${id}`}>
      <h2 className="font-display text-[1.45rem] mb-3">{title}</h2>
      {children}
    </section>
  );
}

export default function InfoPage() {
  const { profile, update } = useProfile();
  const [name, setName] = useState(profile.name ?? '');
  const [saved, setSaved] = useState(false);
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  const saveName = (v: string) => {
    update({ name: v.trim() || undefined });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div>
      <Section title="Your privacy" id="privacy">
        <ul className="space-y-2.5 text-[1.05rem] leading-relaxed">
          <li>Everything you write stays on this device only.</li>
          <li>Nothing is ever sent to a server. There are no accounts, no tracking, and no ads.</li>
          <li>If you clear your browser data, your garden and reflections will be erased. Download them first if you would like to keep a copy.</li>
        </ul>
        <button className="btn-soft mt-5" onClick={downloadReflections} data-testid="button-download-info">
          <Download className="w-4 h-4" /> Download my reflections
        </button>
      </Section>

      <Section title="Keep it on your home screen" id="install">
        {installEvt && (
          <button
            className="btn-primary mb-5"
            data-testid="button-install"
            onClick={async () => {
              await installEvt.prompt();
              await installEvt.userChoice;
              setInstallEvt(null);
            }}
          >
            Add Fitrah Realign to my phone
          </button>
        )}
        <h3 className="font-display text-[1.15rem] mb-2">iPhone (Safari)</h3>
        <ol className="list-decimal pl-5 space-y-1.5 mb-5 text-[1.03rem]">
          <li>Open this page in Safari.</li>
          <li>Tap the Share button (the square with an arrow).</li>
          <li>Scroll down and tap "Add to Home Screen".</li>
          <li>Tap "Add". It will open like an app, even offline.</li>
        </ol>
        <h3 className="font-display text-[1.15rem] mb-2">Android (Chrome)</h3>
        <ol className="list-decimal pl-5 space-y-1.5 text-[1.03rem]">
          <li>Open this page in Chrome.</li>
          <li>Tap the three dots in the top corner.</li>
          <li>Tap "Add to Home screen" or "Install app".</li>
          <li>Tap "Add" or "Install".</li>
        </ol>
      </Section>

      <Section title="Why I made this" id="why">
        {WHY_I_MADE_THIS.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="font-display text-[1.12rem] leading-relaxed mb-3 last:mb-0">{p}</p>
        ))}
      </Section>

      <Section title="Your name" id="name">
        <p className="text-quiet mb-3">Optional. Change it or leave it empty anytime.</p>
        <input className="field mb-3" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" data-testid="input-edit-name" />
        <div className="flex gap-3">
          <button className="btn-primary" onClick={() => saveName(name)} data-testid="button-save-name">{saved ? 'Saved' : 'Save'}</button>
          <button className="btn-soft" onClick={() => { setName(''); saveName(''); }} data-testid="button-remove-name">Remove</button>
        </div>
      </Section>

      <p className="text-center font-display italic text-[1.08rem] text-primary/90 px-4 mt-8">{SUPPORT_NOTE}</p>
    </div>
  );
}
