import test from "node:test";
import assert from "node:assert/strict";
import {boundaries, publicSources} from "../public/boundaries.js";
import {names} from "../public/districts.js";
const records = [...names, "Belize District"].map(name=>({
  attributes:{ADM1_NAME:name},geometry:{rings:[[[1,1],[2,1],[1,2],[1,1]]]}
}));
const reply = features => ({ok:true,json:async()=>({features})});

test("public map fetches polygons anonymously and retains islands", async()=>{
  const result=await boundaries(undefined,async(url,options)=>{
    assert.equal(options.credentials,"omit");
    assert.equal(new URL(url).searchParams.has("token"),false);
    assert.ok(url.startsWith(publicSources[0].url+"/query?"));
    return reply(records);
  });
  assert.equal(result.districts.length,6);
  assert.equal(result.districts[0].rings.length,2);
});
test("preferred service works with a different field name", async()=>{
  const url="https://example.org/FeatureServer/2";
  const result=await boundaries(url,async()=>reply(records.map(f=>({
    attributes:{NAME:f.attributes.ADM1_NAME},geometry:f.geometry
  }))));
  assert.equal(result.source.url,url);
});
test("protected service falls back to public data without OAuth",async()=>{
  let calls=0;
  const result=await boundaries("https://example.org/FeatureServer/0",async()=>{
    if (!calls++) return {ok:true,json:async()=>({error:{code:499}})};
    return reply(records);
  });
  assert.equal(result.source,publicSources[0]);
});
test("incomplete or truncated boundaries cannot be shown as a full map",async()=>{
  await assert.rejects(boundaries(undefined,async()=>reply(records.slice(0,4))));
  await assert.rejects(boundaries(undefined,async()=>({ok:true,json:async()=>({
    features:records,exceededTransferLimit:true
  })})));
});
