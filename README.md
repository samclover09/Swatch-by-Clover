# Swatch by Clover

> Find the feeling in every shade.

Swatch by Clover is an editorial, camera-led colour discovery studio. Upload a photograph or capture one with your camera to explore its dominant colours, discover related shades, and build a palette inspired by the image.

## Live experience

- **Website:** https://swatch-sam-clover.vercel.app
- **Repository:** https://github.com/samclover09/Swatch-by-Clover

## Features

- Upload JPG, PNG, or WEBP images, or capture a photo using your device camera.
- Extract up to five dominant colour groups in the browser using canvas pixel sampling.
- Explore extracted colours with HEX values and an illustrative nearest-shade reference.
- Compare colours in CIE Lab using Euclidean Delta E (CIE76).
- Generate a five-step tonal palette from the selected colour.
- Adapt the studio accent colour to the active shade.
- Save shades to a temporary, in-session collection.
- Open Pinterest searches for visual inspiration.

## Design

An editorial visual language with a warm paper palette, expressive serif typography, restrained mono labels, and botanical-inspired art direction. The responsive interface keeps the discovered colour at the centre of the experience.

## Technology

- Next.js 15
- React 19
- CSS
- Browser Canvas API
- MediaDevices API for camera capture
- Client-side colour analysis

## Run locally

The Next.js application lives in the `src/` directory.

```bash
cd src
npm install
npm run dev
```

Open http://localhost:3000.

## Colour matching note

The current shade catalogue is a small illustrative reference set. The nearest-shade result is an approximation, not an official or licensed Pantone match. The current colour-distance comparison uses CIE Lab with Euclidean distance (CIE76), and dominant-colour extraction is a lightweight browser-side sampling approach. Screen colour can vary by display.

## Current limitations

- Saved shades are held in React state and reset when the page is refreshed.
- The reference catalogue is intentionally small and is not Pantone data.
- Pinterest inspiration opens a search page; it is not an embedded or curated wallpaper feed.
- The app does not currently include accounts, cloud storage, or persistent scan history.

## Roadmap

- Improve colour clustering and perceptual matching, including Delta E 2000.
- Expand and document the shade-reference catalogue.
- Add persistent collections, export, and shareable palettes.
- Add curated wallpaper and inspiration discovery.
- Add accounts and scan history.

---

Built as a portfolio project by **Clover**.
