// Character card shading (lighting.md 9.2 / 9.5). Replaces the flat emissive "pasted-on" look: the card takes the
// scene light colour as a tint, keeps a bright floor where a cast shadow falls on it (charShade ~.86), and gets a soft
// side gradient toward the real sun (head ~charGrad, torso ~bodyGrad) with a lavender far side.
// Contract with WORLD: LFB (sun shadow visibility inside three's light loop) and CHAR (uniforms world.ts updates from
// LIGHTS every frame) come from shade.ts; the sun direction is three's own directional light 0.
// The drawing already carries a painted crescent (toon.ts shadedFill / gradFill), so the shader adds GRAD_K of the
// preset gradient, and the preset tint (measured on WHITE heads) is applied at TINT_K so peach skin stays clean
// (lighting.md 9.1 note: golden ~[1, .88, .76], day ~[1, .97, .96] for peach skin).
import * as THREE from "three";
import { LFB, CHAR } from "./shade";
import { RFLAG } from "./real";

export const GRAD_K = 5.5;   // head: preset charGrad x5.5, capped at .32 linear (v17.3: was .4; the painted head shade is softer and carries more of the form): ~14 % on screen after the grade /
                             // tone-map highlight roll-off (faces sit at ~.96 there; review round 2)
export const GRAD_KB = 1.6;  // torso: preset bodyGrad x1.6 -> ~10-15 % form shade on screen (review round 3)
export const TINT_K = 0.55;

