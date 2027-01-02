import * as THREE from 'three';
import { byId } from '../lib/dom.js';
import { hash } from '../lib/math.js';
import { makeBirds } from './birds.js';
import { boxesToMesh } from './block-material.js';
import { tileUniforms, uniforms } from './uniforms.js';
import { state } from '../state.js';
import beamVert from '../shaders/beam.vert.glsl?raw';
import beamFrag from '../shaders/beam.frag.glsl?raw';

export function createScene() {
  state.renderer = new THREE.WebGLRenderer({
    canvas: byId('c'),
    antialias: true,
    alpha: true,
  });
  state.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  state.renderer.shadowMap.enabled = true;
  state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  state.renderer.shadowMap.autoUpdate = false;
  state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  state.renderer.toneMappingExposure = 1.12;
  state.scene = new THREE.Scene();
  state.orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900);
  state.streetCamera = new THREE.PerspectiveCamera(62, 1, 0.15, 600);
  state.activeCamera = state.orthoCamera;
  state.hemi = new THREE.HemisphereLight();
  state.sun = new THREE.DirectionalLight();
  state.scene.add(state.hemi, state.sun);
  state.sun.position.set(25, 125, 112);
  state.sun.castShadow = true;
  const n = innerWidth > 820 ? 4096 : 2048;

  state.sun.shadow.mapSize.set(n, n);
  Object.assign(state.sun.shadow.camera, {
    left: -116,
    right: 116,
    top: 116,
    bottom: -116,
    near: 10,
    far: 420,
  });
  state.sun.shadow.normalBias = 0.3;
  state.sun.shadow.bias = -0.0005;
  state.sun.shadow.radius = 3;
  const cl = [];

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + hash(i, 1) * 0.5;
    const r = 118 + hash(i, 2) * 34;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = -44 + hash(i, 3) * 22;

    for (let q = 0; q < 5; q++) {
      cl.push([
        x + (q - 2) * 4,
        y + hash(i, q, 4),
        z + (hash(i, q, 5) - 0.5) * 6,
        7 + hash(i, q, 6) * 5,
        1.6 + hash(i, q, 7) * 2,
        6 + hash(i, q, 8) * 5,
        '#ffffff',
        -1,
        0,
      ]);
    }
  }

  state.clouds = boxesToMesh(
    cl,
    new THREE.MeshLambertMaterial({
      emissive: '#a9bcc2',
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.85,
    }),
  );
  state.scene.add(state.clouds);
  const sp = [];

  for (let i = 0; i < 420; i++) {
    const a = hash(i, 31) * 6.283;
    const y = hash(i, 32) * 1.6 - 0.8;
    const r = Math.sqrt(Math.max(0, 1 - y * y));

    sp.push(Math.cos(a) * r * 280, y * 280, Math.sin(a) * r * 280);
  }

  const sg = new THREE.BufferGeometry();

  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  state.stars = new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      color: '#fff',
      size: 2,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
    }),
  );
  state.scene.add(state.stars);
  state.lighthouseBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      side: THREE.DoubleSide,
      uniforms: {
        uP: {
          value: new THREE.Vector3(),
        },
        uD: {
          value: new THREE.Vector3(),
        },
        uS: {
          value: new THREE.Vector3(),
        },
        uI: {
          value: 0,
        },
        uClock: uniforms.uClock,
      },
      vertexShader: beamVert,
      fragmentShader: beamFrag,
    }),
  );
  state.lighthouseBeam.frustumCulled = false;
  state.lighthouseBeam.renderOrder = 3;
  state.scene.add(state.lighthouseBeam);
  state.dayPin = new THREE.Mesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({
      color: '#ffcb3d',
      depthTest: false,
      transparent: true,
    }),
  );
  state.dayPin.renderOrder = 7;
  state.dayPin.visible = false;
  state.scene.add(state.dayPin);
  state.dayMarker = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(4.1, 1, 4.1)),
    new THREE.LineBasicMaterial({
      color: '#ffcb3d',
      depthTest: false,
      transparent: true,
    }),
  );
  state.dayMarker.renderOrder = 6;
  state.dayMarker.visible = false;
  state.scene.add(state.dayMarker);
  makeBirds();
  uniforms.uPal.value = ['#d9d5c6', '#a8cf97', '#5fa462', '#2f7745', '#0f4526'].map(
    (c) => new THREE.Color(c),
  );
  tileUniforms.uR.value = new THREE.Vector3();
  tileUniforms.uV.value = new THREE.Vector3();
  tileUniforms.uC.value = new THREE.Vector3();
}
