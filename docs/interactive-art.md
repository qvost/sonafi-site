# 3D science gallery

The homepage uses the Three.js viewer in `src/interactive-art/specimens/`. Open the gallery on the first slide or from a science topic. Each topic opens the gallery with the corresponding model selected.

- `specimens.ts` builds the cell, double helix and antibody. The cell uses `public/images/ruffles-small.webp` when the canvas is narrower than 540 CSS pixels at initialization and `ruffles.webp` otherwise.
- `sphereCloud.ts` draws each small sphere as one point. The fragment shader uses the point coordinates to calculate the lighting and depth of its visible surface. This keeps overlapping structures visible in the correct order as the model turns.
- `renderer.ts` handles pointer movement, keyboard controls, the camera and drawing. A model stops drawing while offscreen or in a hidden tab. The canvas is capped at 1,130 pixels on each side. If the rotating cell repeatedly takes over 45 ms per frame, it draws at 70% of the original width and height, with a floor of 420 pixels for larger canvases. Pausing restores full resolution.
- `interior.ts` builds the nucleus, folds and organelles. A view-relative cut in the cell surface keeps the interior visible while the visitor rotates the model. The gallery slider separates three groups along the camera plane.
- `particleStudy.ts` gives each particle three positions. Changing science topics moves the particles between a DNA helix, two signaling cells and an antibody. Motion starts paused when the browser requests reduced motion.
- `Model.tsx` displays a still until the first frame draws. It restores the still on WebGL context loss. `MotionProvider.tsx` shares the rotation preference across viewers and responds to changes in reduced motion.
- `src/components/ModelGallery.tsx` pairs each model with a short explanation. Drag to rotate. With a model focused, use the arrow keys to turn, plus and minus to zoom, and Home to reset. Press Escape to return to the page.

# Archived 2D immune cell

The following notes and observations describe the previous Canvas version. Its scene and engine remain in the project for reference.

The scene is original artwork inspired by cell diagrams: a textured membrane, folded nucleus, small organelles, and branching surface receptors. It is an artistic schematic, not a biological simulation.

## Editable source and layers

- `src/interactive-art/scenes/immune-cell.ts` defines the drawing, six receptor objects, their membrane attachment points and growth.
- `src/interactive-art/engine/elastic.ts` defines anchored flexible chains, movement limits, fixed-step integration and separately damped receptor heads.
- `src/interactive-art/engine/runtime.ts` owns rendering, resizing, visibility, pointer capture, keyboard targets, export and cleanup.

World coordinates are 800x680. Each receptor has its own stable ID, six joints, a fixed root and a 38-unit pull limit. Growth changes rest geometry over six seconds. Pointer physics uses a separate 120Hz clock with at most six catch-up steps per display frame. The image starts mature at eight seconds; regrow returns it to its shorter pose. Growth time advances only while active and visible. It is not stored between visits.

The named layers, in order, are `medium`, `cell`, `organelles` and `receptors`. PNG snapshots at time 8, 800x680, are in [artwork/immune-cell](../artwork/immune-cell). They include each individual layer and `full.png`. The full image and receptor export were visually inspected at native size. The editable scene retains interaction; PNG files capture one pose. `public/immune-cell-still.webp` was the fallback for the 2D prototype.

The controller supports `pause()`, `resume()`, `seek(seconds)`, `setTimeScale(value)`, `bend(id)`, `snapshot()`, `exportPNG({layers,width,height})` and `destroy()`. Exporting does not advance either clock. Multiple instances own separate state and observers. Lighting is constant; this scene has no day/night cycle.

## Controls and scheduling

Drag a large receptor to bend its joints. The grab offset is preserved, and each root remains on the membrane. Nearby mouse movement produces a smaller response. Focus a receptor and press Enter or Space for a brief bend. Six transparent semantic button targets have a minimum 44x44 CSS-pixel hit area.

The pause button freezes the scene and releases captured input. Regrow resets the pose. Reduced-motion mode presents a mature still view and disables continuous animation and deformation. Changing that preference while the page is open updates the scene. Canvas initialization failure leaves the image visible.

Animation stops when less than 5% of the canvas is visible, when paused, when the document is hidden, and for reduced motion. Input is released on cancellation, lost capture, pause, visibility loss and teardown. Touch capture is limited to receptor buttons; the remaining canvas permits vertical page scrolling. Pixel density is capped at 2.

## Observed checks

Checked in local Chromium 156, including desktop 1440x1000 and phone-sized 393x852 views:

| Operation | Observation |
| --- | --- |
| Growth and reset | Receptor length factor moves from 0.58 at time 0 to 1 at time 6; seek resets geometry. |
| Extreme pull | A target at world coordinates 100000,100000 kept the root fixed and the tip within 38 units of rest. Maximum relative segment error was below 0.000001 in the observed pose. |
| Release | After four simulated seconds, the pulled tip was about 0.019 world units from rest, including ambient motion. |
| Actual pointer drag and cancellation | Browser pointer capture held receptor 2 during a drag outside its region; pointer cancellation cleared the drag. |
| Keyboard | Enter on a focused receptor moved its tip. |
| Pause/resume | Age stayed unchanged while paused and advanced after resume. |
| Offscreen | Moving a mounted instance out of view stopped its clock; returning it resumed animation. |
| Hidden tab | Bringing a blank tab to the foreground set the hero document to hidden, stopped scheduling and held age for the observation; returning resumed it. |
| Live reduced motion | Enabling the preference stopped scheduling and held the pose. Disabling it resumed visible active instances. |
| Multiple instances and cleanup | Resetting one instance left the other's age intact. Destroying both removed their target overlays and marked both controllers destroyed. |
| Touch emulation | A touch drag on the actual hero captured a receptor, displaced its tip about 15 CSS pixels at phone scale, and released capture on touch end. A swipe over the cell center scrolled the page 129px. |
| Fallback/export | The still fallback and full PNG show the complete cell. Transparent receptor exports retain separate artwork. |

Physical iOS/Android hardware, stylus input and long-session battery use have not been checked. Desktop mouse and Chromium touch emulation do not establish behavior on every mobile browser.
