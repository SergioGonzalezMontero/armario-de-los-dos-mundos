/**
 * Motor de dibujo de Three.js.
 */
import * as THREE from 'three';
import { byId } from '../core/dom.js';

THREE.ColorManagement.legacyMode = false;

export const renderer = new THREE.WebGLRenderer({
  canvas: byId('c'),
  antialias: true,
});

renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
