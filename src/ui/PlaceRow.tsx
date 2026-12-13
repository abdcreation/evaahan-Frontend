import { useState } from 'react';
import { reviewsOf, type Place, type Review } from '../location';
import { Badge, Btn, Item, Row, Txt, View, type IconName } from './kit';

export const howFar = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

/** One place in the Nearby list: rating, distance, directions and (with Google data) its reviews. */
export default function PlaceRow({ place: p, icon, badge, google, onDirections }: { place: Place; icon: IconName; badge?: string; google: boolean; onDirections: () => void }) {
  const [open, setOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [problem, setProblem] = useState('');

  const toggle = () => {
    setOpen(!open);
    if (open || reviews) return;
    setProblem('');
    reviewsOf(p.id).then(setReviews, () => setProblem('Could not load the reviews. Close and open to try again.'));
  };

  const facts = [
    p.rating != null && `★ ${p.rating.toFixed(1)} (${p.ratings.toLocaleString('en-IN')})`,
    howFar(p.km),
    p.openNow != null && (p.openNow ? 'Open now' : 'Closed now'),
    p.address,
  ].filter(Boolean).join(' · ');

  return (
    <View style={{ gap: 8 }}>
      <Item icon={icon} title={p.name} sub={facts} right={badge ? <Badge label={badge} tone="info" /> : undefined} />
      <Row>
        <Btn label="Directions" kind="pri" icon="send" small onPress={onDirections} />
        {google && p.ratings > 0 && <Btn label={open ? 'Hide reviews' : 'Reviews'} small onPress={toggle} />}
      </Row>
      {open && (
        <View style={{ gap: 10 }}>
          {!reviews && <Txt size={13}>{problem || 'Loading reviews…'}</Txt>}
          {reviews?.length === 0 && <Txt size={13}>No written reviews.</Txt>}
          {reviews?.map((r, i) => (
            <View key={i} style={{ gap: 2 }}>
              <Txt size={13} w={700}>{[r.author, r.rating != null && `★ ${r.rating}`, r.when].filter(Boolean).join(' · ')}</Txt>
              <Txt size={13}>{r.text}</Txt>
            </View>
          ))}
          {!!reviews?.length && <Txt size={11}>Reviews from Google.</Txt>}
        </View>
      )}
    </View>
  );
}
