import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRODUCTS, SHOP_CATS } from '../data/catalog';
import { discountPct, inr } from '../logic';
import { useMe } from '../store';
import { Badge, Btn, Chips, Field, Icon, Row, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Shop() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const regs = ['All vehicles', ...me.veh.map((v) => v.reg)];
  const [veh, setVeh] = useState('All vehicles');
  const vcat = me.veh.find((v) => v.reg === veh)?.cat;
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return PRODUCTS.filter((p) => (cat === 'All' || p.sub === cat) && (!vcat || p.fit.includes(vcat)) && (!t || (p.n + ' ' + p.brand).toLowerCase().includes(t)));
  }, [q, cat, vcat]);
  const cartN = me.cart.reduce((s, l) => s + l.qty, 0);

  return (
    <Screen
      title="Parts & accessories"
      sub="Genuine, OEM and aftermarket, with fitting"
      right={<Btn label={cartN ? `Cart (${cartN})` : 'Cart'} icon="cart" small kind={cartN ? 'pri' : 'plain'} onPress={() => go('/cart')} />}>
      <Field label="Search" value={q} onChangeText={setQ} placeholder="Brake pads, dash camera, battery…" />
      <Chips items={regs} value={veh} onChange={setVeh} />
      <Chips items={SHOP_CATS} value={cat} onChange={setCat} />
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt color={c.mute}>{list.length} items{vcat ? ` that fit ${veh}` : ''}</Txt>
        <Btn label="My orders" kind="ghost" small onPress={() => go('/orders')} />
      </Row>
      {list.map((p) => (
        <button key={p.id} type="button" onClick={() => go(`/product/${p.id}`)} style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 12, border: `1px solid ${c.line}`, borderRadius: 16, padding: 12, boxSizing: 'border-box' }}>
          <View style={{ width: 64, height: 64, borderRadius: 12, background: c.sf, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name={p.ic} size={28} color={c.br2} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt w={700} lines={2}>{p.n}</Txt>
            <Txt size={13} color={c.mute}>{p.brand} · ★ {p.r} ({p.rv})</Txt>
            <Row gap={8} wrap>
              <Txt w={800} size={17}>{inr(p.p)}</Txt>
              <Txt size={13} color={c.mute} style={{ textDecoration: 'line-through' }}>{inr(p.mrp)}</Txt>
              <Txt size={13} w={700} color={c.ok}>{discountPct(p)}% off</Txt>
            </Row>
            <Badge label={p.q} tone={p.q.startsWith('Genuine') ? 'ok' : p.q.startsWith('OEM') ? 'info' : 'mute'} />
          </View>
        </button>
      ))}
    </Screen>
  );
}
