import { useCallback, useEffect, useState } from 'react';
import { reasonLabel, struggleLabel, type FeelingId, type ReasonId, type StruggleId } from '@/data/replies';

export interface Profile {
  name?: string;
  hasCompletedOnboarding: boolean;
  lastVisitIso: string | null;
}
export interface GardenEntry {
  id: string;
  createdAtIso: string;
  feeling: FeelingId;
  notPrayingToday?: boolean;
  struggleId?: StruggleId;
  reasonId?: ReasonId;
  replyText?: string;
  reflection?: string;
  bloomedAtIso?: string;
}

const PK = 'fitrah_realign_profile';
const GK = 'fitrah_realign_garden';
const EVT = 'fitrah-store';

function read<T>(k: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage full or blocked */
  }
  window.dispatchEvent(new Event(EVT));
}

export const defaultProfile: Profile = { hasCompletedOnboarding: false, lastVisitIso: null };
export const getProfile = () => ({ ...defaultProfile, ...read<Partial<Profile>>(PK, {}) });
export const saveProfile = (p: Profile) => write(PK, p);
export const getGarden = () => read<GardenEntry[]>(GK, []);

export function isFlower(e: GardenEntry) {
  return !!e.reflection && e.reflection.trim().length > 0;
}

function useSynced<T>(getter: () => T) {
  const [v, setV] = useState<T>(getter);
  useEffect(() => {
    const on = () => setV(getter());
    window.addEventListener(EVT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVT, on);
      window.removeEventListener('storage', on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}

export function useProfile() {
  const profile = useSynced(getProfile);
  const update = useCallback((patch: Partial<Profile>) => saveProfile({ ...getProfile(), ...patch }), []);
  return { profile, update };
}

export function useGarden() {
  const garden = useSynced(getGarden);
  const add = useCallback((e: Omit<GardenEntry, 'id' | 'createdAtIso'>) => {
    const entry: GardenEntry = {
      ...e,
      reflection: e.reflection?.trim() || undefined,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      createdAtIso: new Date().toISOString(),
    };
    write(GK, [...getGarden(), entry]);
    return entry;
  }, []);
  const setReflection = useCallback((id: string, text: string) => {
    const t = text.trim();
    write(
      GK,
      getGarden().map((e) => {
        if (e.id !== id) return e;
        const wasBud = !isFlower(e);
        return {
          ...e,
          reflection: t || undefined,
          bloomedAtIso: wasBud && t ? new Date().toISOString() : e.bloomedAtIso,
        };
      }),
    );
  }, []);
  return { garden, add, setReflection };
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function daysBetween(aIso: string, b: Date) {
  const a = new Date(aIso);
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((db - da) / 86400000);
}

export function downloadReflections() {
  const g = [...getGarden()].sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
  const name = getProfile().name;
  const lines: string[] = [
    'FITRAH REALIGN — My Heart Garden',
    'by Realign with Rizwi',
    name ? `For ${name}` : '',
    `Saved ${formatDate(new Date().toISOString())}`,
    '',
    '========================================',
    '',
  ];
  if (!g.length) lines.push('Nothing planted yet.');
  for (const e of g) {
    lines.push(formatDate(e.createdAtIso));
    lines.push(`Feeling: ${e.feeling}`);
    if (e.notPrayingToday) lines.push('Not able to pray that day');
    if (e.struggleId) lines.push(`What was hard: ${struggleLabel(e.struggleId, e.notPrayingToday)}`);
    if (e.reasonId) lines.push(`Why: ${reasonLabel(e.struggleId, e.reasonId)}`);
    if (e.replyText) lines.push('', 'The reply:', e.replyText);
    lines.push('', 'My words:', e.reflection ? e.reflection : '(carried quietly, nothing written)');
    lines.push('', '----------------------------------------', '');
  }
  const blob = new Blob([lines.filter((l, i) => l !== '' || i > 3).join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitrah-realign-reflections-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
