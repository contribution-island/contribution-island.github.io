#include <color_fragment>
if (vWild > .5) diffuseColor.rgb = vec3(.17, .33, .10);
float fine = 1. - smoothstep(.15, .6, length(fwidth(vP)) * 2.);
vec3 earth = vec3(.33, .22, .13);
if (vK > .5 && vK < 1.5 && vF.y < .5) {
  float drip = .5 - .25 * floor(hh(floor(vP * 4.) * vec3(1., 0., 1.) + 3.) * 2.);
  if (vDn < drip) diffuseColor.rgb = earth;
}
if (vK > 4.5) {
  float bend = sin(vP.x * .17) * 1.3 + sin(vP.z * .13 + 1.) * 1.5;
  float st = hh(vec3(3., floor((vP.y + bend) * .42), 7.));
  vec3 rk = st < .3 ? vec3(.23, .215, .2) : st < .62 ? vec3(.34, .3, .26) : st < .85 ? vec3(.29, .27, .255) : vec3(.42, .36, .29);
  diffuseColor.rgb = vUp < 1.3 + .5 * sin(vP.x * .4) * sin(vP.z * .35) ? earth : rk * mix(1., .66, smoothstep(4., 36., vUp));
  if (vF.y < -.5) diffuseColor.rgb *= .6;
}
bool pane = vK > 2.5 && vK < 3.2;
float lit = step(.6, fract(vId + floor(uClock * .05 + vId * 9.) * .137));
float eve = max(uNight, uDusk * .55);
if (pane) diffuseColor.rgb = mix(vec3(.16, .22, .26) + .1 * hh(floor(vP * 2.)), vId > .82 ? vec3(.62, .80, 1.) : vId > .5 ? vec3(1., .62, .30) : vec3(1., .80, .48), eve * lit); // glass by day, some rooms lit after dark
float soft = vK > 2.5 && vK < 3.5 ? .2 : 1.;
diffuseColor.rgb *= 1. + soft * ((hh(floor(vP) + 7.) - .5) * .13 + (hh(floor(vP * 4.) + 91.) - .5) * .13 * fine);
if (vK < .5 && vF.y < .5) diffuseColor.rgb *= mix(.62, 1., smoothstep(0., 1.5, vDn)); // contact shading at the foot of walls and trees
if (vK > 1.5 && vK < 2.5) {
  bool fall = vK > 2.2;
  float fl;
  if (fall) {
    float cl = floor(vP.x * 3.) + floor(vP.z * 3.) * 7.;
    fl = smoothstep(.45, .8, fract(vP.y * .16 + uClock * .55 + hh(vec3(cl, 1., 2.)))) * .55 + smoothstep(3.5, 0., vUp) * .7;
    diffuseColor.rgb = mix(diffuseColor.rgb * .9, vec3(.9, .97, .98), clamp(fl, 0., 1.));
  } else {
    float al = (vP.x + vP.z) * .707, ac = (vP.x - vP.z) * .707;
    float rip = sin(al * 1.5 - uClock * 1.7 + sin(ac * .9) * 1.4) * sin(ac * 1.9 + sin(al * .6 - uClock * .6) * 1.2);
    diffuseColor.rgb = mix(diffuseColor.rgb * .8, diffuseColor.rgb * 1.08, .5 + .5 * sin(al * .22 + ac * .13));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .93, .95), smoothstep(.62, .95, rip) * .55);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .98, .98), smoothstep(40., 52., al / uSize) * (.35 + .4 * step(.4, hh(floor(vec3(al * 2. - uClock * 4., ac * 3., 1.))))));
  }
}
float hv = floor((vH > 1999. ? vH - 2000. : vH) + .5), bn = vK > 4.5 ? 0. : mod(hv, 10.), qq = floor(mod(hv, 100.) * .1 + .01), mm = floor(hv * .01 + .001);
diffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, 1.14));
if (uHeat > .001) {
  float l = dot(diffuseColor.rgb, vec3(.3, .6, .1));
  vec3 hc = bn > .5 ? uPal[int(bn - .5)] * (.82 + .5 * min(l * 1.6, .5)) : mix(vec3(l), vec3(.5, .49, .45), .62) * .95;
  diffuseColor.rgb = mix(diffuseColor.rgb, hc, uHeat);
}
bool off = abs(qq - uPick) > .5 || (uMonth > .5 && mm > .5 && abs(mm - uMonth) > .5);
if (uDim > .001) {
  float l = dot(diffuseColor.rgb, vec3(.3, .6, .1));
  diffuseColor.rgb = mix(diffuseColor.rgb, off ? mix(vec3(l), diffuseColor.rgb, .36) * .8 : diffuseColor.rgb * (bn > .5 ? 1.14 : 1.05), uDim);
}
