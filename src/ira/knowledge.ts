// What IRA knows. Each topic lists ways people ask about it and builds a reply from the site's own
// catalogue and the signed-in user's data. Nothing is sent anywhere. When you add a feature, add a topic.
import { PLANS, PRODUCTS, ROLES, RSA_GROUPS, RSA_SERVICES, RSA_STEPS, RSTEPS, COUPONS, OSTEPS, LOC, roleName } from '../data/catalog';
import { dueText, health, inr, schedule } from '../logic';
import type { Account, IraMsg, Job, Order, Sos } from '../store';

export type Ctx = { me: Account; jobs: Job[]; orders: Order[]; sos: Sos[] };

type Topic = {
  id: string;
  title: string; // offered back as a suggestion when IRA is unsure
  keys: string[]; // each entry matches when all its words are in the question
  reply: (ctx: Ctx, q: string) => Omit<IraMsg, 'who'>;
};

const go = (label: string, route: string) => ({ label, route });
const say = (text: string, label?: string, route?: string) => () => ({ text, action: label && route ? go(label, route) : undefined });
const list = (rows: string[]) => rows.map((r) => `• ${r}`).join('\n');

const TOPICS: Topic[] = [
  // ---- the site as a whole ----
  {
    id: 'about', title: 'What can this website do?',
    keys: ['what is evaahan', 'about evaahan', 'about website', 'what website', 'website do', 'evaahan do', 'features', 'all feature', 'how website work', 'explain website', 'services offer', 'what app'],
    reply: say(`eVaahan puts everything for your vehicle in one place:\n${list([
      'Vehicles with health score and service schedule', 'Wallet: add and send money', 'FASTag recharge and challan payment', 'Document vault and insurance',
      'Service booking with garages', 'Parts shop with fitting', 'Roadside help and SOS', 'Nearby places with directions', 'Me, IRA, for questions',
    ])}\nGarages, sellers and the admin team have their own work desk. Ask me about any of these.`),
  },
  {
    id: 'ira', title: 'What can IRA do?',
    keys: ['who are you', 'your name', 'can you do', 'what can you help with', 'ira', 'help me use', 'can you answer', 'are you ai', 'are you human', 'chat bot'],
    reply: say('I am IRA, the eVaahan assistant. Ask me how any part of this website works, or about your own wallet, vehicles, challans, documents, orders and requests. You can type or tap the microphone. I never pay or send a request by myself; you press the button. I answer from what I know about eVaahan, so general questions are beyond me.'),
  },
  { id: 'voice', title: 'How do I talk to IRA?', keys: ['microphone', 'mic', 'voice', 'speak', 'talk you', 'talk ira'], reply: say('Tap the microphone at the left of the message box, allow microphone access and speak. Your words appear as you talk, and I read the answer aloud. Voice input needs a browser that supports it, such as Chrome or Edge.') },
  { id: 'login', title: 'How do I sign in?', keys: ['login', 'register', 'create account', 'new account', 'otp', 'verification code', 'sign up', 'signup', 'password', 'forgot password'], reply: say('Enter your mobile number and press Get code, then type the 6-digit code. There is no password. New users add their name and choose a role. In this test build the code is shown on the screen instead of being sent by SMS.') },
  { id: 'logout', title: 'How do I sign out?', keys: ['logout', 'sign out', 'signout', 'exit account'], reply: say('Open More and press Sign out at the bottom.', 'Open More', '/more') },
  {
    id: 'roles', title: 'Which roles are there?',
    keys: ['role', 'change role', 'switch role', 'account type', 'who can use', 'for garage owner', 'fleet owner', 'driver account'],
    reply: ({ me }) => ({ text: `You are signed in as ${roleName(me.role)}. There are ${ROLES.length} roles for owners, drivers, garages, sellers, facilities and mobility businesses, plus eVaahan staff. In this test build you can switch role in Profile & settings.`, action: go('Open profile', '/profile') }),
  },
  { id: 'profile', title: 'How do I change my name or area?', keys: ['profile', 'setting', 'change name', 'edit name', 'change area', 'edit profile', 'my detail', 'change mobile number'], reply: ({ me }) => ({ text: `Your name is ${me.name} and your area is ${me.area}. Change your name, area or role in Profile & settings. The mobile number is your sign-in and cannot be changed there.`, action: go('Open profile', '/profile') }) },
  { id: 'home', title: 'What is on the home screen?', keys: ['home screen', 'home page', 'dashboard', 'needs attention', 'alert', 'reminder', 'notification'], reply: say('Home shows your wallet balance, shortcuts to every feature, active service and roadside requests, things that need attention (PUC, challans, low FASTag) and your weakest vehicle’s health. It refreshes itself every few seconds. There are no phone or SMS notifications yet.', 'Open home', '/') },
  { id: 'desk', title: 'What is the work desk?', keys: ['desk', 'work desk', 'job card', 'garage see', 'seller see', 'admin do', 'admin desk', 'partner', 'accept job', 'send estimate'], reply: say('The work desk is for the other side of each request. Garages accept jobs, send estimates and mark them ready and delivered. Sellers move parts orders along. Admins and towing partners assign and update roadside requests. It appears as the Desk tab for those roles.', 'Open work desk', '/work') },
  { id: 'phone', title: 'Does it work on a phone?', keys: ['phone', 'mobile app', 'android', 'iphone', 'download app', 'play store', 'tablet', 'responsive'], reply: say('This website works in a phone browser: the menu moves to the bottom and the pages fit the screen. It is not published in an app store from here.') },
  { id: 'tech', title: 'How is the website built?', keys: ['technology', 'tech stack', 'how built', 'database', 'server', 'backend', 'frontend', 'how data update', 'dynamics', 'real time'], reply: say('The website is built with React, the server with NestJS, and data is kept in a PostgreSQL database. Screens refresh every 8 seconds, so an update by a garage or admin appears without reloading.') },
  { id: 'safe', title: 'Is my data safe?', keys: ['privacy', 'data safe', 'secure', 'security', 'my data', 'who see location', 'share location'], reply: say('You sign in with a one-time code, and you see only your own records; staff and service partners see the requests sent to them. Your exact location stays in the browser tab, but Nearby sends it to Google and OpenStreetMap to find places; only the area name is saved. This is a test build, so do not enter real sensitive documents.') },
  { id: 'real', title: 'Are payments real?', keys: ['real payment', 'payment real', 'test build', 'demo', 'fake', 'real money', 'sample data'], reply: say('No. This is a test build: wallet money and payments are simulated, sign-in codes appear on screen, and challans, insurance and some documents are sample records. Real payment, SMS and government connections are still to come.') },
  { id: 'language', title: 'Which languages are supported?', keys: ['language', 'hindi', 'bengali', 'bangla', 'english', 'speak hindi', 'speak bengali', 'speak english'], reply: say('The website and I work in English for now.') },
  { id: 'support', title: 'How do I get support?', keys: ['support', 'customer care', 'contact', 'complaint', 'faq', 'ticket', 'helpline', 'problem with website'], reply: say('Open Help & support for common questions. A support phone number, email or ticket form is not set up in this test build. In an emergency call 112.', 'Open help', '/help') },

  // ---- wallet ----
  { id: 'balance', title: 'What is my balance?', keys: ['balance', 'my wallet', 'wallet', 'how much money', 'my money'], reply: ({ me }) => ({ text: `Your wallet has ${inr(me.bal)}. Last transaction: ${me.tx[0] ? `${me.tx[0].label}, ${signed(me.tx[0].amt)}` : 'none'}.`, action: go('Open wallet', '/wallet') }) },
  { id: 'history', title: 'Show my transactions', keys: ['transaction', 'payment history', 'statement', 'spent', 'last payment'], reply: ({ me }) => ({ text: me.tx.length ? `Your latest transactions:\n${list(me.tx.slice(0, 5).map((t) => `${t.date}: ${t.label}, ${signed(t.amt)}`))}` : 'No transactions yet.', action: go('Open wallet', '/wallet') }) },
  { id: 'addmoney', title: 'How do I add money?', keys: ['add money', 'add fund', 'top up wallet', 'recharge wallet', 'load money', 'deposit'], reply: say('Open Wallet, press Add money, enter the amount, choose UPI, debit card or net banking, and press Add. In this test build the money is simulated.', 'Open wallet', '/wallet') },
  { id: 'sendmoney', title: 'How do I send money?', keys: ['send money', 'transfer', 'pay friend', 'pay someone', 'upi send', 'wrong number money'], reply: say('Open Wallet, press Send, enter the mobile number of another eVaahan user and the amount, then confirm. Check the number carefully: money sent to the wrong person cannot be pulled back.', 'Open wallet', '/wallet') },
  { id: 'refund', title: 'How do refunds work?', keys: ['refund', 'money back', 'payment failed', 'deducted'], reply: say('Refunds go to your wallet. A parts order can be cancelled for a full refund before it is packed. A roadside fee is refunded if you cancel before the partner sets off.') },

  // ---- vehicles ----
  { id: 'vehicles', title: 'Which vehicles do I have?', keys: ['my vehicle', 'my car', 'my bike', 'vehicle list', 'how many vehicle', 'vehicle'], reply: ({ me }) => ({ text: me.veh.length ? `You have ${me.veh.length} vehicle${me.veh.length > 1 ? 's' : ''}:\n${list(me.veh.map((v) => `${v.reg}: ${v.model}, health ${health(v)}/100`))}` : 'You have no vehicles yet.', action: go('Open vehicles', '/vehicles') }) },
  { id: 'addvehicle', title: 'How do I add a vehicle?', keys: ['add vehicle', 'add car', 'add bike', 'new vehicle', 'register vehicle', 'add truck', 'remove vehicle', 'delete vehicle'], reply: say('Open Vehicles and press Add. Enter the registration number, make and model, type, fuel, year and odometer, then Save. Removing a vehicle is not available yet.', 'Open vehicles', '/vehicles') },
  { id: 'health', title: 'What is the health score?', keys: ['health score', 'health', 'condition of vehicle', 'score'], reply: ({ me }) => ({ text: `The health score is out of 100 and drops for service items that are due soon or overdue. ${[...me.veh].sort((a, b) => health(a) - health(b)).slice(0, 3).map((v) => `${v.reg}: ${health(v)}`).join(', ')}. In this test build the last service dates are simulated.`, action: go('Open vehicles', '/vehicles') }) },
  {
    id: 'due', title: 'What service is due?',
    keys: ['service due', 'due service', 'maintenance due', 'oil change', 'next service', 'service schedule', 'when service'],
    reply: ({ me }) => {
      const v = [...me.veh].sort((a, b) => health(a) - health(b))[0];
      if (!v) return { text: 'Add a vehicle first.', action: go('Open vehicles', '/vehicles') };
      const due = schedule(v).filter((x) => x.st !== 'OK').slice(0, 4);
      return { text: due.length ? `${v.reg} needs the most attention:\n${list(due.map((x) => `${x.n}: ${dueText(x)}`))}` : 'Nothing is due on your vehicles.', action: go('Book a service', '/service') };
    },
  },

  // ---- service ----
  { id: 'book', title: 'How do I book a service?', keys: ['book service', 'service booking', 'book garage', 'book mechanic', 'repair', 'service my', 'repair my', 'repair car', 'repair bike', 'pickup and drop', 'doorstep service', 'servicing', 'garage'], reply: say('Open Maintenance & service. Pick the vehicle, describe the work, choose a garage and pickup & drop, visit or doorstep, then Send request. Nothing is charged yet: the garage sends an estimate, and you approve and pay it from your wallet before work starts.', 'Open service', '/service') },
  { id: 'estimate', title: 'How do estimates work?', keys: ['estimate', 'approve', 'service cost', 'service charge', 'service price'], reply: say(`The garage sends an itemised estimate. You approve and pay it from your wallet on the service screen, then work starts and the garage is paid on delivery. A request moves through: ${RSTEPS.join(', ')}.`, 'Open service', '/service') },
  { id: 'jobs', title: 'Where is my service request?', keys: ['my service request', 'service status', 'track service', 'my booking', 'job status', 'cancel service', 'cancel booking', 'past service', 'service history'], reply: ({ jobs, me }) => ({ text: (jobs.length ? `Your requests:\n${list(jobs.slice(0, 4).map((j) => `${j.task} for ${j.v}: ${RSTEPS[j.step]} (${j.garage})`))}` : 'You have no service requests.') + `\nPast services recorded: ${me.maint.length}. There is no button to cancel a service request yet.`, action: go('Open service', '/service') }) },

  // ---- shop ----
  { id: 'shop', title: 'How do I buy parts?', keys: ['shop', 'buy part', 'spare part', 'accessories', 'order part', 'buy', 'cart', 'genuine part', 'oem'], reply: say('Open Shop, search or pick a category and your vehicle so only parts that fit are shown. On a product choose Self (delivered), Garage or Mechanic fitting, add to cart and pay from your wallet. Parts are labelled genuine, OEM or aftermarket.', 'Open shop', '/shop') },
  { id: 'fitting', title: 'Can someone fit the part?', keys: ['fitting', 'installation', 'install part', 'fit part'], reply: say('Yes. On the product page choose Garage (the part is shipped to the garage) or Mechanic (a mechanic brings and fits it). The fitting charge is shown before you pay.', 'Open shop', '/shop') },
  { id: 'coupon', title: 'Which coupons are there?', keys: ['coupon', 'discount', 'offer', 'promo code'], reply: say(`Enter one of these in the cart:\n${list(Object.entries(COUPONS).map(([k, v]) => `${k}: ${v.label}`))}`, 'Open cart', '/cart') },
  { id: 'orders', title: 'Where is my order?', keys: ['my order', 'order status', 'track order', 'where order', 'delivery'], reply: ({ orders }) => ({ text: orders.length ? `Your orders:\n${list(orders.slice(0, 4).map((o) => `${o.n}: ${o.cancelled ? 'Cancelled' : OSTEPS[o.mode][o.step]}`))}` : 'You have no orders yet.', action: go('My orders', '/orders') }) },
  { id: 'cancelorder', title: 'How do I cancel an order?', keys: ['cancel order', 'return part', 'return order', 'cancel my order'], reply: say('Open My orders and press Cancel order while it still shows Ordered. The full amount goes back to your wallet. After it is packed it cannot be cancelled here, and returns are not set up yet.', 'My orders', '/orders') },

  // ---- FASTag, challans, RTO ----
  { id: 'challan', title: 'Any challans?', keys: ['challan', 'fine', 'traffic ticket', 'pay challan', 'penalty'], reply: ({ me }) => { const p = me.challans.filter((x) => x.st === 'Pending'); return { text: (p.length ? `${p.length} unpaid:\n${list(p.map((x) => `${x.o} on ${x.reg}: ${inr(x.a)}`))}` : 'No unpaid challans.') + '\nPay with the Pay button on the FASTag & challans screen, from your wallet. These are sample challans.', action: go('Open challans', '/fastag') }; } },
  { id: 'fastag', title: 'What is my FASTag balance?', keys: ['fastag', 'toll balance', 'recharge tag', 'recharge fastag'], reply: ({ me }) => ({ text: `${me.tags.length ? `FASTag balance: ${me.tags.map((x) => `${x.reg} ${inr(x.bal)}`).join(', ')}.` : 'No FASTag yet.'} To recharge, open FASTag & challans, pick the vehicle and amount, and confirm. It is paid from your wallet.`, action: go('Recharge FASTag', '/fastag') }) },
  { id: 'rto', title: 'What about road tax and RC?', keys: ['road tax', 'rto fee', 'rc book', 'registration certificate', 'vahan'], reply: say('The FASTag, challans & RTO screen shows which vehicles have an RC on file. Paying road tax and live Vahan lookup are not available yet. To find an RTO office, use Nearby.', 'Open RTO section', '/fastag') },

  // ---- documents and insurance ----
  { id: 'docs', title: 'Which documents expire?', keys: ['document', 'expire', 'expiry', 'puc', 'licence', 'license', 'renewal', 'document vault'], reply: ({ me }) => { const d = me.docs.filter((x) => x.st !== 'ok'); return { text: d.length ? `These need attention:\n${list(d.map((x) => `${x.n} for ${x.v}: ${x.exp}`))}` : 'All your documents are valid.', action: go('Open document vault', '/docs') }; } },
  { id: 'upload', title: 'Can I upload documents?', keys: ['upload', 'upload licence', 'upload license', 'upload document', 'upload puc', 'digilocker', 'scan document', 'add document'], reply: say('Not yet. Photo upload and DigiLocker import are still to come; the vault currently shows sample records.', 'Open document vault', '/docs') },
  { id: 'insurance', title: 'What insurance do I have?', keys: ['insurance', 'policy', 'claim', 'premium', 'insurer', 'idv', 'ncb', 'accident claim'], reply: ({ me }) => ({ text: `${me.pol.length} polic${me.pol.length === 1 ? 'y' : 'ies'} and ${me.claims.length} claim${me.claims.length === 1 ? '' : 's'} are listed, with each claim’s progress. Quotes and filing a new claim are not available yet; for an accident you can request a spot survey in SOS.`, action: go('Open insurance', '/insurance') }) },

  // ---- roadside ----
  {
    id: 'emergency', title: 'I had a breakdown',
    keys: ['accident', 'sos', 'breakdown', 'broke down', 'puncture', 'flat tyre', 'stuck', 'emergency', 'help me', 'wont start', 'not start', 'battery dead', 'jump start', 'out of fuel', 'locked out', 'lost key', 'overheating', 'need tow', 'tow my'],
    reply: say('If anyone is hurt, call 112 now. For roadside help open SOS, choose what happened, the option and your vehicle, then confirm Request help. I will not send a request without you.', 'Open roadside & SOS', '/sos'),
  },
  { id: 'rsa', title: 'What roadside help is there?', keys: ['roadside', 'roadside help', 'what sos', 'roadside service', 'how sos work', 'what happen sos', 'towing service'], reply: say(`Roadside help covers: ${RSA_GROUPS.map((g) => g.g.toLowerCase()).join(', ')}. You see the price and expected time before requesting, then follow it: ${RSA_STEPS.join(', ')}.`, 'Open roadside & SOS', '/sos') },
  { id: 'sosstatus', title: 'Where is my roadside help?', keys: ['sos status', 'track help', 'where help', 'where roadside help', 'my request', 'cancel sos', 'cancel roadside', 'when arrive'], reply: ({ sos }) => { const s = sos.find((x) => x.step < 4); return { text: s ? `${s.service} for ${s.v}: ${RSA_STEPS[s.step]}${s.partner ? `, partner ${s.partner}` : ''}. Expected in about ${s.eta} minutes. You can cancel on the SOS screen; the fee is refunded only before the partner sets off.` : 'You have no open roadside request.', action: go('Open roadside & SOS', '/sos') }; } },
  { id: 'plan', title: 'What are the roadside plans?', keys: ['roadside plan', 'plan', 'subscription', 'membership', 'yearly'], reply: ({ me }) => ({ text: `${me.rsaPlan ? `You have the ${me.rsaPlan} plan.` : 'You have no plan yet.'} Plans per year:\n${list(PLANS.map(([n, p, d]) => `${n} ${inr(p)}: ${d}`))}`, action: go('View plans', '/sos') }) },
  { id: 'contacts', title: 'What are emergency contacts?', keys: ['emergency contact', 'family contact'], reply: say('Emergency contacts are listed at the bottom of the SOS screen. They are sample entries, and messaging them is not connected yet, so call them yourself.', 'Open roadside & SOS', '/sos') },

  // ---- nearby and location ----
  { id: 'nearby', title: 'Find places near me', keys: ['nearby', 'near me', 'near by', 'nearest', 'fuel station', 'petrol pump', 'petrol', 'diesel', 'charging', 'charger', 'hospital', 'police', 'parking', 'toll plaza', 'dhaba', 'hotel', 'car wash', 'weighbridge', 'tyre shop', 'find place'], reply: ({ me }) => ({ text: `Nearby lists ${Object.values(LOC).map(([n]) => n.toLowerCase()).join(', ')}. Allow your current location, pick a category and you get the closest places around you (your area is ${me.area}).`, action: go('Open Nearby', '/nearby') }) },
  { id: 'directions', title: 'How do I get directions?', keys: ['direction', 'route', 'navigate', 'how reach', 'way to'], reply: say('In Nearby, press Directions on a place. The driving route from your position is drawn on the map inside the website.', 'Open Nearby', '/nearby') },
  { id: 'reviews', title: 'Can I see reviews?', keys: ['review', 'rating', 'recommend', 'best place', 'star'], reply: say('Nearby can rank places by Google rating and show reviews once the Google service is set up on the server. Until then it lists the nearest places first. Parts in the shop already show a star rating.', 'Open Nearby', '/nearby') },
  { id: 'location', title: 'How do I update my location?', keys: ['location', 'update location', 'current location', 'gps', 'wrong area', 'location blocked', 'location not work'], reply: ({ me }) => ({ text: `Your area is ${me.area}. Press Use my current location (or Update my location) on Home or Nearby and allow access. If it is blocked, allow location for this site in your browser settings.`, action: go('Open home', '/') }) },

  // ---- small talk ----
  { id: 'hello', title: 'Hello', keys: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'namaste'], reply: ({ me }) => ({ text: `Hello ${me.name.split(' ')[0]}. Ask me anything about eVaahan, your vehicles or your account.` }) },
  { id: 'thanks', title: 'Thank you', keys: ['thank', 'thanks', 'bye', 'ok great'], reply: say('You are welcome. Drive safe.') },
];

