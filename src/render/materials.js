/**
 * Materiales con dos caras: color en la luz y color en las tinieblas.
 */
import * as THREE from 'three';
import { NOISE_GLSL } from './noise.glsl.js';
import { renderer } from './renderer.js';

export const dualColors = [];
const materialCache = {};

const rimColor = {
  value: new THREE.Color(),
};

export const clockUniform = {
  value: 0,
};

dualColors.push([rimColor.value, new THREE.Color('#c98a5a'), new THREE.Color('#2b5f63')]);

/* Todos los materiales comparten un grano pintado y una luz de contorno que cambia con el mundo */
const hasDerivatives = renderer.capabilities.isWebGL2;

/**
 * Inyecta en un material estándar de Three.js un grano procedural, relieve y luz de contorno.
 * kind: 0 liso, 1 madera, 2 sillares de piedra, 3 tela o piel.
 */
export function paintMaterial(material, grain, kind = 0) {
  const grainUniform = {
    value: grain,
  };
  const kindUniform = {
    value: kind,
  };
  material.onBeforeCompile = (s) => {
    s.uniforms.grain = grainUniform;
    s.uniforms.kd = kindUniform;
    s.uniforms.rimC = rimColor;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vW;uniform float grain,kd;uniform vec3 rimC;float bH=0.;\n' +
          NOISE_GLSL,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
#include <color_fragment>
if(grain>0.){
  float n1=ns(vW*.55),n2=ns(vW*2.3),n3=ns(vW*9.);
  float q=n1*.5+n2*.3+n3*.2;
  if(kd<.5){
    bH=n2*.04+n3*.012;
  }
  else if(kd<1.5){
    vec3 w=vW*vec3(11.,1.1,11.);
    float g=ns(w),k=ns(w*2.7);
    q=g*.65+k*.35;
    bH=g*.02+k*.012;
    diffuseColor.rgb*=.82+.3*smoothstep(.25,.6,k);
  }
  else if(kd<2.5){
${hasDerivatives ? 'vec3 gn=abs(normalize(cross(dFdx(vW),dFdy(vW))));' : 'vec3 gn=vec3(0.,0.,1.);'}vec2 u=gn.y>.6?vW.xz:gn.x>.6?vW.zy:vW.xy;
    vec2 b=u/vec2(.74,.37);
    b.x+=.5*mod(floor(b.y),2.)+.13*sin(floor(b.y)*4.7);
    vec2 id=floor(b),fr=fract(b);
    float e=min(min(fr.x,1.-fr.x)*.74,min(fr.y,1.-fr.y)*.37)+(n3-.5)*.035+(n2-.5)*.02;
    float mo=smoothstep(.006,.04,e);
    float cr=smoothstep(.0,.05,abs(ns(vW*1.9+4.)-.5));
    bH=mo*.045+n2*.03+n3*.02+cr*.008;
    diffuseColor.rgb*=mix(.32,1.,mo)*(.72+.5*hh(vec3(id,3.)))*mix(.7,1.,cr)*(.72+.45*smoothstep(.2,.7,n1));
  }
  else{
    bH=n3*.012+ns(vW*26.)*.006;
  }
  diffuseColor.rgb*=1.+(q-.5)*grain*1.5;
}
`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        hasDerivatives
          ? /* glsl */ `
#include <normal_fragment_maps>
if(grain>0.){
  float far=1.-smoothstep(9.,28.,length(vViewPosition));
  if(far>0.){
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
    float dt=dot(sx,r1);
    vec3 gr=sign(dt)*(dFdx(bH)*r1+dFdy(bH)*r2)*far*.85;
    normal=normalize(abs(dt)*normal-gr);
  }
}
`
          : '#include <normal_fragment_maps>',
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
#include <emissivemap_fragment>
float rf=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.5);
totalEmissiveRadiance+=rimC*diffuseColor.rgb*rf*.55;
`,
      );
  };

  return material;
}

export const dampMaterials = [];

/**
 * Material con dos colores, uno por mundo. Se reutiliza si ya existe uno idéntico.
 */
export function dualMaterial(lightColor, darkColor = lightColor, glow, grain = 0.55, kind = 0) {
  const cacheKey = lightColor + darkColor + glow + grain + 'k' + kind;
  if (materialCache[cacheKey]) {
    return materialCache[cacheKey];
  }

  const material = paintMaterial(
    new THREE.MeshStandardMaterial({
      color: lightColor,
      roughness: 0.88,
      metalness: 0,
    }),
    grain,
    kind,
  );
  if (grain > 0.4) {
    dampMaterials.push(material);
  }

  if (glow) {
    material.emissive.set(glow);
    material.emissiveIntensity = 1.5;
  }

  dualColors.push([material.color, new THREE.Color(lightColor), new THREE.Color(darkColor)]);
  return (materialCache[cacheKey] = material);
}

export const smoothMaterial = (lightColor, darkColor, glow) =>
  dualMaterial(lightColor, darkColor, glow, 0);

export const MATERIALS = {
  grass: dualMaterial('#4a4730', '#1a2628', undefined, 1),
  dirt: dualMaterial('#4d3c2f', '#131d21', undefined, 1),
  dirt2: dualMaterial('#40332a', '#0e171a', undefined, 1),
  stone: dualMaterial('#8d857a', '#3a474b', undefined, 0.7, 2),
  stone2: dualMaterial('#716a60', '#2a363a', undefined, 0.7, 2),
  cloud: dualMaterial('#dcae8e', '#222', undefined, 0.2),
  arm: dualMaterial('#3a1f16', '#2e1b17', undefined, 0.8, 1),
  arm2: dualMaterial('#4f2c1c', '#3c241c', undefined, 0.8, 1),
  wood: dualMaterial('#614734', '#3b302b', undefined, 0.9, 1),
  wood2: dualMaterial('#4a3426', '#2a2220', undefined, 0.9, 1),
  red: dualMaterial('#d93a2b', '#8c2f2c'),
  leaf: dualMaterial('#5c3f22'),
  leaf2: dualMaterial('#6b4f27'),
  hedge: dualMaterial('#23291b'),
  bark: dualMaterial('#3b3029', '#12191c', undefined, 1, 1),
  rock: dualMaterial('#69635a', '#28343a', undefined, 1),
  bone: dualMaterial('#a59a84', '#7d7a6c'),
  flame: smoothMaterial('#ffb04a', '#ffb04a', '#ff8a24'),
  iron: dualMaterial('#4b5357', '#5c6f73'),
  steel: smoothMaterial('#dfe9ea', '#a9d6d4'),
  gold: smoothMaterial('#b08436', '#a8803a', '#3a2404'),
  fly: smoothMaterial('#ffc93c', '#ffc93c', '#b36a00'),
  ghost: smoothMaterial('#0b1418'),
  eye: smoothMaterial('#fff', '#fff', '#fff'),
  cyan: dualMaterial('#4fb3a3', '#3f9488', '#14564c'),
  cream: dualMaterial('#cfc3ac', '#a9b3a4'),
  thorn: dualMaterial('#223a3c'),
  dead: dualMaterial('#3b4a48'),
  slab: dualMaterial('#42a59a', '#3b6f70', '#0c3a38', 0.7, 2),
};

MATERIALS.steel.metalness = 0.55;
MATERIALS.steel.roughness = 0.3;
MATERIALS.gold.metalness = 0.4;
MATERIALS.gold.roughness = 0.35;
MATERIALS.iron.metalness = 0.4;
MATERIALS.iron.roughness = 0.5;
