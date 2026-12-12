# Swastika Sinha’s portfolio

Run `npm start` with Node.js 24 or newer, then open http://127.0.0.1:4173/. The site requires no package installation.

The server listens on local loopback. Dashboard notes and sketches are saved in the current browser.

The **Import Check** prototype uses the local JSON API and synthetic contracts. The case study credits the DataHub hackathon project that inspired it.

Run `npm test` to check the Import Check API and the archived ISS data.

## ISS replay

The ORION page uses a static export of [ORION’s SGP4 calculation](https://github.com/Swastika8/ORION/blob/e3159675842c6766b1b87e044d0207c3ea3f1b6b/backend/app/orbital/snapshot.py). The portfolio needs no Python server. The map is from NASA Earth Observatory’s [Blue Marble](https://svs.gsfc.nasa.gov/3615/) by Reto Stöckli. The console preview and map come from the same ORION revision.

`projects/iss-track.js` contains the past and predicted points from `trajectory_at_epoch("25544")` in order. Each row holds a UTC timestamp to whole seconds, latitude, longitude, altitude in kilometers and speed in kilometers per second. When changing the archive, update the date on the project page and the reference time in the tests.

## Deploy on Vercel

Import this repository using the repository root as the Root Directory. The committed `vercel.json` selects the **Other** preset and runs `npm run build` to generate `dist`. The public pages and error pages are static. The Import Check API uses its own Vercel Function.

With the repository linked to Vercel, push to the production branch `main`. Open the new deployment in Vercel and use its **Visit** link.

### Résumé

The PDF and LaTeX source stay outside Git. For a local preview, use `assets/SwastikaSinhaResumé.pdf` or let the preview link to the published copy. Git builds copy the PDF from the current production site into the next static deployment. A missing or invalid PDF stops the build.

To replace the PDF or recover a new deployment without a live copy, set `RESUME_PDF_BASE64` in the Vercel project environment to the base64-encoded PDF and redeploy. This value overrides the local and published copies. Keep it out of the repository.

## Publish a blog post

Add one Markdown file to `posts/` and commit it to Git. See [the post format](posts/README.md). The public Blog loads on the local preview and on Vercel without an account.
