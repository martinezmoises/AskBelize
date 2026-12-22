import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {settings} from "../public/config.js";

const id = "abcdef1234567890".repeat(2);
const client = "publicExample";
test("accept item IDs, item details and Map Viewer links", () => {
  for (const link of [id, "https://www.arcgis.com/home/item.html?id="+id,
      "https://demo.maps.arcgis.com/apps/mapviewer/index.html?webmap="+id])
    assert.deepEqual(settings(client, link), {client, id});
  assert.throws(() => settings(client, "https://badarcgis.com/?id="+id));
  assert.throws(() => settings("", id));
  assert.throws(() => settings(client, "not a map"));
});
test("sample answers and coordinates", () => {
  const rows = readFileSync("public/belize-demo.csv","utf8").trim().split("\n").slice(1)
    .map(line=>line.split(","));
  assert.equal(rows.length,24);
  assert.equal(new Set(rows.map(r=>r[2])).size,6);
  assert.equal(rows.filter(r=>r[1]==="school" && r[2]==="Cayo").length,3);
  assert.equal(rows.filter(r=>r[1]==="park" && ["Stann Creek","Toledo"].includes(r[2])).length,2);
  const counts = Object.groupBy(rows.filter(r=>r[1]==="health facility"),r=>r[2]);
  assert.equal(counts.Belize.length,2);
  assert.equal(Object.values(counts).filter(group=>group.length>1).length,1);
  assert.ok(rows.every(r=>r[3]>15 && r[3]<19 && r[4]>-90 && r[4]<-87));
});

// Simulate the redirect and SDK boundary without a live ArcGIS account.
for (const mode of ["success","denied","no layers","unreadable","cancelled"]) {
  test("OAuth callback and map setup · "+mode, async () => {
    const elements = {};
    function element(tag) {
      return {tag, querySelector:()=>({}), setAttribute(k,v){this[k]=v},
        showModal(){this.open=true}, close(){this.open=false},
        replaceChildren(map){this.map=map}, append(a){this.assistant=a},
        async viewOnReady(){this.ready=true}};
    }
    global.document = {getElementById:k=>elements[k]??=element(k),createElement:element};
    elements.demo = element("demo");
    global.history = {replaceState(){}};
    global.location = {origin:"http://localhost",pathname:"/",search:mode==="cancelled"?"?error=denied":"",hash:""};
    global.sessionStorage = {getItem:()=>JSON.stringify({client,id}),removeItem(){}};
    global.customElements = {whenDefined:async()=>{}};
    let registered, checked=false;
    const manager = {
      registerOAuthInfos([info]){registered=info},
      async checkSignInStatus(){checked=true;if(mode==="denied")throw Error()}
    };
    class MapStub {
      async load(){}
      allLayers={toArray:()=>mode==="no layers"?[]:[{type:"feature",async load(){
        if(mode==="unreadable") throw Error();
      }}]};
    }
    global.window = {$arcgis:{import:async()=>[manager,class {constructor(o){Object.assign(this,o)}},MapStub]}};
    await import("../public/arcgis.js?mode="+mode);
    if(mode==="success"){
      assert.equal(registered.flowType,"authorization-code");
      assert.equal(elements.live.map["item-id"],id);
      assert.ok(elements.live.map.ready);
      assert.equal(elements.live.assistant["reference-element"],"#webmap");
      assert.match(elements.live.assistant.innerHTML,/data-exploration-agent/);
      assert.equal(elements.live.assistant.suggestedPrompts.length,3);
    } else {
      assert.ok(elements.statusMsg.textContent);
      assert.ok(!elements.demo.hidden);
      assert.ok(!elements.live.assistant);
    }
    assert.equal(checked,mode!=="cancelled");
  });
}
