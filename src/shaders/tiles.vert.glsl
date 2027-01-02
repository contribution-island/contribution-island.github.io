attribute vec3 aG, aS, aC;
uniform vec3 uR, uV, uC;
uniform float uCell, uShow, uT, uLead;
varying vec3 c;
void main() {
  c = aC;
  float q = clamp((uT - aG.z + uLead) / max(uLead, .01), 0., 1.);
  float e = q * q * (3. - 2. * q);
  vec3 p = mix(uC + (uR * aG.x + uV * aG.y) * uCell, aS, e) + uV * sin(e * 3.14159) * 6.;
  float s = uCell * .84 * uShow * (1. - smoothstep(.8, 1., q));
  gl_Position = projectionMatrix * viewMatrix * vec4(p + (uR * position.x + uV * position.y) * s, 1.);
}
