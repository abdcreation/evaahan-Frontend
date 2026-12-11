import { useNavigate, useParams } from 'react-router-dom';
import { dueText, health, inr, num, schedule } from '../logic';
import { useMe } from '../store';
import { Badge, Btn, Card, Divider, Empty, Item, Screen, Txt, View, toneOf } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function VehicleDetail() {
  const c = useColors();
  const go = useNavigate();
  const { reg } = useParams();
  const me = useMe();
  const v = me.veh.find((x) => x.reg === reg);
  if (!v) return <Screen title="Vehicle not found"><Empty text="This vehicle is not in your list." /></Screen>;
  const s = schedule(v);
  const h = health(v);
  const hist = me.maint.filter((m) => m.v === v.reg);
  const docs = me.docs.filter((d) => d.v === v.reg);
  const rows: [string, string | undefined][] = [
    ['Category', v.cat], ['Use', v.use], ['Fuel', v.fuel], ['Year', String(v.year)], ['Odometer', num(v.km) + ' km'],
    ['Insurance till', v.ins], ['PUC', v.puc], ['Permit', v.permit], ['Fitness', v.fit], ['Capacity', v.cap], ['Driver', v.drv],
  ];
  return (
    <Screen title={v.model} sub={v.reg}>
      <Card tone="sf">
        <Txt w={700}>Health score</Txt>
        <Txt size={32} w={800} color={h >= 80 ? c.ok : h >= 60 ? c.warn : c.bad}>{h}/100</Txt>
        <Txt size={13} color={c.mute}>Based on the service schedule for this kind of vehicle.</Txt>
      </Card>
      <Card title="Details">
        {rows.filter(([, val]) => !!val).map(([k, val]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <Txt color={c.mute}>{k}</Txt>
            <Txt w={600} style={{ textAlign: 'right' }}>{val}</Txt>
          </View>
        ))}
      </Card>
      <Card title="Service schedule">
        {s.map((x, i) => (
          <View key={x.n}>
            {i > 0 && <Divider />}
            <Item title={x.n} sub={`${dueText(x)}${x.c ? ' · about ' + inr(x.c) : ''}`} right={<Badge label={x.st} tone={x.st === 'OK' ? 'ok' : x.st === 'Overdue' ? 'bad' : 'warn'} />} />
          </View>
        ))}
        <Btn label="Book a service" kind="pri" icon="wrench" onPress={() => go(`/service?reg=${encodeURIComponent(v.reg)}`)} />
      </Card>
      <Card title="Service history">
        {hist.length === 0 && <Empty text="No service records yet." />}
        {hist.map((m, i) => <Item key={i} icon="wrench" title={m.s} sub={`${m.d} · ${inr(m.c)}\n${m.g}`} right={<Badge label={m.st} tone={toneOf(m.st)} />} />)}
      </Card>
      <Card title="Documents">
        {docs.length === 0 && <Empty text="No documents saved for this vehicle." />}
        {docs.map((d, i) => <Item key={i} icon="doc" title={d.n} sub={d.exp} right={<Badge label={d.c} tone={toneOf(d.st)} />} />)}
      </Card>
    </Screen>
  );
}
