import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAFETY_CONFIG } from "@/data/safetyConfig";

export function SupportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-card-border bg-card max-w-md girih">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">You are not alone</DialogTitle>
          <DialogDescription className="text-foreground/85 text-base leading-relaxed pt-2" data-testid="text-heavy-message">
            {SAFETY_CONFIG.heavyMessage}
          </DialogDescription>
        </DialogHeader>
        <div className="pt-2">
          <a
            href={SAFETY_CONFIG.discoveryCallUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-discovery-call"
            className="flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-3 text-sm font-medium transition hover:opacity-90"
          >
            {SAFETY_CONFIG.discoveryCallLabel}
            <ExternalLink className="h-4 w-4" />
          </a>
          <p className="mt-2 text-center text-xs text-muted-foreground">{SAFETY_CONFIG.discoveryCallSubtext}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grain min-h-[100dvh] flex flex-col">
      <header className="relative z-20 mx-auto w-full max-w-5xl px-5 pt-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-primary transition-transform duration-700 group-hover:rotate-45">
            <path d="M12 2 14.5 9.5 22 12 14.5 14.5 12 22 9.5 14.5 2 12 9.5 9.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span className="font-display text-lg">Fitrah Realign</span>
        </Link>
      </header>
      <main className="relative z-10 flex-1">{children}</main>
      <footer className="relative z-20 mx-auto w-full max-w-5xl px-5 py-6 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-sm text-muted-foreground">
        <span data-testid="text-footer">{SAFETY_CONFIG.footerText}</span>
        <button
          onClick={() => setOpen(true)}
          data-testid="button-need-support"
          className="underline underline-offset-4 decoration-accent-foreground/40 hover:text-foreground transition"
        >
          {SAFETY_CONFIG.needSupportLabel}
        </button>
      </footer>
      <SupportDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
