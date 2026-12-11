// Fixed reference data ported from the web prototype (app.js).
import sample from './sample.json';

export type IconName = keyof typeof import('../ui/icons').IP;

export type Role = { id: string; name: string; desc: string; group: string };
export const ROLES: Role[] = [
  ['owner', 'Vehicle Owner', 'Cars, bikes & family vehicles', 'Own & drive'],
  ['cvowner', 'Commercial Vehicle Owner', 'Autos, totos, daala & mini trucks', 'Own & drive'],
  ['driver', 'Car & Cab Driver', 'Duties, trips & earnings', 'Own & drive'],
  ['cvdriver', 'Pickup & Truck Driver', 'Daala, mini truck & truck trips', 'Own & drive'],
  ['autodriver', 'Auto & e-Rickshaw Driver', 'Rides, daily earnings & charging', 'Own & drive'],
  ['fleet', 'Fleet Owner', 'Cabs, buses or trucks at scale', 'Own & drive'],
  ['transport', 'Transporter & Logistics', 'Load board, trips & e-way bills', 'Own & drive'],
  ['mechanic', 'Freelance Mechanic', 'Doorstep jobs, earn on the go', 'Repair & service'],
  ['garage', 'Garage & Workshop', 'Job cards, bays & team', 'Repair & service'],
  ['towing', 'Towing & Roadside Partner', 'Breakdown & tow jobs', 'Repair & service'],
  ['wash', 'Car Wash & Detailing', 'Bookings & wash bays', 'Repair & service'],
  ['dealer', 'Vehicle Dealer', 'New & pre-owned sales', 'Sell & supply'],
  ['showroom', 'Brand Showroom', 'Authorised brand outlet', 'Sell & supply'],
  ['parts', 'Spare Parts Dealer', 'Genuine & OEM parts', 'Sell & supply'],
  ['tools', 'Tools & Accessories Seller', 'Tools, accessories & installs', 'Sell & supply'],
  ['weigh', 'Weighbridge Operator', 'Weighments, slips & rates', 'Facilities'],
  ['fuel', 'Fuel Station', 'Pumps, prices & fleet cards', 'Facilities'],
  ['ev', 'EV Charging Operator', 'Chargers, sessions & tariffs', 'Facilities'],
  ['parking', 'Parking Operator', 'Slots, passes & bookings', 'Facilities'],
  ['puc', 'PUC / Emission Centre', 'Tests & certificates', 'Facilities'],
  ['rental', 'Rental & Travel Operator', 'Self-drive, cabs & tours', 'Mobility services'],
  ['school', 'Driving School', 'Students, lessons & tests', 'Mobility services'],
  ['agent', 'Insurance & Finance Advisor', 'Policies, loans & commissions', 'Mobility services'],
  ['stay', 'Hotel, Homestay & Dhaba', 'Rooms, meals & highway stops', 'Mobility services'],
].map(([id, name, desc, group]) => ({ id, name, desc, group }));
export const STAFF: Role[] = [
  { id: 'executive', name: 'Listing Executive', desc: 'Onboard and verify businesses', group: 'eVaahan staff' },
  { id: 'admin', name: 'Admin', desc: 'SOS desk, orders, approvals', group: 'eVaahan staff' },
  { id: 'superadmin', name: 'Super Admin', desc: 'Platform settings and admins', group: 'eVaahan staff' },
];
export const GROUPS = ['Own & drive', 'Repair & service', 'Sell & supply', 'Facilities', 'Mobility services', 'eVaahan staff'];
export const roleName = (id: string) => [...ROLES, ...STAFF].find((r) => r.id === id)?.name ?? id;
export const isStaff = (id: string) => STAFF.some((r) => r.id === id);
export const GARAGE_ROLES = ['garage', 'mechanic'];
export const SELLER_ROLES = ['parts', 'tools', 'dealer', 'showroom'];
export const DESK_ROLES = ['admin', 'superadmin', 'towing'];

export type Vehicle = {
  reg: string; model: string; cat: string; use: string; fuel: string; year: number; km: number;
  ins: string; puc: string; pucSt: string; permit?: string; fit?: string; fitSt?: string; cap?: string; drv?: string;
};
export type Product = {
  id: number; n: string; cat?: string; sub: string; brand: string; p: number; mrp: number; ins: number; war: string;
  q: string; r: number; rv: number; fit: string[]; spec: [string, string][]; s: string; del: number; ic: string; pn?: string;
};
export const PRODUCTS = sample.products as Product[];

