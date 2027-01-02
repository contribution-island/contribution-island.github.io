uniform float uI, uClock;
varying vec2 w;
void main() {
  float y = w.y, x = w.x, c = exp(-y * y * 5.), k = exp(-y * y * 26.) * .7;
  float dust = .82 + .18 * sin(x * 46. - uClock * 1.3 + y * 5.) * sin(x * 17. + y * 9. + uClock * .7);
  gl_FragColor = vec4(vec3(1., .90, .66) * (c * .5 + k) * pow(1. - x, 1.7) * (1. - y * y) * dust * uI, 0.);
}
