// Rendu PS1 (bible §1) : éclairage Gouraud par sommet, sommets "aimantés" à une grille (jitter),
// textures affines sans filtrage, brouillard linéaire, puis passe finale 5 bits + tramage Bayer 4x4.
import * as THREE from 'three';

export const MAX_LIGHTS = 14;
// Zones de lumière : 0 = couloir, 1 = appartement 402. Un matériau ne reçoit que les lumières de sa zone
// (sinon les néons du couloir traverseraient les murs).

// Réglages modérés (choix 2B). Les valeurs de la bible sont notées en commentaire.
export const settings = {
  jitter: 0.6,        // bible : 0.85
  snapGrid: 160,      // bible : 160
  affine: 0.55,       // 1 = affine pur (PS1 brut), 0 = correction perspective
  scanlines: false,   // bible : optionnel
};

// Uniforms partagés par tous les matériaux du monde (mêmes objets = mise à jour unique).
export const shared = {
  uSnapGrid: { value: new THREE.Vector2(settings.snapGrid, settings.snapGrid * 0.75) },
  uJitter: { value: settings.jitter },
  uAffine: { value: settings.affine },
  uFogColor: { value: new THREE.Color(0x0b0d0c) },
  uFog: { value: new THREE.Vector2(6.5, 16.0) },
  uLightPos: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3(0, -100, 0)) },
  uLightCol: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Color(0)) },
  uLightRange: { value: new Float32Array(MAX_LIGHTS).fill(1) },
  uLightZone: { value: new Float32Array(MAX_LIGHTS).fill(-9) },
};
export const CORRIDOR_AMBIENT = 0x2a2c2e;

const worldVS = /* glsl */`
  uniform vec2 uSnapGrid; uniform float uJitter;
  uniform vec3 uAmbient; uniform float uEmissive; uniform vec3 uTint;
  uniform vec3 uLightPos[${MAX_LIGHTS}]; uniform vec3 uLightCol[${MAX_LIGHTS}];
  uniform float uLightRange[${MAX_LIGHTS}]; uniform float uLightZone[${MAX_LIGHTS}]; uniform float uZone;
  uniform float uAO;
  varying vec2 vUvP; varying vec2 vUvA; varying float vW; varying vec3 vLight; varying float vDist;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vec3 L = uAmbient;
    for (int i = 0; i < ${MAX_LIGHTS}; i++) {
      vec3 d = uLightPos[i] - wp.xyz;
      float dist = length(d);
      float att = clamp(1.0 - dist / uLightRange[i], 0.0, 1.0);
      att = att * sqrt(att);
      float lam = max(dot(n, d / max(dist, 0.001)), 0.0) * 0.75 + 0.25;
      float inZone = step(abs(uLightZone[i] - uZone), 0.5);
      L += uLightCol[i] * att * lam * inZone;
    }
    // Ombres "cuites" : coins sombres près du sol, des murs et du plafond.
    float ao = mix(0.55, 1.0, smoothstep(0.0, 0.45, wp.y));
    ao *= mix(0.7, 1.0, smoothstep(2.35, 1.95, wp.y));
    ao *= 1.0 - 0.25 * smoothstep(0.55, 0.92, abs(wp.x));
    ao = mix(1.0, ao, uAO);
    vLight = mix(L * ao, vec3(1.0), uEmissive) * uTint;

    vec4 vp = viewMatrix * wp;
    vDist = length(vp.xyz);
    vec4 cp = projectionMatrix * vp;
    if (cp.w > 0.05) {
      vec2 ndc = cp.xy / cp.w;
      vec2 snapped = floor(ndc * uSnapGrid + 0.5) / uSnapGrid;
      cp.xy = mix(ndc, snapped, uJitter) * cp.w;
    }
    gl_Position = cp;
    vUvP = uv; vUvA = uv * cp.w; vW = cp.w;
  }
`;

