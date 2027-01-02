#include <emissivemap_fragment>
if (vK > 2.5 && vK < 3.5) {
  float e2 = max(uNight, uDusk * .55);
  totalEmissiveRadiance += diffuseColor.rgb * (pane ? lit * e2 * 1.25 : .15 + e2 * 1.7) * (1. - uHeat * .8);
}
if (vK > 3.5 && vK < 4.5) totalEmissiveRadiance += diffuseColor.rgb * (.1 + uNight * .45);
if (vK > .42 && vK < .48) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .3) * uNight * 1.1 * exp(-max(0., vP.y - 9.) * .13);
if (vK > 1.5 && vK < 2.2 && uNight > .01) {
  float ac = (vP.x - vP.z) * .707, al = (vP.x + vP.z) * .707;
  float st = hh(vec3(floor(ac * 1.3), 3., 1.));
  totalEmissiveRadiance += vec3(1., .66, .32) * step(.62, st) * smoothstep(.1, .9, sin(al * .5 + st * 30.)) * (.55 + .45 * sin(al * 3. + uClock * 2.)) * uNight * .3;
}
