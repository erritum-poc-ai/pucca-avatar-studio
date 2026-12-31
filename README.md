# Pucca Playroom

An unofficial, private fan project for dressing Pucca and Garu and making 512 × 512 PNG avatars. Choose from six outfits, six accessory settings and six backgrounds, including transparency. Switch characters without losing either character's look during the session. Use **Surprise me** to mix the options or **Reset look** to restore the selected character's defaults.

All avatar generation is local. There are no accounts, uploads, analytics or application backend. The browser downloads the image. Looks are not saved after closing or reloading the app.

## Run the app

Use Node.js 26 and npm. Install once with `npm ci`.

| Target | Command | Prerequisites |
| --- | --- | --- |
| Web | `npm run web` | A modern browser |

`npm run build:web` produces a portable static site in `dist/`. Choose **Download PNG**. Preview chrome and labels do not appear in exported avatars.

## Verify

Expo SDK 58 expects the TypeScript 6.0.3 package for tooling compatibility. The typecheck script runs TypeScript 7.1.2 through the @typescript/native npm alias. Update both pins when upgrading Expo.

```sh
npm run typecheck
npm test
npm audit
npm run build:web
npx playwright install chromium
npx playwright test
```

Unit tests check all 432 character/look combinations, shuffle and filenames. Browser smoke tests check wardrobe interactions, keyboard activation, character state, and PNG size and transparency.

The lockfile uses patched `css-select` and `minimatch` overrides for transitive advisories. Expo manages package compatibility; review overrides on Expo upgrades and rerun browser checks.

## Azure landing zone

Private dev workload intake only. No Azure service, HCP workspace, identity, budget, or deployment is provisioned. Keep the workload out of the public registry. Platform review must confirm the approved private inventory, dev scope, hosting, access, budget and monitoring before registration and any separate exact-plan approval. The site is static; do not add a database, application API or workload secrets unless a new requirement calls for them.

Pucca and Garu are characters of their respective rights holders. Avatar art was drawn for this unofficial prototype; do not publish the app or distribute the character artwork without reviewing the applicable rights.
