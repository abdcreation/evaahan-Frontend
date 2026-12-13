import { useHere, useSpot } from '../location';
import { Btn, Txt } from './kit';

/** The "use my location" button used on Home and Nearby. */
export default function LocateBar({ kind = 'pri' }: { kind?: 'pri' | 'plain' }) {
  const here = useHere();
  const { finding, problem, locate } = useSpot();
  return (
    <>
      <Btn label={finding ? 'Finding you…' : here ? 'Update my location' : 'Use my current location'} kind={kind} icon="pin" disabled={finding} onPress={locate} />
      {!!problem && <Txt size={13}>{problem}</Txt>}
    </>
  );
}
