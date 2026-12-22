import * as THREE from 'three';
import type { Specimen } from './specimens';

const basis = {
  dna: new THREE.Vector3(1, 0, 0),
  cell: new THREE.Vector3(0, 1, 0),
  antibody: new THREE.Vector3(0, 0, 1),
};

// Each particle has a position in all three models. Interpolate the same geometry
// so a second selection can interrupt a transition without resetting the cloud.
export function createStudy(initial: Specimen) {
  const count = window.innerWidth < 620 ? 18300 : 36000;
  let seed = 18314;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const dna = new Float32Array(count * 3);
  const cells = new Float32Array(count * 3);
  const protein = new Float32Array(count * 3);
  const data = new Float32Array(count * 4);
  const local = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const u = random();
    const a = tau * random();
    const phi = Math.acos(1 - 2 * random());
    const bridge = i % 5 === 0;
    const haze = random() ** 10;
    const t = bridge ? Math.round(u * 32) / 32 : u;
    const spin = 15.4 * t + 0.2;
    const radial = bridge ? random() * 0.35 : 0.35 + 0.063 * cos(a);
    const angle = spin + (bridge ? 0 : sin(a) * 0.18);
    const grain = (bridge ? 0.012 : 0.009) + haze * 0.12;
    local.set(
      side * radial * cos(angle) + 0.095 * sin(6 * t) + grain * (random() - 0.5),
      2.32 * (t - 0.5) + grain * (random() - 0.5),
      side * radial * sin(angle) + grain * (random() - 0.5),
    );
    local.applyAxisAngle(Z, -0.63).toArray(dna, i * 3);

    // Two surfaces and a stream of signals between them.
    const stream = i % 7 === 0;
    if (stream) {
      local.set(1.22 * (u - 0.5), 0.12 * cos(a + u * 8) + 0.064 * sin(t * 12), 0.15 * sin(a + u * 8));
    } else {
      const r =
        (side === 1 ? 0.42 : 0.56) +
        0.033 * sin(8 * a + 2 * phi) * sin(12 * phi) +
        0.034 * cos(16 * a + 3 * phi) * sin(phi) +
        haze * 0.14;
      local.setFromSphericalCoords(r, phi, a);
      local.x += side * 0.66;
    }
    local.applyAxisAngle(Z, 0.61).toArray(cells, i * 3);

    // Paired domains of a Y-shaped antibody.
    const stem = u < 0.34,
      outer = random() < 0.52;
    const direction = stem ? 0 : 0.79 * side;
    const length = stem ? 0.93 : outer ? 0.9 : 0.99;
    const s = random();
    const distance = 0.015 + length * s;
    const bend = 0.032 * sin(12 * s);
    const w =
      (0.084 + 0.052 * Math.abs(sin(s * tau)) + 0.017 * cos(6 * a)) * (0.92 + random() * 0.12) +
      haze * 0.105;
    const offset = side * (stem ? 0.14 : outer ? 0.24 : 0.008) + bend + w * cos(a);
    local.set(
      offset * cos(direction) + distance * sin(direction),
      (stem ? -distance : distance * cos(direction) - offset * sin(direction)) + 0.04,
      w * sin(a) + 0.036 * sin(s * 11) + 0.045 * side,
    );
    local.applyAxisAngle(Z, 0.27).toArray(protein, i * 3);
    data.set([side, random(), bridge ? 1 : 0, stream ? 1 : 0], i * 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(dna, 3));
  geometry.setAttribute('cells', new THREE.BufferAttribute(cells, 3));
  geometry.setAttribute('protein', new THREE.BufferAttribute(protein, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(data, 4));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  const weights = basis[initial].clone();
  let target = basis[initial];
  const uniforms = {
    pose: { value: weights },
    clock: { value: 0 },
    unit: { value: 1 },
    reveal: { value: 1 },
    pointer: { value: new THREE.Vector2(5, 5) },
  };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute vec3 cells, protein;
      attribute vec4 seed;
      uniform vec3 pose;
      uniform vec2 pointer;
      uniform float clock,unit,reveal;
      varying vec3 hue; varying float alpha,blur;
      mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        float k=seed.y;
        float amount=1.-dot(pose,pose);
        float drift=1.-reveal;
        vec3 helix=position;
        vec2 axis=vec2(sin(.63),cos(.63));
        vec2 across=vec2(axis.y,-axis.x);
        vec2 section=turn(clock*.32)*vec2(dot(helix.xy,across),helix.z);
        helix=vec3(axis*dot(helix.xy,axis)+across*section.x,section.y);
        vec3 pair=cells;
        if(seed.w>.5){
          pair.xy=turn(-.61)*pair.xy;
          pair.x=mod(pair.x+clock*.33,1.22)-.61;
          pair.yz=turn(clock*1.4)*pair.yz;
          pair.xy=turn(.61)*pair.xy;
        }
        vec3 p=helix*pose.x+pair*pose.y+protein*pose.z;
        float a=clock*.38+6.283*k;
        vec3 wave=vec3(cos(a*3.+seed.x),sin(a*2.5),sin(a+seed.z));
        p+=wave*(.01+.026*pow(k,6.)+.69*amount+drift*.53);
        p.xy=turn((amount+.75*drift)*(.65+2.*k))*p.xy;
        p.z+=drift*(.25+2.6*k);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        vec4 clip=projectionMatrix*eye;
        vec2 delta=clip.xy/clip.w-pointer;
        float influence=exp(-dot(delta,delta)*29.);
        clip.xy+=delta*clip.w*influence*1.52;
        gl_Position=clip;
        float depth=eye.z+4.9;
        float front=smoothstep(-.7,.54,depth);
        blur=smoothstep(.26,.99,abs(depth));
        float spark=pow(k,15.);
        float cool=step(0.,seed.x);
        vec3 strand=mix(vec3(.98,.39,.24),vec3(.18,.69,1.),cool);
        strand=mix(strand,vec3(.56,.54,.98),seed.z*.65);
        vec3 cell=mix(vec3(.51,.24,1.),vec3(.20,.79,.99),cool);
        cell=mix(cell,vec3(1.,.42,.12),seed.w);
        vec3 antibody=mix(vec3(.32,.41,1.),vec3(1.,.3,.57),smoothstep(-.45,.71,p.y));
        hue=strand*pose.x+cell*pose.y+antibody*pose.z;
        hue=mix(hue,vec3(.96,.91,1.),.44*spark+.28*influence);
        alpha=(.2+.55*front+.24*spark+.32*influence)*(.71+.29*k);
        alpha*=1.+pose.z*.27+pose.y*.18;
        alpha*=smoothstep(.12,.85,reveal)*(1.-smoothstep(1.35,2.7,depth));
        gl_PointSize=max(1.5,unit*(2.3+1.22*front+3.65*spark+4.4*blur+2.4*influence));
      }`,
    fragmentShader: `
      varying vec3 hue; varying float alpha,blur;
      void main(){
        vec2 d=gl_PointCoord*2.-1.;
        float r=dot(d,d);
        float light=.86*exp(-r*7.)*(1.-blur)+.33*exp(-r*3.2);
        gl_FragColor=vec4(hue,alpha*light);
      }`,
  });
  const points = new THREE.Points(geometry, material);
  const hover = new THREE.Vector2(5, 5);
  return {
    points,
    hover,
    select(kind: Specimen) {
      target = basis[kind];
    },
    update(dt: number, playing: boolean, instant: boolean, size: number, entry: number) {
      if (playing) uniforms.clock.value += dt;
      uniforms.unit.value = size / 705;
      uniforms.reveal.value = playing && !instant ? entry : 1;
      weights.lerp(target, instant ? 1 : 1 - Math.exp(-5.1 * dt));
      const moving = weights.distanceToSquared(target) > 0.000003;
      if (!moving) weights.copy(target);
      if (!playing || hover.x === 5) uniforms.pointer.value.set(5, 5);
      else if (uniforms.pointer.value.x === 5) uniforms.pointer.value.copy(hover);
      else uniforms.pointer.value.lerp(hover, instant ? 1 : 1 - Math.exp(-13 * dt));
      points.rotation.set(
        0.055 * Math.sin(uniforms.clock.value * 0.47),
        0.26 * Math.sin(uniforms.clock.value * 0.34),
        0,
      );
      return moving;
    },
  };
}
