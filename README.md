# Swatch by Clover

> Find the feeling in every shade.

Swatch by Clover is an editorial, camera-led colour discovery studio. Upload a photograph or capture one with your camera to explore its dominant colours, discover related shades, and build a palette inspired by the image.

## Live experience

- **Website:** https://swatch-sam-clover.vercel.app
- **Repository:** https://github.com/samclover09/Swatch-by-Clover

## Features

- Upload an image or capture a photo using your device camera.
- Extract dominant colours from an image in the browser.
- Explore colour swatches with HEX and RGB values.
- Compare extracted colours against an illustrative shade-reference set using CIE Lab colour distance.
- Generate a five-colour palette.
- Adapt the interface accent to the selected colour.
- Open Pinterest searches for visual inspiration.

## Design

An editorial visual language with a warm paper palette, expressive serif typography, restrained mono labels, and botanical-inspired art direction. The interface is responsive and keeps the discovered colour at the centre of the experience.

## Technology

- Next.js 15
- React 19
- CSS
- Browser Canvas API
- MediaDevices API for camera capture
- Client-side colour analysis

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Colour matching note

The current shade catalogue is a small illustrative reference set. The nearest-shade result is an approximation, not an official or licensed Pantone match. The current colour-distance comparison uses CIE Lab with Euclidean distance (CIE76), and dominant-colour extraction is a lightweight browser-side sampling approach.

## Roadmap

- Improve colour clustering and perceptual matching, including Delta E 2000.
- Expand and document the shade-reference catalogue.
- Save, revisit, export, and share palettes.
- Add curated wallpaper and inspiration discovery.
- Add accounts and persistent collections.

---

Built as a portfolio project by **Clover**.
