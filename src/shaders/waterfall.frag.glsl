uniform float uN, uClock, uNight, uDusk, uHeat;
varying vec2 w;
float h(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float d = w.y, t = uClock * (1.5 + uN * .25);
  vec2 q = vec2(floor(w.x * 26.) / 26., d);
  float warp = n(vec2(w.x * 5., d * 3. - t * .4)) * .06;
  float a = n(vec2((w.x + warp) * 13. + uN * 9., d * 7. - t * 2.3)), b = n(vec2((w.x + warp) * 29. + uN * 5., d * 13. - t * 3.6)), r = n(vec2(q.x * 9. + uN * 4., d * 1.6 - t * .7));
  float foam = smoothstep(.12, 0., d) + smoothstep(.5, .78, a * .6 + b * .5) * .75 + smoothstep(.55, 1., d) * .5;
  foam = floor(clamp(foam, 0., 1.) * 5. + .5) / 5.;
  vec3 c = mix(mix(vec3(.30, .57, .70), vec3(.47, .72, .82), a), vec3(.95, .985, .99), foam);
  float e = smoothstep(0., .07 + .1 * d * r, w.x) * smoothstep(1., .93 - .1 * d * (1. - r), w.x), s = mix(1., smoothstep(.22, .5, r + a * .35), smoothstep(.12, .6, d));
  float al = e * s * (uN < .5 ? .94 : .55) * (1. - smoothstep(.45, .95, d + .18 * (a - .5)));
  c *= mix(mix(vec3(1.), vec3(1.05, .86, .76), uDusk), vec3(.32, .42, .68), uNight);
  c = mix(c, vec3(dot(c, vec3(.33))), uHeat * .7);
  gl_FragColor = vec4(c, al);
}
