import * as THREE from 'three';
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js';

export type Specimen = 'cell' | 'dna' | 'antibody';
const tau = Math.PI * 2;
const V = THREE.Vector3;
const noise = new ImprovedNoise();

// A continuous height field keeps the fine surface folds attached as the cell turns.
function radius({ x, y, z }: THREE.Vector3) {
  const n = (k: number) => noise.noise(x * k + 3, y * k + 4, z * k + 9);
  return 0.91 + 0.14 * n(2) + 0.062 * n(5) + 0.045 * n(14) + 0.025 * n(32) + 0.01 * n(67);
}

const varyings = 'varying vec3 N, P, radial, tint; varying vec2 UV;';
function pigment(map?: THREE.Texture, aperture?: THREE.Uniform<number>) {
  return new THREE.ShaderMaterial({
    vertexColors: true,
    vertexShader:
      varyings +
      `
    void main(){
      vec3 p=position;
      vec3 n=normal;
      UV=uv;tint=color;
      #ifdef USE_INSTANCING
        p=(instanceMatrix*vec4(p,1.)).xyz;
        n=mat3(instanceMatrix)*n;
        tint=instanceColor;
      #endif
      radial=normalMatrix*normalize(p);
      P=(modelViewMatrix*vec4(p,1.)).xyz;
      N=normalMatrix*n;
      gl_Position=projectionMatrix*vec4(P,1.);
    }`,
    defines: map ? { MEMBRANE: 1 } : {},
    side: map ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: { detail: { value: map }, aperture: aperture ?? { value: 1.1 } },
    fragmentShader:
      varyings +
      `
    uniform float aperture; uniform sampler2D detail; uniform mat3 normalMatrix;
    float shine(vec3 n,vec3 d,vec3 v,float power){return pow(max(dot(n,normalize(d+v)),0.),power);}
    void main(){
      vec3 n=normalize(N),v=normalize(-P),r=normalize(radial);
      vec3 key=normalize(vec3(-.62,.78,.17)),blue=normalize(vec3(.72,.15,-.58));
      #ifdef MEMBRANE
        float cut=aperture-dot(r,normalize(vec3(-.098,.06,1.)));
        vec4 bump=texture2D(detail,UV);
        cut+=(bump.a-.35)*.036;
        if(cut<0.)discard;
        n=normalize(normalMatrix*(bump.xyz*2.-1.));
      #endif
      float rim=1.-abs(dot(n,v));
      float a=clamp(dot(n,key)*.5+.5,0.,1.);
      float b=clamp(dot(n,blue)*.5+.5,0.,1.);
      vec3 c;
      #ifdef MEMBRANE
        float contour=pow(1.-abs(dot(r,v)),1.9);
        float near=clamp(.54+.55*dot(r,key),0.,1.);
        float right=clamp(.5+.6*dot(r,blue),0.,1.);
        float lift=clamp((bump.a*.4-.085)*5.4,0.,1.);
        float occ=.24+.92*lift;
        float glow=pow(near,2.5);
        c = mix(vec3(.060,.018,.21),vec3(.48,.054,.76),lift*.85);
        c += vec3(.44,.13,.68)*(a*a+.11)*(.27+glow);
        c += vec3(.48,.24,.36)*glow*(.42+a);
        c += vec3(.06,.46,.98)*pow(right,2.)*(1.+b);
        c += vec3(.48,.22,.62)*rim*rim*(.26+near);
        c *= occ*(.66+.36*a);
        c += vec3(.66,.65,.94)*shine(n,key,v,22.)*(.16+glow)*occ;
        c += vec3(.38,.66,1.)*shine(n,blue,v,42.)*(.08+right);
        c += mix(vec3(.40,.47,1.),vec3(1.,.76,.92),near)*contour*(.46+.50*near);
        c+=vec3(.6,.32,.6)*pow(max(-r.y,0.),4.)*lift*.72;
        c=mix(c,.73+.32*(1.-exp(-max(c-.73,vec3(0.))*2.7)),step(.73,c));
        if(!gl_FrontFacing) {
          c=vec3(.082,.03,.235)+.25*c*lift;
          c+=vec3(.34,.08,.18)*smoothstep(.5,1.,-r.z);
        } else {
          c*=vec3(.89,.84,.95)*(.75+.19*lift);
          c+=vec3(.35,.065,.085)*exp(-cut*9.)+vec3(.92,.64,.46)*exp(-cut*68.);
        }
      #else
        c=tint*(.55+a*.64)+vec3(.14,.055,.23)*b*b;
        c=mix(c,vec3(.84,.68,1.),pow(rim,2.5)*.86);
        c+=vec3(.64,.73,1.)*shine(n,key,v,19.)+vec3(.45,.65,1.)*shine(n,blue,v,19.);
        c+=vec3(.14,.21,.35)*pow(max(dot(n,-key),0.),3.);
        c=mix(c,vec3(.64,.46,.85),clamp(-P.z-4.9,0.,.6)*.7);
      #endif
      gl_FragColor=vec4(c,1.);
    }`,
  });
}