export const VCATS: [string, IconName][] = [
  ['Private car', 'car'], ['Two-wheeler', 'car'], ['EV car', 'bolt'], ['Auto rickshaw', 'car'], ['E-rickshaw / Toto', 'bolt'],
  ['3W cargo loader', 'box'], ['Pickup / daala', 'box'], ['Mini truck', 'box'], ['Truck', 'box'], ['Bus', 'users'],
];

// Service schedule: [item, every km (0 = time only), every months, typical cost]
export const SCH: Record<string, [string, number, number, number][]> = {
  car: [['Engine oil & oil filter', 10000, 12, 2200], ['Air filter', 20000, 24, 450], ['AC cabin filter', 15000, 12, 500], ['Brake pads', 20000, 24, 2400], ['Brake fluid', 40000, 24, 600], ['Coolant', 40000, 36, 900], ['Spark plugs', 40000, 48, 1200], ['Wheel alignment & balancing', 10000, 12, 700], ['Tyre rotation', 10000, 12, 300], ['Battery check', 10000, 12, 0], ['Clutch inspection', 40000, 36, 0], ['Gear oil', 60000, 48, 1500]],
  '2w': [['Engine oil', 3000, 6, 450], ['Air filter', 12000, 12, 250], ['Spark plug', 10000, 12, 180], ['Brake shoes', 10000, 12, 350], ['Drive belt / chain kit', 20000, 24, 1200], ['Battery check', 6000, 6, 0], ['Tyre check', 5000, 6, 0]],
  ev: [['Brake pads', 20000, 24, 2600], ['Tyre rotation & alignment', 10000, 12, 800], ['Cabin filter', 15000, 12, 600], ['HV battery health check', 10000, 12, 0], ['Battery coolant', 50000, 48, 1800], ['Software update', 10000, 12, 0]],
  auto: [['Engine oil', 5000, 6, 500], ['CNG kit service', 10000, 12, 800], ['CNG cylinder hydro-test', 0, 36, 1500], ['Clutch & brake adjustment', 5000, 6, 300], ['Air filter', 10000, 12, 200], ['Spark plug', 10000, 12, 150], ['Tyre check', 5000, 6, 0]],
  toto: [['Battery health & terminals', 3000, 1, 0], ['Motor & controller check', 5000, 3, 300], ['Brake shoes', 5000, 6, 250], ['Tyres', 8000, 12, 1800], ['Wiring & lights', 5000, 6, 200], ['Suspension greasing', 3000, 3, 150]],
  cv: [['Engine oil & filter (diesel)', 10000, 6, 3200], ['Fuel filter', 20000, 12, 800], ['Chassis greasing', 5000, 1, 300], ['Leaf spring inspection', 10000, 6, 0], ['Clutch plate check', 30000, 24, 0], ['Brake liners', 20000, 12, 2200], ['Tyre rotation', 10000, 6, 300], ['Air filter', 20000, 12, 700], ['Fitness certificate renewal', 0, 24, 1200]],
};

export const RSTEPS = ['Requested', 'Accepted', 'Estimate', 'In service', 'Ready', 'Delivered'];
export const GARS = [
  { n: 'Auto Care Garage', a: 'Sector II, Salt Lake', km: 1.1, r: 4.5 },
  { n: 'Bike Doctor', a: 'Lake Town', km: 2.3, r: 4.4 },
  { n: 'Commercial Vehicle Works', a: 'Ultadanga', km: 3.8, r: 4.3 },
  { n: 'EV Point Service', a: 'New Town', km: 3.9, r: 4.6 },
  { n: 'Speed Fix Garage', a: 'Behala', km: 9.4, r: 4.0 },
];
export const MECHS = [
  { n: 'Kartik Pal', sk: 'Car & bike, electricals', km: 0.9, r: 4.7 },
  { n: 'Bapi Das', sk: 'Car accessories, AC', km: 1.6, r: 4.6 },
  { n: 'Rafiq Mondal', sk: 'Commercial, 3W & diesel', km: 2.4, r: 4.5 },
];
export type InstallMode = 'Self' | 'Garage' | 'Mechanic';
export const OSTEPS: Record<InstallMode, string[]> = {
  Self: ['Ordered', 'Packed', 'Shipped', 'Delivered'],
  Garage: ['Ordered', 'Shipped to garage', 'Received at garage', 'Installation scheduled', 'Installed'],
  Mechanic: ['Ordered', 'Part with mechanic', 'Mechanic on the way', 'Installed'],
};
export const SHOP_CATS = ['All', 'Engine & oil', 'Brakes', 'Tyres & wheels', 'Batteries', 'Lights & electricals', 'Filters', 'Interior', 'Exterior & body', 'Car care', 'Safety', 'Electronics & GPS', 'Tools & garage', 'Commercial vehicle', 'EV accessories', 'Two-wheeler'];
export const COUPONS: Record<string, { label: string; min: number; calc: (parts: number, labour: number, safety: number) => number }> = {
  FIRST100: { label: '₹100 off on orders above ₹999', min: 999, calc: () => 100 },
  FIT50: { label: '50% off installation labour', min: 0, calc: (_p, l) => Math.round(l / 2) },
  SAFE10: { label: '10% off safety items', min: 0, calc: (_p, _l, s) => Math.round(s / 10) },
};

