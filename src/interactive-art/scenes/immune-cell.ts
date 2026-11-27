import { createChain, updateRest, simulateChain, chainSnapshot } from '../engine/elastic';
import { TAU, smooth, type Point } from '../engine/math';
import { mountScene, type RuntimeOptions, type SceneDefinition } from '../engine/runtime';

export type ImmuneCellLayer = 'medium' | 'cell' | 'organelles' | 'receptors';
export const immuneCellLayers: ImmuneCellLayer[] = ['medium', 'cell', 'organelles', 'receptors'];

function membrane(angle: number, radius = 1): Point {
  const contour = 1 + .035 * Math.sin(angle * 5) + .018 * Math.cos(angle * 9);
  return { x: 400 + Math.cos(angle) * 208 * contour * radius, y: 342 + Math.sin(angle) * 195 * contour * radius };
}

function outline(context: CanvasRenderingContext2D, scale = 1) {
  context.beginPath();
  for (let index = 0; index <= 180; index++) {
    const point = membrane(index / 180 * TAU, scale);
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  }
  context.closePath();
}

function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
}

function receptorHead(context: CanvasRenderingContext2D, x: number, y: number, angle: number, size = 1, color = '#7139bb') {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(size, size);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = '#e8d4ff';
  context.lineWidth = 13;
  context.beginPath();
  context.moveTo(-14, -18);
  context.lineTo(0, -3);
  context.lineTo(14, -18);
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = 7;
  context.stroke();
  context.fillStyle = '#f7edff';
  context.restore();
}