function membrane(group: THREE.Group, map: THREE.Texture, aperture?: THREE.Uniform<number>) {
  const material = pigment(map, aperture);
  const skin = new THREE.SphereGeometry(1, 155, 99);
  const p = skin.getAttribute('position');
  const v = new V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiplyScalar(radius(v) + 0.025);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  skin.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
  skin.computeVertexNormals();
  group.add(new THREE.Mesh(skin, material));
}

export function createSpecimen(kind: Specimen, map?: THREE.Texture, aperture?: THREE.Uniform<number>) {
  let seed = 193674;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const group = new THREE.Group();
  const beads: { point: THREE.Vector3; r: number; tint: THREE.Color }[] = [];
  function bead(point: THREE.Vector3, r: number, tone: number) {
    beads.push({
      point,
      r,
      tint: new THREE.Color().setRGB(0.22 + tone * 0.56, 0.06 + tone * 0.53, 0.68 + tone * 0.32),
    });
  }
  if (kind === 'cell') {
    if (!map) throw Error('Missing surface');
    membrane(group, map, aperture);
    for (let i = 0; i < 600; i++) {
      const n = new V().setFromSphericalCoords(1, Math.acos(1 - random() * 2), random() * tau);
      const r = radius(n) + 0.01 + random() ** 4 * 0.22;
      bead(n.multiplyScalar(r), 0.002 + 0.014 * random() ** 3, random());
    }
  } else if (kind === 'dna') {
    const at = (t: number, side: number) =>
      new V(
        Math.sin(t * 11 + 0.6) * 0.315 * side,
        (t - 0.5) * 1.94,
        Math.cos(t * 11 + 0.6) * 0.315 * side,
      );
    for (let i = 0; i <= 180; i++) {
      const t = i / 180;
      for (const side of [-1, 1]) {
        const p = at(t, side);
        bead(p, 0.045, side === 1 ? 0.17 : 0.74);
        for (let j = 0; j < 4; j++)
          bead(
            p.clone().add(new V(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.08)),
            0.016 + 0.02 * random(),
            side === 1 ? 0.22 : 0.86,
          );
      }
      if (i % 10 === 0)
        for (let k = 1; k < 15; k++) bead(at(t, -1).lerp(at(t, 1), k / 15), 0.025, k < 8 ? 0.45 : 0.9);
    }
    group.rotation.z = -0.61;
  } else {
    for (const side of [-1, 1]) {
      for (let domain = 0; domain < 6; domain++) {
        const isStem = domain < 2,
          outer = domain >= 4;
        const base = isStem
          ? new V(side * 0.128, -0.85, 0)
          : new V(side * (outer ? 0.23 : 0.03), outer ? -0.02 : 0.114, outer ? 0.06 : -0.03);
        const direction = isStem ? new V(0.02 * side, 1, 0) : new V(side * 0.695, 0.72, 0.085);
        for (let j = 0; j < 126; j++) {
          const s = random();
          const radial = new V().setFromSphericalCoords(
            0.119 * Math.cbrt(random()),
            Math.acos(1 - 2 * random()),
            tau * random(),
          );
          const p = base
            .clone()
            .addScaledVector(direction, (domain % 2) * 0.448 + 0.034 + s * 0.32)
            .add(radial);
          bead(p, 0.035 + random() * 0.045, (outer ? 0.55 : 0.06) + random() * 0.32);
        }
      }
      for (let j = 0; j < 15; j++)
        bead(new V(side * (0.068 + 0.06 * Math.sin(j * 0.43)), j * 0.016 - 0.075, 0), 0.056, 0.38);
    }
    group.rotation.z = 0.38;
  }
  const spheres = new THREE.SphereGeometry(1, kind === 'cell' ? 6 : 8, kind === 'cell' ? 4 : 6);
  const mesh = new THREE.InstancedMesh(spheres, pigment(), beads.length);
  const matrix = new THREE.Matrix4();
  beads.forEach(({ point, r, tint }, i) => {
    mesh.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(point));
    mesh.setColorAt(i, tint);
  });
  group.add(mesh);
  return group;
}
