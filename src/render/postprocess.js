/**
 * Resplandor, revelado final y efecto de pérdida de cordura.
 */
import * as THREE from 'three';
import { clamp } from '../core/math.js';
import { state } from '../core/state.js';
import { sunLight } from './environment.js';
import { renderer } from './renderer.js';
import { camera, scene } from './scene.js';

/* Resplandor y revelado final, con calidad que se adapta al equipo */
const isWebGL2 = renderer.capabilities.isWebGL2;

const screenQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const screenScene = new THREE.Scene();
const screenCamera = new THREE.Camera();
screenScene.add(screenQuad);
screenQuad.frustumCulled = false;

const createTarget = (samples) =>
  new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
    samples: samples,
    depthBuffer: samples > 0,
  });

const sceneTarget = isWebGL2 ? createTarget(4) : null;
const bloomTargetA = isWebGL2 ? createTarget(0) : null;
const bloomTargetB = isWebGL2 ? createTarget(0) : null;
const SCREEN_VERTEX_GLSL = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

const createPass = (fragment, uniforms) =>
  new THREE.ShaderMaterial({
    vertexShader: SCREEN_VERTEX_GLSL,
    fragmentShader: 'varying vec2 u;' + fragment,
    uniforms: uniforms,
    depthTest: false,
    depthWrite: false,
  });

const brightPass = createPass(
  /* glsl */ `uniform sampler2D t;
void main(){
  vec3 c=min(texture2D(t,u).rgb,vec3(6.));
  float l=max(c.r,max(c.g,c.b));
  gl_FragColor=vec4(c*smoothstep(.95,1.7,l),1.);
}
`,
  {
    t: {
      value: null,
    },
  },
);

const blurPass = createPass(
  /* glsl */ `uniform sampler2D t;
uniform vec2 s;
void main(){
  vec3 c=texture2D(t,u).rgb*.2;
  for(int i=1;i<5;i++){
    float f=float(i),w=.2*exp(-f*f*.12);
    c+=(texture2D(t,u+s*f*1.4).rgb+texture2D(t,u-s*f*1.4).rgb)*w;
  }
  gl_FragColor=vec4(c*.66,1.);
}
`,
  {
    t: {
      value: null,
    },
    s: {
      value: new THREE.Vector2(),
    },
  },
);

const finalPass = createPass(
  /* glsl */ `uniform sampler2D t,b;
uniform float w,s,k;
void main(){
  vec2 m=u-.5;
  vec2 v=u+s*.011*vec2(sin(u.y*13.+k*2.3),cos(u.x*11.+k*1.9))*(.4+dot(m,m)*3.);
  float ab=s*.006*(.4+dot(m,m)*4.);
  vec3 c=vec3(texture2D(t,v+vec2(ab,0.)).r,texture2D(t,v).g,texture2D(t,v-vec2(ab,0.)).b)+texture2D(b,v).rgb*mix(.5,.95,w);
  c*=mix(1.02,1.3,w);
  c=c*(1.+c*.09)/(1.+c*.42);
  c*=1.2;
  float l=dot(c,vec3(.21,.72,.07));
  c=mix(vec3(l),c,mix(.78,.74,w)*(1.-s*.7));
  c=clamp(c,0.,1.);
  c=mix(c,c*c*(3.-2.*c),.35);
  c*=1.-dot(m,m)*(mix(1.,1.35,w)+s*(1.6+.35*sin(k*4.)));
  c=max(c,0.);
  c+=vec3(.016,0.,.026)*s*dot(m,m);
  c=pow(max(c,0.),vec3(1./2.2));
  c+=(fract(sin(dot(gl_FragCoord.xy+fract(k)*71.,vec2(12.9,78.2)))*43758.5)-.5)*(.022+.012*w);
  gl_FragColor=vec4(c,1.);
}
`,
  {
    t: {
      value: null,
    },
    b: {
      value: null,
    },
    w: {
      value: 0,
    },
    s: {
      value: 0,
    },
    k: {
      value: 0,
    },
  },
);

export let quality = isWebGL2 ? 2 : 0;

const renderPass = (material, target) => {
  screenQuad.material = material;
  renderer.setRenderTarget(target);
  renderer.render(screenScene, screenCamera);
};

/**
 * Dibuja la escena; con WebGL2 añade resplandor y revelado final.
 */
export function renderFrame() {
  if (quality < 1) {
    renderer.setRenderTarget(null);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.render(scene, camera);
    return;
  }

  renderer.setRenderTarget(sceneTarget);
  renderer.render(scene, camera);
  brightPass.uniforms.t.value = sceneTarget.texture;
  renderPass(brightPass, bloomTargetA);
  for (const s of [1, 2.4]) {
    blurPass.uniforms.t.value = bloomTargetA.texture;
    blurPass.uniforms.s.value.set(s / bloomTargetA.width, 0);
    renderPass(blurPass, bloomTargetB);
    blurPass.uniforms.t.value = bloomTargetB.texture;
    blurPass.uniforms.s.value.set(0, s / bloomTargetA.height);
    renderPass(blurPass, bloomTargetA);
  }

  finalPass.uniforms.t.value = sceneTarget.texture;
  finalPass.uniforms.b.value = bloomTargetA.texture;
  finalPass.uniforms.w.value = state.worldBlend;
  renderPass(finalPass, null);
}

export function animateMadness(dt) {
  finalPass.uniforms.s.value +=
    ((state.world === 'b' && state.mode !== 'won' ? clamp(1 - state.sanity / 45, 0, 1) : 0) -
      finalPass.uniforms.s.value) *
    (1 - Math.exp(-dt * 3));
  finalPass.uniforms.k.value = state.time;
}

/* Baja un escalón de calidad */
export function lowerQuality() {
  quality--;
  if (!quality) {
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.map?.dispose();
    sunLight.shadow.map = null;
  }
}

export function resizeRenderer(width, height) {
  const pixelRatio = Math.min(devicePixelRatio || 1, quality > 1 ? 1.5 : 1);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  if (isWebGL2) {
    sceneTarget.setSize((width * pixelRatio) | 0, (height * pixelRatio) | 0);
    bloomTargetA.setSize(((width * pixelRatio) / 4) | 0, ((height * pixelRatio) / 4) | 0);
    bloomTargetB.setSize(((width * pixelRatio) / 4) | 0, ((height * pixelRatio) / 4) | 0);
  }
}
