// App state: the producer's simulated actions (FlowState), list filters, plus
// confirmation dialogs and success messages. Flow state is kept in sessionStorage so a
// reload or deep link keeps the walk-through (and anything typed) in place.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { derive, emptyFlow, type Derived, type FlowState } from './logic/views';

export interface LeadFilter { chip: string; stage: string; bt: string; st: string; q: string }
export interface QuoteFilter { chip: string; bt: string; st: string; q: string }
export interface RenFilter { chip: string; bt: string; st: string; sort: string; q: string }

export interface UiState {
  fl: LeadFilter;
  fq: QuoteFilter;
  fr: RenFilter;
  limit: number;
}

const emptyUi = (): UiState => ({
  fl: { chip: 'all', stage: 'allst', bt: 'All types', st: 'All states', q: '' },
  fq: { chip: 'open', bt: 'All types', st: 'All states', q: '' },
  fr: { chip: 'att', bt: 'All types', st: 'All states', sort: 'soon', q: '' },
  limit: 20,
});

export interface ConfirmReq { title: string; body?: ReactNode; yes: string; no?: string; onYes: () => void }
export interface Toast { msg: string; undo?: () => void; id: number }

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
  confirm: (c: ConfirmReq) => void;
  confirmReq: ConfirmReq | null;
  closeConfirm: () => void;
  toast: (msg: string, undo?: () => void) => void;
  toastMsg: Toast | null;
  closeToast: () => void;
}

const Ctx = createContext<Store | null>(null);
const KEY = 'renegade-proto-v2';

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
  const [confirmReq, setConfirm] = useState<ConfirmReq | null>(null);
  const [toastMsg, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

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
  const closeToast = useCallback(() => { window.clearTimeout(timer.current); setToast(null); }, []);
  const toast = useCallback((msg: string, undo?: () => void) => {
    window.clearTimeout(timer.current);
    setToast({ msg, undo, id: Date.now() });
    // Long enough to read and reach the Undo button comfortably.
    timer.current = window.setTimeout(() => setToast(null), 9000);
  }, []);
  const confirm = useCallback((c: ConfirmReq) => setConfirm(c), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const d = useMemo(() => derive(s), [s]);
  const value = useMemo(
    () => ({ s, ui, d, put, unset, setUi, setF, reset, confirm, confirmReq, closeConfirm, toast, toastMsg, closeToast }),
    [s, ui, d, put, unset, setUi, setF, reset, confirm, confirmReq, closeConfirm, toast, toastMsg, closeToast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
