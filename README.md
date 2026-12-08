# rofael-pharmacy

## Pharmacy hours automation

The `Update pharmacy hours` GitHub Actions workflow checks Google Places once a week (Monday at 08:17 UTC) and can also be run manually. When the saved hours change, it commits the generated snapshot to `main` and dispatches the GitHub Pages deployment workflow. The site reads the committed snapshot, so it makes no Places API requests when visitors load pages.

Add an Actions environment secret named `VITE_GOOGLE_PLACES_API_KEY` to the `github-pages` environment, with a Google Places API key restricted to the Places API. The key is used only by the workflow and is not included in the website bundle. Since requests now come from GitHub Actions rather than the browser, an HTTP-referrer restriction on the key would block them. The workflow needs permission to write repository contents and dispatch workflows, and `main` must allow the Actions bot to push commits.

Add the Turnstile site key as the `VITE_TURNSTILE_SITE_KEY` Actions environment variable in `github-pages`. This site key is public and is embedded in the site bundle during the Pages build.
