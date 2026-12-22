import {names} from "./districts.js";

export const publicSources = [
  {
    url: "https://services3.arcgis.com/UIDEa9S9iqq5orpE/ArcGIS/rest/services/Bze_Districts/FeatureServer/0",
    credit: "Ministry of Natural Resources, Belize",
    field: "ADM1_NAME"
  },
  {
    url: "https://services.arcgis.com/LxfKOYkTamDQYlsa/ArcGIS/rest/services/Districts/FeatureServer/0",
    credit: "Belize Basemap · Districts",
    field: "District"
  }
];

function key(name) {
  return String(name).trim().toLowerCase().replace(/^district of | district$/g, "")
    .replace(/[^a-z]/g, "");
}

// A district may include several islands or separate records. Preserve every ring.
export function groupPolygons(features, field) {
  const grouped = names.map(name => ({name, rings: []}));
  for (const feature of features) {
    const district = grouped.find(d => key(d.name) === key(feature.attributes?.[field]));
    if (district && feature.geometry?.rings?.length) {
      district.rings.push(...feature.geometry.rings);
    }
  }
  return grouped.every(d => d.rings.length) ? grouped : null;
}

export async function boundaries(customUrl, request = fetch) {
  const sources = customUrl
    ? [{url:customUrl, credit:"Configured district layer"}, ...publicSources]
    : publicSources;
  for (const source of sources) {
    try {
      const params = new URLSearchParams({
        f:"json", where:"1=1", returnGeometry:"true", outSR:"3857", outFields:source.field || "*"
      });
      // Public reads must never invoke IdentityManager or attach credentials.
      const response = await request(source.url + "/query?" + params,
        {credentials:"omit", signal:AbortSignal.timeout(15000)});
      if (!response.ok) continue;
      const result = await response.json();
      if (!result.features?.length || result.exceededTransferLimit || result.error) continue;
      const fields = source.field ? [source.field] : Object.keys(result.features[0].attributes);
      for (const field of fields) {
        const districts = groupPolygons(result.features, field);
        if (districts) return {districts, source};
      }
    } catch {
      // Try the next public service when networking or parsing fails.
    }
  }
  throw Error("No complete public boundary layer available");
}
