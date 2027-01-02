varying vec2 v;
varying vec3 c;
void main() {
  float d = max(0., 1. - length(v));
  gl_FragColor = vec4(c * d * d * (3. - 2. * d) * .8, 0.);
}
