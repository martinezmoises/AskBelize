import test from "node:test";
import assert from "node:assert/strict";
import {discover, service, styleLayer, identify} from "../public/districts.js";
import {settings} from "../public/config.js";

const fields = [{type:"string", name:"COUNTRY"}, {type:"string", name:"ADM_NAME"}];
const names = ["Orange Walk", "Belize", "Cayo District", "Stann Creek", "Toledo", "Corozal"];
const features = names.map((ADM_NAME, i) => ({
  attributes:{COUNTRY:"Belize", ADM_NAME, OID:i+1}, geometry:{extent:{}}
}));
test("district OAuth works with client ID only, Assistant still requires a map", () => {
  assert.deepEqual(settings("publicExample", undefined, "districts"),
    {client:"publicExample", mode:"districts"});
  assert.throws(()=>settings("publicExample",""));
});
test("discover a nonzero polygon layer by complete district set and render using original field values",async()=>{
  class Layer {
    constructor({url}){this.url=url; this.fields=fields; this.objectIdField="OID"}
    async load(){this.geometryType=this.url.endsWith("/0")?"point":"polygon"}
    async queryFeatureCount(){return this.url.endsWith("/1")?1:6}
    createQuery(){return {}}
    async queryFeatures(){return {features}}
  }
  const result=await discover(async url=>{
    assert.equal(url,service);
    return {data:{layers:[{id:0},{id:1},{id:9}]}};
  },Layer);
  assert.equal(result.layer.url,service+"/9");
  assert.equal(result.field,"ADM_NAME");
  styleLayer(result);
  assert.equal(result.layer.renderer.uniqueValueInfos.length,6);
  assert.equal(result.layer.renderer.uniqueValueInfos[1].value,"Cayo District");
  assert.equal(result.layer.popupTemplate.title,"{ADM_NAME}");
});
test("reject partial or duplicated district sets",()=>{
  assert.equal(identify(fields,features.slice(1)),null);
  assert.equal(identify(fields,[features[1],...features.slice(1)]),null);
});
test("subscription failures propagate without substituting sample polygons",async()=>{
  await assert.rejects(discover(async()=>{throw Error("Token required")}),/Token required/);
});

test("map initializes, selects a district, clears highlights and returns to national extent", async()=>{
  const {showDistricts} = await import("../public/districts.js");
  const extent = n=>({n, clone(){return extent(this.n)},union(other){this.n+=other.n;return this},expand(){return this}});
  const result = identify(fields,features.map(f=>({...f,geometry:{extent:extent(1)}})));
  result.layer = {url:service+"/9",objectIdField:"OID"};
  const list = {children:[],append(b){this.children.push(b)}};
  let highlighted, zoom;
  const view = {
    map:{add(layer){assert.equal(layer,result.layer)}},
    async whenLayerView(){return {highlight(id){highlighted=id;return {remove(){highlighted=null}}}}},
    async goTo(target){zoom=target.n},on(){}
  };
  const elements = {"arcgis-map":{view,viewOnReady:async()=>{}}, "#districtList":list, "#mapStatus":{}};
  global.document = {createElement:()=>({style:{},setAttribute(){}})};
  global.customElements = {whenDefined:async()=>{}};
  await showDistricts({querySelector:key=>elements[key]},result,work=>work);
  assert.equal(list.children.length,7);
  assert.equal(zoom,6);
  await list.children.find(b=>b.textContent==="Cayo").onclick();
  assert.equal(highlighted,3);
  assert.equal(zoom,1);
  await list.children[0].onclick();
  assert.equal(highlighted,null);
  assert.equal(zoom,6);
});
