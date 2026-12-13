import { useNavigate } from 'react-router-dom';
import { RSA_STEPS, RSTEPS, roleName } from '../data/catalog';
import { health, inr } from '../logic';
import { useApp, useMe } from '../store';
import { Badge, Btn, Card, Icon, Item, Row, Screen, Txt, View, type IconName } from '../ui/kit';
import LocateBar from '../ui/LocateBar';
import { useColors } from '../ui/theme';

const MODULES: [string, IconName, string][] = [
  ['Vehicles', 'car', '/vehicles'],
  ['Service', 'wrench', '/service'],
  ['FASTag & challans', 'tag', '/fastag'],
  ['Parts shop', 'box', '/shop'],
  ['Documents', 'doc', '/docs'],
  ['Insurance', 'shield', '/insurance'],
  ['Nearby', 'pin', '/nearby'],
  ['Ask IRA', 'mic', '/ira'],
];

export default function Home() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const jobs = useApp((s) => s.jobs).filter((j) => j.step < 5);
  const sos = useApp((s) => s.sos.find((x) => x.step < 4));

  const pucBad = me.veh.filter((v) => v.pucSt === 'bad');
  const pucWarn = me.veh.filter((v) => v.pucSt === 'warn');
  const challans = me.challans.filter((x) => x.st === 'Pending');
  const lowTags = me.tags.filter((t) => t.bal < 500);
  const weakest = [...me.veh].map((v) => ({ v, h: health(v) })).sort((a, b) => a.h - b.h)[0];

  const alerts: [string, string, 'bad' | 'warn', string][] = [
    ...pucBad.map((v): [string, string, 'bad', string] => [`PUC expired: ${v.reg}`, v.puc, 'bad', '/docs']),
    ...pucWarn.map((v): [string, string, 'warn', string] => [`PUC due: ${v.reg}`, v.puc, 'warn', '/docs']),
    ...(challans.length ? [[`${challans.length} unpaid challan${challans.length > 1 ? 's' : ''}`, inr(challans.reduce((s, x) => s + x.a, 0)) + ' due', 'bad', '/fastag'] as [string, string, 'bad', string]] : []),
    ...lowTags.map((t): [string, string, 'warn', string] => [`Low FASTag balance: ${t.reg}`, inr(t.bal) + ' left', 'warn', '/fastag']),
  ];

  return (
    <Screen title={`Hello, ${me.name.split(' ')[0]}`} sub={`${roleName(me.role)} · ${me.area}`} right={<Btn label="SOS" kind="sos" icon="sos" onPress={() => go('/sos')} />}>
      <LocateBar kind="plain" />
      <Card tone="br">
        <Txt color="#ffffffcc" w={600}>Wallet balance</Txt>
        <Txt size={32} w={800} color="#fff">{inr(me.bal)}</Txt>
        <Row>
          <Btn label="Add money" icon="plus" small onPress={() => go('/wallet')} />
          <Btn label="Pay / send" icon="send" small onPress={() => go('/wallet')} />
        </Row>
      </Card>

      {!!sos && (
        <Card title="Roadside help on the way" right={<Badge label={RSA_STEPS[sos.step]} tone="warn" />}>
          <Txt>{sos.service} · {sos.v}</Txt>
          <Btn label="Track request" kind="sos" onPress={() => go('/sos')} />
        </Card>
      )}

      {jobs.map((j) => (
        <Card key={j.id} title={j.task} right={<Badge label={RSTEPS[j.step]} tone={j.step === 2 ? 'warn' : 'info'} />}>
          <Txt color={c.mute}>{j.v} · {j.garage}</Txt>
          {j.step === 2 && <Btn label="Review estimate" kind="pri" onPress={() => go('/service')} />}
        </Card>
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {MODULES.map(([label, icon, to]) => (
          <button key={label} type="button" onClick={() => go(to)} style={{ border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '16px 4px', borderRadius: 12, background: c.sf, color: c.ink }}>
            <Icon name={icon} color={c.mute} size={24} />
            <Txt size={12} w={700} style={{ textAlign: 'center' }}>{label}</Txt>
          </button>
        ))}
      </div>

      <Card title="Needs attention">
        {alerts.length === 0 && <Txt color={c.mute}>All clear.</Txt>}
        {alerts.map(([t, s, tone, to]) => (
          <Item key={t} icon="info" iconColor={tone === 'bad' ? c.bad : c.warn} title={t} sub={s} onPress={() => go(to)} />
        ))}
      </Card>

      {!!weakest && (
        <Card title="Vehicle health">
          <Item icon="car" title={`${weakest.v.reg} · ${weakest.v.model}`} sub={`Health ${weakest.h}/100 · lowest of your ${me.veh.length} vehicles`} onPress={() => go(`/vehicle/${weakest.v.reg}`)} />
          <Btn label="Book a service" kind="pri" icon="wrench" onPress={() => go('/service')} />
        </Card>
      )}
      <View />
    </Screen>
  );
}
