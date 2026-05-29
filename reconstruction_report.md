# Apartment Tour Reconstruction Report

Source video: `apt-tour.MOV`, 101.38 seconds, iPhone 12 Pro HEVC, portrait display, 720x1280 sampled frames.

Pipeline:

- Installed `ffmpeg` and `colmap` with Homebrew.
- Extracted 203 frames at 2 fps into `work/frames_2fps_720`.
- Ran COLMAP feature extraction and sequential matching on the sampled frames.
- Recovered sparse reconstruction segments and exported them into the viewer.
- Built an interactive Three.js apartment layout with room geometry, furniture, embedded video keyframes, point-cloud overlays, orbit navigation, walk mode, and object placement.

COLMAP segment evidence:

- Segment 0: 2 registered images, 1,387 points, 0.262 px mean reprojection error.
- Segment 1: 13 registered images, 1,668 points, 0.683 px mean reprojection error.
- Segment 2: 24 registered images, 6,510 points, 0.654 px mean reprojection error.
- Segment 3: 31 registered images, 3,786 points, 0.695 px mean reprojection error.

Notes:

- The video supports several high-quality local sparse reconstructions, but not one clean continuous full-apartment SfM model. The final deliverable therefore combines the reliable sparse geometry with a manually structured apartment layout inferred from the walkthrough sequence.
- The layout is approximate and intended for navigation, spatial understanding, and object placement rather than measurement-grade floor planning.
