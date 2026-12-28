/**
 * El lago: límites y sombreador.
 */
import * as THREE from 'three';
import { clockUniform } from '../render/materials.js';
import { NOISE_GLSL } from '../render/noise.glsl.js';
import { scene } from '../render/scene.js';

export const WATER = {
  x0: -5.5,
  x1: 5.5,
  z0: -121,
  z1: -101,
  y: 3.15,
};

export const waterMaterial = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    clk: clockUniform,
    fogC: {
      value: scene.fog.color,
    },
  },
  vertexShader: /* glsl */ `varying vec3 w;
varying float dz;
void main(){
  vec4 q=modelMatrix*vec4(position,1.);
  w=q.xyz;
  q=viewMatrix*q;
  dz=-q.z;
  gl_Position=projectionMatrix*q;
}
`,
  fragmentShader:
    'varying vec3 w;varying float dz;uniform float clk;uniform vec3 fogC;' +
    NOISE_GLSL +
    /* glsl */ `void main(){
  vec3 p=vec3(w.xz*1.15,clk*.45);
  float a=ns(p),b=ns(p*2.1+7.);
  float c=smoothstep(.035,.0,abs(a-b)*.55);
  float e=smoothstep(4.9,5.6,abs(w.x)+(a-.5)*.5);
  vec3 k=mix(vec3(.02,.27,.36),vec3(.08,.55,.58),a);
  k+=c*vec3(.45,.62,.6)+e*.5;
  gl_FragColor=vec4(mix(k,fogC,smoothstep(26.,85.,dz)),.74+c*.2+e*.2);
#include <encodings_fragment>
}
`,
});
