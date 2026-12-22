import {boundaries} from "./boundaries.js";
import {styleLayer, identify} from "./districts.js";
import {loadSDK} from "./sdk.js";
import defaults from "./defaults.js";

import {vectorMap} from "./vector.js";

export async function createMap(options) {
  const result = await boundaries(defaults.districtUrl);
  const credit = document.getElementById("credit");
  credit.textContent = result.source.credit;
  credit.href = result.source.url;
  if (!document.createElement("canvas").getContext("webgl2")) {
    return vectorMap(options, result.districts);
  }
  let timer;
  const host = document.createElement("div");
  host.style.cssText = "height:100%;width:100%";
  options.container.replaceChildren(host);
  try {
    return await Promise.race([
      arcgisMap({...options,container:host}, result),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Map initialization timed out")),15000)})
    ]);
  } catch (error) {
    console.warn("ArcGIS renderer:", error?.name, error?.message, error?.stack?.split("\n")[1]);
    return vectorMap(options, result.districts);
  } finally {
    clearTimeout(timer);
  }
}

async function arcgisMap({container, colors, onPoint, onDistrict}, {districts,source}) {
  const sdk = await loadSDK();
  const [FeatureLayer, Graphic, Polygon, GraphicsLayer, Point] =
    await sdk.import(["layers/FeatureLayer","Graphic",
      "geometry/Polygon","layers/GraphicsLayer","geometry/Point"].map(path=>"@arcgis/core/"+path+".js"));
  const spatialReference = {wkid:3857};
  const features = districts.map(({name,rings}, i) => new Graphic({
    attributes:{OID:i+1, District:name}, geometry:new Polygon({rings, spatialReference})
  }));
  const fields = [{name:"OID",type:"oid"}, {name:"District",type:"string"}];
  const layer = new FeatureLayer({
    title:"Belize districts", source:features, fields, geometryType:"polygon",
    spatialReference, objectIdField:"OID", popupEnabled:false
  });
  styleLayer({layer,...identify(fields,features)});
  const points = new GraphicsLayer({title:"Sample locations"});
  const host = document.createElement("arcgis-map");
  host.setAttribute("basemap","topo-vector");
  host.setAttribute("center","-88.65,17.15");
  host.setAttribute("zoom","7");
  container.replaceChildren(host);
  await customElements.whenDefined("arcgis-map");
  await host.viewOnReady();
  const view = host.view;
  view.constraints.snapToZoom = false;
  view.constraints.rotationEnabled = false;
  view.padding = {top:65,bottom:55,left:10,right:10};
  view.map.addMany([layer,points]);
  const layerView = await view.whenLayerView(layer);
  const country = features.slice(1).reduce((e,f)=>e.union(f.geometry.extent),features[0].geometry.extent.clone());
  const credit = document.getElementById("credit");
  credit.textContent = source.credit;
  credit.href = source.url;
  const pick = document.getElementById("pick");
  let highlight;
  const go = target => view.goTo(target,{animate:false}).catch(error=>{
    if (error.name !== "AbortError") console.warn("Map navigation unavailable");
  });
  view.on("click",async event=>{
    const {results} = await view.hitTest(event,{include:[layer,points]});
    const point = results.find(r=>r.graphic?.layer===points);
    if (point) return onPoint(point.graphic.attributes.index);
    const district = results.find(r=>r.graphic?.layer===layer);
    if (district) onDistrict(district.graphic.attributes.District);
  });
  function draw(rows, district, focused) {
    points.removeAll();
    const pins = rows.map(d=>new Graphic({
      geometry:new Point({longitude:d[2]/300-89.2,latitude:18.55-d[3]/315}),
      attributes:{index:window.data.indexOf(d)},
      symbol:{type:"simple-marker",size:d===focused?15:10,color:colors[d[0]],outline:{color:"white",width:1.6}}
    }));
    points.addMany(pins);
    highlight?.remove();
    const feature = features.find(f=>f.attributes.District===district);
    pick.value = district || "";
    if (feature) highlight = layerView.highlight(feature.attributes.OID);
    if (focused) return go({target:pins[rows.indexOf(focused)].geometry,zoom:12});
    if (feature) return go(feature.geometry.extent.clone().expand(1.17));
    if (pins.length===1) return go({target:pins[0].geometry,zoom:10});
    if (pins.length>1 && pins.length<window.data.length) return go(pins);
    return go(country.clone().expand(1.08));
  }
  return {draw,zoom:delta=>go({center:view.center,zoom:view.zoom+delta})};
}
