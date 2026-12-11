import { useState } from 'react';
import { useMe } from '../store';
import { Badge, Card, Chips, Divider, Item, Screen, Txt, View, toneOf } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Docs() {
  const c = useColors();
  const me = useMe();
  const kinds = ['All', ...Array.from(new Set(me.docs.map((d) => d.c)))];
  const [k, setK] = useState('All');
  const list = me.docs.filter((d) => k === 'All' || d.c === k);
  return (
    <Screen title="Document vault" sub="RC, insurance, PUC, licence and invoices">
      <Chips items={kinds} value={k} onChange={setK} />
      <Card>
        {list.map((d, i) => (
          <View key={i}>
            {i > 0 && <Divider />}
            <Item icon="doc" iconColor={d.st === 'bad' ? c.bad : d.st === 'warn' ? c.warn : undefined} title={d.n} sub={`${d.v} · ${d.exp}`} right={<Badge label={d.st === 'ok' ? 'Valid' : d.st === 'warn' ? 'Due soon' : 'Expired'} tone={toneOf(d.st)} />} />
          </View>
        ))}
      </Card>
      <Txt size={13} color={c.mute}>Uploading photos and DigiLocker import come with the backend. These are sample records.</Txt>
    </Screen>
  );
}
