// Run on the homepage with WebGL 2 and normal motion. See docs/performance-3d.md.
(async () => {
  const find = (selector) => document.querySelector(selector);
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  async function waitFor(selector) {
    const deadline = performance.now() + 10000;
    while (!find(selector)) {
      if (performance.now() > deadline) throw Error('Timed out waiting for ' + selector);
      await frame();
    }
    return find(selector);
  }

  const home = await waitFor('.main-model[data-ready="true"] canvas');
  const gl = home.getContext('webgl2');
  const clear = gl.clear;
  let coveredFrames = 0;
  let offscreen = false;
  let offscreenFrames = 0;
  let capture;
  // Three.js clears the cell's buffer once per frame. Read it after all layers have drawn.
  gl.clear = function (...args) {
    if (find('dialog[open]')) coveredFrames++;
    if (offscreen) offscreenFrames++;
    if (capture) {
      const pixels = capture;
      capture = undefined;
      queueMicrotask(() => gl.readPixels(0, 0, home.width, home.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels));
    }
    return clear.apply(this, args);
  };

  async function nextFrame(action) {
    const pixels = new Uint8Array(home.width * home.height * 4);
    capture = pixels;
    action();
    for (let i = 0; capture && i < 30; i++) await frame();
    if (capture || !pixels.some(Boolean)) throw Error('Missing cell frame');
    return pixels;
  }

  async function checkRotation(canvas, playing) {
    const context = canvas.getContext('webgl2');
    const original = context.clear;
    let frames = 0;
    context.clear = function (...args) {
      frames++;
      return original.apply(this, args);
    };
    try {
      for (let i = 0; i < 12; i++) await frame();
      if (playing ? frames < 2 : frames > 0) throw Error('Unexpected frame count ' + frames);
      return frames;
    } finally {
      context.clear = original;
    }
  }

  try {
    await waitFor('.main-model [aria-label="Pause rotation"]');
    const initial = await checkRotation(home, true);
    const cycles = [];
    for (const pause of [false, true]) {
      find('.main-model .open-gallery').click();
      const gallery = await waitFor('dialog[open] .gallery-model[data-ready="true"] canvas');
      const galleryFrames = await checkRotation(gallery, true);
      if (pause) {
        find('.gallery-model [aria-label="Pause rotation"]').click();
        await waitFor('.gallery-model [aria-label="Start rotation"]');
      }
      find('.dialog-close').click();
      await waitFor('body:not(:has(dialog)) .main-model[data-ready="true"]');
      // Allow the paused cell to restore full resolution before checking for idle frames.
      await frame();
      await frame();
      const homeFrames = await checkRotation(home, !pause);
      const full = Math.min(1130, Math.round(home.clientWidth * Math.min(2, devicePixelRatio)));
      if (pause && (home.width !== full || home.height !== full)) throw Error('Blurry paused cell');
      cycles.push({ pause, galleryFrames, homeFrames });
    }
    if (coveredFrames) throw Error('Homepage drew ' + coveredFrames + ' frames behind the gallery');

    const selected = await nextFrame(() => {
      for (const key of ['Home', 'ArrowRight', '+']) {
        home.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      }
    });
    const study = find('.study-model .open-gallery');
    study.scrollIntoView({ block: 'center', behavior: 'instant' });
    await waitFor('.study-model[data-ready="true"]');
    await frame();
    if (home.getBoundingClientRect().bottom >= 0) throw Error('Cell still in view');
    offscreen = true;
    study.click();
    await waitFor('.gallery-model[data-ready="true"]');
    find('.dialog-close').click();
    await waitFor('body:not(:has(dialog))');
    await checkRotation(home, false);
    if (offscreenFrames || home.getBoundingClientRect().bottom >= 0) throw Error('Cell woke offscreen');
    offscreen = false;
    const restored = await nextFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    if (selected.length !== restored.length || selected.some((byte, i) => byte !== restored[i])) {
      throw Error('First visible cell frame differs from the paused view');
    }
    await checkRotation(home, false);
    return { initial, coveredFrames, cycles, offscreenFrames, restoredWidth: home.width };
  } finally {
    gl.clear = clear;
    find('.dialog-close')?.click();
    window.scrollTo({ top: 0, behavior: 'instant' });
    find('.main-model [aria-label="Start rotation"]')?.click();
  }
})();
