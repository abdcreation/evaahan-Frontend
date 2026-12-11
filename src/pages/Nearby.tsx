import { useState } from 'react';
import { LOC } from '../data/catalog';
import { useMe } from '../store';
import { Btn, Card, Chips, Divider, Item, Screen, View } from '../ui/kit';

const KEYS = Object.keys(LOC);
const LABELS = KEYS.map((k) => LOC[k][0]);
// Google's keyless embed URL: renders the map inside an <iframe> instead of leaving the site.
const embed = (q: string) => 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(q);

export default function Nearby() {
  const me = useMe();
  const [label, setLabel] = useState(LABELS[0]);
  const key = KEYS[LABELS.indexOf(label)];
  const [name, icon, list] = LOC[key];
  const far = key === 'toll' || key === 'dhaba';
  const [query, setQuery] = useState('');
  const q = query || name + ' near ' + me.area;
  return (
    <Screen title="Nearby" sub={me.area}>
      <Chips
        items={LABELS}
        value={label}
        onChange={(l) => {
          setLabel(l);
          setQuery('');
        }}
      />
      <Card title="Map">
        <div style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(128,128,128,.35)' }}>
          <iframe
            key={q}
            title="Google Map"
            src={embed(q)}
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <Btn label="Search live in Maps" kind="pri" icon="pin" onPress={() => setQuery(name + ' near ' + me.area)} />
      </Card>
      <Card title={`${name} near you`}>
        {list.map((n, i) => (
          <View key={n}>
            {i > 0 && <Divider />}
            <Item
              icon={icon}
              title={`${i + 1}. ${n}`}
              sub={`${(far ? 4 + i * 9.5 : 0.6 + i * 1.1).toFixed(1)} km · open now`}
              right={<Btn label="Go" small onPress={() => setQuery(n + ' ' + me.area)} />}
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
