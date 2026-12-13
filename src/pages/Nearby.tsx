import { useEffect, useRef, useState } from 'react';
import { LOC } from '../data/catalog';
import { placesNear, useHere, useSpot, type Place } from '../location';
import { useMe } from '../store';
import { Btn, Card, Chips, Divider, Item, Screen, Txt, View } from '../ui/kit';
import LocateBar from '../ui/LocateBar';

const KEYS = Object.keys(LOC);
const LABELS = KEYS.map((k) => LOC[k][0]);
const MINE = 'My location';
// Google's keyless embed URL: renders the map inside an <iframe> instead of leaving the site.
// The position goes in `ll` (map centre): written inside the search text, Google ignores it.
const embed = (q: string, ll: string, zoom: number) =>
  'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(q) + (ll ? `&ll=${ll}&z=${zoom}` : '');
const pos = (p: { lat: number; lng: number }) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;

export default function Nearby() {
  const me = useMe();
  const here = useHere();
  const locate = useSpot((s) => s.locate);
  const [label, setLabel] = useState(LABELS[0]);
  const mine = !!here && label === MINE;
  const key = KEYS[Math.max(0, LABELS.indexOf(label))];
  const [name, icon] = LOC[key];

  const [places, setPlaces] = useState<Place[] | null>(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<Place | null>(null);
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlaces(null);
    setFailed(false);
    setPicked(null);
    if (!here || mine) return;
    const stop = new AbortController();
    placesNear(key, name, here, stop.signal).then(setPlaces, () => !stop.signal.aborted && setFailed(true));
    return () => stop.abort();
  }, [here?.lat, here?.lng, key, mine, attempt]);

  const q = picked ? pos(picked) : mine ? pos(here) : here ? name : `${name} near ${me.area}`;
  const centre = picked ? pos(picked) : here ? pos(here) : '';
  const zoom = picked || mine ? 16 : 14;

  return (
    <Screen title="Nearby" sub={me.area}>
      <LocateBar />
      {here && <Txt size={13}>{`Accurate to about ${here.accuracy} m. Your position is sent to OpenStreetMap search and Google Maps to find places around you.`}</Txt>}
      <Chips
        items={here ? [MINE, ...LABELS] : LABELS}
        value={label}
        onChange={(l) => {
          setLabel(l);
          // choosing a category is enough to ask for the position the first time
          if (!here) locate();
        }}
      />

      {!mine && (
        <Card title={`${name} near you`}>
          {!here && <Txt>{`Allow your current location to list ${name.toLowerCase()} near you.`}</Txt>}
          {here && !places && !failed && <Txt>Searching around you…</Txt>}
          {failed && (
            <>
              <Txt>Could not load places. Check your connection and try again.</Txt>
              <Btn label="Try again" small onPress={() => setAttempt(attempt + 1)} />
            </>
          )}
          {places?.length === 0 && <Txt>{key === 'tow' ? 'No towing services are listed here. Use SOS for roadside help.' : `No ${name.toLowerCase()} is listed within 50 km of you.`}</Txt>}
          {places?.map((p, i) => (
            <View key={p.id}>
              {i > 0 && <Divider />}
              <Item
                icon={icon}
                title={p.name}
                sub={`${p.km < 1 ? `${Math.round(p.km * 1000)} m` : `${p.km.toFixed(1)} km`}${p.address ? ` · ${p.address}` : ''}`}
                right={
                  <Btn
                    label="Show"
                    small
                    onPress={() => {
                      setPicked(p);
                      map.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                  />
                }
              />
            </View>
          ))}
          {!!places?.length && <Txt size={11}>Straight-line distances. Place data © OpenStreetMap contributors.</Txt>}
        </Card>
      )}

      <div ref={map}>
        <Card title={picked ? picked.name : mine ? 'You are here' : here ? `${name} around you` : 'Map'}>
          <div style={{ width: '100%', height: 'min(55vh, 420px)', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(128,128,128,.35)' }}>
            <iframe
              key={q + centre}
              title="Google Map"
              src={embed(q, centre, zoom)}
              // no pop-ups or top-level navigation, so links inside the map cannot take people off the site
              sandbox="allow-scripts allow-same-origin"
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
              loading="lazy"
              allow="fullscreen"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Card>
      </div>
    </Screen>
  );
}
