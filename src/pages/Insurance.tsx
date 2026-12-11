import { CSTEPS } from '../data/catalog';
import { inr } from '../logic';
import { useMe } from '../store';
import { Badge, Card, Empty, Item, Screen, Steps, Txt } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Insurance() {
  const c = useColors();
  const me = useMe();
  return (
    <Screen title="Insurance" sub="Policies and claims">
      <Card title="My policies">
        {me.pol.map((p) => (
          <Item
            key={p.v}
            icon="shield"
            title={p.v}
            sub={`${p.t} · ${p.ins} · till ${p.exp}\nPremium ${inr(p.p)}${p.idv ? ` · IDV ${inr(p.idv)}` : ''}${p.ncb ? ` · NCB ${p.ncb}` : ''}`}
            right={<Badge label="Active" tone="ok" />}
          />
        ))}
        {me.veh.filter((v) => !me.pol.some((p) => p.v === v.reg)).map((v) => (
          <Item key={v.reg} icon="shield" iconColor={c.mute} title={v.reg} sub={`Not in app · insurance till ${v.ins}`} />
        ))}
      </Card>
      <Card title="Claims">
        {me.claims.length === 0 && <Empty text="No claims." />}
        {me.claims.map((cl) => (
          <Card key={cl.id} tone="sf" title={cl.id} right={<Badge label={CSTEPS[cl.st]} tone="info" />}>
            <Txt>{cl.t}</Txt>
            <Txt size={13} color={c.mute}>{cl.v} · {cl.ins} · {cl.mode} at {cl.gar} · {inr(cl.amt)}</Txt>
            <Steps steps={CSTEPS} at={cl.st} />
          </Card>
        ))}
      </Card>
      <Txt size={13} color={c.mute}>Quotes and filing new claims will be added with the insurer connections.</Txt>
    </Screen>
  );
}
