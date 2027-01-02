uniform float uNight, uDusk, uClock, uHeat, uPick, uDim, uFar, uMonth, uSize;
uniform vec3 uPal[5];
varying vec3 vP, vF;
varying float vK, vUp, vDn, vH, vId, vWild;
float hh(vec3 p) {
  p = fract(p * .1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
