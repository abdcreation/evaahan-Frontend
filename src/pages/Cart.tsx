import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { COUPONS, PRODUCTS } from '../data/catalog';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report, toast } from '../ui/feedback';
import { Btn, Card, Divider, Empty, Field, Row, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Cart() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const { setCartQty, checkout } = useApp();
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('');

  const lines = me.cart.map((l) => {
    const p = PRODUCTS.find((x) => x.id === l.pid)!;
    return { l, p, parts: p.p * l.qty, labour: l.mode === 'Self' ? 0 : p.ins };
  });
  const parts = lines.reduce((s, x) => s + x.parts, 0);
  const labour = lines.reduce((s, x) => s + x.labour, 0);
  const safety = lines.filter((x) => x.p.sub === 'Safety').reduce((s, x) => s + x.parts, 0);
  const cp = applied ? COUPONS[applied] : undefined;
  const discount = cp && parts + labour >= cp.min ? Math.min(cp.calc(parts, labour, safety), parts + labour) : 0;
  const total = parts + labour - discount;

  const apply = () => {
    const k = code.trim().toUpperCase();
    const coupon = COUPONS[k];
    if (!coupon) return toast('This code is not valid.');
    if (parts + labour < coupon.min) return toast(`This code needs an order above ${inr(coupon.min)}.`);
    setApplied(k);
    toast(coupon.label);
  };
  const pay = () =>
    confirm({
      title: `Pay ${inr(total)}?`,
      body: `From your eVaahan wallet (balance ${inr(me.bal)}). You can cancel for a full refund until the seller packs it.`,
      ok: 'Pay now',
      onOk: async () => {
        if (report(await checkout(applied, discount), 'Order placed')) go('/orders', { replace: true });
      },
    });

  if (!lines.length)
    return (
      <Screen title="Your cart">
        <Empty text="Your cart is empty." />
        <Btn label="Browse parts" kind="pri" onPress={() => go('/shop', { replace: true })} />
      </Screen>
    );

  return (
    <Screen title="Your cart">
      <Card>
        {lines.map(({ l, p, labour: lab }, i) => (
          <View key={i} style={{ gap: 6 }}>
            {i > 0 && <Divider />}
            <Txt w={700}>{p.n}</Txt>
            <Txt size={13} color={c.mute}>
              For {l.veh} · {l.mode === 'Self' ? 'delivered to you' : `fitted by ${l.who} (+${inr(lab)})`}
            </Txt>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row>
                <Btn label="−" small onPress={() => setCartQty(i, l.qty - 1)} />
                <Txt w={800}>{l.qty}</Txt>
                <Btn label="+" small onPress={() => setCartQty(i, Math.min(10, l.qty + 1))} />
              </Row>
              <Txt w={800}>{inr(p.p * l.qty + lab)}</Txt>
            </Row>
          </View>
        ))}
      </Card>
      <Card title="Coupon">
        <Field label="Code" value={code} onChangeText={setCode} uppercase placeholder="FIRST100, FIT50 or SAFE10" />
        <Btn label={applied ? `Applied: ${applied}` : 'Apply'} onPress={apply} />
      </Card>
      <Card tone="sf">
        {([['Parts', parts], ['Fitting', labour], ['Discount', discount ? -discount : 0]] as [string, number][]).map(([k, v]) => (
          <Row key={k} style={{ justifyContent: 'space-between' }}>
            <Txt color={c.mute}>{k}</Txt>
            <Txt w={600}>{v < 0 ? '−' + inr(-v) : inr(v)}</Txt>
          </Row>
        ))}
        <Divider />
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt w={800}>Total</Txt>
          <Txt w={800} size={20}>{inr(total)}</Txt>
        </Row>
        <Btn label={`Pay ${inr(total)} from wallet`} kind="pri" onPress={pay} />
        {me.bal < total && <Txt size={13} color={c.bad}>Your balance is {inr(me.bal)}. Add money first.</Txt>}
      </Card>
    </Screen>
  );
}