// Card zones in UV (v = 1 at the top of the 600 x 1000 design card): adult chin at y ~420 -> v .58, head centre
// y ~309 -> v .69, head half height ~111 -> .11. Head half width ~118 units -> .2 of the card, torso ~89 -> .15.
const CARD = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );             // same face value day and golden
vec3 outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                                          // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );                     // saturates: even a near-frontal sun shades one side                                          // + = sun on screen right
  float head = smoothstep( 0.565, 0.6, vMapUv.y );                                        // head zone vs body
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 ); // -1..1 screen left..right
  float t = uu * side;                                                                     // +1 = edge facing the sun
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.32 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );                                                 // far side
  {
    // v17.3 head: the far side follows a lit SPHERE (normal from the card position, wrapped lambert) instead of a straight left-right ramp,
    // so the shade wraps round the cheek, chin and crown. A frontal sun (side ~ 0) keeps only a faint rim darkening.
    float vv = clamp( ( vMapUv.y - 0.69 ) / 0.11, -1.0, 1.0 );
    vec2 hq = vec2( uu, vv );
    float r2 = min( dot( hq, hq ), 1.0 );
    vec3 nrm = vec3( hq, sqrt( 1.0 - r2 ) );
    vec3 Ls = normalize( vec3( side * 0.8, clamp( dot( sunV, upV ), 0.0, 1.0 ) * 0.45 + 0.05, 0.6 ) );
    float darkS = ( 1.0 - smoothstep( -0.95, 0.8, dot( nrm, Ls ) ) ) * mix( 0.4, 1.0, abs( side ) ) * 0.85;
    dark = mix( dark, darkS, head );
  }
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.32 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( vMapUv.y - 0.69 ) / 0.11, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * uGain;
  #ifdef USE_MAP
  {
    // INNER warm rim, golden only: the outermost ~2 px (at 1080 wide) of the HEAD skin / TORSO silhouette on the
    // sun-facing edge. No offset copy: we only test whether the next pixels toward the sun are outside the card.
    // Hats, legs, rifles and other thin parts are skipped (inner sample must be skin, or torso at least ~40 units thick).
    float warm = smoothstep( 0.2, 0.4, 1.0 - uCharTint.b );
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );   // ~16 design units inward (past the ink line)
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );    // ~40 units inward: thick parts only
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.27, vMapUv.y ) * step( vMapUv.y, 0.57 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
    // v19 SKY RIM (all light presets): the opposite edge, the one turned away from the sun, picks up a thin line of sky light (cool horizon colour), so a figure in open
    // air is edged by the same sky that lights the grass and the sky itself, and does not look cut out of paper.
    {
      vec2 duvF = -duv, dirF = -dirU;
      float edgeF = step( texture2D( map, vMapUv + duvF ).a, 0.5 );
      vec4 f1 = texture2D( map, vMapUv - dirF * vec2( 0.027, 0.016 ) );
      vec4 f2 = texture2D( map, vMapUv - dirF * vec2( 0.067, 0.04 ) );
      float skinF = step( 0.5, f1.a ) * step( 0.3, f1.r ) * step( f1.b + 0.12, f1.r ) * step( f1.g, f1.r + 0.02 );
      float torsoF = step( 0.27, vMapUv.y ) * step( vMapUv.y, 0.57 ) * step( 0.5, f1.a ) * step( 0.5, f2.a ) * step( 0.04, max( f1.r, max( f1.g, f1.b ) ) );
      float rimF = smoothstep( 0.1, 0.4, sl ) * edgeF * max( skinF * head, torsoF );
      outgoingLight += uAmbSky * rimF * uRimSky * mix( 1.0, 0.6, sunVis );
    }
  }
  #endif
}
#endif
// v18.9 WORLD LIGHT ON THE CARD: the figure takes the same light as the ground it stands on (docs/lighting-match.md)
{
  float hh = smoothstep( 0.2, 0.6, vMapUv.y );                                              // 0 at the feet, 1 from the chest up
  outgoingLight *= mix( vec3( 1.0 ), mix( uAmbGnd, uAmbSky, hh ), mix( uAmbKG, uAmbK, hh ) );  // green bounce from the grass on the legs, sky on head and shoulders (luminance-neutral tints)
  outgoingLight *= mix( mix( vec3( 1.0 ), uShadeTint, uShadeK ), vec3( 1.0 ), sunVis );         // in a cast shadow the card goes cool like the ground does, not just darker
  float foot = 1.0 - uContact * ( 1.0 - smoothstep( 0.0, 0.1, vMapUv.y ) );                    // ambient occlusion where the feet meet the ground
  outgoingLight *= foot;
}
#if NUM_POINT_LIGHTS > 0
{
  // lamps, the headlamp, the spark glow: every point light that lights the world also lights the figure (wrapped diffuse, so a lamp beside the card shades its near cheek)
  vec3 loc = vec3( 0.0 );
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    vec3 lv = pointLights[ i ].position + vViewPosition;
    float at = getDistanceAttenuation( length( lv ), pointLights[ i ].distance, pointLights[ i ].decay );
    float nl = 0.45 + 0.55 * clamp( normalize( lv ).z * 0.5 + 0.5, 0.0, 1.0 );
    loc += pointLights[ i ].color * at * nl;
  }
  outgoingLight += diffuseColor.rgb * loc * RECIPROCAL_PI * uLocalK;
}
#endif
`;

const DECL = "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;"
  + " uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;"
  + " uniform vec3 uAmbSky; uniform vec3 uAmbGnd; uniform vec3 uShadeTint; uniform float uAmbK; uniform float uAmbKG; uniform float uShadeK; uniform float uContact; uniform float uLocalK; uniform float uRimSky;";
/** card-only constants (not per light): gradient share, tint share, overall gain (calibrated: faces ~.93 V) */
export const CARD_K = { uGradK: { value: GRAD_K }, uGradKB: { value: GRAD_KB }, uTintK: { value: TINT_K }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, uPx: { value: 0.5 } }; // uPx = render height / 1920 (set per draw in cast.ts)

/** v18.9 world-light match: uniforms shared by every card, set once per frame by setCardLight() from the preset (docs/lighting-match.md) */
export const CARD_LIGHT = {
  uAmbSky: { value: new THREE.Vector3(1, 1, 1) }, uAmbGnd: { value: new THREE.Vector3(1, 1, 1) }, uShadeTint: { value: new THREE.Vector3(1, 1, 1) },
  uAmbK: { value: 0 }, uAmbKG: { value: 0 }, uShadeK: { value: 0 }, uContact: { value: 0 }, uLocalK: { value: 0 }, uRimSky: { value: 0 },
  uSunDirW: { value: new THREE.Vector3(0, 1, 0) }, uProxy: { value: 0 }, uShadowOff: { value: 0.35 },
};
const LW = [0.2126, 0.7152, 0.0722];
const norm3 = (c: number[]) => { const l = c[0] * LW[0] + c[1] * LW[1] + c[2] * LW[2]; return c.map((x) => x / Math.max(l, 1e-3)); };
const mix3 = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t);
/** Make the figures share the world's light. Tints come from the preset's own environment colours (so the same numbers that colour the grass shade the legs), normalised to the
 *  same brightness: the card keeps its readable face value, it only picks up the colour of its surroundings. Call after CHAR is set, every frame, with the shot's sun direction.
 *  `#flatcards` switches it all off (the old cards). */
