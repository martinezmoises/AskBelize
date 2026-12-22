export const service = "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/BLZ_Boundaries_view/FeatureServer";
export const names = ["Belize", "Cayo", "Corozal", "Orange Walk", "Stann Creek", "Toledo"];
const palette = ["#168693", "#60a46a", "#da9e33", "#a181ba", "#e07956", "#467cc1"];

function normalize(value) {
  return String(value).trim().toLowerCase().replace(/^district of | district$/g, "")
    .replace(/\s+/g, " ");
}

// A country layer and a district layer may have identical field names.
// Only accept a one-to-one match with all six district names.
export function identify(fields, features) {
  if (features.length !== names.length) return null;
  for (const {name: field} of fields.filter(f => f.type === "string")) {
    const rows = names.map((name, i) => {
      const feature = features.find(f => normalize(f.attributes[field]) === normalize(name));
      return feature && {name, color: palette[i], value: feature.attributes[field], feature};
    });
    if (rows.every(Boolean)) return {field, rows};
  }
  return null;
}

export async function discover(request, FeatureLayer) {
  const {data} = await request(service, {query: {f: "json"}, responseType: "json"});
  const candidates = (data.layers || []).filter(l => Number.isInteger(l.id))
    .sort((a,b) => Number(/district/i.test(b.name)) - Number(/district/i.test(a.name)));
  let failure;
  for (const candidate of candidates) {
    const layer = new FeatureLayer({url: service + "/" + candidate.id, title: "Belize districts"});
    try {
      await layer.load();
      if (layer.geometryType !== "polygon" || await layer.queryFeatureCount() !== 6) {
        layer.destroy?.();
        continue;
      }
      const query = layer.createQuery();
      query.outFields = ["*"];
      query.returnGeometry = true;
      query.outSpatialReference = {wkid: 3857};
      const {features} = await layer.queryFeatures(query);
      const match = identify(layer.fields, features);
      if (match && match.rows.every(r => r.feature.geometry?.extent)) {
        return {layer, ...match};
      }
    } catch (error) {
      failure = error;
    }
    layer.destroy?.();
  }
  if (failure || !candidates.length) throw failure || Error("Service unavailable");
  return null;
}

export function styleLayer({layer, field, rows}) {
  layer.renderer = {
    type: "unique-value", field,
    uniqueValueInfos: rows.map(({value, name, color}) => ({
      value, label: name,
      symbol: {type: "simple-fill", color: [...color.slice(1).match(/../g).map(hex => parseInt(hex, 16)), 0.60], outline: {color: "#ffffff", width: 1.4}}
    }))
  };
  layer.minScale = 0;
  layer.maxScale = 0;
  layer.outFields = [field, layer.objectIdField];
  layer.labelsVisible = true;
  layer.labelingInfo = [{
    labelExpressionInfo: {expression: '$feature[' + JSON.stringify(field) + ']'},
    labelPlacement: "always-horizontal",
    symbol: {type: "text", color: "#113642", haloColor: "white", haloSize: 1.5,
      font: {size: 11, weight: "bold"}}
  }];
  layer.popupTemplate = {title: "{" + field + "}", content: "Belize · District boundary", outFields: [field]};
}

export async function showDistricts(live, result, bounded) {
  const {layer, rows} = result;
  styleLayer(result);
  live.innerHTML = `
    <aside style="grid-area:assistant"><article>
      <div class="eyebrow">ARCGIS ONLINE</div>
      <h1>Belize <span>districts</span></h1>
      <p>Choose a district to zoom in, or select a boundary on the map.</p>
      <div id="districtList"></div>
      <a target="_blank" rel="noopener" href="${layer.url}">View layer details</a>
      <small id="mapStatus" role="status"></small>
    </article></aside>
    <arcgis-map id="districtMap" basemap="topo-vector" center="-88.65,17.18" zoom="7" popup-component-enabled>
      <arcgis-zoom slot="top-left"></arcgis-zoom>
    </arcgis-map>`;
  const map = live.querySelector("arcgis-map");
  await bounded(customElements.whenDefined("arcgis-map"));
  await bounded(map.viewOnReady());
  const view = map.view;
  view.map.add(layer);
  const layerView = await bounded(view.whenLayerView(layer));
  const extent = rows.slice(1).reduce((bounds, r) => bounds.union(r.feature.geometry.extent),
    rows[0].feature.geometry.extent.clone());
  const list = live.querySelector("#districtList");
  const status = live.querySelector("#mapStatus");
  let highlight;
  async function select(row, zoom = true) {
    highlight?.remove();
    if (row) highlight = layerView.highlight(row.feature.attributes[layer.objectIdField]);
    for (const button of list.children) {
      button.setAttribute("aria-pressed", String(button.textContent === (row?.name || "All districts")));
    }
    status.textContent = row ? row.name + " District selected" : "Showing all six districts";
    if (!zoom) return;
    map.closePopup?.();
    const target = (row ? row.feature.geometry.extent : extent).clone().expand(1.16);
    try {
      await view.goTo(target, {animate: false});
    } catch (error) {
      if (error.name !== "AbortError") status.textContent = "Zoom unavailable. Use the map controls.";
    }
  }
  for (const row of [null, ...rows]) {
    const button = document.createElement("button");
    button.className = "line";
    button.textContent = row?.name || "All districts";
    if (row) button.style.borderLeft = "6px solid " + row.color;
    button.onclick = () => select(row);
    list.append(button);
  }
  view.on("click", async event => {
    try {
      const hit = await view.hitTest(event, {include: layer});
      const graphic = hit.results.find(r => r.graphic?.layer === layer)?.graphic;
      const row = rows.find(r => r.value === graphic?.attributes?.[result.field]);
      if (row) await select(row, false);
    } catch {
      status.textContent = "Use the district list to select a boundary.";
    }
  });
  await select(null);
}
