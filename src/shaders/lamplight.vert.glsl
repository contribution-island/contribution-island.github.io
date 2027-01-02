attribute vec3 aP, aC;
attribute vec4 aM;
uniform vec3 uR, uV;
uniform float uT, uNight, uDusk, uHeat;
varying vec2 v;
varying vec3 c;
void main() {
  v = position.xy * 2.;
  float e = max(uNight, uDusk * .35) * (1. - uHeat * .7);
  c = aC * aM.z * e * (aM.w > .5 ? 1. : 1.7);
  float s = aM.x * (uT < aM.y || e < .01 ? 0. : 1.);
  vec3 p = aM.w > .5 ? aP + (uR * position.x + uV * position.y) * s : aP + vec3(position.x, 0., -position.y) * s;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}