export function setCardLight(P: { env: { top: number[]; horizon: number[]; ground: number[] } }, sunDir: THREE.Vector3) {
  const on = RFLAG.cardlight ? 1 : 0, C = CARD_LIGHT;
  C.uAmbSky.value.set(...(norm3(P.env.horizon) as [number, number, number])); C.uAmbGnd.value.set(...(norm3(P.env.ground) as [number, number, number]));
  C.uShadeTint.value.set(...(mix3([1, 1, 1], norm3(mix3(P.env.top, P.env.horizon, 0.3)), 0.3) as [number, number, number]));   // only 30 % of the sky's saturation: skin in shade goes cool, not blue
  C.uAmbK.value = 0.65 * on; C.uAmbKG.value = 0.4 * on; C.uShadeK.value = 0.75 * on; C.uContact.value = 0.3 * on; C.uLocalK.value = on; C.uRimSky.value = 0.22 * on; C.uProxy.value = on;
  C.uSunDirW.value.copy(sunDir);
  if (on) CHAR.uCharShade.value = Math.max(0.5, Math.min(0.8, CHAR.uCharShade.value * 0.82));   // the old floor (.86) kept a figure in tree shade as bright as one in the sun
}
/** shadow caster for a flat card: in the shadow pass the card is turned to face the sun (so it throws a full-width, person-shaped shadow on the ground whatever its angle to the
 *  camera) and moved 0.35 m away from the sun (so it never shadows its own face). The card the camera sees is untouched. Use on the card's customDepthMaterial. */
export function cardShadowProxy(d: THREE.MeshDepthMaterial) {
  d.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CARD_LIGHT);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSunDirW; uniform float uProxy; uniform float uShadowOff;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      if ( uProxy > 0.5 ) {
        float cy = atan( modelMatrix[ 2 ].x, modelMatrix[ 2 ].z );
        if ( length( uSunDirW.xz ) > 0.12 ) {
          float th = atan( uSunDirW.x, uSunDirW.z ) - cy, c = cos( th ), s = sin( th );
          transformed = vec3( transformed.x * c + transformed.z * s, transformed.y, - transformed.x * s + transformed.z * c );
        }
        transformed += ( transpose( mat3( modelMatrix ) ) * ( - uSunDirW * uShadowOff ) ) / max( dot( modelMatrix[ 0 ].xyz, modelMatrix[ 0 ].xyz ), 1e-4 );
      }`);
  };
  d.customProgramCacheKey = () => "cardproxy1";
  return d;
}

/** DEPTH PUSH (metres). A card is a flat plane, so every prop that crosses its plane (a bench seat, a bicycle wheel, a table edge, a wall) cuts the figure:
 *  the legs "go through" the seat, the body "sits inside" the bench. The card's depth is therefore moved `push` metres TOWARD the camera (screen position and
 *  size unchanged): anything that is not more than `push` metres in front of the card plane is drawn behind the figure. 0.3 m for a standing figure
 *  (about its body depth), 0.5 for a seated one (legs and thighs reach forward over the seat). Set it per card: `Place.push` (metres, already scaled by the
 *  figure's `scale`), 0 = the figure really stands behind that edge (a counter, a half wall that must hide the legs). */
export const PUSH_STAND = 0.3, PUSH_SIT = 0.5;
export const pushOf = (mode: string | undefined, scale = 1) => (mode === "sit" ? PUSH_SIT : PUSH_STAND) * scale;
export const setPush = (m: THREE.Material, metres: number) => { const u = (m.userData as { push?: { value: number } }).push; if (u) u.value = metres; };

/** MeshLambertMaterial -> lit card: no emissive, scene tint, bright floor, side gradient toward the sun. */
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  const push = { value: PUSH_STAND }; m.userData.push = push;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR, CARD_K, CARD_LIGHT); sh.uniforms.uPush = push;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uPush;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 pm = mvPosition; pm.z += uPush; vec4 pc = projectionMatrix * pm; gl_Position.z = pc.z / pc.w * gl_Position.w; }   // depth only: x, y, w stay");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
  };
  m.customProgramCacheKey = () => "card12";
  return m;
}

/** ground contact blob: multiplies what is already drawn (the ground); drawn after the ground and before the cards */
export const blobMaterial = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