const worldFS = /* glsl */`
  uniform sampler2D map; uniform float uAffine; uniform vec3 uFogColor; uniform vec2 uFog;
  uniform float uAdditive; uniform float uBlend; uniform float uDissolve; uniform vec3 uFlash; uniform float uFlashOn;
  varying vec2 vUvP; varying vec2 vUvA; varying float vW; varying vec3 vLight; varying float vDist;
  float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
  float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  void main() {
    if (uDissolve > 0.0 && bayer4(gl_FragCoord.xy) < uDissolve) discard; // dissolution tramée
    vec2 uv = mix(vUvP, vUvA / vW, uAffine);
    vec4 t = texture2D(map, uv);
    if (uBlend > 0.5) { if (t.a < 0.03) discard; }
    else if (uAdditive < 0.5 && t.a < 0.5) discard;
    vec3 c = t.rgb * vLight;
    if (uFlashOn > 0.5) c = uFlash;                // clignotement 1 bit de l'effacement
    float f = clamp((vDist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
    c = mix(c, uAdditive > 0.5 ? vec3(0.0) : uFogColor, f);
    gl_FragColor = vec4(c, uBlend > 0.5 ? t.a : 1.0);
  }
`;

// Crée un matériau PS1. opts : { emissive, tint, additive, side, zone, ambient, ao }
export function ps1Material(map, opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      map: { value: map },
      uEmissive: { value: opts.emissive ?? 0 },
      uTint: { value: new THREE.Color(opts.tint ?? 0xffffff) },
      uAdditive: { value: opts.additive ? 1 : 0 },
      uBlend: { value: opts.blend ? 1 : 0 },
      uZone: { value: opts.zone ?? 0 },
      uAmbient: { value: new THREE.Color(opts.ambient ?? CORRIDOR_AMBIENT) },
      uAO: { value: opts.ao ?? 1 },
      uDissolve: { value: 0 },
      uFlash: { value: new THREE.Color(0xffffff) },
      uFlashOn: { value: 0 },
    },
    vertexShader: worldVS,
    fragmentShader: worldFS,
    side: opts.side ?? THREE.FrontSide,
  });
  if (opts.blend) { m.transparent = true; m.depthWrite = false; }
  if (opts.additive) {
    m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending;
  }
  return m;
}

// Passe finale : couleur 5 bits par canal + tramage Bayer 4x4 + lignes CRT optionnelles + léger grain.
export function createPost(renderer, width, height) {
  const target = new THREE.WebGLRenderTarget(width, height, {
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true,
  });
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tSrc: { value: target.texture },
      uRes: { value: new THREE.Vector2(width, height) },
      uScan: { value: settings.scanlines ? 1 : 0 },
      uTime: { value: 0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tSrc; uniform vec2 uRes; uniform float uScan; uniform float uTime;
      varying vec2 vUv;
      float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
      float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
      void main() {
        vec2 px = floor(vUv * uRes);
        vec3 c = texture2D(tSrc, vUv).rgb;
        c += (hash(px) - 0.5) * 0.025;                 // grain vidéo discret
        float b = (bayer4(px) - 0.5) / 31.0;           // tramage
        c = floor(clamp(c + b, 0.0, 1.0) * 31.0 + 0.5) / 31.0; // 5 bits par canal
        if (uScan > 0.5 && mod(px.y, 2.0) > 0.5) c *= 0.82;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthTest: false, depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const cam = new THREE.Camera();
  return {
    // overlay : { scene, camera } rendu par-dessus (main + tampon), profondeur effacée.
    render(worldScene, worldCam, time, overlay) {
      mat.uniforms.uTime.value = time % 100;
      renderer.setRenderTarget(target);
      renderer.render(worldScene, worldCam);
      if (overlay) {
        renderer.autoClear = false; renderer.clearDepth();
        renderer.render(overlay.scene, overlay.camera);
        renderer.autoClear = true;
      }
      renderer.setRenderTarget(null);
      renderer.render(scene, cam);
    },
    setScanlines(on) { mat.uniforms.uScan.value = on ? 1 : 0; },
  };
}
