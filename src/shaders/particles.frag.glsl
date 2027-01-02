varying vec2 v;
varying vec4 c;
void main() {
  vec2 q = floor(v * 8.) / 8. + .0625;
  float d = length(q) * 2.;
  if (d > 1.) discard;
  gl_FragColor = vec4(c.rgb, c.a * (1. - d * d * .6));
}
