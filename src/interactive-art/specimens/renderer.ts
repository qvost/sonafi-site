import * as THREE from 'three';
import { createStudy } from './particleStudy';
import { createInterior } from './interior';
import { createSpecimen, type Specimen } from './specimens';

export async function mount(
  canvas: HTMLCanvasElement,
  kind: Specimen,
  onReady: (value: boolean) => void,
  signal: AbortSignal,
  texture?: HTMLImageElement,
  particles = false,
) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) return;
  // Let input run between batches of cell vertices. Keep the still visible until the first draw.
  let started = performance.now();
  async function checkpoint() {
    if (performance.now() - started < 12) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    signal.throwIfAborted();
    started = performance.now();
  }
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 12);
  camera.position.z = 4.9;
  const scene = new THREE.Scene();
  const object = new THREE.Group();
  const detail = texture ? new THREE.Texture(texture) : undefined;
  if (detail) {
    detail.wrapS = THREE.RepeatWrapping;
    detail.needsUpdate = true;
  }
  const aperture = new THREE.Uniform(0.76);
  const study = particles ? createStudy(kind) : null;
  let entry = 1;
  const inverse = new THREE.Quaternion();
  let separation = 0;
  scene.add(object);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    px = 0,
    py = 0,
    zoom = 1,
    turning = false,
    covered = false,
    visible = false;
  let dragPointer: number | null = null;
  let opening = 1,
    target = 1;
  let request = 0,
    last = 0,
    dirty = true,
    ready = false;
  const slowFrameLimit = 6;
  let slowFrames = 0;
  function resizeCanvas() {
    const density = Math.min(window.devicePixelRatio, 2);
    const full = Math.min(1130, Math.round(canvas.clientWidth * density));
    const size =
      slowFrames === slowFrameLimit ? Math.min(full, Math.max(420, Math.round(full * 0.7))) : full;
    if (size && (size !== canvas.width || size !== canvas.height)) renderer.setSize(size, size, false);
  }
  function render(time: number) {
    request = 0;
    if (!visible || document.hidden || renderer.getContext().isContextLost()) return;
    const dt = Math.min((time - last) / 1000, 0.095);
    const held = dragPointer !== null;
    const moving = turning && !held;

    if (!dirty && dt < 0.029) {
      request = requestAnimationFrame(render);
      return;
    }
    last = time;
    // Reduce the pixel load only if the rotating cell repeatedly misses its frame budget.
    if (interior && moving && !dirty && slowFrames < slowFrameLimit) {
      slowFrames = dt > 0.045 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames === slowFrameLimit) resizeCanvas();
    }
    const morphing = study?.update(dt, moving, reduce.matches || !turning, canvas.width, entry);
    if (moving && !study) y += 0.096 * dt;
    if (interior) {
      opening =
        reduce.matches || !turning
          ? target
          : THREE.MathUtils.clamp(opening + (target ? 1 : -1) * dt * 1.32, 0, 1);
      const amount = THREE.MathUtils.smootherstep(opening, 0, 1);
      aperture.value = 1.02 - 0.274 * amount;
      interior.inside.visible = interior.center.visible = opening > 0;
      interior.inside.rotation.y = -0.54 * Math.sin(y);
      interior.inside.rotation.z = 0.2 * Math.sin(y * 0.65);
      camera.zoom =
        (1 + 0.085 * THREE.MathUtils.smoothstep(opening, 0.31, 1)) * (1 - 0.386 * separation);
      camera.updateProjectionMatrix();
    }
    if (!held) {
      x += dx * dt;
      y += dy * dt;
      dx *= Math.exp(-4 * dt);
      dy *= Math.exp(-4 * dt);
    }
    object.rotation.set(x, y, 0, 'XYZ');
    object.scale.setScalar(zoom);
    if (interior) {
      // Offset along the camera plane so each part stays visible even after a half turn.
      inverse.copy(object.quaternion).invert();
      specimen.position.set(-0.88, -0.36, 0).applyQuaternion(inverse).multiplyScalar(separation);
      interior.inside.position.set(0.36, 0.085, 0).applyQuaternion(inverse).multiplyScalar(separation);
      interior.center.position.set(1.35, 0.58, 0).applyQuaternion(inverse).multiplyScalar(separation);
    }
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady(true);
    }
    dirty = false;
    if (morphing || opening !== target || moving || (!held && Math.abs(dx) + Math.abs(dy) > 0.0003))
      request = requestAnimationFrame(render);
  }
  function draw() {
    dirty = true;
    if (visible && !covered && !request) request = requestAnimationFrame(render);
  }
  function progress() {
    const rect = canvas.getBoundingClientRect();
    entry = THREE.MathUtils.smoothstep((innerHeight - rect.top) / rect.height, 0, 0.86);
    if (visible && turning) draw();
  }
  const resize = new ResizeObserver(() => {
    if (study) progress();
    if (!covered) resizeCanvas();
    draw();
  });
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (study && visible) progress();
    draw();
  });
  const events = new AbortController();
  const options = { signal: events.signal };
  function disableInput() {
    canvas.classList.remove('interactive');
    // Hiding the canvas alone leaves an active drag captured until the pointer lifts.
    if (dragPointer !== null && canvas.hasPointerCapture(dragPointer)) {
      canvas.releasePointerCapture(dragPointer);
    }
    dragPointer = null;
    dx = dy = 0;
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      disableInput();
      ready = false;
      onReady(false);
    },
    options,
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      canvas.classList.add('interactive');
      draw();
    },
    options,
  );
  function release(e: PointerEvent) {
    if (e.pointerId !== dragPointer) return;
    if (e.type === 'pointercancel') dx = dy = 0;
    dragPointer = null;
    draw();
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragPointer = e.pointerId;
      dx = dy = 0;
      px = e.clientX;
      py = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      draw();
    },
    options,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (study && turning && !reduce.matches && e.pointerType === 'mouse') {
        const rect = canvas.getBoundingClientRect();
        study.hover.set(
          (2 * (e.clientX - rect.left)) / rect.width - 1,
          1 - (2 * (e.clientY - rect.top)) / rect.height,
        );
      }
      if (e.pointerId !== dragPointer || !canvas.hasPointerCapture(e.pointerId)) return;
      const scale = 5.4 / canvas.clientWidth;
      const mx = (e.clientX - px) * scale,
        my = (e.clientY - py) * scale;
      x += my;
      y += mx;
      px = e.clientX;
      py = e.clientY;
      if (turning && !reduce.matches) {
        dx = THREE.MathUtils.clamp(my * 14, -2.6, 2.6);
        dy = THREE.MathUtils.clamp(mx * 14, -2.6, 2.6);
      }
      draw();
    },
    options,
  );
  canvas.addEventListener('lostpointercapture', release, options);
  canvas.addEventListener('pointercancel', release, options);
  function command(key: string) {
    switch (key) {
      case 'ArrowUp':
        x -= 0.24;
        break;
      case 'ArrowDown':
        x += 0.24;
        break;
      case 'ArrowRight':
        y += 0.24;
        break;
      case 'ArrowLeft':
        y -= 0.24;
        break;
      case '+':
      case '=':
        zoom = Math.min(zoom + 0.16, 1.8);
        break;
      case '-':
        zoom = Math.max(zoom - 0.16, 0.68);
        break;
      case 'Home':
        x = y = dx = dy = 0;
        zoom = 1;
        break;
      default:
        return false;
    }
    draw();
    return true;
  }
  canvas.addEventListener(
    'keydown',
    (e) => {
      if (command(e.key)) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    options,
  );

  // Capture drags over the still before the first yield. Only start drawing once the model exists.
  canvas.classList.add('interactive');
  const prepare = async () => {
    const interior = kind === 'cell' && detail ? await createInterior(detail, checkpoint) : null;
    const specimen = study?.points ?? (await createSpecimen(kind, detail, aperture, checkpoint));
    const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false });
    object.add(specimen);
    if (interior) object.add(interior.inside, interior.center);
    return { interior, specimen, renderer };
  };
  const { interior, specimen, renderer } = await prepare().catch((error) => {
    events.abort();
    disableInput();
    if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  });
  resize.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', draw, options);
  if (study) {
    window.addEventListener(
      'scroll',
      () => {
        if (visible && turning) progress();
      },
      { ...options, passive: true },
    );
    canvas.addEventListener('pointerleave', () => study.hover.set(5, 5), options);
  }
  return {
    setPlayback(mode: 'playing' | 'paused' | 'covered') {
      const wasCovered = covered;
      covered = mode === 'covered';
      if (covered) {
        // Keep the current buffer intact. A user pause restores full detail on uncover.
        cancelAnimationFrame(request);
        request = 0;
        return;
      }
      if (!dirty && !turning && mode === 'paused') return;
      turning = mode === 'playing';
      const restoreDetail = !turning && slowFrames > 0;
      if (restoreDetail) slowFrames = 0;
      if (wasCovered || restoreDetail) resizeCanvas();
      dx = dy = 0;
      if (study && visible) progress();
      draw();
    },
    choose(kind: Specimen) {
      study?.select(kind);
      draw();
    },
    separate(amount: number) {
      separation = amount;
      draw();
    },
    setInterior(value: boolean) {
      if (interior) target = value ? 1 : 0;
      draw();
    },
    command,
    dispose() {
      events.abort();
      disableInput();
      cancelAnimationFrame(request);
      resize.disconnect();
      visibility.disconnect();
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
      detail?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
