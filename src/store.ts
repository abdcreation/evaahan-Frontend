// App state. Everything that matters (accounts, wallet, vehicles, jobs, orders, SOS) lives on the server;
// this store holds a copy for the screens and sends every change to the API.
//  - Actions return `null` on success, or a message to show the user (same convention as before).
//  - After every change the whole copy is refreshed, and it is refreshed every few seconds so hand-offs
//    between roles (owner <-> garage <-> seller <-> SOS desk) show up without reloading.
//  - The cart and the IRA chat stay in this browser (per account); insurance sample data is still static.
import { create } from 'zustand';
import { ApiError, get as apiGet, patch, post, setUnauthorizedHandler, tokenStore } from './api';
import sample from './data/sample.json';
import { DESK_ROLES, GARAGE_ROLES, SELLER_ROLES, type InstallMode, type Vehicle } from './data/catalog';
import { longDate, shortDate, validMobile } from './logic';

export type Tx = { id: string; label: string; amt: number; date: string };
export type Doc = { n: string; v: string; c: string; exp: string; st: string };
export type Tag = { reg: string; id: string; bal: number };
export type Challan = { id: string; ref: string; reg: string; o: string; a: number; d: string; st: string };
export type Policy = { v: string; ins: string; t: string; exp: string; p: number; idv?: number; ncb?: string; addons?: string[] };
export type Claim = { id: string; v: string; t: string; st: number; amt: number; ins: string; mode: string; gar: string };
export type ServiceRecord = { v: string; s: string; d: string; c: number; st: string; g: string };
export type IraMsg = { who: 'me' | 'ira'; text: string; action?: { label: string; route: string } };
export type CartLine = { pid: number; qty: number; mode: InstallMode; who: string; veh: string };

export type Account = {
  id: string; mobile: string; name: string; role: string; area: string; businessName: string | null;
  bal: number; tx: Tx[];
  veh: Vehicle[]; docs: Doc[]; tags: Tag[]; challans: Challan[]; maint: ServiceRecord[];
  pol: Policy[]; claims: Claim[]; econ: [string, string][]; rsaPlan: string;
  cart: CartLine[]; ira: IraMsg[];
};
type ServerAccount = Omit<Account, 'cart' | 'ira'>;

export type Job = {
  id: string; code: string; byName: string; v: string; model: string; task: string; garage: string; mode: string;
  step: number; est?: [string, number][]; paid: number; created: string;
};
export type Order = {
  id: string; code: string; byName: string; pid: number; n: string; qty: number; parts: number; labour: number; discount: number;
  paid: number; mode: InstallMode; who: string; seller: string; veh: string; step: number; cancelled?: boolean; created: string;
};
export type Sos = {
  id: string; code: string; byName: string; mobile: string; service: string; option: string; v: string; area: string;
  fee: number; eta: number; step: number; partner?: string; created: string;
};

type Otp = { mobile: string; code?: string } | null;
type Result = string | null; // null = success, otherwise a message for the user

