let loading;
export function loadSDK() {
  if (window.$arcgis) return Promise.resolve(window.$arcgis);
  if (!loading) loading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://js.arcgis.com/5.2/";
    script.onload = () => resolve(window.$arcgis);
    script.onerror = () => { loading = null; reject(Error("ArcGIS SDK unavailable")); };
    document.head.append(script);
  });
  return loading;
}
