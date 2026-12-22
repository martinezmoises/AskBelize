import {discover, showDistricts} from "./districts.js";
import defaults from "./defaults.js";
import {settings} from "./config.js";

const byId = id => document.getElementById(id);
const dialog = byId("setup");
const form = byId("auth");
const submit = form.querySelector("button");
const message = byId("statusMsg");
const live = byId("live");
const launch = byId("connect");
const pending = "askbelize.oauth";
const portalUrl = "https://www.arcgis.com";
const redirect = location.origin + location.pathname;
byId("origin").textContent = redirect;
let identity;
let mode;
function choose(next) {
  mode = next;
  const district = mode === "districts";
  byId("title").textContent = district ? "Belize district map" : "ArcGIS Assistant";
  byId("districtInfo").hidden = !district;
  byId("aiInfo").hidden = district;
  byId("mapField").hidden = district;
  byId("item").required = !district;
  message.textContent = "";
}
byId("districts").onclick = () => {
  choose("districts");
  dialog.showModal();
};

function fill({client = "", id = ""}) {
  byId("client").value = client;
  byId("item").value = id;
}
function clearSession() {
  sessionStorage.removeItem(pending);
  history.replaceState(null, "", redirect);
}
launch.onclick = () => {
  if (live.hidden) {
    choose("assistant");
    return dialog.showModal();
  }
  identity?.destroyCredentials();
  clearSession();
  location.replace(redirect);
};

async function bounded(work) {
  let timer;
  try {
    return await Promise.race([
      work, new Promise((_, reject) => { timer = setTimeout(reject, 30000); })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function sdk() {
  if (!window.$arcgis) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = "https://js.arcgis.com/5.2/";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  return window.$arcgis.import([
    "@arcgis/core/identity/IdentityManager.js",
    "@arcgis/core/identity/OAuthInfo.js",
    "@arcgis/core/WebMap.js"
  ]);
}

async function connect(config, returning) {
  let hint = "Could not load ArcGIS Maps SDK 5.2. Check your connection and allow js.arcgis.com.";
  submit.disabled = true;
  dialog.querySelector("button").disabled = true;
  dialog.oncancel = event => event.preventDefault();
  message.textContent = "Loading ArcGIS…";
  try {
    const [manager, OAuthInfo, WebMap] = await bounded(sdk());
    identity = manager;
    const info = new OAuthInfo({
      appId: config.client, portalUrl, popup: false, flowType: "authorization-code"
    });
    hint = "Sign-in failed. Check the registered redirect URL, OAuth client ID and organization access.";
    manager.registerOAuthInfos([info]);
    message.textContent = "Waiting for ArcGIS sign-in…";
    const resource = portalUrl + "/sharing";
    if (returning) {
      // Never launch a second redirect automatically after a failed callback.
      await bounded(manager.checkSignInStatus(resource));
    } else {
      sessionStorage.setItem(pending, JSON.stringify(config));
      await bounded(manager.getCredential(resource));
    }
    clearSession();
    if (config.mode === "districts") {
      hint = "Could not read the Belize boundary service. Check your subscription privileges and network connection.";
      message.textContent = "Checking Belize district polygons…";
      const [request, FeatureLayer] = await bounded(window.$arcgis.import([
        "@arcgis/core/request.js", "@arcgis/core/layers/FeatureLayer.js"
      ]));
      const result = await bounded(discover(request, FeatureLayer));
      if (!result) {
        hint = "No polygon sublayer matched the six Belize districts. Check the service schema.";
        throw Error();
      }
      hint = "Districts found, but the map could not start. Check WebGL and basemap access.";
      message.textContent = "Drawing district boundaries…";
      byId("demo").hidden = true;
      live.hidden = false;
      await showDistricts(live, result, bounded);
      byId("districts").hidden = true;
      launch.textContent = "Sign out";
      dialog.close();
      return;
    }
    hint = "Could not open this web map. Verify the item type, ID and layer sharing permissions.";
    message.textContent = "Checking web map and feature layers…";
    const webmap = new WebMap({portalItem: {id: config.id}});
    await bounded(webmap.load());
    const layers = webmap.allLayers.toArray().filter(layer => layer.type === "feature");
    hint = "Add a feature layer to this web map and generate AI vector embeddings in item settings.";
    if (!layers.length) throw Error();
    hint = "No readable feature layers. Check your layer permissions.";
    const results = await bounded(Promise.allSettled(layers.map(layer => layer.load())));
    if (!results.some(r => r.status === "fulfilled")) throw Error();

    hint = "The ArcGIS map could not start. Check WebGL support and the web map configuration.";
    const map = document.createElement("arcgis-map");
    map.id = "webmap";
    map.setAttribute("item-id", config.id);
    map.setAttribute("popup-component-enabled", "");
    map.innerHTML = '<arcgis-zoom slot="top-left"></arcgis-zoom>';
    live.replaceChildren(map);
    byId("demo").hidden = true;
    live.hidden = false;
    message.textContent = "Starting the map and Assistant…";
    await bounded(customElements.whenDefined("arcgis-map"));
    await bounded(map.viewOnReady());
    hint = "Check Esri AI privileges, beta access and the web map’s vector embeddings.";
    const assistant = document.createElement("arcgis-assistant");
    assistant.setAttribute("reference-element", "#webmap");
    assistant.setAttribute("heading", "Ask Belize");
    assistant.setAttribute("description", "ArcGIS AI beta · Verify results against the connected layers. Demo locations are synthetic.");
    assistant.innerHTML = `
      <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
      <arcgis-assistant-data-exploration-agent></arcgis-assistant-data-exploration-agent>
      <arcgis-assistant-help-agent></arcgis-assistant-help-agent>`;
    live.append(assistant);
    await bounded(customElements.whenDefined("arcgis-assistant"));
    assistant.suggestedPrompts = [
      "Show schools in Cayo District.",
      "Which district has the most health facilities?",
      "List parks in Toledo and Stann Creek."
    ];
    message.textContent = "";
    byId("districts").hidden = true;
    launch.textContent = "Sign out";
    dialog.close();
  } catch {
    clearSession();
    live.replaceChildren();
    live.hidden = true;
    byId("demo").hidden = false;
    message.textContent = hint;
    if (!dialog.open) dialog.showModal();
  } finally {
    submit.disabled = false;
    dialog.querySelector("button").disabled = false;
    dialog.oncancel = null;
  }
}

form.onsubmit = event => {
  event.preventDefault();
  try {
    const config = settings(byId("client").value, byId("item").value, mode);
    connect(config, false);
  } catch (error) {
    message.textContent = error.message;
  }
};

fill(defaults);
const saved = sessionStorage.getItem(pending);
if (saved) {
  sessionStorage.removeItem(pending);
  dialog.showModal();
  try {
    const {client, id, mode: savedMode} = JSON.parse(saved);
    choose(savedMode || "assistant");
    const config = settings(client, id, mode);
    fill(config);
    if (new URLSearchParams(location.search).has("error") || location.hash.includes("error="))
      throw Error();
    await connect(config, true);
  } catch {
    clearSession();
    message.textContent = "Sign-in cancelled or expired. Try again when ready.";
  }
}
