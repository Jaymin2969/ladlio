# Miniature chef renderer

Each frame is rendered locally in C++ from an articulated character, hand-held objects, serving dishes and one fixed photographic background. The renderer traces orthographic rays into posed ellipsoids, resolves depth and adds contact shading. An elbow solver follows animated wrist targets. Steam, falling garnish and streams of liquid use the same animation clock. The six-second cycle runs at 20 fps. The cooked food in the backdrop stays still. The chef presents a sculpted tasting portion.

The six cells of each WebP background sheet are ordered left to right, top to bottom. The first seven scenes match the sample dishes. Scene 7 uses a covered platter for unrecognized names. Scenes 8–10 are the chopping, stirring and cilantro chapters. The final chapter reuses the paneer service film. Scenes 11–16 reuse the six backdrops from food.webp to show sauce preparation, turning a skewer, lifting rice, stirring lentils, sprinkling herbs and crushing spices. The WebP sheets are original generated backgrounds, independent of the reference reels.

## Rebuild locally

Install the project's Node dependencies, a C++17 compiler and FFmpeg with libx264. From this directory, using a scratch directory outside the repository, run

```sh
export W="$(mktemp -d)"
c++ -std=c++17 -O3 -ffast-math render.cpp -o "$W/chef"
node bake.mjs 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16
cd ../..
npm run build
```

Set FFMPEG to an absolute binary path if needed. Pass fewer indexes to update individual scenes. For a quick pose review, run `POSES=14,90 node bake.mjs 0` to write sample PNGs into W. Only stills and MP4s are needed for the web build. No compiler, FFmpeg, GPU service or API key is needed on the guest device.

## Photo dishes

Run `W="$(mktemp -d)" node layers.mjs` from this directory with Node, Sharp and clang++ installed. The C++ layer mode exports unpremultiplied RGBA and records a tray position and scale for every service frame. The script builds five transparent WebP sprite sheets in assets/brigade and tray.json. Run `npm run build` at the project root to embed them. Normal site builds use the checked-in sheets.

The browser draws the saved image, contact shadow and selected character layer at 16 frames per second. The service phase clips a detail of the same photo to the moving tray. The preparation method is selected by recipe keywords or the owner's explicit choice. This is an illustration, not a recipe simulation or video inference model. No customer photos are needed at build time.