// Roadside services: [group, icon, [name, icon, base price, eta minutes, options]]
export type RsaService = { g: string; n: string; ic: IconName; p: number; eta: number; o: string[] };
const RSAS: [string, IconName, [string, IconName, number, number, string[]][]][] = [
  ['Breakdown & repair', 'wrench', [['Flat tyre / puncture', 'grid', 299, 20, ['Tubeless puncture fix', 'Fit my spare tyre', 'Need a new tyre']], ['Battery jump-start', 'bolt', 349, 20, ['Car', 'Two-wheeler', 'Truck / bus']], ['Battery replacement', 'bolt', 3499, 40, ['Bring a new battery (price as per model)', 'Check first, then decide']], ["Engine won't start", 'wrench', 399, 25, ['Cranks but no start', 'No crank at all', 'Warning lights on']], ['Overheating', 'info', 399, 25, ['Coolant leak', 'Fan not working', 'Not sure']], ['Brake / clutch problem', 'wrench', 499, 30, ['Brake', 'Clutch', 'Gear stuck']], ['Minor repair at spot', 'wrench', 399, 25, ['Electrical', 'Belt / hose', 'Lights', 'Other']], ['Flat tyre on truck / bus', 'grid', 899, 45, ['Change with spare', 'Tube repair']]]],
  ['Fuel & charging', 'fuel', [['Fuel delivery', 'fuel', 199, 30, ['Petrol 5 L', 'Diesel 5 L', 'Diesel 20 L (trucks)']], ['Wrong fuel filled', 'fuel', 2499, 45, ['Engine not started yet', 'Engine was started']], ['EV mobile charging', 'bolt', 799, 40, ['Car (CCS2)', 'Two-wheeler / three-wheeler']], ['CNG ran out', 'fuel', 0, 35, ['Tow to nearest CNG station']]]],
  ['Towing & recovery', 'car', [['Flatbed towing', 'car', 1499, 35, ['Up to 25 km', '25–50 km', 'Over 50 km']], ['Wheel-lift towing', 'car', 999, 30, ['Up to 25 km', '25–50 km']], ['Two-wheeler towing', 'car', 599, 30, ['To my garage', 'To nearest garage']], ['Heavy vehicle towing', 'car', 4999, 60, ['Truck', 'Bus', 'Tractor / trailer']], ['Crane recovery (ditch, water)', 'sos', 6999, 60, ['Vehicle in ditch', 'Vehicle in water / flood', 'Overturned']], ['Stuck in mud / sand (winch)', 'sos', 2999, 50, ['Mud', 'Sand', 'Snow']]]],
  ['Keys & access', 'lock', [['Locked out', 'lock', 599, 30, ['Keys inside the car', 'Keys lost']], ['Lost key: duplicate on spot', 'lock', 2499, 60, ['Normal key', 'Remote / smart key']], ['Key broken in lock', 'lock', 699, 35, ['Door lock', 'Ignition']]]],
  ['Accident & safety', 'shield', [['Accident help', 'plus', 0, 15, ['Minor, no injuries', 'Someone is hurt (also call 108)', 'Vehicle not drivable']], ['Spot survey for insurance', 'shield', 0, 90, ['Start a claim and send a surveyor']], ['Safe escort (women & night travel)', 'users', 0, 20, ['Stay with me till help arrives', 'Escort to a safe place']]]],
  ['Travel continuity', 'compass', [['Replacement driver', 'user', 899, 40, ['Driver unwell', 'Long trip, need relief', 'After a late night']], ['Taxi to continue journey', 'car', 0, 20, ['Book a cab from my location']], ['Safe vehicle custody', 'lock', 299, 40, ['Keep my vehicle overnight', 'Until repair']], ['Spare part delivery', 'box', 149, 60, ['Tyre', 'Battery', 'Bulb / fuse', 'Other']]]],
];
export const RSA_GROUPS = RSAS.map(([g, ic]) => ({ g, ic }));
export const RSA_SERVICES: RsaService[] = RSAS.flatMap(([g, , list]) => list.map(([n, ic, p, eta, o]) => ({ g, n, ic, p, eta, o })));
export const RSA_STEPS = ['Requested', 'Partner assigned', 'On the way', 'Arrived', 'Resolved'];
export const PLANS: [string, number, string][] = [
  ['Basic', 499, '2 free call-outs a year · towing up to 25 km · fuel delivery (fuel extra)'],
  ['Plus', 999, 'Unlimited call-outs · towing up to 50 km · key lockout · replacement driver once'],
  ['Pro', 1799, 'Everything in Plus · towing up to 100 km · hotel & taxi on breakdown · all your vehicles'],
];

