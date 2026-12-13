import { useState } from 'react';
import { detailsOf, type Details, type Place } from '../location';
import { Badge, Btn, Item, Row, Txt, View, type IconName } from './kit';

export const howFar = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);
export const stars = (rating: number) => '★★★★★'.slice(0, Math.round(rating)) + '☆☆☆☆☆'.slice(Math.round(rating));

type Props = { place: Place; icon: IconName; badge?: string; google: boolean; onDirections: () => void; onRating: () => void };

/** One place in the Nearby list: rating, distance, directions and (with Google data) its details and reviews. */
export default function PlaceRow({ place: p, icon, badge, google, onDirections, onRating }: Props) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<Details | null>(null);
  const [problem, setProblem] = useState('');

  const toggle = () => {
    setOpen(!open);
    if (open || details) return;
    setProblem('');
    detailsOf(p.id).then(setDetails, () => setProblem('Could not load the details. Close and open to try again.'));
  };

  const facts = [howFar(p.km), p.openNow != null && (p.openNow ? 'Open now' : 'Closed now'), p.address].filter(Boolean).join(' · ');
  const rating = p.rating != null ? `${stars(p.rating)}  ${p.rating.toFixed(1)} · ${p.ratings.toLocaleString('en-IN')} Google rating${p.ratings === 1 ? '' : 's'}` : '';

  return (
    <View style={{ gap: 8 }}>
      <Item icon={icon} title={p.name} sub={[rating, facts].filter(Boolean).join('\n')} right={badge ? <Badge label={badge} tone="info" /> : undefined} />
      <Row>
        <Btn label="Directions" kind="pri" icon="send" small onPress={onDirections} />
        {google ? <Btn label={open ? 'Hide details' : 'Details & reviews'} small onPress={toggle} /> : <Btn label="Google rating" small onPress={onRating} />}
      </Row>
      {open && (
        <View style={{ gap: 10 }}>
          {!details && <Txt size={13}>{problem || 'Loading details…'}</Txt>}
          {!!details?.phone && <a href={`tel:${details.phone.replace(/\s/g, '')}`}><Txt size={13} w={700}>{`Call ${details.phone}`}</Txt></a>}
          {!!details?.hours.length && <Txt size={13}>{details.hours.join('\n')}</Txt>}
          {details?.reviews.length === 0 && <Txt size={13}>No written reviews.</Txt>}
          {details?.reviews.map((r, i) => (
            <View key={i} style={{ gap: 2 }}>
              <Txt size={13} w={700}>{[r.rating != null && stars(r.rating), r.author, r.when].filter(Boolean).join(' · ')}</Txt>
              <Txt size={13}>{r.text}</Txt>
            </View>
          ))}
          {!!details?.reviews.length && <Txt size={11}>Reviews from Google.</Txt>}
        </View>
      )}
    </View>
  );
}
