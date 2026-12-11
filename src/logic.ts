// Formulas and helpers ported from the prototype.
import { SCH, VCATS, type IconName, type Vehicle } from './data/catalog';

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const num = (n: number) => Math.round(n).toLocaleString('en-IN');

export const shortDate = (d = new Date()) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
export const longDate = (d = new Date()) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const etaDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};
export const newId = (prefix: string) => prefix + '-' + Math.floor(1000 + Math.random() * 9000) + Date.now().toString(36).slice(-2).toUpperCase();

export const vIcon = (v: Pick<Vehicle, 'cat'>): IconName => (VCATS.find((c) => c[0] === v.cat) ?? ['', 'car'])[1];
export const isCommercial = (v: Vehicle) => !!v.use && v.use !== 'Private';

const hashN = (s: string) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
const KIND: Record<string, string> = {
  'Two-wheeler': '2w', 'EV car': 'ev', 'Auto rickshaw': 'auto', '3W cargo loader': 'auto', 'E-rickshaw / Toto': 'toto',
  'Pickup / daala': 'cv', 'Mini truck': 'cv', Truck: 'cv', Bus: 'cv',
};
export const vKind = (v: Vehicle) => KIND[v.cat] ?? 'car';

export type SchedItem = { n: string; km: number; mo: number; c: number; due: number; unit: 'km' | 'mo'; st: 'Overdue' | 'Due soon' | 'OK' };

/** Service schedule for a vehicle. The "last done" point is simulated from the registration, as in the prototype. */
export function schedule(v: Vehicle): SchedItem[] {
  return SCH[vKind(v)].map(([n, km, mo, c]) => {
    const h = hashN(v.reg + n);
    const every = km || mo;
    const due = every - (h % Math.round(every * 1.2));
    const lim = every * 0.15;
    return { n, km, mo, c, due, unit: km ? 'km' : 'mo', st: due < 0 ? 'Overdue' : due < lim ? 'Due soon' : 'OK' };
  });
}
export const health = (v: Vehicle) => {
  const s = schedule(v);
  return Math.max(35, 100 - s.filter((x) => x.st === 'Overdue').length * 14 - s.filter((x) => x.st === 'Due soon').length * 5);
};
export const dueText = (x: SchedItem) =>
  x.unit === 'km'
    ? x.due < 0 ? num(-x.due) + ' km overdue' : 'in ' + num(x.due) + ' km'
    : x.due < 0 ? -x.due + ' months overdue' : 'in ' + x.due + ' months';

/** Garage estimate for a service request: the job, items not yet OK, and labour. */
export const estimateFor = (v: Vehicle, task: string): [string, number][] => {
  const s = schedule(v).filter((x) => x.st !== 'OK' && x.c).slice(0, 3);
  return [[task, 1800], ...s.map((x): [string, number] => [x.n, x.c]), ['Labour', 900]];
};

export const discountPct = (p: { p: number; mrp: number }) => Math.round((1 - p.p / p.mrp) * 100);

export const validMobile = (m: string) => /^[6-9]\d{9}$/.test(m);
export const maskMobile = (m: string) => m.slice(0, 2) + '•••' + m.slice(-5);
