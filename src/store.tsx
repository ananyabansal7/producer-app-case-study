// App state: the producer's simulated actions (FlowState) plus list filters.
// Kept in sessionStorage so a reload or deep link keeps the walk-through in place.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { derive, emptyFlow, type Derived, type FlowState } from './logic/views';

export interface LeadFilter { chip: string; stage: string; bt: string; st: string; src: string }
export interface QuoteFilter { chip: string; bt: string; st: string; src: string }
export interface RenFilter { chip: string; bt: string; st: string; sort: string }

export interface UiState {
  fl: LeadFilter;
  fq: QuoteFilter;
  fr: RenFilter;
  more: boolean;
  limit: number;
}

const emptyUi = (): UiState => ({
  fl: { chip: 'all', stage: 'new', bt: 'All types', st: 'All states', src: 'All sources' },
  fq: { chip: 'open', bt: 'All types', st: 'All states', src: 'All sources' },
  fr: { chip: 'all', bt: 'All types', st: 'All states', sort: 'soon' },
  more: false,
  limit: 20,
});

type FlowKey = keyof FlowState;
type FlowVal<K extends FlowKey> = FlowState[K][string];

interface Store {
  s: FlowState;
  ui: UiState;
  d: Derived;
  put: <K extends FlowKey>(key: K, id: string, val?: FlowVal<K>) => void;
  unset: (key: FlowKey, id: string) => void;
  setUi: (patch: Partial<UiState>) => void;
  setF: <K extends 'fl' | 'fq' | 'fr'>(key: K, field: keyof UiState[K], val: string) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);
const KEY = 'renegade-proto-v1';

function load(): FlowState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return { ...emptyFlow(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return emptyFlow();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<FlowState>(load);
  const [ui, setUiState] = useState<UiState>(emptyUi);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [s]);

  // put(key, id, val): same semantics as the original prototype (val defaults to true).
  const put = useCallback(<K extends FlowKey>(key: K, id: string, val?: FlowVal<K>) => {
    setS((prev) => ({ ...prev, [key]: { ...prev[key], [id]: val === undefined ? true : val } }));
  }, []);
  const unset = useCallback((key: FlowKey, id: string) => {
    setS((prev) => { const o = { ...prev[key] } as Record<string, unknown>; delete o[id]; return { ...prev, [key]: o }; });
  }, []);
  const setUi = useCallback((patch: Partial<UiState>) => setUiState((u) => ({ ...u, ...patch })), []);
  const setF = useCallback(<K extends 'fl' | 'fq' | 'fr'>(key: K, field: keyof UiState[K], val: string) => {
    setUiState((u) => ({ ...u, [key]: { ...u[key], [field]: val }, limit: 20 }));
  }, []);
  const reset = useCallback(() => { setS(emptyFlow()); setUiState(emptyUi()); }, []);

  const d = useMemo(() => derive(s), [s]);
  const value = useMemo(() => ({ s, ui, d, put, unset, setUi, setF, reset }), [s, ui, d, put, unset, setUi, setF, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
