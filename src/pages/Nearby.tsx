import { useEffect, useRef, useState } from 'react';
import { LOC } from '../data/catalog';
import { placesNear, useHere, useSpot, type Found, type Place } from '../location';
import { useMe } from '../store';
import { Btn, Card, Chips, Divider, Screen, Txt, View } from '../ui/kit';
import LocateBar from '../ui/LocateBar';
import PlaceRow, { howFar } from '../ui/PlaceRow';

const KEYS = Object.keys(LOC);
const LABELS = KEYS.map((k) => LOC[k][0]);
const MINE = 'My location';
// Google's keyless embed URL: renders the map inside an <iframe> instead of leaving the site.
// The position goes in `ll` (map centre): written inside the search text, Google ignores it.
const embed = (q: string, ll: string, zoom: number) =>
  'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(q) + (ll ? `&ll=${ll}&z=${zoom}` : '');
const pos = (p: { lat: number; lng: number }) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
// The same keyless map draws a driving route when given a start and an end.
const route = (from: string, to: string) => `https://www.google.com/maps?output=embed&dirflg=d&saddr=${from}&daddr=${to}`;

export default function Nearby() {
  const me = useMe();
  const here = useHere();
  const locate = useSpot((s) => s.locate);
  const [label, setLabel] = useState(LABELS[0]);
  const mine = !!here && label === MINE;
  const key = KEYS[Math.max(0, LABELS.indexOf(label))];
  const [name, icon] = LOC[key];

  const [found, setFound] = useState<Found | null>(null); // null while loading
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [goingTo, setGoingTo] = useState<Place | null>(null);
  const [listing, setListing] = useState<Place | null>(null); // a place looked up on Google's map for its rating
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFound(null);
    setFailed(false);
    setGoingTo(null);
    setListing(null);
    if (!here || mine) return;
    const stop = new AbortController();
    placesNear(key, name, here, stop.signal).then(
      (f) => !stop.signal.aborted && setFound(f),
      () => !stop.signal.aborted && setFailed(true),
    );
    return () => stop.abort();
  }, [here?.lat, here?.lng, key, mine, attempt]);

  const q = mine ? pos(here) : here ? name : `${name} near ${me.area}`;
  // Searching a place by name and address makes Google show its star rating when it finds exactly one match.
  const src = goingTo && here
    ? route(pos(here), pos(goingTo))
    : listing
      ? embed([listing.name, listing.address].filter(Boolean).join(', '), '', 16)
      : embed(q, here ? pos(here) : '', mine ? 16 : 14);
  const showMap = () => map.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const places = found?.places;
  const google = found?.source === 'google';
  const nearest = places?.length ? Math.min(...places.map((p) => p.km)) : 0;

  return (
    <Screen title="Nearby" sub={me.area}>
      <LocateBar />
      {here && <Txt size={13}>{`Accurate to about ${here.accuracy} m. Your position is sent to Google and OpenStreetMap to find places and routes.`}</Txt>}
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
          {here && !found && !failed && <Txt>Searching around you…</Txt>}
          {failed && (
            <>
              <Txt>Could not load places. Check your connection and try again.</Txt>
              <Btn label="Try again" small onPress={() => setAttempt(attempt + 1)} />
            </>
          )}
          {places?.length === 0 && <Txt>{key === 'tow' ? 'No towing services are listed here. Use SOS for roadside help.' : `No ${name.toLowerCase()} is listed within 50 km of you.`}</Txt>}
          {!!places?.length && (
            <Txt size={13}>
              {google ? 'Recommended first, judged by Google rating, number of ratings and distance.' : 'Nearest first. Ratings and reviews need Google to be set up on the server.'}
            </Txt>
          )}
          {!!found?.note && <Txt size={13}>{found.note}</Txt>}
          {places?.map((p, i) => (
            <View key={p.id} style={{ gap: 12 }}>
              {i > 0 && <Divider />}
              <PlaceRow
                place={p}
                icon={icon}
                google={google}
                badge={i === 0 ? (google ? 'Recommended' : 'Nearest') : google && p.km === nearest ? 'Nearest' : undefined}
                onDirections={() => {
                  setListing(null);
                  setGoingTo(p);
                  showMap();
                }}
                onRating={() => {
                  setGoingTo(null);
                  setListing(p);
                  showMap();
                }}
              />
            </View>
          ))}
          {!!places?.length && <Txt size={11}>{google ? 'Straight-line distances. Places and ratings from Google Maps.' : 'Straight-line distances. Place data © OpenStreetMap contributors.'}</Txt>}
        </Card>
      )}

      <div ref={map}>
        <Card title={goingTo ? `Directions to ${goingTo.name}` : listing ? `${listing.name} on Google` : mine ? 'You are here' : here ? `${name} around you` : 'Map'}>
          {goingTo && <Txt size={13}>{`Driving route from your position. ${howFar(goingTo.km)} in a straight line; the map shows the road time.`}</Txt>}
          <div style={{ width: '100%', height: 'min(55vh, 420px)', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(128,128,128,.35)' }}>
            <iframe
              key={src}
              title="Google Map"
              src={src}
              // no pop-ups or top-level navigation, so links inside the map cannot take people off the site
              sandbox="allow-scripts allow-same-origin"
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
              loading="lazy"
              allow="fullscreen"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          {listing && <Txt size={13}>The star rating appears on the map when Google finds exactly this place. If you see several pins, Google has more than one match.</Txt>}
          {goingTo && <Btn label="Close directions" kind="ghost" small onPress={() => setGoingTo(null)} />}
          {listing && <Btn label="Close listing" kind="ghost" small onPress={() => setListing(null)} />}
        </Card>
      </div>
    </Screen>
  );
}
