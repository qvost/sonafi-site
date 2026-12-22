import {
  Color,
  InstancedMesh,
  Matrix4,
  OrthographicCamera,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { phases, projects } from './phases';

const turn = Math.PI * 2;
const count = projects.length;
const colors = phases.map(({ color }) => new Color(color).convertLinearToSRGB());

// Sample the studio lights in view space so the highlights stay fixed as the ring turns.
function pearlMaterial(centers: Vector4[]) {
  return new ShaderMaterial({
    uniforms: { centers: { value: centers } },
    vertexShader: `varying vec3 N;
      varying vec3 tint;
      varying float occlusion;
      uniform vec4 centers[${count}];
      void main() {
        vec4 center = centers[gl_InstanceID];
        vec3 surface = center.xyz + normal * center.w;
        occlusion = 0.;
        // Three neighbors on each side cast soft contact shadows on the pearl.
        for (int i = -3; i <= 3; i++) {
          if (i == 0) continue;
          vec4 other = centers[(gl_InstanceID + i + ${count}) % ${count}];
          vec3 delta = other.xyz - surface;
          float d2 = max(0.01, dot(delta, delta));
          occlusion += max(0., dot(normal, delta)) * inversesqrt(d2) * min(1., other.w * other.w / d2);
        }
        N = normalMatrix * normal;
        tint = instanceColor;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `varying vec3 N;
      varying vec3 tint;
      varying float occlusion;
      float light(vec3 normal, vec3 axis, float power) {
        return pow(max(0., dot(normal, normalize(axis))), power);
      }
      void main() {
        vec3 n = normalize(N);
        float rim = 1. - max(0., n.z);
        float key = light(n, vec3(-.46,.83,.7), 2.);
        float glow = light(n, vec3(.3,-.72,.6), 7.);
        vec3 color = tint * (.78 + .25 * key - .4 * rim);
        color += vec3(.35,.4,.48) * key;
        color += (.45 * tint + vec3(.19,.19,.08)) * glow;
        vec3 reflection = reflect(vec3(0., 0., -1.), n);
        float studio = length((reflection.xy - vec2(-.45,.57)) * vec2(1.2, 2.2));
        color += (1. - smoothstep(.26,.39, studio)) * smoothstep(.2,.5,reflection.z) * .64;
        color += light(n, vec3(-.32,.59,.79), 30.) * .38;
        color += light(n, vec3(.22,-.84,.48), 27.) * vec3(.35,.27,.22);
        color *= max(.44, 1. - .39 * occlusion);
        color += light(n, vec3(.9,.25,.32), 26.) * vec3(.7,.8,.99);
        color += light(n, vec3(-.78,-.47,.31), 42.) * vec3(.48,.43,.64);
        color += .35 * smoothstep(.65, .94, rim);
        gl_FragColor = vec4(color, 1.);
      }`,
  });
}

type Target = { angle: number; distance: number; depth: number; size: number; tint: number };

function layout(id: number, selected: number): Target {
  const { phase, index } = projects[id];
  const angle = Math.PI / 2 - (turn * id) / count;
  if (selected === -1) {
    // Wind a single strand around a torus. The pitch leaves three rows of spheres.
    const twist = (23 * turn * id) / count;
    return {
      angle,
      distance: 3.62 + 0.66 * Math.cos(twist),
      depth: 0.66 * Math.sin(twist),
      size: 0.54,
      tint: 1,
    };
  }
  const focusCount = phases[selected].count;
  const start = projects.findIndex((project) => project.phase === selected);
  if (phase === selected) {
    const shift = (index - (focusCount - 1) / 2) * (1 / focusCount - 1 / count);
    return {
      angle: angle - shift * turn,
      distance: 2.97,
      depth: 0.28 * Math.sin((3 * turn * index) / focusCount),
      size: Math.min(0.78, 8 / focusCount),
      tint: 1,
    };
  }
  const offset = (id - start - focusCount + count) % count;
  const shift = (offset - (count - focusCount - 1) / 2) * (1 / (count - focusCount) - 1 / count);
  return { angle: angle - shift * turn, distance: 4.45, depth: 0, size: 0.16, tint: 0.45 };
}

export function createOrbit(
  canvas: HTMLCanvasElement,
  select: (phase: number) => void,
  show: (ready: boolean) => void,
) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!context) throw Error('No WebGL 2 context');
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-5.1, 5.1, 5.1, -5.1, 0.1, 30);
  camera.position.z = 12;
  const centers = projects.map(() => new Vector4());
  const beads = new InstancedMesh(new SphereGeometry(1, 32, 24), pearlMaterial(centers), count);
  scene.add(beads);
  const matrix = new Matrix4();
  const color = new Color();
  const point = new Vector3();
  const ray = new Raycaster();
  const pointer = new Vector2();
  const beadsState = projects.map((_, id) => layout(id, -1));
  let targets = beadsState.map((state) => ({ ...state }));
  let selected = -1;
  let playing = false;
  let visible = false;
  let lost = false;
  let hover = -1;
  let frame = 0;
  let previous = 0;
  let pitch = 0.32;
  let yaw = -0.12;
  let roll = -0.2;
  let scroll = 0;

  function request() {
    if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(draw);
  }

  function draw(time: number) {
    frame = 0;
    if (!visible || document.hidden || lost) return;
    const dt = Math.min(0.05, (time - previous) / 1000);
    previous = time;
    const k = playing ? 1 - Math.exp(-10 * dt) : 1;
    let settling = false;
    function approach(value: number, target: number) {
      if (Math.abs(value - target) < 0.001 || !playing) return target;
      settling = true;
      return value + (target - value) * k;
    }
    pitch = approach(pitch, 0.32 + (playing ? pointer.y * 0.25 : 0));
    yaw = approach(yaw, -0.12 + (playing ? pointer.x * 0.36 : 0));
    roll = approach(roll, -0.2 + (playing ? scroll * 0.36 : 0));
    beads.rotation.set(pitch, yaw, roll);
    for (const [i, state] of beadsState.entries()) {
      const target = targets[i];
      const phase = projects[i].phase;
      const lit = phase === hover;
      state.angle = approach(state.angle, target.angle);
      state.depth = approach(state.depth, target.depth + (lit ? 0.24 : 0));
      state.distance = approach(state.distance, target.distance);
      state.size = approach(state.size, target.size * (lit ? 1.09 : 1));
      state.tint = approach(
        state.tint,
        lit ? 1.1 : target.tint * (hover !== -1 && selected === -1 ? 0.7 : 1),
      );
      point.set(
        Math.cos(state.angle) * state.distance,
        Math.sin(state.angle) * state.distance,
        state.depth,
      );
      centers[i].set(point.x, point.y, point.z, state.size);
      matrix.makeScale(state.size, state.size, state.size).setPosition(point);
      beads.setMatrixAt(i, matrix);
      color
        .setRGB(0.87, 0.83, 0.97)
        .lerp(colors[phase], state.tint)
        .multiplyScalar(1 + state.depth * 0.1);
      beads.setColorAt(i, color);
    }
    beads.instanceMatrix.needsUpdate = true;
    if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
    beads.computeBoundingSphere();
    renderer.render(scene, camera);
    if (settling) request();
  }

  function preview(phase: number) {
    hover = phase;
    request();
  }
  function hit(event: MouseEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (event.clientX - bounds.left)) / bounds.width - 1,
      1 - (2 * (event.clientY - bounds.top)) / bounds.height,
    );
    ray.setFromCamera(pointer, camera);
    const id = ray.intersectObject(beads)[0]?.instanceId;
    return id === undefined ? -1 : projects[id].phase;
  }
  function move(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    const phase = hit(event);
    canvas.style.cursor = phase < 0 ? '' : 'pointer';
    preview(phase);
  }
  function leave() {
    pointer.set(0, 0);
    preview(-1);
  }
  function click(event: MouseEvent) {
    const phase = hit(event);
    if (phase !== -1) select(phase);
    leave();
  }
  function onScroll() {
    if (!visible || !playing || document.hidden) return;
    const { top, height } = canvas.getBoundingClientRect();
    scroll = (window.innerHeight - height - 2 * top) / (window.innerHeight + height);
    request();
  }
  function resize() {
    const width = canvas.clientWidth;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(width, width, false);
    request();
  }
  function onLost(event: Event) {
    event.preventDefault();
    lost = true;
    show(false);
  }
  function onRestored() {
    lost = false;
    resize();
    show(true);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('click', click);
  document.addEventListener('visibilitychange', request);
  window.addEventListener('scroll', onScroll, { passive: true });
  show(true);
  return {
    preview,
    update(next: number, animate: boolean) {
      if (next !== selected) {
        selected = next;
        targets = projects.map((_, id) => layout(id, next));
      }
      playing = animate;
      onScroll();
      request();
    },
    setVisible(next: boolean) {
      visible = next;
      onScroll();
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', click);
      document.removeEventListener('visibilitychange', request);
      window.removeEventListener('scroll', onScroll);
      beads.geometry.dispose();
      beads.material.dispose();
      beads.dispose();
      renderer.dispose();
    },
  };
}
