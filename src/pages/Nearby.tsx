import { useState } from 'react';
import { LOC } from '../data/catalog';
import { useMe } from '../store';
import { Btn, Card, Chips, Divider, Item, Screen, Txt, View } from '../ui/kit';

const KEYS = Object.keys(LOC);
const LABELS = KEYS.map((k) => LOC[k][0]);
// Google's keyless embed URL: renders the map inside an <iframe> instead of leaving the site.
// The position goes in `ll` (map centre): written inside the search text, Google ignores it.
const embed = (q: string, ll: string, zoom: number) =>
  'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(q) + (ll ? `&ll=${ll}&z=${zoom}` : '');
const MINE = 'My location';

type Here = { lat: number; lng: number; accuracy: number };

export default function Nearby() {
  const me = useMe();
  const [label, setLabel] = useState(LABELS[0]);
  const [here, setHere] = useState<Here | null>(null);
  // With the position on, "My location" is an extra choice that just pins where you are.
  const mine = !!here && label === MINE;
  const key = KEYS[Math.max(0, LABELS.indexOf(label))];
  const [name, icon, list] = LOC[key];
  const far = key === 'toll' || key === 'dhaba';
  const [query, setQuery] = useState('');
  const [finding, setFinding] = useState(false);
  const [problem, setProblem] = useState('');
  const spot = here ? `${here.lat.toFixed(5)},${here.lng.toFixed(5)}` : '';
  // Around the real position only the category is searched; a picked place from the list carries its own area.
  const q = query || (mine ? spot : here ? name : `${name} near ${me.area}`);
  const centre = query ? '' : spot;

  // The position stays in this screen: it is only put into the Google Maps address, never saved.
  const locate = () => {
    if (!navigator.geolocation) return setProblem('This browser cannot share a location here.');
    setFinding(true);
    setProblem('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setHere({ lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy) });
        setLabel(MINE);
        setQuery('');
        setFinding(false);
      },
      (err) => {
        setFinding(false);
        setProblem(
          err.code === err.PERMISSION_DENIED
            ? 'Location is blocked. Allow it for this site in your browser, then try again.'
            : 'Could not find your location. Check that location is turned on, then try again.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  return (
    <Screen title="Nearby" sub={here ? 'Your current location' : me.area}>
      <Btn label={finding ? 'Finding you…' : here ? 'Update my location' : 'Use my current location'} kind="pri" icon="pin" disabled={finding} onPress={locate} />
      {!!problem && <Txt size={13}>{problem}</Txt>}
      {here && (
        <>
          <Txt size={13}>{`Location found, accurate to about ${here.accuracy} m. It is shared with Google Maps to draw the map around you.`}</Txt>
          <Btn
            label={`Show my saved area (${me.area})`}
            kind="ghost"
            small
            onPress={() => {
              setHere(null);
              if (label === MINE) setLabel(LABELS[0]);
              setQuery('');
            }}
          />
        </>
      )}
      <Chips
        items={here ? [MINE, ...LABELS] : LABELS}
        value={label}
        onChange={(l) => {
          setLabel(l);
          setQuery('');
        }}
      />
      <Card title={mine ? 'You are here' : here ? `${name} around you` : 'Map'}>
        <div style={{ width: '100%', aspectRatio: '1 / 1', maxHeight: '60vh', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(128,128,128,.35)' }}>
          <iframe
            key={q + centre}
            title="Google Map"
            src={embed(q, centre, mine ? 16 : 14)}
            // no pop-ups or top-level navigation, so links inside the map cannot take people off the site
            sandbox="allow-scripts allow-same-origin"
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
            loading="lazy"
            allow="fullscreen"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Card>
      {/* The list below is sample data for the saved area, so it is hidden when searching around the real position. */}
      {!here && (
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
      )}
    </Screen>
  );
}
