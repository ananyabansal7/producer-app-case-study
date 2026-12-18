// Data-pack rows replayed as of DATA.T (30 Nov 2026). Loaded at build time.
import raw from '../../data/leads-quotes-renewals.json';
import evRaw from '../../data/appetite-evidence.json';

export type MarketId = string; // 'M01'..'M15'

export interface Lead {
  id: string;
  co: string;
  ct: string;
  bt: string;
  st: string;
  rev: number;
  emp: number;
  yrs: number;
  cl: number;
  src: string;
  intake: number;
  pr: string;
  date: string;
}

export type SubStatus = 'quoted' | 'declined' | 'wait' | 'none';

export interface Sub {
  m: MarketId;
  sd: string;
  el: number;
  s: SubStatus;
  p: number | null;
  d: number | null;
}

export interface Quote extends Lead {
  subs: Sub[];
  stage: 'open' | 'lost' | 'bound';
  lr: string;
  fel: number;
  isNew?: boolean;
}

export interface Renewal {
  id: string;
  co: string;
  ct: string;
  bt: string;
  st: string;
  lob: string;
  car: string;
  pr: string;
  prem: number;
  inc: number;
  yrs: number;
  pol: number;
  cl: number;
  rd: string;
  dtr: number;
  ct2: boolean;
  fc: number | null;
  isNew?: boolean;
  polno?: string;
}

export interface Evidence {
  m: MarketId;
  type: string;
  frm: string;
  date: string;
  x: string;
}

interface RawData {
  T: string;
  leads: Lead[];
  quotes: Quote[];
  ren: Renewal[];
  mn: Record<MarketId, string>;
  qr: Record<MarketId, Record<string, [number, number]>>;
}

const r = raw as unknown as RawData;

export const DATA = {
  T: r.T,
  leads: r.leads,
  quotes: r.quotes,
  ren: r.ren,
  mn: r.mn,
  qr: r.qr,
  ev: evRaw as unknown as Record<string, Evidence>,
};

const uniq = (xs: string[]) => Array.from(new Set(xs)).sort();
export const BUSINESS_TYPES = uniq([...DATA.leads, ...DATA.quotes, ...DATA.ren].map((x) => x.bt));
export const STATES = uniq([...DATA.leads, ...DATA.quotes, ...DATA.ren].map((x) => x.st));
export const SOURCES = uniq([...DATA.leads, ...DATA.quotes].map((x) => x.src));
