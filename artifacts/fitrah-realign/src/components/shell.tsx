import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { SUPPORT_NOTE } from '@/data/replies';
import { Sprig } from '@/components/botanicals';

const NAV = [
  { href: '/', label: 'Today' },
  { href: '/garden', label: 'Heart Garden' },
  { href: '/info', label: 'About & privacy' },
];

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  return (
    <div className="min-h-[100dvh] w-full flex justify-center">
      <div className="w-full max-w-[560px] px-5 sm:px-8 pt-[max(1.5rem,env(safe-area-inset-top))] pb-36 flex flex-col">
        <header className="flex flex-col items-center text-center pt-2 pb-6">
          <Link href="/" data-testid="link-home" className="flex flex-col items-center">
            <Sprig className="w-20 h-7 mb-1" />
            <span className="font-display text-[1.9rem] leading-tight tracking-tight text-foreground">Fitrah Realign</span>
            <span className="text-[0.82rem] tracking-[0.18em] uppercase text-quiet mt-1">by Realign with Rizwi</span>
          </Link>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-14 text-center text-[0.95rem] text-quiet leading-relaxed px-4" data-testid="text-support-note">
          {SUPPORT_NOTE}
        </footer>
      </div>
      <nav className="fixed bottom-0 inset-x-0 z-40 flex justify-center pb-[max(0.8rem,env(safe-area-inset-bottom))] pointer-events-none">
        <div className="pointer-events-auto flex gap-1 p-1.5 rounded-full bg-card/90 backdrop-blur-md border border-card-border shadow-[0_14px_40px_-20px_hsl(340_30%_20%/0.5)]">
          {NAV.map((n) => {
            const active = n.href === '/' ? loc === '/' : loc.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.href.replace('/', '') || 'today'}`}
                className={`px-4 py-2.5 rounded-full text-[0.95rem] transition-colors duration-500 ${
                  active ? 'bg-primary text-primary-foreground' : 'text-foreground/75 hover:text-foreground'
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