const signed = (n: number) => (n < 0 ? '−' : '+') + inr(Math.abs(n));

// ---- matching ----
const SAME: [RegExp, string][] = [
  [/fast[\s-]tag/g, 'fastag'], [/e[\s-]?challans?/g, 'challan'], [/\b(log|sign)[\s-]?in\b/g, 'login'], [/\blog[\s-]?out\b/g, 'logout'], [/\bsign[\s-]?out\b/g, 'logout'],
  [/e[\s-]?vaa?han/g, 'evaahan'], [/web[\s-]?site/g, 'website'], [/\bwon'?t\b/g, 'wont'], [/\btyres?\b|\btires?\b/g, 'tyre'],
];
const FILLER = new Set(['a', 'an', 'the', 'is', 'are', 'to', 'of', 'in', 'on', 'for', 'does', 'i', 'me', 'please', 'can', 'u']);

const stem = (w: string) => {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3).replace(/(.)\1$/, '$1');
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};
const words = (s: string) => SAME.reduce((t, [a, b]) => t.replace(a, b), s.toLowerCase()).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).map(stem);

/** One typo (a letter wrong, missing, extra or swapped) is forgiven in longer words. */
function near(a: string, b: string) {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x: number, y: number) => a.slice(x) === b.slice(y);
  return rest(i + 1, i + 1) || rest(i + 1, i) || rest(i, i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2));
}

