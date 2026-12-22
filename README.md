# Ask Belize • TBSL

Explore a small Belize dataset in two modes. The illustrated map runs locally with guided keyword search. **ArcGIS AI · Beta** loads Esri’s Maps SDK for JavaScript 5.2, signs in with ArcGIS Online and attaches the Assistant to a real web map. Its agents support navigation, data exploration and help.

The 24 [sample locations](public/belize-demo.csv) are synthetic. Coordinates, categories and counts are for demonstration only. Never use them as an official directory, for navigation or for planning decisions.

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

Open http://localhost:5173/ . If Python is available as py on Windows, run npm run build followed by py -m http.server 5173 --bind 127.0.0.1 --directory dist instead. The SDK loads from Esri only for AI mode. Use a browser with WebGL enabled.

## Vercel

Import this GitHub repository with the default root and Other framework preset. The included vercel.json builds with npm run build and serves dist. Leave both variables unset for manual setup, or set both ARCGIS_CLIENT_ID and ARCGIS_WEBMAP_ID to prefill the form and redeploy. These identifiers are included in public JavaScript. No client secret is required. Use a stable domain registered in ArcGIS Online for the OAuth return.

## Demo checks

| Question | Expected from the synthetic CSV |
|---|---|
| Show schools in Cayo | 3 points |
| Which district has the most health facilities? | Belize District, 2 of 7 |
| List parks in Toledo and Stann Creek | 2 points |

Check the map and the response against the CSV. AI output can vary. Tests exercise configuration, data and mocked SDK callbacks. A signed-in test with a prepared map is required before recording a live AI demonstration. Public visitors can use guided search. Access to the built-in AI agents requires their own eligible sign-in even when the map is public.

[Esri Assistant example](https://developers.arcgis.com/javascript/latest/sample-code/ai-assistant/) · [Web map setup](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-webmap-setup/) · [Access FAQ](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-faq/) · [OAuth credentials](https://developers.arcgis.com/documentation/security-and-authentication/user-authentication/oauth-credentials/)
