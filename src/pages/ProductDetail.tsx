import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GARS, MECHS, PRODUCTS, type InstallMode } from '../data/catalog';
import { discountPct, etaDate, inr } from '../logic';
import { useApp, useMe } from '../store';
import { toast } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Empty, Icon, Row, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

const MODES: InstallMode[] = ['Self', 'Garage', 'Mechanic'];

export default function ProductDetail() {
  const c = useColors();
  const go = useNavigate();
  const { id } = useParams();
  const p = PRODUCTS.find((x) => String(x.id) === id);
  const me = useMe();
  const addToCart = useApp((s) => s.addToCart);
  const [veh, setVeh] = useState(me.veh[0]?.reg ?? '');
  const [mode, setMode] = useState<InstallMode>('Self');
  const [who, setWho] = useState(GARS[0].n);
  const [qty, setQty] = useState(1);
  if (!p) return <Screen title="Not found"><Empty text="This product is no longer listed." /></Screen>;

  const vcat = me.veh.find((v) => v.reg === veh)?.cat;
  const fits = !vcat || p.fit.includes(vcat);
  const fitters = mode === 'Garage' ? GARS.map((g) => g.n) : MECHS.map((m) => m.n);
  const labour = mode === 'Self' || !p.ins ? 0 : p.ins;
  const total = p.p * qty + labour;

  const add = (to: boolean) => {
    if (!fits) return toast(`This part does not fit ${veh} (${vcat}).`);
    addToCart({ pid: p.id, qty, mode: labour ? mode : 'Self', who: labour ? who : '', veh });
    toast('Added to cart');
    if (to) go('/cart');
  };

  return (
    <Screen>
      <View style={{ height: 140, borderRadius: 16, background: c.sf, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={p.ic} size={64} color={c.br2} />
      </View>
      <Txt size={22} w={800}>{p.n}</Txt>
      <Row wrap>
        <Badge label={p.q} tone={p.q.startsWith('Genuine') ? 'ok' : 'info'} />
        <Txt color={c.mute}>★ {p.r} · {p.rv} reviews</Txt>
      </Row>
      <Row gap={8} wrap>
        <Txt size={26} w={800}>{inr(p.p)}</Txt>
        <Txt color={c.mute} style={{ textDecoration: 'line-through' }}>MRP {inr(p.mrp)}</Txt>
        <Txt w={700} color={c.ok}>{discountPct(p)}% off</Txt>
      </Row>
      <Txt color={c.mute}>Sold by {p.s} · delivery by {etaDate(p.del)} · warranty {p.war}</Txt>

      <Card title="For which vehicle?">
        <Chips items={me.veh.map((v) => v.reg)} value={veh} onChange={setVeh} />
        <Row>
          <Icon name={fits ? 'check' : 'x'} color={fits ? c.ok : c.bad} />
          <Txt w={700} color={fits ? c.ok : c.bad}>{fits ? `Fits your ${vcat ?? 'vehicle'}` : `Does not fit ${vcat}`}</Txt>
        </Row>
      </Card>

      {p.ins > 0 && (
        <Card title="Fitting">
          <Chips items={MODES} value={mode} onChange={(m) => { setMode(m); setWho(m === 'Garage' ? GARS[0].n : MECHS[0].n); }} />
          {mode === 'Self' && <Txt color={c.mute}>Delivered to you. Fit it yourself.</Txt>}
          {mode !== 'Self' && (
            <>
              <Txt color={c.mute}>{mode === 'Garage' ? 'Part is shipped to the garage and fitted there.' : 'A mechanic brings the part and fits it at your place.'} Fitting: {inr(p.ins)}</Txt>
              <Chips items={fitters} value={who} onChange={setWho} />
            </>
          )}
        </Card>
      )}

      <Card title="Specifications">
        {p.spec.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', gap: 12 }}>
            <Txt color={c.mute} style={{ width: 110, flexShrink: 0 }}>{k}</Txt>
            <Txt w={600} style={{ flex: 1 }}>{v}</Txt>
          </View>
        ))}
        {!!p.pn && <Txt size={13} color={c.mute}>Part no. {p.pn}</Txt>}
      </Card>

      <Card tone="sf">
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt w={700}>Quantity</Txt>
          <Row>
            <Btn label="−" small onPress={() => setQty(Math.max(1, qty - 1))} />
            <Txt w={800} size={18}>{qty}</Txt>
            <Btn label="+" small onPress={() => setQty(Math.min(10, qty + 1))} />
          </Row>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt w={700}>Total</Txt>
          <Txt w={800} size={20}>{inr(total)}</Txt>
        </Row>
        <Row>
          <Btn label="Add to cart" onPress={() => add(false)} style={{ flex: 1 }} disabled={!fits} />
          <Btn label="Buy now" kind="pri" onPress={() => add(true)} style={{ flex: 1 }} disabled={!fits} />
        </Row>
      </Card>
    </Screen>
  );
}
