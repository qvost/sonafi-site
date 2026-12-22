import * as THREE from 'three';
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js';

export function createInterior(detail: THREE.Texture) {
  const inside = new THREE.Group();
  const field = new ImprovedNoise();
  let seed = 8105;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { cos, sin, PI } = Math;
  const tau = 2 * PI;
  const nucleus = new THREE.SphereGeometry(1, 104, 72);
  const p = nucleus.getAttribute('position');
  const temp = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const v = temp.fromBufferAttribute(p, i);
    const sample = (f: number) => field.noise(f * v.x, 3 + f * v.y, f * v.z);
    v.multiplyScalar(0.374 + 0.047 * sample(3) + 0.014 * sample(14) + 0.009 * sample(27));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  nucleus.computeVertexNormals();
  const core = new THREE.Mesh(
    nucleus,
    new THREE.ShaderMaterial({
      uniforms: { detail: { value: detail } },
      vertexShader: `
      varying vec3 N, v, local;
      varying vec2 UV;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        v=-p.xyz;
        UV=uv;
        local=position;
        N=normalMatrix*normal;
      }`,
      fragmentShader: `
      varying vec3 N, v, local;
      varying vec2 UV;
      uniform mat3 normalMatrix;
      uniform sampler2D detail;
      void main(){
        vec4 atlas=texture2D(detail,UV);
        vec3 V=normalize(v),r=normalize(normalMatrix*local);
        vec3 n=normalize(normalize(N)+.39*normalize(normalMatrix*(2.*atlas.xyz-1.)));
        vec3 L=normalize(vec3(-.44,.82,.56));
        float height=smoothstep(.23,.52,atlas.a);
        float broad=clamp(.5+.5*dot(r,L),0.,1.);
        float ridges=clamp(.55+.45*dot(n,L),0.,1.);
        float edge=pow(1.-abs(dot(V,r)),1.6);
        float fine=pow(max(dot(n,normalize(L+V)),0.),23.);
        vec3 c=mix(vec3(.31,.008,.22),vec3(1.,.17,.16),.26+broad*.74);
        c+=vec3(.6,.39,.26)*ridges*(height*.83+.14)*(.35+.65*broad);
        c*=.63+.57*height;
        c+=vec3(1.,.64,.41)*edge+vec3(.99,.67,.39)*fine;
        c+=vec3(.19,.09,.29)*pow(1.-abs(dot(n,V)),3.);
        c+=vec3(.16,.34,.74)*pow(max(dot(r,normalize(vec3(.4,-.62,-.2))),0.),3.);
        c+= vec3(.38,.07,.01)*pow(broad,2.);
        gl_FragColor=vec4(c,1.);
      }`,
    }),
  );
  core.position.set(-0.035, 0.025, 0.025);
  const center = new THREE.Group();
  center.add(core);

  // Build folds around the nucleus, varying the arc and tilt of each sheet.
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  function sheet(start: number, span: number, band: number, offset: number, tilt: number) {
    const base = positions.length / 3;
    const steps = 78;
    for (let x = 0; x <= steps; x++) {
      const t = x / steps;
      const a = start + t * span;
      const taper = Math.pow(sin(PI * t), 0.29);
      for (let y = 0; y <= 8; y++) {
        const f = y / 8;
        const u = (f - 0.5) * taper;
        const r =
          0.417 +
          band * 0.042 +
          0.017 * sin(a * 8 + offset) +
          0.009 * cos(a * 19 + f * 1.75) +
          0.013 * sin(u * 4.6 + band);
        const z = tilt + 0.074 * sin(a * 3 + offset) + 0.035 * cos(a * 8 + band * 0.4) + u * 0.26;
        positions.push(r * cos(a), r * sin(a), z);
        const edge = Math.pow(Math.abs(f * 2 - 1), 4);
        colors.push(0.39 + 0.32 * edge, 0.16 + 0.33 * edge, 0.8 + 0.16 * edge);
        if (x && y) {
          const k = base + x * 9 + y;
          indices.push(k - 10, k - 1, k, k, k - 9, k - 10);
        }
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    sheet(0.62 + 0.075 * j, 2.05 - 0.085 * j, j, 0.5, 0.14);
    sheet(3.07 - 0.086 * j, 1.7 - 0.07 * j, j, 2.3, 0.22);
    sheet(4.9 + 0.07 * j, 1.45 - 0.12 * j, j, 4.4, -0.08);
  }
  const membrane = new THREE.BufferGeometry();
  membrane.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  membrane.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  membrane.setIndex(indices);
  membrane.computeVertexNormals();
  inside.add(
    new THREE.Mesh(
      membrane,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        vertexShader: `
      varying vec3 N, P, hue;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        P=position;
        hue=color;
        N=normalMatrix*normal;
      }`,
        fragmentShader: `
      varying vec3 N, P, hue;
      void main(){
        vec3 n=normalize(N);
        float gloss=pow(abs(dot(n,normalize(vec3(-.5,.76,.54)))),6.);
        float edge=pow(1.-abs(n.z),3.);
        float warm=clamp(2.2-3.4*length(P),0.,1.);
        vec3 c=hue*(.23+.58*abs(n.y)+.25*gloss);
        c+=vec3(.36,.11,.04)*warm+vec3(.27,.34,.43)*(gloss+edge);
        gl_FragColor=vec4(c,1.);
      }`,
      }),
    ),
  );

  // Instance the many small vesicles and the ridges of curved mitochondria in one draw call.
  const matrix = new THREE.Matrix4(),
    color = new THREE.Color();
  const grains = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.ShaderMaterial({
      vertexShader: `
      varying vec3 N, hue;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*modelViewMatrix*p;
        N=normalMatrix*mat3(instanceMatrix)*normal;
        hue=instanceColor;
      }`,
      fragmentShader: `
      varying vec3 N,hue;
      void main(){
        vec3 n=normalize(N);
        float a=max(dot(n,normalize(vec3(-.65,.66,.31))),0.);
        float spot=pow(max(dot(n,normalize(vec3(-.45,.38,.82))),0.),16.);
        float fresnel=pow(1.-abs(n.z),2.);
        vec3 c=hue*(.58+.74*a)+vec3(.25,.45,.76)*fresnel+vec3(.65,.7,.85)*spot;
        gl_FragColor=vec4(c,1.);
      }`,
    }),
    2400,
  );
  let count = 0;
  function grain(point: THREE.Vector3, size: number, r: number, g: number, b: number) {
    grains.setMatrixAt(count, matrix.makeScale(size, size, size).setPosition(point));
    grains.setColorAt(count++, color.setRGB(r, g, b));
  }
  for (let i = 0; i < 1250; i++) {
    const point = temp.setFromSphericalCoords(
      0.39 + 0.42 * rand(),
      Math.acos(2 * rand() - 1),
      rand() * tau,
    );
    if (point.z > 0.29 && Math.hypot(point.x, point.y) < 0.34) continue;
    const size = 0.002 + 0.012 * rand() ** 3;
    if (rand() < 0.24) grain(point, size, 1, 0.52, 0.24);
    else grain(point, size, 0.53, 0.4, 1);
  }
  for (let j = 0; j < 36; j++) {
    const a = tau * rand();
    grain(
      temp.set(cos(a) * 0.62, sin(a) * 0.62, rand() * 0.59 - 0.29),
      0.015 + 0.036 * rand(),
      0.47,
      0.18,
      0.8,
    );
  }
  const rotation = new THREE.Euler();
  for (const [a, z, bend, tilt] of [
    [0.1, 0.34, 0.06, 0.5],
    [2.56, 0.3, -0.065, -0.37],
    [4.91, 0.33, 0.04, -0.48],
    [1.4, -0.3, 0.07, 0.42],
    [3.3, -0.21, -0.05, 0.55],
    [5.68, -0.3, 0.065, -0.45],
  ]) {
    rotation.set(tilt, 0.1, a);
    for (let k = 1; k < 56; k++) {
      const t = k / 56;
      const radius = 0.054 * Math.pow(sin(t * PI), 0.38);
      const r = 0.51 + bend * cos(t * tau);
      const point = temp.set(r, (t - 0.5) * 0.38, 0).applyEuler(rotation);
      point.z += z;
      grain(point, radius, 0.15, 0.49, 0.84);
      const shift = sin(t * PI * 15) * radius * 0.7;
      const ridge = new THREE.Vector3(shift, 0, Math.sqrt(radius ** 2 - shift ** 2))
        .applyEuler(rotation)
        .add(point);
      grain(ridge, 0.006, 0.4, 0.89, 0.99);
    }
  }
  grains.count = count;
  inside.add(grains);
  return { inside, center };
}
