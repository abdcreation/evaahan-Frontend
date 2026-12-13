// The user's current position, shared by Home and Nearby, plus real places around it.
// Places and area names come from Photon (photon.komoot.io), a free search over OpenStreetMap data.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { get } from './api';
import { useApp } from './store';

const PHOTON = 'https://photon.komoot.io';

export type Spot = { lat: number; lng: number; accuracy: number; area: string; owner: string };
export type Place = { id: string; name: string; address: string; lat: number; lng: number; km: number; rating: number | null; ratings: number; openNow: boolean | null };

type State = {
  spot: Spot | null;
  finding: boolean;
  problem: string;
  locate: () => void;
};

async function photon(path: string, signal?: AbortSignal): Promise<any[]> {
  const res = await fetch(PHOTON + path, { signal });
  if (!res.ok) throw new Error(`places ${res.status}`);
  return (await res.json()).features;
}

/** "Connaught Place, New Delhi", or '' when the service cannot name the spot. */
async function areaName(lat: number, lng: number) {
  try {
    const [f] = await photon(`/reverse?lat=${lat}&lon=${lng}`, AbortSignal.timeout(8000));
    const p = f?.properties ?? {};
    return [...new Set([p.district || p.locality || p.name, p.city || p.county || p.state])].filter(Boolean).join(', ');
  } catch {
    return '';
  }
}

export const useSpot = create<State>()(
  persist(
    (set, state) => ({
      spot: null,
      finding: false,
      problem: '',
      locate: () => {
        if (state().finding) return;
        if (!navigator.geolocation) return set({ problem: 'This browser cannot share a location here.' });
        set({ finding: true, problem: '' });
        navigator.geolocation.getCurrentPosition(
          async ({ coords }) => {
            const { latitude: lat, longitude: lng } = coords;
            const me = useApp.getState().account;
            if (!me) return set({ finding: false });
            const found = await areaName(lat, lng);
            // Saving the area name updates Home, SOS and IRA too. The exact position stays in this browser tab.
            const failed = found && found !== me.area ? await useApp.getState().updateProfile({ area: found }) : null;
            const area = found && !failed ? found : me.area;
            set({
              finding: false,
              spot: { lat, lng, accuracy: Math.round(coords.accuracy), area, owner: me.id },
              problem: found && !failed ? '' : 'Found your position, but could not update the area name.',
            });
          },
          (err) =>
            set({
              finding: false,
              problem:
                err.code === err.PERMISSION_DENIED
                  ? 'Location is blocked. Allow it for this site in your browser, then try again.'
                  : 'Could not find your location. Check that location is turned on, then try again.',
            }),
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
        );
      },
    }),
    { name: 'evaahan-spot', storage: createJSONStorage(() => sessionStorage), partialize: (s) => ({ spot: s.spot }) },
  ),
);

/** The position, only if it still matches this user and their area (they may have typed another one in Profile). */
export function useHere() {
  const me = useApp((s) => s.account);
  const spot = useSpot((s) => s.spot);
  return me && spot && spot.owner === me.id && spot.area === me.area ? spot : null;
}

// OpenStreetMap tags per Nearby category. Categories without a reliable tag are searched by name.
const TAGS: Record<string, string[]> = {
  fuel: ['amenity:fuel'], ev: ['amenity:charging_station'], toll: ['barrier:toll_booth'], stay: ['tourism:hotel', 'tourism:guest_house'],
  parking: ['amenity:parking'], puc: ['amenity:vehicle_inspection'], hosp: ['amenity:hospital'], police: ['amenity:police'],
  garage: ['shop:car_repair'], tyre: ['shop:tyres'], wash: ['amenity:car_wash'], weigh: ['amenity:weighbridge'], parts: ['shop:car_parts'],
};
const SEARCH: Record<string, string> = { dhaba: 'dhaba', rto: 'Regional Transport Office' };

function distance(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = Math.PI / 180;
  const h = Math.sin(((bLat - aLat) * rad) / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

async function openPlaces(key: string, label: string, { lat, lng }: Spot, signal: AbortSignal): Promise<Place[]> {
  const at = `lat=${lat}&lon=${lng}`;
  let features: any[] = [];
  if (TAGS[key]) features = await photon(`/reverse?${at}&radius=50&limit=8&` + TAGS[key].map((t) => `osm_tag=${t}`).join('&'), signal);
  else if (SEARCH[key]) features = await photon(`/api?q=${encodeURIComponent(SEARCH[key])}&${at}&limit=15&location_bias_scale=0.1`, signal);
  return features
    .map((f) => {
      const p = f.properties;
      const [x, y] = f.geometry.coordinates;
      return {
        id: `${p.osm_type}${p.osm_id}`,
        name: p.name || label,
        address: [...new Set([p.street, p.district || p.locality, p.city])].filter(Boolean).join(', '),
        lat: y, lng: x, km: distance(lat, lng, y, x),
        rating: null, ratings: 0, openNow: null,
      };
    })
    .filter((p) => p.km <= 50)
    .sort((a, b) => a.km - b.km)
    .slice(0, 6);
}

// A rating counts for more the more people gave it; each kilometre and being closed count against.
const score = (p: Place) => (p.ratings * (p.rating ?? 0) + 20 * 3.5) / (p.ratings + 20) - 0.08 * p.km - (p.openNow === false ? 0.5 : 0);

export type Found = { places: Place[]; source: 'google' | 'osm'; note: string };

/**
 * Places of one category, best first. With a Google key on the server they carry Google ratings and are
 * ranked by rating and distance; otherwise they come from OpenStreetMap, nearest first.
 */
export async function placesNear(key: string, label: string, spot: Spot, signal: AbortSignal): Promise<Found> {
  let note = '';
  try {
    const res = await get<{ google: boolean; places: Omit<Place, 'km'>[] }>(`/places/nearby?category=${key}&lat=${spot.lat}&lng=${spot.lng}`);
    if (res.google) {
      const places = res.places
        .map((p) => ({ ...p, km: distance(spot.lat, spot.lng, p.lat, p.lng) }))
        .filter((p) => p.km <= 50)
        .sort((a, b) => score(b) - score(a))
        .slice(0, 6);
      return { places, source: 'google', note };
    }
  } catch {
    note = 'Google ratings are not available right now.';
  }
  return { places: await openPlaces(key, label, spot, signal), source: 'osm', note };
}

export type Review = { author: string; rating: number | null; when: string; text: string };
export type Details = { phone: string; hours: string[]; reviews: Review[] };
export const detailsOf = (id: string) => get<Details>(`/places/${encodeURIComponent(id)}/details`);