type State = {
  ready: boolean;
  token: string | null;
  account: ServerAccount | null;
  otp: Otp;
  signupToken: string | null;
  cart: CartLine[];
  ira: IraMsg[];
  jobs: Job[]; orders: Order[]; sos: Sos[];
  deskJobs: Job[]; deskOrders: Order[]; deskSos: Sos[];

  init: () => Promise<void>;
  refresh: () => Promise<void>;
  requestOtp: (mobile: string) => Promise<Result>;
  verifyOtp: (code: string) => Promise<'ok' | 'new' | string>;
  createAccount: (name: string, role: string) => Promise<Result>;
  signOut: () => void;
  updateProfile: (p: { name?: string; area?: string; role?: string }) => Promise<Result>;
  addMoney: (amt: number, via: string) => Promise<Result>;
  sendMoney: (to: string, amt: number) => Promise<Result>;
  addVehicle: (v: Vehicle) => Promise<Result>;
  rechargeTag: (reg: string, amt: number) => Promise<Result>;
  payChallan: (id: string) => Promise<Result>;
  requestService: (reg: string, task: string, garage: string, mode: string) => Promise<Result>;
  approveEstimate: (jobId: string) => Promise<Result>;
  garageAdvance: (jobId: string) => Promise<Result>;
  addToCart: (line: CartLine) => void;
  setCartQty: (index: number, qty: number) => void;
  checkout: (coupon: string, discount: number) => Promise<Result>;
  cancelOrder: (id: string) => Promise<Result>;
  sellerAdvance: (id: string) => Promise<Result>;
  requestSos: (service: string, option: string, reg: string, fee: number, eta: number) => Promise<Result>;
  cancelSos: (id: string) => Promise<Result>;
  deskAdvance: (id: string, partner?: string) => Promise<Result>;
  buyPlan: (name: string, price: number) => Promise<Result>;
  pushIra: (m: IraMsg[]) => void;
};

// ---- small helpers ----
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.');
const dateOf = (iso: string) => longDate(new Date(iso));

const localKey = (kind: 'cart' | 'ira', id: string) => `evaahan:${kind}:${id}`;
const readLocal = <T,>(kind: 'cart' | 'ira', id: string): T[] => {
  try { return JSON.parse(localStorage.getItem(localKey(kind, id)) ?? '[]'); } catch { return []; }
};
const writeLocal = (kind: 'cart' | 'ira', id: string, v: unknown) => {
  try { localStorage.setItem(localKey(kind, id), JSON.stringify(v)); } catch { /* storage blocked */ }
};

// ---- API shape -> screen shape ----
const toJob = (j: any): Job => ({ id: j.id, code: j.code, byName: j.customerName, v: j.vehicleReg, model: j.model, task: j.task, garage: j.garage, mode: j.mode, step: j.step, est: j.estimate ?? undefined, paid: j.paid, created: dateOf(j.createdAt) });
const toOrder = (o: any): Order => ({ id: o.id, code: o.code, byName: o.customerName, pid: o.productId, n: o.name, qty: o.qty, parts: o.parts, labour: o.labour, discount: o.discount, paid: o.paid, mode: o.mode, who: o.who, seller: o.seller, veh: o.vehicleReg, step: o.step, cancelled: o.cancelled, created: dateOf(o.createdAt) });
const toSos = (s: any): Sos => ({ id: s.id, code: s.code, byName: s.customerName, mobile: s.mobile, service: s.service, option: s.option, v: s.vehicleReg, area: s.area, fee: s.fee, eta: s.eta, step: s.step, partner: s.partner ?? undefined, created: new Date(s.createdAt).toLocaleString('en-IN') });
const toVehicle = (v: any): Vehicle => ({ ...(v.extra ?? {}), reg: v.reg, model: v.model, cat: v.cat, use: v.use, fuel: v.fuel, year: v.year, km: v.km, ins: v.ins, puc: v.puc, pucSt: v.pucSt });

const emptyData = (): Pick<State, 'account' | 'otp' | 'signupToken' | 'cart' | 'ira' | 'jobs' | 'orders' | 'sos' | 'deskJobs' | 'deskOrders' | 'deskSos'> => ({ account: null, otp: null, signupToken: null, cart: [], ira: [], jobs: [], orders: [], sos: [], deskJobs: [], deskOrders: [], deskSos: [] });

