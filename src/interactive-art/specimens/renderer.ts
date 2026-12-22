import * as THREE from 'three';
import { createSpecimen, type Specimen } from './specimens';

export function mount(
  canvas: HTMLCanvasElement,
  kind: Specimen,
  onReady: (value: boolean) => void,
  texture?: HTMLImageElement,
) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false });
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 12);
  camera.position.z = 4.9;
  const scene = new THREE.Scene();
  const object = new THREE.Group();
  const detail = texture ? new THREE.Texture(texture) : undefined;
  if (detail) {
    detail.wrapS = THREE.RepeatWrapping;
    detail.needsUpdate = true;
  }
  object.add(createSpecimen(kind, detail));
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
    visible = false,
    held = false;
  let request = 0,
    last = 0,
    dirty = true,
    ready = false;
  function render(time: number) {
    request = 0;
    if (!visible || document.hidden || renderer.getContext().isContextLost()) return;
    const dt = Math.min((time - last) / 1000, 0.055);
    const moving = turning && !held;
    if (!moving && !dirty && Math.abs(dx) + Math.abs(dy) < 0.0003) return;
    if (!dirty && dt < 0.031) {
      request = requestAnimationFrame(render);
      return;
    }
    last = time;
    if (moving) y += 0.096 * dt;
    if (!held) {
      x += dx * dt;
      y += dy * dt;
      dx *= Math.exp(-4 * dt);
      dy *= Math.exp(-4 * dt);
    }
    object.rotation.set(x, y, 0, 'XYZ');
    object.scale.setScalar(zoom);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady(true);
    }
    dirty = false;
    if (moving || (!held && Math.abs(dx) + Math.abs(dy) > 0.0003))
      request = requestAnimationFrame(render);
  }
  function draw() {
    dirty = true;
    if (!request) request = requestAnimationFrame(render);
  }
  const resize = new ResizeObserver(() => {
    const size = Math.min(880, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2)));
    if (size) {
      renderer.setSize(size, size, false);
      draw();
    }
  });
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    draw();
  });
  visibility.observe(canvas);
  const events = new AbortController();
  const options = { signal: events.signal };
  document.addEventListener('visibilitychange', draw, options);
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      ready = false;
      onReady(false);
    },
    options,
  );
  canvas.addEventListener('webglcontextrestored', draw, options);
  function release() {
    held = false;
    draw();
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      held = true;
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
      if (!held || !canvas.hasPointerCapture(e.pointerId)) return;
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
  canvas.addEventListener(
    'pointercancel',
    () => {
      dx = dy = 0;
      release();
    },
    options,
  );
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
  return {
    play(value: boolean) {
      turning = value;
      dx = dy = 0;
      draw();
    },
    command,
    dispose() {
      events.abort();
      cancelAnimationFrame(request);
      resize.disconnect();
      visibility.disconnect();
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          child.material.dispose();
          if (child instanceof THREE.InstancedMesh) child.dispose();
        }
      });
      detail?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
