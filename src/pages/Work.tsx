// Work desk: where the other side of each hand-off acts.
//  - garages and mechanics: service requests from owners
//  - sellers: parts orders
//  - admin desk and towing partners: roadside / SOS requests
import { useState } from 'react';
import { DESK_ROLES, GARAGE_ROLES, MECHS, OSTEPS, RSA_STEPS, RSTEPS, SELLER_ROLES, roleName } from '../data/catalog';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { report } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Divider, Empty, Row, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

const PARTNERS = ['Raju Towing Services', '24×7 Crane & Tow', ...MECHS.map((m) => m.n + ' (mechanic)')];
const GARAGE_NEXT = ['Accept job', 'Send estimate', '', 'Mark ready', 'Mark delivered'];

export default function Work() {
  const c = useColors();
  const me = useMe();
  const { deskJobs: jobs, deskOrders: orders, deskSos: sos, garageAdvance, sellerAdvance, deskAdvance } = useApp();
  const admin = me.role === 'admin' || me.role === 'superadmin';
  const seesJobs = admin || GARAGE_ROLES.includes(me.role);
  const seesOrders = admin || SELLER_ROLES.includes(me.role);
  const seesSos = DESK_ROLES.includes(me.role);
  const [partner, setPartner] = useState(PARTNERS[0]);

  const openSos = sos.filter((s) => s.step < 4);
  const openJobs = jobs.filter((j) => j.step < 5);
  const openOrders = orders.filter((o) => !o.cancelled && o.step < OSTEPS[o.mode].length - 1);

  return (
    <Screen title="Work desk" sub={roleName(me.role)}>
      {!seesJobs && !seesOrders && !seesSos && <Empty text="Listing and verification tools for executives come with the backend." />}

      {seesSos && (
        <Card title="Roadside & SOS requests" right={<Badge label={`${openSos.length} open`} tone={openSos.length ? 'bad' : 'ok'} />}>
          {openSos.length === 0 && <Empty text="No open requests." />}
          {openSos.map((s, i) => (
            <View key={s.id} style={{ gap: 6 }}>
              {i > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt w={800} style={{ flex: 1 }}>{s.service}</Txt>
                <Badge label={RSA_STEPS[s.step]} tone="warn" />
              </Row>
              <Txt size={13} color={c.mute}>{s.code} · {s.byName} · {s.mobile} · {s.v} · {s.option} · {s.area} · {s.created}</Txt>
              {s.step === 0 ? (
                <>
                  <Chips items={PARTNERS} value={partner} onChange={setPartner} />
                  <Btn label={`Assign ${partner}`} kind="sos" onPress={async () => { report(await deskAdvance(s.id, partner), 'Partner assigned'); }} />
                </>
              ) : (
                <Btn label={`Mark: ${RSA_STEPS[s.step + 1]}`} kind="pri" onPress={async () => { report(await deskAdvance(s.id), RSA_STEPS[s.step + 1]); }} />
              )}
            </View>
          ))}
        </Card>
      )}

      {seesJobs && (
        <Card title="Service job cards" right={<Badge label={`${openJobs.length} open`} tone="info" />}>
          {openJobs.length === 0 && <Empty text="No service requests yet. Sign in as an owner and book a service to see one arrive here." />}
          {openJobs.map((j, i) => (
            <View key={j.id} style={{ gap: 6 }}>
              {i > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt w={800} style={{ flex: 1 }}>{j.task}</Txt>
                <Badge label={RSTEPS[j.step]} tone={j.step === 2 ? 'warn' : 'info'} />
              </Row>
              <Txt size={13} color={c.mute}>{j.code} · {j.byName} · {j.v} {j.model} · {j.garage} · {j.mode}</Txt>
              {j.step === 2 ? (
                <Txt size={13} color={c.warn}>Estimate sent ({inr(j.est?.reduce((s, [, x]) => s + x, 0) ?? 0)}). Waiting for the customer to approve and pay.</Txt>
              ) : (
                <Btn label={GARAGE_NEXT[j.step]} kind="pri" onPress={async () => { report(await garageAdvance(j.id), 'Updated. The customer sees it now.'); }} />
              )}
              {j.step === 3 && <Txt size={13} color={c.mute}>Paid {inr(j.paid)}. Payout goes to you on delivery.</Txt>}
            </View>
          ))}
        </Card>
      )}

      {seesOrders && (
        <Card title="Parts orders" right={<Badge label={`${openOrders.length} open`} tone="info" />}>
          {openOrders.length === 0 && <Empty text="No open orders." />}
          {openOrders.map((o, i) => {
            const steps = OSTEPS[o.mode];
            return (
              <View key={o.id} style={{ gap: 6 }}>
                {i > 0 && <Divider />}
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt w={800} style={{ flex: 1 }}>{o.n} × {o.qty}</Txt>
                  <Badge label={steps[o.step]} tone="info" />
                </Row>
                <Txt size={13} color={c.mute}>{o.code} · {o.byName} · {o.veh} · {o.seller}{o.mode !== 'Self' ? ` · fit by ${o.who}` : ''} · {inr(o.paid)}</Txt>
                <Btn label={`Mark: ${steps[o.step + 1]}`} kind="pri" onPress={async () => { report(await sellerAdvance(o.id), steps[o.step + 1]); }} />
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
