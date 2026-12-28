/**
 * Escena, cámara y los tres grupos de objetos: solo luz, solo tinieblas y compartidos.
 */
import * as THREE from 'three';

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 260);
scene.fog = new THREE.Fog('#fff', 24, 78);

/* Lo compartido se ve siempre; los otros dos grupos se alternan al cambiar de mundo. */
export const lightGroup = new THREE.Group();

export const darkGroup = new THREE.Group();
export const sharedGroup = new THREE.Group();
scene.add(lightGroup, darkGroup, sharedGroup);
export const groupFor = (w) => (w === 'a' ? lightGroup : w === 'b' ? darkGroup : sharedGroup);
