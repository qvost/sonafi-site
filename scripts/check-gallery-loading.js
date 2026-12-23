// Run on a fresh homepage with WebGL 2. See docs/performance-3d.md.
(async () => {
  const find = (selector) => document.querySelector(selector);
  const open = () => find('.main-model .open-gallery').click();
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const observed = new Map();
  const ready = [];
  const getContext = HTMLCanvasElement.prototype.getContext;
  let phase = 'opening';
  let reopenedBeforeRelease = false;
  let handledDuringSetup = false;
  let firstDNA;
  let timer;

  // Reopen on removal, before waiting for the cancelled renderer to release its context.
  const observer = new MutationObserver((records) => {
    for (const { target, attributeName } of records) {
      if (attributeName === 'data-ready' && target.matches('.gallery-model[data-ready="true"]')) {
        ready.push(target.querySelector('canvas'));
      }
    }
    if (phase === 'closing' && !find('dialog')) {
      phase = 'reopening';
      reopenedBeforeRelease = !observed.values().next().value.gl.isContextLost();
      open();
    } else if (phase === 'reopening' && find('.gallery-options')) {
      phase = 'selecting DNA';
      find('.gallery-options [aria-label="DNA double helix"]').click();
    }
  });

  function readFrame(canvas, gl) {
    const data = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return data;
  }

  async function pixels(canvas, action) {
    const record = observed.get(canvas);
    let data;
    // Capture the DNA point cloud before the compositor clears the drawing buffer.
    record.capture = () => {
      data = readFrame(canvas, record.gl);
    };
    action();
    await frame();
    if (record.capture) throw Error('No draw after the DNA control ran');
    if (!data.some(Boolean)) throw Error('Empty DNA frame');
    return data;
  }

  try {
    const deadline = performance.now() + 10000;
    while (!find('.main-model .cutaway')) {
      if (performance.now() > deadline) throw Error('Homepage cell unavailable');
      await frame();
    }
    find('.main-model [aria-label="Pause rotation"]')?.click();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributeFilter: ['data-ready'],
    });
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const gl = getContext.apply(this, args);
      if (args[0] !== 'webgl2' || !gl || !this.closest('.gallery-model') || observed.has(this))
        return gl;
      const record = { gl, draws: 0, drawArrays: gl.drawArrays, drawElements: gl.drawElements };
      observed.set(this, record);
      if (this.ariaLabel.startsWith('DNA double helix')) {
        record.capture = () => {
          firstDNA = readFrame(this, gl);
        };
      }
      for (const method of ['drawArrays', 'drawElements']) {
        gl[method] = function (...params) {
          record.draws++;
          record[method].apply(this, params);
          record.capture?.();
          record.capture = undefined;
        };
      }
      if (observed.size === 1) {
        timer = setTimeout(() => {
          if (
            !this.closest('.gallery-model[data-ready="false"]') ||
            this.previousElementSibling.hidden ||
            record.draws
          ) {
            phase = 'missed the loading state';
            return;
          }
          const { left, top, width, height } = this.getBoundingClientRect();
          const hit = document.elementFromPoint(left + width / 2, top + height / 2);
          this.focus({ preventScroll: true });
          handledDuringSetup =
            hit === this &&
            document.activeElement === this &&
            ['+', 'ArrowRight'].every((key) => {
              const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
              return !this.dispatchEvent(event);
            });
          phase = 'closing';
          find('.dialog-close').click();
        }, 0);
      }
      return gl;
    };
    open();
    const selected = '.gallery-model[data-ready="true"] canvas[aria-label^="DNA double helix"]';
    while (!find(selected)) {
      if (performance.now() > deadline) throw Error('Timed out during gallery test, ' + phase);
      await frame();
    }
    const canvas = find(selected);
    const button = (name) => find('.gallery-model button[aria-label="' + name + '"]');
    if (!button('Start rotation')) throw Error('Lost pause setting');
    const reset = () => button('Reset view').click();
    const initial = await pixels(canvas, reset);
    const turn = await pixels(canvas, () => {
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    const zoom = await pixels(canvas, () => button('Zoom in').click());
    const restored = await pixels(canvas, reset);
    const same = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);
    if (!handledDuringSetup) throw Error('Loading cell missed the first input');
    if (!firstDNA || !same(firstDNA, initial)) throw Error('DNA inherited the cell pose');
    if (same(initial, turn) || same(turn, zoom) || !same(initial, restored)) {
      throw Error('DNA did not turn, zoom and reset correctly');
    }
    const abandoned = [...observed].filter(([node]) => node !== canvas);
    if (!reopenedBeforeRelease) throw Error('Missed the overlap with the closing viewer');
    if (
      !abandoned.length ||
      abandoned.some(([node, r]) => node.isConnected || r.draws || !r.gl.isContextLost())
    ) {
      throw Error('Abandoned gallery viewer drew or retained its context');
    }
    if (
      ready.length !== 1 ||
      ready[0] !== canvas ||
      !observed.get(canvas).draws ||
      find('.gallery-options [aria-pressed="true"]')?.ariaLabel !== 'DNA double helix'
    ) {
      throw Error('Only the newly selected DNA should finish');
    }
    return {
      handledDuringSetup,
      neutralFirstDNAFrame: true,
      reopenedBeforeRelease,
      discarded: abandoned.length,
      staleDraws: 0,
      ready: ready.length,
      model: 'DNA',
      turn: true,
      zoom: true,
      reset: true,
    };
  } finally {
    clearTimeout(timer);
    observer.disconnect();
    HTMLCanvasElement.prototype.getContext = getContext;
    for (const { gl, drawArrays, drawElements } of observed.values())
      Object.assign(gl, { drawArrays, drawElements });
    find('.dialog-close')?.click();
  }
})();
