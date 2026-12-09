import * as THREE from './vendor/three.module.js';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec2 uPointerVel;
  uniform float uTheme;       // 0.0 = obsidian (#121212), 1.0 = parchment (#F2EDE3)
  uniform float uRippleAmt;
  uniform vec2 uClickPos;
  uniform float uClickTime;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 aspectUv = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    vec2 pointerAspect = vec2((uPointer.x - 0.5) * aspect, uPointer.y - 0.5);
    vec2 clickAspect = vec2((uClickPos.x - 0.5) * aspect, uClickPos.y - 0.5);

    // Subtle fluid ink swirl around pointer
    float dist = length(aspectUv - pointerAspect);
    float rippleWave = sin(dist * 24.0 - uTime * 3.4) * exp(-dist * 4.8) * uRippleAmt;

    // Expanding click shockwave ring
    float clickAge = max(0.0, uTime - uClickTime);
    float clickDist = length(aspectUv - clickAspect);
    float ringRadius = clickAge * 0.65;
    float clickRing = exp(-pow((clickDist - ringRadius) * 20.0, 2.0)) * exp(-clickAge * 2.2);

    vec2 distortedUv = uv + normalize(aspectUv - pointerAspect + 0.0001) * (rippleWave * 0.012 + clickRing * 0.015);

    // Layered organic ink / woodcut fiber & fine risograph grain
    float slowFlow = fbm(distortedUv * vec2(3.2, 2.4) + vec2(uTime * 0.03, -uTime * 0.02));
    float woodcut = sin((distortedUv.y * 140.0 + slowFlow * 8.0) + rippleWave * 9.0) * 0.5 + 0.5;
    float fineGrain = hash(floor(gl_FragCoord.xy * 0.75) + fract(uTime * 0.15) * 10.0);
    float paperFiber = fbm(uv * vec2(26.0 * aspect, 26.0));

    // Palette
    vec3 obsidian = vec3(0.0706, 0.0706, 0.0706);      // #121212
    vec3 obsidianDeep = vec3(0.045, 0.045, 0.048);
    vec3 parchment = vec3(0.949, 0.929, 0.890);        // #F2EDE3
    vec3 parchmentWarm = vec3(0.906, 0.878, 0.824);    // #E7E0D2
    vec3 crimson = vec3(0.784, 0.161, 0.141);          // #C82924

    // Dark atmospheric texture
    vec3 darkBase = mix(obsidianDeep, obsidian, slowFlow * 0.8 + 0.2);
    darkBase += (woodcut - 0.5) * 0.016;
    darkBase += (fineGrain - 0.5) * 0.035;

    // Light archival cotton-paper texture
    vec3 lightBase = mix(parchmentWarm, parchment, paperFiber * 0.65 + 0.35);
    lightBase -= (1.0 - woodcut) * 0.012;
    lightBase += (fineGrain - 0.5) * 0.024;

    vec3 col = mix(darkBase, lightBase, uTheme);

    // Subtle crimson ink halo stirring near pointer & click ring
    float pointerGlow = exp(-dist * 3.6) * (0.09 + min(length(uPointerVel) * 0.6, 0.16));
    float inkTintStrength = mix(pointerGlow, pointerGlow * 0.45, uTheme);
    col = mix(col, crimson, clamp(inkTintStrength + clickRing * 0.22, 0.0, 0.28));

    // Gentle vignette on dark mode, soft edge depth on parchment
    float vig = smoothstep(1.15, 0.25, length(aspectUv));
    col *= mix(0.84 + 0.16 * vig, 0.96 + 0.04 * vig, uTheme);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createInkBackdrop(canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas) return { setTheme: () => {}, pulseAt: () => {}, dispose: () => {} };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    canvas.hidden = true;
    return { setTheme: () => {}, pulseAt: () => {}, dispose: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uPointerVel: { value: new THREE.Vector2(0, 0) },
    uTheme: { value: 0 },
    uRippleAmt: { value: 0.35 },
    uClickPos: { value: new THREE.Vector2(0.5, 0.5) },
    uClickTime: { value: -10.0 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    depthWrite: false,
    depthTest: false,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  let targetTheme = 0;
  const targetPointer = new THREE.Vector2(0.5, 0.5);
  const lastPointer = new THREE.Vector2(0.5, 0.5);
  let rippleEnergy = 0.25;
  let rafId = 0;
  let active = true;
  const clock = new THREE.Clock();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    uniforms.uResolution.value.set(w * dpr, h * dpr);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  function onPointerMove(e) {
    const nx = e.clientX / Math.max(window.innerWidth, 1);
    const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    targetPointer.set(nx, ny);
    rippleEnergy = Math.min(1.15, rippleEnergy + 0.16);
  }

  function pulseAt(clientX, clientY) {
    uniforms.uClickPos.value.set(
      clientX / Math.max(window.innerWidth, 1),
      1.0 - clientY / Math.max(window.innerHeight, 1)
    );
    uniforms.uClickTime.value = uniforms.uTime.value;
    rippleEnergy = 1.25;
  }

  function onPointerDown(e) {
    pulseAt(e.clientX, e.clientY);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  function renderFrame() {
    if (!active) return;
    rafId = requestAnimationFrame(renderFrame);

    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reducedMotion.matches) {
      uniforms.uTime.value += dt;
    }

    uniforms.uTheme.value += (targetTheme - uniforms.uTheme.value) * Math.min(1, dt * 6.5);

    const prevX = uniforms.uPointer.value.x;
    const prevY = uniforms.uPointer.value.y;
    uniforms.uPointer.value.lerp(targetPointer, Math.min(1, dt * 8.0));
    uniforms.uPointerVel.value.set(
      (uniforms.uPointer.value.x - prevX) * 18.0,
      (uniforms.uPointer.value.y - prevY) * 18.0
    );
    lastPointer.copy(uniforms.uPointer.value);

    rippleEnergy = Math.max(0.18, rippleEnergy - dt * 0.75);
    uniforms.uRippleAmt.value = reducedMotion.matches ? 0.0 : rippleEnergy;

    renderer.render(scene, camera);
  }

  renderFrame();

  return {
    setTheme(val) {
      targetTheme = Math.max(0, Math.min(1, val));
    },
    pulseAt,
    dispose() {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
