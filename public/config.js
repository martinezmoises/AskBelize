// Only public identifiers belong here. Never supply an API key, secret or token.
export function settings(clientId, item, mode = "assistant") {
  const client = clientId.trim();
  if (!/^[a-z0-9_-]{6,64}$/i.test(client)) throw Error("Enter the public OAuth client ID.");
  if (mode === "districts") return {client, mode};
  let id = item.trim();
  if (/^https:\/\//i.test(id)) {
    const url = new URL(id);
    if (!/(^|\.)arcgis\.com$/i.test(url.hostname)) throw Error("Use an ArcGIS Online item link.");
    id = url.searchParams.get("webmap") || url.searchParams.get("id") || "";
  }
  if (!/^[a-f0-9]{32}$/i.test(id)) throw Error("Enter a 32-character web map ID or ArcGIS Online map link.");

  return {client, id};
}
