import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Reviews from the business's Google Maps listing, via Places API (New).
 * Google returns at most 5 reviews (its "most relevant" set) plus the overall
 * rating and review count. Results are kept in memory for a few hours so page
 * views do not each cost an API call.
 */

// The SKR SYSTEMS listing on Google Maps, used to find the place ID when
// GOOGLE_PLACE_ID is not set.
const LISTING = {
  name: 'SKR SYSTEMS',
  lat: 12.8896294,
  lng: 79.1352278,
};

const API = 'https://places.googleapis.com/v1';
const CACHE_MS = 6 * 60 * 60 * 1000;
const FAIL_CACHE_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 8000;

let placeId = env.GOOGLE_PLACE_ID;
let cache = { at: 0, data: null, error: null };
let inflight = null;

export const googleReviewsEnabled = () => Boolean(env.GOOGLE_PLACES_API_KEY);

async function call(path, { method = 'GET', fieldMask, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_PLACES_API_KEY,
      'X-Goog-FieldMask': fieldMask,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    throw new Error(`Google Places ${path}: ${msg}`);
  }
  return json;
}

async function resolvePlaceId() {
  if (placeId) return placeId;
  const json = await call('/places:searchText', {
    method: 'POST',
    fieldMask: 'places.id,places.displayName',
    body: {
      textQuery: LISTING.name,
      locationBias: {
        circle: { center: { latitude: LISTING.lat, longitude: LISTING.lng }, radius: 500 },
      },
      pageSize: 1,
    },
  });
  const found = json.places?.[0]?.id;
  if (!found) throw new Error(`Google Places: no listing found for "${LISTING.name}"`);
  placeId = found;
  console.info(`[google-reviews] place ID resolved: ${found} (set GOOGLE_PLACE_ID to skip this lookup)`);
  return placeId;
}

async function load() {
  const id = await resolvePlaceId();
  const p = await call(`/places/${encodeURIComponent(id)}`, {
    fieldMask: 'id,displayName,rating,userRatingCount,googleMapsUri,reviews',
  });
  return {
    placeName: p.displayName?.text ?? LISTING.name,
    rating: p.rating ?? null,
    total: p.userRatingCount ?? 0,
    mapsUrl: p.googleMapsUri ?? null,
    writeReviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(p.id)}`,
    reviews: (p.reviews ?? []).map((r) => ({
      id: r.name,
      rating: r.rating ?? 0,
      comment: r.originalText?.text ?? r.text?.text ?? '',
      author: r.authorAttribution?.displayName || 'Google user',
      authorUrl: r.authorAttribution?.uri ?? null,
      authorPhoto: r.authorAttribution?.photoUri ?? null,
      relativeTime: r.relativePublishTimeDescription ?? '',
      publishedAt: r.publishTime ?? null,
      reviewUrl: r.googleMapsUri ?? null,
    })),
  };
}

export async function getGoogleReviews() {
  const age = Date.now() - cache.at;
  if (cache.data && age < CACHE_MS) return cache.data;
  if (cache.error && age < FAIL_CACHE_MS) {
    // Serve stale reviews while Google is failing, rather than an error.
    if (cache.data) return cache.data;
    throw cache.error;
  }

  inflight ??= load()
    .then((data) => {
      cache = { at: Date.now(), data, error: null };
      return data;
    })
    .catch((err) => {
      console.error('[google-reviews]', err.message);
      const error = new AppError('Google reviews are unavailable right now', 502, 'UPSTREAM');
      cache = { at: Date.now(), data: cache.data, error };
      if (cache.data) return cache.data;
      throw error;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
