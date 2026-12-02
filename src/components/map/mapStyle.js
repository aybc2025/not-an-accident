// Restyles the OpenFreeMap "positron" basemap into the site's palette, and adds the data layers.
export const BASEMAP = 'https://tiles.openfreemap.org/styles/positron';
// Used if the basemap can't be reached, so the crashes and city boundary still show.
export const FALLBACK_STYLE = { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e6e8e6' } }] };

export function tintBasemap(map) {
  for (const layer of map.getStyle().layers) {
    const id = layer.id.toLowerCase();
    try {
      if (layer.type === 'background') map.setPaintProperty(layer.id, 'background-color', '#e6e8e6');
      else if (layer.type === 'fill' && id.includes('water')) map.setPaintProperty(layer.id, 'fill-color', '#b9cbd3');
      else if (layer.type === 'fill' && (id.includes('park') || id.includes('landcover'))) map.setPaintProperty(layer.id, 'fill-color', '#dde2dc');
      else if (layer.type === 'symbol' && layer.paint?.['text-color']) map.setPaintProperty(layer.id, 'text-color', '#5e656c');
    } catch { /* a layer the theme doesn't know about: leave it */ }
  }
}

export function addDataLayers(map, { boundary, roads }) {
  map.addSource('boundary', { type: 'geojson', data: boundary });
  map.addLayer({ id: 'boundary', type: 'line', source: 'boundary', paint: { 'line-color': '#22262a', 'line-width': 1.5, 'line-dasharray': [3, 2], 'line-opacity': 0.55 } });
  map.addSource('roads', { type: 'geojson', data: roads });
  map.addLayer({
    id: 'roads', type: 'line', source: 'roads', layout: { visibility: 'none', 'line-cap': 'round' },
    paint: { 'line-color': ['match', ['get', 'owner'], 'provincial', '#22262a', '#34393e'], 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2.5, 16, 6], 'line-opacity': 0.5 },
  });
  map.addSource('icbc', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'icbc', type: 'circle', source: 'icbc', layout: { visibility: 'none' },
    paint: { 'circle-color': '#5e656c', 'circle-opacity': 0.35, 'circle-radius': ['interpolate', ['linear'], ['sqrt', ['get', 'count']], 1, 3, 20, 18] },
  });
  map.addSource('crashes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'heat', type: 'heatmap', source: 'crashes', layout: { visibility: 'none' },
    paint: {
      'heatmap-weight': ['match', ['get', 'severity'], 'fatal', 1, 0.6], 'heatmap-radius': 38, 'heatmap-opacity': 0.75,
      'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(242,169,0,0)', 0.4, 'rgba(242,169,0,.55)', 1, 'rgba(200,16,46,.85)'],
    },
  });
  map.addLayer({ id: 'new-ring', type: 'circle', source: 'crashes', filter: ['==', ['get', 'isNew'], true],
    paint: { 'circle-radius': 15, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#22262a', 'circle-stroke-width': 2, 'circle-stroke-opacity': 0.8 } });
  map.addLayer({ id: 'serious', type: 'circle', source: 'crashes', filter: ['==', ['get', 'severity'], 'serious'],
    paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 4.5, 16, 8], 'circle-color': '#f2a900', 'circle-stroke-color': '#22262a', 'circle-stroke-width': 1.5, 'circle-opacity': ['get', 'opacity'], 'circle-stroke-opacity': ['get', 'opacity'] } });
  map.addLayer({ id: 'fatal', type: 'circle', source: 'crashes', filter: ['==', ['get', 'severity'], 'fatal'],
    paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 6, 16, 11], 'circle-color': '#c8102e', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2.5, 'circle-opacity': ['get', 'opacity'], 'circle-stroke-opacity': ['get', 'opacity'] } });
  map.addLayer({ id: 'selected', type: 'circle', source: 'crashes', filter: ['==', ['get', 'selected'], true],
    paint: { 'circle-radius': 17, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#22262a', 'circle-stroke-width': 3 } });
}

export function crashFeatures(list, { selectedId, lastVisit, cursor }) {
  return {
    type: 'FeatureCollection',
    features: list.map((i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: i.display },
      properties: {
        id: i.id, severity: i.severity, selected: i.id === selectedId,
        isNew: Boolean(lastVisit && i.review?.addedOn > lastVisit),
        opacity: cursor && i.date.slice(0, 7) > cursor ? 0 : 1,
      },
    })),
  };
}