export const LOC: Record<string, [string, IconName, string[]]> = {
  fuel: ['Fuel', 'fuel', ['City Fuels, Sector V', 'Highway Fuel Point, EM Bypass', 'Lake Town Filling Station']],
  ev: ['EV charging', 'bolt', ['FastCharge Hub, City Centre 2 (60 kW)', 'EV Point, Sector III (30 kW)']],
  toll: ['Toll plaza', 'toll', ['Dankuni toll plaza, NH19', 'Kolaghat toll plaza, NH16', 'Vivekananda Setu toll, Bally']],
  dhaba: ['Dhaba', 'food', ['Highway Punjabi Dhaba, NH19', 'Annapurna Bengali Hotel & Dhaba, NH16', 'Ma Tara Line Hotel, NH12']],
  stay: ['Hotel & homestay', 'home', ['Highway Inn, Kharagpur', 'Transit Lodge, Durgapur', 'City Stay, Salt Lake']],
  parking: ['Parking', 'car', ['Multi-level parking, Sector V', 'Central Park lot']],
  puc: ['PUC centre', 'doc', ['Green PUC, Karunamoyee', 'Salt Lake PUC Testing']],
  rto: ['RTO office', 'store', ['RTO Salt Lake', 'Beltala Motor Vehicles Dept.']],
  hosp: ['Hospital', 'plus', ['City Hospital, Salt Lake (24×7 emergency)', 'Lake Town Nursing Home']],
  police: ['Police station', 'shield', ['Bidhannagar North PS', 'Electronic Complex PS']],
  tow: ['Towing', 'sos', ['Raju Towing Services', '24×7 Crane & Tow']],
  garage: ['Garage', 'wrench', ['Auto Care Garage', 'Speed Fix Garage']],
  tyre: ['Tyre shop', 'grid', ['Tyre World, Ultadanga']],
  wash: ['Car wash', 'spk', ['Sparkle Car Spa']],
  weigh: ['Weighbridge', 'grid', ['Dankuni Weighbridge (60 t)', 'Kona Expressway Dharam Kanta (40 t)']],
  parts: ['Spare parts', 'box', ['Mullick Bazar parts market', 'Bhowanipore Auto Spares']],
};

export const CSTEPS = ['Intimated', 'Documents verified', 'Surveyor assigned', 'Survey done', 'Estimate approved', 'Repair in progress', 'Final bill', 'Settled'];

export const FAQ: [string, [string, string][]][] = [
  ['Wallet & payments', [['How do I add money?', 'Wallet → Add money, using UPI, card or net banking.'], ['A payment failed but money was deducted', 'It is reversed automatically within 3–5 working days. Raise a ticket with the transaction ID if not.']]],
  ['Bookings & orders', [['How do I cancel an order?', 'Open My orders; cancel before it is packed for a full refund.'], ['My mechanic did not come', 'Raise a ticket from the order. We reschedule or refund the labour.']]],
  ['Documents & KYC', [['Is DigiLocker accepted?', 'Yes. DigiLocker copies of RC and licence are valid documents.']]],
  ['Safety', [['What happens when I press SOS?', 'Your request goes to the eVaahan desk and your emergency contacts; for injuries call 112 too.']]],
];
