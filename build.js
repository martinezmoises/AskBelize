import {cpSync, writeFileSync} from "node:fs";
import {settings} from "./public/config.js";

const {ARCGIS_CLIENT_ID: client, ARCGIS_WEBMAP_ID: id} = process.env;
const defaults = client || id ? settings(client || "", id || "", id ? "assistant" : "districts") : {};
cpSync("public", "dist", {recursive: true});
writeFileSync("dist/defaults.js", "export default " + JSON.stringify(defaults) + ";\n");