// Filler words are dropped from a phrase unless that would leave a single, much looser word.
function keyWords(k: string) {
  const all = words(k);
  const solid = all.filter((w) => !FILLER.has(w));
  return solid.length >= 2 ? solid : all;
}

const INDEX = TOPICS.map((t) => ({ t, keys: t.keys.map(keyWords) }));

function rank(q: string) {
  const asked = words(q);
  return INDEX.map(({ t, keys }) => {
    // longer, more specific phrases beat single words; several matches add a little
    const hits = keys.filter((k) => k.every((w) => asked.some((a) => near(a, w)))).map((k) => k.length * 10 + k.join('').length);
    return { t, score: hits.length ? Math.max(...hits) + hits.length - 1 : 0 };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
}

/** "How much is towing?" or "price of brake pads": answered from the price lists. */
function price(q: string): IraMsg | null {
  if (!/price|cost|how much|charge|rate|fee/i.test(q)) return null;
  const skip = new Set(['price', 'cost', 'how', 'much', 'charge', 'rate', 'fee', 'what', 'service', 'vehicle', 'car', 'my', 'new', 'and', 'it'].map(stem));
  const asked = words(q).filter((w) => w.length > 2 && !FILLER.has(w) && !skip.has(w));
  if (!asked.length) return null;
  // the rows matching the most words asked about
  const hits = <T,>(rows: T[], name: (r: T) => string) => {
    const scored = rows.map((r) => ({ r, n: asked.filter((a) => words(name(r)).some((w) => near(a, w) || (a.length >= 3 && w.startsWith(a)))).length }));
    const best = Math.max(0, ...scored.map((x) => x.n));
    return { best, rows: best ? scored.filter((x) => x.n === best).map((x) => x.r).slice(0, 4) : [] };
  };
  const roadside = hits(RSA_SERVICES, (s) => s.n);
  const parts = hits(PRODUCTS, (p) => `${p.n} ${p.brand}`);
  if (roadside.best && roadside.best >= parts.best) return { who: 'ira', text: `Roadside prices:\n${list(roadside.rows.map((s) => `${s.n}: ${s.p ? inr(s.p) : 'free'}, about ${s.eta} min`))}\nWith a roadside plan the call-out charge is covered.`, action: go('Open roadside & SOS', '/sos') };
  if (parts.best) return { who: 'ira', text: `In the shop:\n${list(parts.rows.map((p) => `${p.n}: ${inr(p.p)} (MRP ${inr(p.mrp)})`))}`, action: go('Open shop', '/shop') };
  return null;
}

/** Safety questions are answered at once from the built-in text, without waiting for any server. */
export const isEmergency = (q: string) => rank(q)[0]?.t.id === 'emergency';

/** The facts about this user that the AI needs. No mobile number is included. */
export function accountNotes({ me, jobs, orders, sos }: Ctx) {
  const open = sos.find((x) => x.step < 4);
  return [
    `First name ${me.name.split(' ')[0]}. Role ${roleName(me.role)}. Area ${me.area}. Wallet ${inr(me.bal)}. Roadside plan ${me.rsaPlan || 'none'}.`,
    'Vehicles: ' + (me.veh.map((v) => `${v.reg} ${v.model}, health ${health(v)}/100, due: ${schedule(v).filter((x) => x.st !== 'OK').slice(0, 4).map((x) => `${x.n} ${dueText(x)}`).join(', ') || 'nothing'}`).join(' | ') || 'none'),
    'FASTag: ' + (me.tags.map((t) => `${t.reg} ${inr(t.bal)}`).join(', ') || 'none'),
    'Unpaid challans: ' + (me.challans.filter((x) => x.st === 'Pending').map((x) => `${x.o} ${x.reg} ${inr(x.a)}`).join(', ') || 'none'),
    'Documents needing attention: ' + (me.docs.filter((d) => d.st !== 'ok').map((d) => `${d.n} ${d.v} ${d.exp}`).join(', ') || 'none'),
    'Recent transactions: ' + (me.tx.slice(0, 5).map((t) => `${t.date} ${t.label} ${signed(t.amt)}`).join(', ') || 'none'),
    'Service requests: ' + (jobs.slice(0, 4).map((j) => `${j.task} ${j.v} ${RSTEPS[j.step]}`).join(', ') || 'none'),
    'Orders: ' + (orders.slice(0, 4).map((o) => `${o.n} ${o.cancelled ? 'Cancelled' : OSTEPS[o.mode][o.step]}`).join(', ') || 'none'),
    'Open roadside request: ' + (open ? `${open.service} ${RSA_STEPS[open.step]}` : 'none'),
  ].join('\n').slice(0, 4000);
}

/** The built-in answer: used for emergencies and whenever the AI is not available. */
export function answer(q: string, ctx: Ctx): IraMsg {
  const priced = price(q);
  if (priced) return priced;
  const [best] = rank(q);
  if (best) return { who: 'ira', ...best.t.reply(ctx, q) };
  return {
    who: 'ira',
    text: `I do not know that one. I can answer questions about eVaahan and your account, for example:\n${list(['What can this website do?', 'How do I add money?', 'How do I book a service?', 'Any challans?', 'Find a fuel station near me'])}`,
  };
}
