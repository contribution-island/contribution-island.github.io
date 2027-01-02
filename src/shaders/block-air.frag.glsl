#include <opaque_fragment>
vec3 air = mix(mix(vec3(.66, .79, .82), vec3(.9, .66, .5), uDusk), vec3(.10, .13, .26), uNight);
gl_FragColor.rgb = mix(gl_FragColor.rgb, air, .4 * smoothstep(-12., -50., vP.y));
gl_FragColor.rgb = mix(gl_FragColor.rgb, air, uFar * .2 * smoothstep(.43, .60, gl_FragCoord.z)); // distance haze
