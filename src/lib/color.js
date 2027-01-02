import * as THREE from 'three';

export const mixColor = (a, b, v) => new THREE.Color(a).lerp(new THREE.Color(b), v);
