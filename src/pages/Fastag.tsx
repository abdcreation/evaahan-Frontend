import { useState } from 'react';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Divider, Field, Item, Row, Screen, Txt, View, toneOf } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Fastag() {
  const c = useColors();
  const me = useMe();
  const { rechargeTag, payChallan } = useApp();
  const [reg, setReg] = useState(me.tags[0]?.reg ?? '');
  const [amt, setAmt] = useState('500');
  const n = Number(amt);
  const pending = me.challans.filter((x) => x.st === 'Pending');

  return (
    <Screen title="FASTag, challans & RTO">
      <Card title="FASTag">
        {me.tags.map((t) => (
          <Item key={t.reg} icon="tag" title={t.reg} sub={t.id} right={<Txt w={800} color={t.bal < 500 ? c.warn : c.ink}>{inr(t.bal)}</Txt>} />
        ))}
        <Divider />
        <Txt w={700}>Recharge</Txt>
        <Chips items={me.tags.map((t) => t.reg)} value={reg} onChange={setReg} />
        <Field label="Amount (₹)" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" />
        <Chips items={['200', '500', '1000', '2000']} value={amt} onChange={setAmt} />
        <Btn
          label={`Recharge ${inr(n || 0)}`}
          kind="pri"
          disabled={!n || !reg}
          onPress={() => confirm({ title: `Recharge ${reg} with ${inr(n)}?`, body: `From your wallet (balance ${inr(me.bal)}).`, ok: 'Recharge', onOk: async () => { report(await rechargeTag(reg, n), `FASTag ${reg} recharged`); } })}
        />
      </Card>

      <Card title="e-Challans" right={pending.length ? <Badge label={`${pending.length} unpaid`} tone="bad" /> : undefined}>
        {me.challans.map((x, i) => (
          <View key={x.id} style={{ gap: 6 }}>
            {i > 0 && <Divider />}
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt w={700} style={{ flex: 1 }}>{x.o}</Txt>
              <Txt w={800}>{inr(x.a)}</Txt>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt size={13} color={c.mute}>{x.ref} · {x.reg} · {x.d}</Txt>
              {x.st === 'Pending' ? (
                <Btn label="Pay" small kind="pri" onPress={() => confirm({ title: `Pay challan ${inr(x.a)}?`, body: `${x.o} on ${x.d}, ${x.reg}. From your wallet.`, ok: 'Pay', onOk: async () => { report(await payChallan(x.id), 'Challan paid'); } })} />
              ) : (
                <Badge label={x.st} tone="ok" />
              )}
            </Row>
          </View>
        ))}
        <Txt size={13} color={c.mute}>Sample challans. Live lookup needs the Parivahan connection on the backend.</Txt>
      </Card>

      <Card title="Road tax & RTO fees">
        {me.veh.slice(0, 3).map((v) => {
          const t = me.docs.find((d) => d.v === v.reg && d.c === 'RC');
          return <Item key={v.reg} icon="store" title={v.reg} sub={t ? t.exp : 'RC details from Vahan once connected'} right={<Badge label={t ? 'RC on file' : 'Add RC'} tone={toneOf(t ? 'ok' : 'due')} />} />;
        })}
      </Card>
    </Screen>
  );
}
