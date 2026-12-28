/**
 * Ruido 3D en GLSL que comparten todos los sombreadores.
 */

export const NOISE_GLSL = /* glsl */ `float hh(vec3 p){
  p=fract(p*.3183+.1);
  p*=17.;
  return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
}
float ns(vec3 x){
  vec3 i=floor(x),f=fract(x);
  f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`;
