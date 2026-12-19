export interface GeoJsonGeometry {
  type: string;
  coordinates?: any;
  geometries?: GeoJsonGeometry[];
}

export interface GeoJsonFeature {
  type: 'Feature';
  properties?: Record<string, any> | null;
  geometry: GeoJsonGeometry | null;
}

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface ParsedTrail {
  name: string;
  geojson: GeoJsonFeatureCollection;
  bounds: [[number, number], [number, number]] | null;
}

function collectCoords(geometry: GeoJsonGeometry | null | undefined, out: [number, number][]): void {
  if (!geometry) return;
  if (geometry.type === 'Point') {
    out.push([geometry.coordinates[0], geometry.coordinates[1]]);
  } else if (geometry.type === 'LineString' || geometry.type === 'MultiPoint') {
    for (const c of geometry.coordinates) out.push([c[0], c[1]]);
  } else if (geometry.type === 'Polygon' || geometry.type === 'MultiLineString') {
    for (const ring of geometry.coordinates) {
      for (const c of ring) out.push([c[0], c[1]]);
    }
  } else if (geometry.type === 'MultiPolygon') {
    for (const poly of geometry.coordinates) {
      for (const ring of poly) {
        for (const c of ring) out.push([c[0], c[1]]);
      }
    }
  } else if (geometry.type === 'GeometryCollection' && Array.isArray(geometry.geometries)) {
    for (const g of geometry.geometries) collectCoords(g, out);
  }
}

function computeBounds(coords: [number, number][]): [[number, number], [number, number]] | null {
  if (coords.length === 0) return null;
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of coords) {
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (lon < minLon) minLon = lon;
    if (lat < minLat) minLat = lat;
    if (lon > maxLon) maxLon = lon;
    if (lat > maxLat) maxLat = lat;
  }
  if (!Number.isFinite(minLon)) return null;
  return [
    [minLon, minLat],
    [maxLon, maxLat],
  ];
}

export function parseTrailFile(fileName: string, content: string): ParsedTrail {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.gpx') || content.trimStart().startsWith('<')) {
    const parser = new DOMParser();
    const xml = parser.parseFromString(content, 'application/xml');
    const features: GeoJsonFeature[] = [];
    const allCoords: [number, number][] = [];

    const tracks = Array.from(xml.querySelectorAll('trk'));
    for (const trk of tracks) {
      const segs = Array.from(trk.querySelectorAll('trkseg'));
      for (const seg of segs) {
        const pts = Array.from(seg.querySelectorAll('trkpt'))
          .map((pt): [number, number] | null => {
            const lat = Number(pt.getAttribute('lat'));
            const lon = Number(pt.getAttribute('lon'));
            return Number.isFinite(lat) && Number.isFinite(lon) ? [lon, lat] : null;
          })
          .filter((p): p is [number, number] => p !== null);
        if (pts.length >= 2) {
          allCoords.push(...pts);
          features.push({
            type: 'Feature',
            properties: { name: trk.querySelector('name')?.textContent || fileName },
            geometry: { type: 'LineString', coordinates: pts },
          });
        }
      }
    }

    const routes = Array.from(xml.querySelectorAll('rte'));
    for (const rte of routes) {
      const pts = Array.from(rte.querySelectorAll('rtept'))
        .map((pt): [number, number] | null => {
          const lat = Number(pt.getAttribute('lat'));
          const lon = Number(pt.getAttribute('lon'));
          return Number.isFinite(lat) && Number.isFinite(lon) ? [lon, lat] : null;
        })
        .filter((p): p is [number, number] => p !== null);
      if (pts.length >= 2) {
        allCoords.push(...pts);
        features.push({
          type: 'Feature',
          properties: { name: rte.querySelector('name')?.textContent || fileName },
          geometry: { type: 'LineString', coordinates: pts },
        });
      }
    }

    if (features.length === 0) {
      throw new Error('No track or route points found in GPX file.');
    }

    return {
      name: fileName,
      geojson: { type: 'FeatureCollection', features },
      bounds: computeBounds(allCoords),
    };
  }

  const parsed = JSON.parse(content);
  let featureCollection: GeoJsonFeatureCollection;
  if (parsed?.type === 'FeatureCollection' && Array.isArray(parsed.features)) {
    featureCollection = parsed;
  } else if (parsed?.type === 'Feature') {
    featureCollection = { type: 'FeatureCollection', features: [parsed] };
  } else if (parsed?.type && parsed?.coordinates) {
    featureCollection = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: parsed }],
    };
  } else {
    throw new Error('Invalid GeoJSON format.');
  }

  const coords: [number, number][] = [];
  for (const f of featureCollection.features) {
    collectCoords(f.geometry, coords);
  }
  if (coords.length === 0) {
    throw new Error('No coordinates found in GeoJSON file.');
  }

  return {
    name: fileName,
    geojson: featureCollection,
    bounds: computeBounds(coords),
  };
}
