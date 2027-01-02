attribute vec3 aP, aM;
uniform vec3 uR, uV;
uniform float uClock, uT, uNight, uDusk;
varying vec2 v;
varying vec4 c;
void main() {
  v = position.xy;
  float k = aM.x, f = fract(uClock * (k < .5 ? .11 : k < 1.5 ? .09 : k < 2.5 ? .3 : .5) + aM.y + position.z);
  vec3 p = aP;
  float s, a;
  float w = sin(aM.y * 40.);
  if (k < .5) {
    p += vec3(f * 3.2 + w * .3, f * 7., -f * 1.6);
    s = .7 + f * 2.6;
    a = .5 * (1. - f) * smoothstep(0., .12, f);
  } else if (k < 1.5) {
    p += vec3(w * 5., -f * 5. + cos(aM.y * 70.) * 3., cos(aM.y * 50.) * 5.) * (.35 + f);
    s = 4. + f * 6.;
    a = .2 * sin(f * 3.14159);
  } else if (k < 2.5) {
    p += vec3(w * .8 + f, -f * 6., w * .6 + f);
    s = .8 + f * 1.4;
    a = .5 * (1. - f);
  } else if (k < 3.5) {
    p += vec3(w * f * 1.5, sin(f * 3.14159) * 1.4, cos(aM.y * 40.) * f * 1.5);
    s = .35;
    a = .8 * (1. - f);
  } else {
    p += vec3(w * .5 + f * 1.4, -f * f * 32., w * .3 + f * 1.4);
    s = .24 + .2 * fract(aM.y * 9.);
    a = .75 * (1. - f * f);
  }
  if (uT < aM.z) s = 0.;
  vec3 day = k < .5 ? vec3(.80, .78, .75) : vec3(.95, .98, .99);
  c = vec4(mix(mix(day, day * vec3(1., .84, .72), uDusk), day * vec3(.34, .38, .52), uNight), a);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + (uR * position.x + uV * position.y) * s, 1.);
}
