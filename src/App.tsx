import { useEffect, type ReactNode } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { DESK_ROLES, GARAGE_ROLES, SELLER_ROLES, isStaff } from './data/catalog';
import Cart from './pages/Cart';
import Docs from './pages/Docs';
import Fastag from './pages/Fastag';
import Help from './pages/Help';
import Home from './pages/Home';
import Insurance from './pages/Insurance';
import Ira from './pages/Ira';
import Login from './pages/Login';
import More from './pages/More';
import Nearby from './pages/Nearby';
import Orders from './pages/Orders';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/Profile';
import Service from './pages/Service';
import Shop from './pages/Shop';
import Sos from './pages/Sos';
import VehicleDetail from './pages/VehicleDetail';
import Vehicles from './pages/Vehicles';
import Wallet from './pages/Wallet';
import Work from './pages/Work';
import { useApp, useMe } from './store';
import { FeedbackHost } from './ui/feedback';
import { Icon, Txt, View, type IconName } from './ui/kit';
import { useColors } from './ui/theme';

/** Loads the session once, then keeps the data fresh so hand-offs between roles appear without a reload. */
function useBootstrap() {
  const ready = useApp((s) => s.ready);
  const signedIn = useApp((s) => !!s.token && !!s.account);
  useEffect(() => { void useApp.getState().init(); }, []);
  useEffect(() => {
    if (!signedIn) return;
    const tick = () => { if (!document.hidden) void useApp.getState().refresh(); };
    const t = setInterval(tick, 8000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, [signedIn]);
  return ready;
}

const TITLES: Record<string, string> = {
  '/cart': 'Cart', '/orders': 'My orders', '/service': 'Maintenance & service', '/sos': 'Roadside & SOS', '/fastag': 'FASTag, challans & RTO',
  '/docs': 'Document vault', '/insurance': 'Insurance', '/nearby': 'Nearby', '/ira': 'IRA assistant', '/profile': 'Profile & settings', '/help': 'Help & support',
};

/** Phone-width column centred on the page, like the mobile app. */
function Frame({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', minHeight: '100vh', background: c.bg, position: 'relative', boxShadow: '0 0 0 1px ' + c.line }}>
      {children}
    </div>
  );
}

function StackLayout() {
  const c = useColors();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? (pathname.startsWith('/product') ? 'Product' : pathname.startsWith('/vehicle') ? 'Vehicle' : '');
  return (
    <>
      <header style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 8, height: 52, padding: '0 12px', background: c.bg, borderBottom: `1px solid ${c.line}` }}>
        <button type="button" aria-label="Back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} style={{ all: 'unset', cursor: 'pointer', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10 }}>
          <Icon name="up" color={c.ink} size={20} />
        </button>
        <Txt w={800} size={17}>{title}</Txt>
      </header>
      <Outlet />
    </>
  );
}

function TabsLayout() {
  const c = useColors();
  const me = useMe();
  const staff = isStaff(me.role);
  const hasDesk = staff || [...DESK_ROLES, ...GARAGE_ROLES, ...SELLER_ROLES].includes(me.role);
  const tabs: [string, string, IconName, boolean][] = [
    ['/', 'Home', 'home', true],
    ['/vehicles', 'Vehicles', 'car', !staff],
    ['/work', 'Desk', 'clip', hasDesk],
    ['/shop', 'Shop', 'cart', !staff],
    ['/wallet', 'Wallet', 'wallet', true],
    ['/more', 'More', 'menu', true],
  ];
  return (
    <>
      <div style={{ paddingBottom: 72 }}><Outlet /></div>
      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 640, display: 'flex', background: c.bg, borderTop: `1px solid ${c.line}`, zIndex: 10, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {tabs.filter((t) => t[3]).map(([to, label, icon]) => (
          <NavLink key={to} to={to} end style={{ flex: 1, textDecoration: 'none' }}>
            {({ isActive }) => (
              <View style={{ alignItems: 'center', gap: 2, padding: '8px 0 10px' }}>
                <Icon name={icon} size={22} color={isActive ? c.br : c.mute} />
                <Txt size={11} w={700} color={isActive ? c.br : c.mute}>{label}</Txt>
              </View>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default function App() {
  const hydrated = useBootstrap();
  const signedIn = useApp((s) => !!s.token && !!s.account);
  const c = useColors();
  if (!hydrated) return <div style={{ minHeight: '100vh', background: c.bg }} />;

  return (
    <Frame>
      {signedIn ? (
        <Routes>
          <Route element={<TabsLayout />}>
            <Route index element={<Home />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="work" element={<Work />} />
            <Route path="shop" element={<Shop />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="more" element={<More />} />
          </Route>
          <Route element={<StackLayout />}>
            <Route path="vehicle/:reg" element={<VehicleDetail />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="orders" element={<Orders />} />
            <Route path="service" element={<Service />} />
            <Route path="sos" element={<Sos />} />
            <Route path="fastag" element={<Fastag />} />
            <Route path="docs" element={<Docs />} />
            <Route path="insurance" element={<Insurance />} />
            <Route path="nearby" element={<Nearby />} />
            <Route path="ira" element={<Ira />} />
            <Route path="profile" element={<Profile />} />
            <Route path="help" element={<Help />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
      <FeedbackHost />
    </Frame>
  );
}
