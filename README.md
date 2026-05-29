# Apartment Tour 3D

Interactive 3D layout generated from `apt-tour.MOV`.

## View On Another Computer

GitHub repo:

```text
https://github.com/ncblair/APT_TOUR_380
```

If GitHub Pages is enabled for this repo from `main` / `/docs`, the viewer is available at:

```text
https://ncblair.github.io/APT_TOUR_380/
```

To run it locally on any computer:

```sh
git clone https://github.com/ncblair/APT_TOUR_380.git
cd APT_TOUR_380
npm install
npm run dev
```

Then open the local URL printed by Vite.

Deliverables:

- `src/main.js` builds the walkable Three.js apartment scene.
- `public/assets/keyframes/` contains sampled reference frames from the video.
- `public/data/colmap_segments.json` contains sparse COLMAP point-cloud segments recovered from the video frames.
- `docs/` contains the static production build for GitHub Pages.
- `reconstruction_report.md` records the reconstruction evidence and limitations.
