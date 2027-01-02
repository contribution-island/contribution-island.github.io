uniform vec4 uO;
uniform float uN, uT, uB, uClock;
varying vec2 w;
void main() {
  float d = 1. - uv.y, x = uv.x - .5;
  w = vec2(uv.x, d);
  float o = uO.x + 1.5 * (1. - exp(-d * 12.)) + d * 1.6 + uN * .45 * (.3 + d) + sin(uv.x * 11. + uN * 2.) * .28 * d;
  float v = uO.z + x * uO.w * (1. + d * (.16 - uN * .14)) + sin(d * 5. + uN * 2. + uClock * .6) * .25 * d;
  vec3 p = vec3((o + v) * .70711, uO.y - d * (31. - uN * 2.5), (o - v) * .70711);
  if (uT < uB) p = vec3(0., -999., 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}
