// Run in the browser on a fresh homepage with WebGL 2. See docs/performance-3d.md.
(async () => {
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  async function waitFor(read, description) {
    const deadline = performance.now() + 10000;
    while (performance.now() < deadline) {
      const value = read();
      if (value) return value;
      await frame();
    }
    throw Error('Timed out waiting for ' + description);
  }

  const find = (selector) => document.querySelector(selector);
  const control = (name) => find(`.gallery-model button[aria-label="${name}"]`);
  const fullWidth = (canvas) =>
    Math.min(1130, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)));

  async function select(name) {
    find(`.gallery-options button[aria-label="${name}"]`).click();
    return waitFor(
      () => find(`.gallery-model[data-ready="true"] canvas[aria-label^="${name}"]`),
      name,
    );
  }

  async function pausedView(canvas) {
    await waitFor(() => control('Start rotation'), 'rotation to pause');
    const entrance = canvas.closest('.gallery-model').getAnimations();
    await Promise.all(entrance.map((animation) => animation.finished));
    await frame();
    const gl = canvas.getContext('webgl2');
    const width = fullWidth(canvas);
    if (!width || gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== width) {
      const size = [gl.drawingBufferWidth, gl.drawingBufferHeight].join(' x ');
      throw Error(`Expected ${width} x ${width} before reset, got ${size}`);
    }
    // Align the poses and read the frame before the browser clears the WebGL buffer.
    const reset = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true });
    canvas.dispatchEvent(reset);
    await frame();
    const pixels = new Uint8Array(width * width * 4);
    gl.readPixels(0, 0, width, width, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (!pixels.some((byte) => byte !== 0)) throw Error('Empty frame for ' + canvas.ariaLabel);
    return pixels;
  }

  await waitFor(() => find('.main-model .cutaway'), 'interactive cell');
  find('.main-model [aria-label="Pause rotation"]')?.click();
  find('.main-model .open-gallery').click();
  await waitFor(() => find('.separate-layers input'), 'gallery');
  const names = ['DNA double helix', 'Antibody', 'Immune cell'];
  const references = new Map();
  for (const name of names) references.set(name, await pausedView(await select(name)));

  const rotating = find('.gallery-model canvas');
  control('Start rotation').click();
  await waitFor(
    () => rotating.width < fullWidth(rotating),
    'the rotating cell to reduce resolution. Use a slower software renderer for this check',
  );
  const reducedWidth = rotating.width;
  const pausedWidths = {};
  for (const name of names) {
    const canvas = await select(name);
    if (name === names[0]) control('Pause rotation').click();
    const pixels = await pausedView(canvas);
    const expected = references.get(name);
    if (pixels.length !== expected.length || pixels.some((byte, i) => byte !== expected[i])) {
      throw Error(name + ' differs from the fresh paused view');
    }
    pausedWidths[name] = canvas.width;
  }
  return { reducedWidth, pausedWidths };
})();
