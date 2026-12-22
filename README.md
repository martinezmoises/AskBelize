# Ask Belize • TBSL

Explore a small Belize dataset in three modes. The default ArcGIS map displays public district polygons with guided keyword search. **ArcGIS AI · Beta** loads Esri’s Maps SDK for JavaScript 5.2, signs in with ArcGIS Online and attaches the Assistant to a real web map. Its agents support navigation, data exploration and help.

The 24 [sample locations](public/belize-demo.csv) are synthetic. Coordinates, categories and counts are for demonstration only. Never use them as an official directory, for navigation or for planning decisions.

## District map

The main map opens without sign-in. Click a polygon or use All districts to filter sample places. The [primary public district layer](https://services3.arcgis.com/UIDEa9S9iqq5orpE/ArcGIS/rest/services/Bze_Districts/FeatureServer/0) credits Belize’s Ministry of Natural Resources. A [second public layer](https://services.arcgis.com/LxfKOYkTamDQYlsa/ArcGIS/rest/services/Districts/FeatureServer/0) provides fallback coverage. The active source appears on the map. These datasets may differ from Esri’s subscriber geometry.

To prioritize an authorized public equivalent, set ARCGIS_DISTRICT_URL to an HTTPS FeatureServer sublayer URL ending in a numeric layer ID and rebuild. Use an anonymous, CORS-enabled endpoint with a district name field and all six districts. Never include access tokens. The app checks each source for all six names and groups multipart records. If all sources fail, a retry message appears.

Select **ArcGIS AI → Use subscriber boundaries** for a standalone ArcGIS Maps SDK for JavaScript 5.2 map. It reads the [Esri Belize boundary service](https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/BLZ_Boundaries_view/FeatureServer) after OAuth sign-in. The endpoint requires subscription access. No CSV or saved web map is required for this mode.

1. Register an ArcGIS Online OAuth client for user authentication, with http://localhost:5173/ as the local redirect and your exact deployed root URL later.
2. Run npm run dev and open http://localhost:5173/. Select ArcGIS AI → Use subscriber boundaries, enter the public client ID and sign in with an eligible organization account.
3. Verify all six polygons, labels, boundary popups, selection highlights and the All districts reset. The layer details link opens the selected sublayer.
4. For AI questions about these boundaries, add the authorized district layer to your saved ArcGIS Online web map, regenerate embeddings and open **ArcGIS AI** using that map ID. The standalone map does not modify your ArcGIS Online items.

The app checks polygon sublayers at runtime for six records with a string field containing all six district names. This avoids assuming that layer 0 or a field called NAME contains districts. Schema changes, inaccessible features or failed sign-in produce a message. Automated tests simulate this service. Validate the signed-in map before a public demonstration.

## Setup

1. **Check access.** Use an ArcGIS Online organizational named user with AI features, agents and beta access allowed. Trial and public accounts are excluded. A publisher with hosted feature layer privileges and the map owner or administrator will need to prepare the data. Keep the test items private or share with your demo group only. Hosting and analysis may use organization resources.
2. **Publish the CSV.** Download [belize-demo.csv](public/belize-demo.csv) using Download raw file. In ArcGIS Online, go to Content → My content → New item → Your device. Upload the CSV and choose to create a hosted feature layer. Use coordinates, with Longitude as X and Latitude as Y in WGS 84. Confirm that all 24 points appear. Name it **Belize Demo Places**.
3. **Describe the data.** Set the layer description to “Synthetic school, health facility and park points in six Belize districts for demonstration only.” Describe PlaceName as the example label, District as the district name without a suffix, Category as school, health facility or park and DataStatus as synthetic. Set PlaceName as the display field. In Map Viewer, style by Category, zoom to Belize and save a new web map called **Ask Belize Demo**.
4. **Generate embeddings.** Open the saved web map item (not the feature layer). Under Settings → Web map → Manage AI vector embeddings choose Generate Embeddings. Wait for completion. Refresh embeddings after changing layer or field metadata. Copy the web map item ID or link.
5. **Register the app.** In ArcGIS Online create OAuth 2.0 credentials for user authentication. Register the exact redirect shown by the app’s ArcGIS AI dialog, initially http://localhost:5173/ for the local server. Add the stable HTTPS root URL after Vercel deployment. Copy only the public client ID. Never enter a client secret, token or password into Ask Belize.
6. **Test.** Open ArcGIS AI · Beta, enter the map and client IDs and complete sign-in on Esri’s page. The app checks that at least one feature layer loads. Esri checks AI access and embeddings when using the Assistant. Sign out after the demo.

## Local development

Use Node 22 or newer and Python 3 on PATH. There are no npm dependencies. Run these from the repository root.

```sh
npm test
npm run dev
```

Open http://localhost:5173/ . If Python is available as py on Windows, run npm run build followed by py -m http.server 5173 --bind 127.0.0.1 --directory dist instead. The map needs network access to the ArcGIS SDK and services. Use a browser with WebGL enabled.

## Vercel

Import this GitHub repository with the default root and Other framework preset. The included vercel.json builds with npm run build and serves dist. Leave both variables unset for manual setup, or set ARCGIS_CLIENT_ID for the district map. Optionally set ARCGIS_WEBMAP_ID as well to prefill the Assistant form and redeploy. These identifiers are included in public JavaScript. No client secret is required. Use a stable domain registered in ArcGIS Online for the OAuth return.

## Demo checks

| Question | Expected from the synthetic CSV |
|---|---|
| Show schools in Cayo | 3 points |
| Which district has the most health facilities? | Belize District, 2 of 7 |
| List parks in Toledo and Stann Creek | 2 points |

Check the map and the response against the CSV. AI output can vary. Tests exercise configuration, data and mocked SDK callbacks. A signed-in test with a prepared map is required before recording a live AI demonstration. Public visitors can use guided search. Access to the built-in AI agents requires their own eligible sign-in even when the map is public.

[Esri Assistant example](https://developers.arcgis.com/javascript/latest/sample-code/ai-assistant/) · [Web map setup](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-webmap-setup/) · [Access FAQ](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-faq/) · [OAuth credentials](https://developers.arcgis.com/documentation/security-and-authentication/user-authentication/oauth-credentials/)
