import { useNavigate } from 'react-router-dom';
import { isStaff, roleName } from '../data/catalog';
import { maskMobile } from '../logic';
import { useApp, useMe } from '../store';
import { confirm } from '../ui/feedback';
import { Btn, Card, Divider, Item, Screen, View, type IconName } from '../ui/kit';
import { useColors } from '../ui/theme';

const LINKS: [string, string, IconName, string][] = [
  ['Maintenance & service', 'Schedules, garages, service requests', 'wrench', '/service'],
  ['Roadside & SOS', 'Breakdown, towing, accident help', 'sos', '/sos'],
  ['FASTag, challans & RTO', 'Recharge, pay challans, road tax', 'tag', '/fastag'],
  ['My orders', 'Parts orders and fitting', 'box', '/orders'],
  ['Document vault', 'RC, insurance, PUC, licence', 'doc', '/docs'],
  ['Insurance', 'Policies and claims', 'shield', '/insurance'],
  ['Nearby', 'Fuel, EV charging, tolls, hospitals', 'pin', '/nearby'],
  ['IRA assistant', 'Ask about your vehicles and wallet', 'mic', '/ira'],
  ['Profile & settings', 'Name, area, role', 'user', '/profile'],
  ['Help & support', 'FAQs and contact', 'info', '/help'],
];

export default function More() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const signOut = useApp((s) => s.signOut);
  const links = isStaff(me.role) ? LINKS.filter(([, , , h]) => ['/profile', '/help', '/nearby'].includes(h)) : LINKS;
  return (
    <Screen title={me.name} sub={`${roleName(me.role)} · ${maskMobile(me.mobile)}`}>
      <Card>
        {links.map(([t, s, icon, to], i) => (
          <View key={t}>
            {i > 0 && <Divider />}
            <Item icon={icon} iconColor={icon === 'sos' ? c.sos : undefined} title={t} sub={s} onPress={() => go(to)} />
          </View>
        ))}
      </Card>
      <Btn label="Sign out" icon="logout" onPress={() => confirm({ title: 'Sign out?', body: 'Your data stays in this browser.', ok: 'Sign out', onOk: signOut })} />
    </Screen>
  );
}