export const useApp = create<State>()((set, get) => {
  /** Run a server change, then refresh. */
  const run = async (fn: () => Promise<unknown>): Promise<Result> => {
    try {
      await fn();
    } catch (e) {
      return errText(e);
    }
    await get().refresh();
    return null;
  };
  const saveCart = (cart: CartLine[]) => {
    const id = get().account?.id;
    if (id) writeLocal('cart', id, cart);
    set({ cart });
  };

  const startSession = async (token: string) => {
    tokenStore.set(token);
    set({ token });
    await get().refresh();
  };

  return {
    ready: false,
    token: tokenStore.get(),
    ...emptyData(),

    init: async () => {
      if (get().token) await get().refresh();
      set({ ready: true });
    },

    refresh: async () => {
      if (!get().token) return;
      try {
        const me = await apiGet('/me');
        const role: string = me.role;
        const wantJobDesk = GARAGE_ROLES.includes(role) || role === 'admin' || role === 'superadmin';
        const wantOrderDesk = SELLER_ROLES.includes(role) || role === 'admin' || role === 'superadmin';
        const wantSosDesk = DESK_ROLES.includes(role);
        const [wallet, vehicles, documents, fastag, challans, jobs, orders, sos, dJobs, dOrders, dSos] = await Promise.all([
          apiGet('/wallet?limit=60'), apiGet('/vehicles'), apiGet('/documents'), apiGet('/fastag'), apiGet('/challans'),
          apiGet('/service-jobs'), apiGet('/orders'), apiGet('/sos'),
          wantJobDesk ? apiGet('/service-jobs/desk') : [], wantOrderDesk ? apiGet('/orders/desk') : [], wantSosDesk ? apiGet('/sos/desk') : [],
        ]);
        const myJobs: Job[] = jobs.map(toJob);
        const account: ServerAccount = {
          id: me.id, mobile: me.mobile, name: me.name, role: me.role, area: me.area, businessName: me.businessName ?? null,
          bal: wallet.balance, rsaPlan: me.rsaPlan ?? '',
          tx: wallet.transactions.map((t: any) => ({ id: t.id, label: t.label, amt: t.amount, date: shortDate(new Date(t.date)) })),
          veh: vehicles.map(toVehicle),
          docs: documents.map((d: any) => ({ n: d.name, v: d.vehicleReg || 'Self', c: d.category, exp: d.expiry, st: d.status })),
          tags: fastag.map((t: any) => ({ reg: t.reg, id: t.tagId, bal: t.balance })),
          challans: challans.map((c: any) => ({ id: c.id, ref: c.ref, reg: c.reg, o: c.offence, a: c.amount, d: c.date, st: c.status })),
          // Past services are the jobs a garage has delivered.
          maint: myJobs.filter((j) => j.step === 5).map((j) => ({ v: j.v, s: j.task, d: j.created, c: j.paid, st: 'Completed', g: j.garage })),
          // Insurance and emergency contacts have no server side yet: sample data.
          pol: sample.pol as Policy[], claims: sample.claims.map(({ id, v, t, st, amt, ins, mode, gar }) => ({ id, v, t, st, amt, ins, mode, gar })), econ: sample.econ as [string, string][],
        };
        const first = get().account?.id !== me.id;
        set({
          account,
          jobs: myJobs, orders: orders.map(toOrder), sos: sos.filter((s: any) => !s.cancelled).map(toSos),
          deskJobs: dJobs.map(toJob), deskOrders: dOrders.map(toOrder), deskSos: dSos.map(toSos),
          ...(first ? { cart: readLocal<CartLine>('cart', me.id), ira: readLocal<IraMsg>('ira', me.id) } : {}),
        });
      } catch (e) {
        // 401 is handled by the unauthorized handler below. Other errors (server down) keep the last good copy.
        if (!(e instanceof ApiError) || e.status !== 401) console.warn('refresh failed:', e);
      }
    },

    // ---- sign in ----
    requestOtp: async (mobile) => {
      if (!validMobile(mobile)) return 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
      try {
        const r = await post('/auth/otp/request', { mobile });
        set({ otp: { mobile, code: r.devCode }, signupToken: null });
        return null;
      } catch (e) {
        return errText(e);
      }
    },
    verifyOtp: async (code) => {
      const o = get().otp;
      if (!o) return 'Request a new code.';
      try {
        const r = await post('/auth/otp/verify', { mobile: o.mobile, code: code.trim() });
        if (r.newUser) { set({ signupToken: r.signupToken }); return 'new'; }
        set({ otp: null });
        await startSession(r.token);
        return 'ok';
      } catch (e) {
        return errText(e);
      }
    },
    createAccount: async (name, role) => {
      const t = get().signupToken;
      if (!t) return 'Verify your mobile number again.';
      if (name.trim().length < 2) return 'Enter your name.';
      try {
        const r = await post('/auth/register', { signupToken: t, name: name.trim(), role });
        set({ otp: null, signupToken: null });
        await startSession(r.token);
        return null;
      } catch (e) {
        return errText(e);
      }
    },
    signOut: () => {
      tokenStore.set(null);
      set({ token: null, ...emptyData() });
    },
    updateProfile: (p) => run(() => patch('/me', p)),

    // ---- wallet ----
    addMoney: (amt, via) => run(() => post('/wallet/add', { amount: amt, via }, true)),
    sendMoney: (to, amt) => run(() => post('/wallet/send', { to: to.trim(), amount: amt }, true)),

    // ---- vehicles, FASTag, challans ----
    addVehicle: (v) => run(() => post('/vehicles', { reg: v.reg, model: v.model, cat: v.cat, fuel: v.fuel, year: v.year, km: v.km })),
    rechargeTag: (reg, amt) => run(() => post(`/fastag/${encodeURIComponent(reg)}/recharge`, { amount: amt }, true)),
    payChallan: (id) => run(() => post(`/challans/${id}/pay`)),

    // ---- service ----
    requestService: (reg, task, garage, mode) => run(() => post('/service-jobs', { vehicleReg: reg, task, garage, mode })),
    approveEstimate: (jobId) => run(() => post(`/service-jobs/${jobId}/approve`)),
    garageAdvance: (jobId) => run(() => post(`/service-jobs/${jobId}/advance`)),

    // ---- shop (the cart is local; prices are always worked out by the server at checkout) ----
    addToCart: (line) => saveCart([...get().cart, line]),
    setCartQty: (i, qty) => saveCart(qty <= 0 ? get().cart.filter((_, k) => k !== i) : get().cart.map((l, k) => (k === i ? { ...l, qty } : l))),
    checkout: async (coupon) => {
      const cart = get().cart;
      if (!cart.length) return 'Your cart is empty.';
      const r = await run(() => post('/orders/checkout', { items: cart.map((l) => ({ productId: l.pid, qty: l.qty, mode: l.mode, who: l.who || undefined, vehicleReg: l.veh })), coupon: coupon || undefined }, true));
      if (!r) saveCart([]);
      return r;
    },
    cancelOrder: (id) => run(() => post(`/orders/${id}/cancel`)),
    sellerAdvance: (id) => run(() => post(`/orders/${id}/advance`)),

    // ---- roadside ----
    requestSos: (service, option, reg) => run(() => post('/sos', { service, option, vehicleReg: reg })),
    cancelSos: (id) => run(() => post(`/sos/${id}/cancel`)),
    deskAdvance: (id, partner) => run(() => post(`/sos/${id}/advance`, partner ? { partner } : {})),
    buyPlan: (name) => run(() => post('/sos/plan', { name })),

    // ---- assistant (local) ----
    pushIra: (m) => {
      const id = get().account?.id;
      const ira = [...get().ira, ...m].slice(-60);
      if (id) writeLocal('ira', id, ira);
      set({ ira });
    },
  };
});

// A rejected token means the session is over: go back to the sign-in screen.
setUnauthorizedHandler(() => useApp.getState().signOut());

/** The signed-in account. Screens only render after sign-in, so it is always there. */
export const useMe = (): Account => {
  const a = useApp((s) => s.account);
  const cart = useApp((s) => s.cart);
  const ira = useApp((s) => s.ira);
  return { ...(a as ServerAccount), cart, ira };
};