/** Every flexible receptor keeps its root attached to the cell membrane. */
export function createImmuneCell() {
  const receptors = [-2.55, -1.65, -.7, .2, 1.1, 2.45].map((angle, index) => {
    const anchor = membrane(angle, .985);
    const rest = Array.from({ length: 6 }, (_, joint) => ({ x: anchor.x + Math.cos(angle) * joint * 10, y: anchor.y + Math.sin(angle) * joint * 10 }));
    return { id: `receptor-${index}`, angle, anchor, rest, chain: createChain(rest, 38), impulse: 0 };
  });
  let age = 8;
  let growth = 1;
  const details = () => ({ age, growth, receptors: receptors.map(receptor => ({ id: receptor.id, ...chainSnapshot(receptor.chain) })) });
  const scene: SceneDefinition<ReturnType<typeof details>, ImmuneCellLayer> = {
    size: { width: 800, height: 680 },
    layers: immuneCellLayers,
    update(elapsed, reset) {
      age = elapsed;
      growth = .58 + .42 * smooth(elapsed / 6);
      for (const receptor of receptors) {
        updateRest(receptor.chain, receptor.rest.map(point => ({
          x: receptor.anchor.x + (point.x - receptor.anchor.x) * growth,
          y: receptor.anchor.y + (point.y - receptor.anchor.y) * growth,
        })), reset);
      }
    },
    step(dt, physicalTime, input) {
      for (const receptor of receptors) {
        const rest = receptor.chain.rest.at(-1);
        if (!rest) continue;
        let target: Point | null = null;
        if (input.drag?.id === receptor.id) target = input.drag.target;
        else if (input.pointer) {
          const dx = input.pointer.x - rest.x, dy = input.pointer.y - rest.y;
          const influence = Math.max(0, 1 - Math.hypot(dx, dy) / 110);
          if (influence) target = { x: rest.x + dx * influence * .55, y: rest.y + dy * influence * .55 };
        }
        if (!target && physicalTime < receptor.impulse) target = { x: rest.x + Math.sin(receptor.angle) * 30, y: rest.y - Math.cos(receptor.angle) * 30 };
        simulateChain(receptor.chain, dt, physicalTime, .12, target);
      }
    },
    paint(context, _state, layers) {
      if (layers.has('medium')) {
        const wash = context.createRadialGradient(350, 240, 0, 400, 340, 440);
        wash.addColorStop(0, '#fcf7ff');
        wash.addColorStop(1, '#e9ddf8');
        context.fillStyle = wash;
        context.fillRect(0, 0, 800, 680);
        context.strokeStyle = '#6d428c16';
        context.lineWidth = 1;
        for (const radius of [268, 316]) {
          context.beginPath();
          context.ellipse(400, 342, radius * 1.06, radius, -.2, 0, TAU);
          context.stroke();
        }
        context.fillStyle = '#9768c333';
      }
      if (layers.has('cell')) {
        context.save();
        context.shadowColor = '#4b16752b';
        context.shadowBlur = 28;
        context.shadowOffsetY = 20;
        const fill = context.createRadialGradient(333, 250, 12, 410, 350, 240);
        fill.addColorStop(0, '#eed8ff');
        fill.addColorStop(.6, '#c999ee');
        fill.addColorStop(.88, '#ac72db');
        fill.addColorStop(1, '#6f3a9b');
        outline(context);
        context.fillStyle = fill;
        context.fill();
        context.shadowColor = 'transparent';
        context.strokeStyle = '#7847a1';
        context.lineWidth = 3;
        context.stroke();
        outline(context, .94);
        context.strokeStyle = '#f6e5ff99';
        context.lineWidth = 3;
        context.stroke();
        for (let i = 0; i < 144; i++) {
          const angle = i / 144 * TAU;
          const outer = membrane(angle, .989), inner = membrane(angle, .95);
          context.strokeStyle = i % 3 ? '#ecd6ff88' : '#773a9f88';
          context.lineWidth = 1.7;
          context.beginPath();
          context.moveTo(outer.x, outer.y);
          context.lineTo(inner.x, inner.y);
          context.stroke();
        }
        context.restore();
      }
      if (layers.has('organelles')) {
        context.save();
        context.translate(405, 345);
        context.rotate(-.4);
        const nucleus = context.createLinearGradient(-80, -80, 80, 80);
        nucleus.addColorStop(0, '#9f5bcf');
        nucleus.addColorStop(.5, '#7933ae');
        nucleus.addColorStop(1, '#4c1c73');
        context.fillStyle = nucleus;
        context.strokeStyle = '#efcfff';
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(-96, -23);
        context.bezierCurveTo(-117, -113, 4, -129, 52, -81);
        context.bezierCurveTo(112, -36, 21, -11, 69, 36);
        context.bezierCurveTo(119, 111, -39, 128, -70, 54);
        context.bezierCurveTo(-84, 27, -91, 6, -96, -23);
        context.fill();
        context.stroke();
        context.strokeStyle = '#c994e94d';
        context.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          context.beginPath();
          context.moveTo(-74 + i * 5, -63);
          context.bezierCurveTo(-110 + i * 8, -6, 63 - i * 4, 18, -34 + i * 5, 65);
          context.stroke();
        }
        context.fillStyle = '#c687e5';
        circle(context, -29, -47, 19);
        context.restore();
        for (const [x, y, rotation] of [[286,358,-.5],[475,438,.8],[484,246,.2],[319,441,-.9]]) {
          context.save();
          context.translate(x, y);
          context.rotate(rotation);
          context.fillStyle = '#a75bbd';
          context.strokeStyle = '#edc3f0';
          context.lineWidth = 2;
          context.beginPath();
          context.ellipse(0, 0, 24, 11, 0, 0, TAU);
          context.fill();
          context.stroke();
          context.strokeStyle = '#68268299';
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(-17, 0);
          context.bezierCurveTo(-8, -12, -8, 12, 0, 0);
          context.bezierCurveTo(8, -12, 8, 12, 17, 0);
          context.stroke();
          context.restore();
        }
      }
      if (layers.has('receptors')) {
        for (let i = 0; i < 27; i++) {
          const angle = i / 27 * TAU, start = membrane(angle, .99), end = membrane(angle, 1.08);
          context.strokeStyle = '#9158b7';
          context.lineWidth = 4;
          context.lineCap = 'round';
          context.beginPath();
          context.moveTo(start.x, start.y);
          context.lineTo(end.x, end.y);
          context.stroke();
          receptorHead(context, end.x, end.y, angle + Math.PI / 2, .52, '#8b4eb3');
        }
        for (const receptor of receptors) {
          const nodes = receptor.chain.nodes;
          context.lineCap = 'round';
          context.lineJoin = 'round';
          for (const [color, width] of [['#edccff',12],['#7c31b2',6]] satisfies [string,number][]) {
            context.strokeStyle = color;
            context.lineWidth = width;
            context.beginPath();
            nodes.forEach((node,index) => index === 0 ? context.moveTo(node.x,node.y) : context.lineTo(node.x,node.y));
            context.stroke();
          }
          const tip = nodes.at(-1);
          if (tip) receptorHead(context, tip.x, tip.y, receptor.chain.headAngle, .95);
        }
      }
    },
    targets: () => receptors.map((receptor, index) => {
      const tip = receptor.chain.nodes.at(-1) ?? receptor.anchor;
      return { id: receptor.id, label: `Bend cell receptor ${index + 1}`, x: tip.x, y: tip.y, radius: 20 };
    }),
    activate(id, _direction, time) {
      const receptor = receptors.find(item => item.id === id);
      if (receptor) receptor.impulse = time + .45;
    },
    release() { for (const receptor of receptors) receptor.impulse = 0; },
    inspect: details,
  };
  return scene;
}

export function mountImmuneCell(canvas: HTMLCanvasElement, options: RuntimeOptions = {}) {
  return mountScene(canvas, createImmuneCell(), options);
}
