/**
 * Geoapify browser-key resolver.
 *
 * These VITE_ keys are public because map and search requests run in the browser.
 * Keep one key per Geoapify service so each service uses its intended quota.
 * Restrict each key by allowed origin and API permissions in the Geoapify dashboard.
 */
const env = (import.meta as any).env || {};

export const getGeoapifyMapTilesKey = (): string =>
  env.VITE_GEOAPIFY_MAP_TILES_API || '';

export const getGeoapifyRoutingKey = (): string =>
  env.VITE_GEOAPIFY_ROUTING_API || '';

export const getGeoapifyGeocodingKey = (): string =>
  env.VITE_GEOAPIFY_GEOCODING_API || '';

export const getGeoapifyStaticKey = (): string =>
  env.VITE_GEOAPIFY_STATIC_API || '';
