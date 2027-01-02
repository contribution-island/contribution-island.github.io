uniform vec3 uP, uD, uS;
varying vec2 w;
void main() {
  w = vec2(uv.x, position.y * 2.);
  gl_Position = projectionMatrix * viewMatrix * vec4(uP + uD * uv.x * 64. + uS * position.y * 2. * (1. + uv.x * 9.), 1.);
}
