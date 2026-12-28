/**
 * Cielo, luces y niebla.
 */
import * as THREE from 'three';
import { lerp } from '../core/math.js';
import { state } from '../core/state.js';
import { clockUniform, dampMaterials, dualColors } from './materials.js';
import { NOISE_GLSL } from './noise.glsl.js';
import { scene } from './scene.js';

const skyUniforms = {
  top: {
    value: new THREE.Color(),
  },
  bot: {
    value: new THREE.Color(),
  },
  n: {
    value: 0,
  },
  clk: clockUniform,
};

export const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(200, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `varying vec3 p;
void main(){
  p=normalize(position);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
`,
    fragmentShader:
      'varying vec3 p;uniform vec3 top,bot;uniform float n,clk;' +
      NOISE_GLSL +
      /* glsl */ `void main(){
  vec3 d=normalize(p);
  vec3 c=mix(bot,top,smoothstep(-.12,.5,d.y));
  vec2 u=d.xz/(abs(d.y)+.22);
  vec3 q=vec3(u*1.5+clk*.012,clk*.02);
  float f=ns(q)*.5+ns(q*2.1)*.27+ns(q*4.3)*.15+ns(q*8.7)*.08;
  float cl=smoothstep(.36,.72,f)*smoothstep(-.02,.22,d.y);
  c=mix(c,mix(mix(vec3(.34,.25,.2),vec3(.10,.10,.115),smoothstep(.4,.75,f)),vec3(.012,.02,.023),n),cl*.9);
  float s=dot(d,normalize(mix(vec3(-.62,.2,-.75),vec3(.3,.42,-.85),n)));
  c+=mix(vec3(1.,.5,.2)*(pow(max(s,0.),24.)*.5),vec3(.5,.62,.62)*(smoothstep(.9989,.9993,s)*1.5*(.6+.6*ns(d*60.))+pow(max(s,0.),90.)*.22),n)*(1.-cl*.8);
  gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}
`,
  }),
);

scene.add(skyDome);
dualColors.push(
  [skyUniforms.top.value, new THREE.Color('#3a444c'), new THREE.Color('#020405')],
  [skyUniforms.bot.value, new THREE.Color('#a08068'), new THREE.Color('#0c1719')],
  [scene.fog.color, new THREE.Color('#85705f'), new THREE.Color('#0a1517')],
);
const hemisphere = new THREE.HemisphereLight('#fff', '#fff', 0.6);
export const sunLight = new THREE.DirectionalLight('#fff', 1);
export const lanternLight = new THREE.PointLight('#ffb45a', 0, 11, 1.6);
scene.add(hemisphere, sunLight, sunLight.target, lanternLight);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.bias = -0.0006;
sunLight.shadow.normalBias = 0.035;
sunLight.shadow.radius = 3;

Object.assign(sunLight.shadow.camera, {
  left: -17,
  right: 17,
  top: 17,
  bottom: -17,
  near: 1,
  far: 60,
});

dualColors.push(
  [hemisphere.color, new THREE.Color('#93a0a8'), new THREE.Color('#3f5f64')],
  [hemisphere.groundColor, new THREE.Color('#54433a'), new THREE.Color('#0a1114')],
  [sunLight.color, new THREE.Color('#f3a56c'), new THREE.Color('#7fa6ac')],
);
export let lanternPower = 0;

/**
 * Mezcla colores, luces y niebla entre los dos mundos (0 = luz, 1 = tinieblas).
 */
export function setBlend(amount) {
  state.worldBlend = amount;
  for (const [c, a, b] of dualColors) {
    c.copy(a).lerp(b, amount);
  }

  hemisphere.intensity = lerp(0.62, 0.62, amount);
  sunLight.intensity = lerp(2.1, 0.75, amount);
  lanternPower = lerp(0.6, 5.2, amount);
  scene.fog.near = lerp(8, 4, amount);
  scene.fog.far = lerp(78, 38, amount);
  skyUniforms.n.value = amount;
  for (const material of dampMaterials) {
    material.roughness = lerp(0.9, 0.58, amount);
  }
}
