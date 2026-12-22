import {cpSync, writeFileSync} from "node:fs";
import {settings} from "./public/config.js";

const {ARCGIS_CLIENT_ID: client, ARCGIS_WEBMAP_ID: id} = process.env;
const defaults = client || id ? settings(client || "", id || "", id ? "assistant" : "districts") : {};
if (process.env.ARCGIS_DISTRICT_URL) {
  const url = new URL(process.env.ARCGIS_DISTRICT_URL);
  if (url.protocol !== "https:" || url.search || url.hash || url.username || url.password ||
      !/\/FeatureServer\/\d+\/?$/i.test(url.pathname)) {
    throw Error("ARCGIS_DISTRICT_URL must be a public HTTPS FeatureServer sublayer URL without credentials.");
  }
  defaults.districtUrl = url.href.replace(/\/$/, "");
}
cpSync("public", "dist", {recursive: true});
writeFileSync("dist/defaults.js", "export default " + JSON.stringify(defaults) + ";\n");
