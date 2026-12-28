# Island renderer measurements

## Chrome on Intel integrated graphics

Both builds used the same seed, spawn clock, enemies, field of view, sun and camera path. The baseline was `accc0e5`, after the independent island menu and speech changes and before changing the renderer. Auto started on High in Forest and Medium in portrait Dustfield.

| Scene | Render pixels | Mean ms | Render FPS | 1% low FPS | Worst ms | Draws/frame | Vertices/frame |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Forest before | 1280 × 720 | 9.13 | 109.5 | 36.0 | 27.9 | 73.4 | 364,251 |
| Forest Auto | 1280 × 720 | 4.79 | 209.0 | 112.8 | 9.3 | 59.5 | 342,186 |
| Dustfield before | 780 × 1688 | 5.54 | 180.5 | 94.9 | 11.8 | 52.1 | 180,810 |
| Dustfield Auto | 390 × 844 | 1.74 | 574.7 | 322.6 | 3.4 | 45.5 | 163,849 |

These figures measure renderer throughput. They exclude gameplay simulation, input, screen refresh and browser compositing. The portrait viewport was 390 × 844 CSS pixels with touch and DPR 2 on the same desktop GPU. Auto renders one quarter as many pixels in that case. The DOM HUD keeps its native resolution.

| Scene | Local setup ms | Cold first render ms | JS heap before → after (MB) | Mean JS submission ms |
| --- | ---: | ---: | ---: | ---: |
| Forest before | 3050 | 44.1 | 13.05 → 13.26 | 1.10 |
| Forest Auto | 3234 | 30.8 | 14.19 → 14.45 | 0.27 |
| Dustfield before | 325 | 20.6 | 13.26 → 13.49 | 1.12 |
| Dustfield Auto | 275 | 8.4 | 14.22 → 14.50 | 0.20 |

Setup is one sample from local navigation through scene generation, with Forest first in each browser process. Startup and shader caches vary. The Forest setup took 184 ms longer and the graphics changes used about 1 MB more JS heap. Heap samples follow forced collection and include the measurement arrays. GPU memory, audio decoding, network load and time through the splash were outside this measurement.

## Software fallback

Chrome with ANGLE SwiftShader started Auto on Low. This CPU renderer missed the 60/30 FPS targets. A separate Medium pass kept Forest at the original resolution to isolate the benefit of reduced geometry and draw costs.

| Scene | Render pixels | Render FPS | 1% low FPS | Worst ms | Draws/frame |
| --- | --- | ---: | ---: | ---: | ---: |
| Forest before | 800 × 450 | 4.59 | 3.77 | 265.2 | 72.9 |
| Forest Medium | 800 × 450 | 6.93 | 5.61 | 178.4 | 59.1 |
| Forest Auto | 640 × 360 | 8.51 | 6.65 | 150.3 | 58.1 |
| Dustfield before | 780 × 1688 | 5.17 | 3.33 | 300.0 | 51.5 |
| Dustfield Auto | 312 × 675 | 21.07 | 12.77 | 78.3 | 43.7 |

## Method

Headless Chrome used WebGL 1 with ANGLE D3D11 on Intel Graphics 0x7D67 or SwiftShader. Each scene used seed 721456, 18 enemies, weather off, fixed sun angle 0.83 rad, yaw advancing 0.14 rad per frame and sinusoidal pitch. After warmup, each frame ended with a one-pixel readback to wait for GPU work. The runs used 300 measured frames on Intel and 100 on SwiftShader. FPS is 1000 divided by mean frame time in milliseconds. The 1% low uses the mean of the slowest 1% of frames. All sweeps returned zero WebGL errors.

## Live hunt and compatibility

A separate 93-second run used the actual animation loop with Auto at 1280 × 720 on Intel. It began with 18 enemies, weather enabled, continuous turning, forward movement, periodic jumps and invulnerability in the test harness. The sun angle was pinned for consistency. After the first 60 frames the run averaged **74.9 FPS** with a **66.4 FPS** 1% low and a single worst interval of **40 ms**. Auto spent 727 frames on High and 6,241 on Ultra. Collected JS heap went from 15.69 MB at 10 seconds to 15.92 MB at 90 seconds, including the growing timing log. All nine WebGL error checks were clear. This short run cannot establish long-session memory behavior or thermal stability.

- Edge with SwiftShader rendered all seven islands while switching among Low, Medium, High and Ultra. Rocky also ran with the instancing extension disabled. No WebGL errors were reported.
- Chrome exercised touch input, portrait and landscape settings, persistence after reload, offline startup, a parachute drop, simulated context loss and restoration, and page freeze and resume. Stored career data survived the context reset.
- Physical mobile devices, Firefox and Safari were unavailable. The 30 FPS phone target remains unverified.

## Shambler mobile rendering comparison

The baseline is the first playable textured Shambler (7d9e1cb). Headless
Chrome ran on Intel Graphics 0x7D67 with ANGLE D3D11. Mobile emulation used
touch controls, device scale factor 2 and the Medium render budget. Both
versions rendered the same number of pixels. These are renderer measurements
on a desktop GPU. Physical phone performance and thermal behavior remain unverified.

| Dustfield with 12 Shamblers | Prototype median | Optimized median | Prototype p95 | Optimized p95 |
|---|---:|---:|---:|---:|
| Portrait 390 × 844 | 5.5 ms | 3.9 ms | 7.0 ms | 4.3 ms |
| Landscape 844 × 390 | 6.6 ms | 4.7 ms | 7.4 ms | 5.3 ms |

- Seed 721456, sun angle 0.96 rad, weather and audio off. Place four rows
  of three Shamblers facing the player on the Dustfield runway at distances
  3.0, 4.6, 6.2 and 7.8 blocks with lateral spacing of 0.95 blocks. Advance
  walk cycles by 0.056 per frame. Keep the camera fixed and advance the
  render clock by 1/30 second per frame.
- Run each version four times in ABBA order twice. Discard 50 warmup
  frames per run and pool 150 timed frames per run per orientation. Each
  measurement includes render submission and a one-pixel GPU readback.
  Simulation, compositor and display refresh are excluded.
- Subtracting the empty-scene median dynamic buffer upload from the
  12-enemy median gives 841,752 bytes per frame before and 182,320 after
  in both orientations. Empty-scene median time stayed within 0.1 ms
  across versions. All measured runs returned zero WebGL errors.
- Body shots left 20 of 48 HP, headshots killed, and the melee windup
  and attack pose still used 0.38 and 0.34 seconds respectively.
