import * as THREE from 'three';

// Reconstruct each sphere from one point. A tiny vesicle previously took 80 triangles.
export function sphereCloud(surface: 'inner' | 'outer') {
  const centers: number[] = [],
    radii: number[] = [],
    tints: number[] = [];

  function add(point: THREE.Vector3, size: number, r: number, g: number, b: number) {
    centers.push(point.x, point.y, point.z);
    radii.push(size);
    tints.push(r, g, b);
  }

  function build() {
    const height = new THREE.Uniform(1);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(centers, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
    geometry.setAttribute('radius', new THREE.Float32BufferAttribute(radii, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { height },
      vertexColors: true,
      defines: surface === 'inner' ? { INNER: 1 } : {},
      vertexShader: `
      uniform float height;
      attribute float radius;
      varying float extent;
      varying vec3 hue, eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        extent=radius*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
        gl_PointSize=height*projectionMatrix[1][1]*extent/-p.z;
        hue=color;
        eye=p.xyz;
      }`,
      fragmentShader: `
      uniform mat4 projectionMatrix;
      varying float extent;
      varying vec3 hue, eye;
      float shine(vec3 n,vec3 d,vec3 v,float power){return pow(max(dot(n,normalize(d+v)),0.),power);}
      void main(){
        vec2 xy=(gl_PointCoord*2.-1.)*vec2(1.,-1.);
        float r2=dot(xy,xy);
        if(r2>1.) discard;
        vec3 n=vec3(xy,sqrt(1.-r2));
        // Preserve occlusion where the spheres overlap along a mitochondrion.
        float z=1./gl_FragCoord.w-extent*n.z;
        gl_FragDepth=gl_FragCoord.z+.5*projectionMatrix[3][2]*(1./z-gl_FragCoord.w);
      #ifdef INNER
        float a=max(dot(n,normalize(vec3(-.65,.66,.31))),0.);
        float spot=pow(max(dot(n,normalize(vec3(-.45,.38,.82))),0.),16.);
        float fresnel=pow(1.-abs(n.z),2.);
        vec3 c=hue*(.58+.74*a)+vec3(.25,.45,.76)*fresnel+vec3(.65,.7,.85)*spot;
      #else
        vec3 v=normalize(-eye);
        vec3 key=normalize(vec3(-.62,.78,.17)),blue=normalize(vec3(.72,.15,-.58));
        float rim=1.-abs(dot(n,v));
        float a=clamp(dot(n,key)*.5+.5,0.,1.);
        float b=clamp(dot(n,blue)*.5+.5,0.,1.);
        vec3 c=hue*(.55+a*.64)+vec3(.14,.055,.23)*b*b;
        c=mix(c,vec3(.84,.68,1.),pow(rim,2.5)*.86);
        c+=vec3(.64,.73,1.)*shine(n,key,v,19.)+vec3(.45,.65,1.)*shine(n,blue,v,19.);
        c+=vec3(.14,.21,.35)*pow(max(dot(n,-key),0.),3.);
        c=mix(c,vec3(.64,.46,.85),clamp(-eye.z-4.9,0.,.6)*.7);
      #endif
        gl_FragColor=vec4(c,1.);
      }`,
    });
    const points = new THREE.Points(geometry, material);
    points.onBeforeRender = (renderer) => {
      height.value = renderer.domElement.height;
    };
    return points;
  }
  return { add, build };
}
