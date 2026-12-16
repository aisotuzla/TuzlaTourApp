/**
 * Geoapify browser-key resolver.
 *
 * Geoapify requests run in the browser, so these keys are visible to users.
 * Vite is configured to expose only the GEOAPIFY_ prefix in addition to VITE_.
 * Restrict each key by allowed origin and API permissions in the Geoapify dashboard.
 */
const env = (import.meta as any).env || {};

export const getGeoapifyMapTilesKey = (): string =>
  env.GEOAPIFY_MAP_TILES_API || '';

export const getGeoapifyRoutingKey = (): string =>
  env.GEOAPIFY_ROUTING_API || '';

export const getGeoapifyGeocodingKey = (): string =>
  env.GEOAPIFY_GEOCODING_API || '';

export const getGeoapifyStaticKey = (): string =>
  env.GEOAPIFY_STATIC_API || '';
