import * as THREE from './vendor/three.module.js';

// Interactive 3D Obsidian & Crimson Relic Showcase (inspired by Santioni ProductsUI)
// Renders a tactile, draggable dark-glass & crimson-circuit sculpture that morphs per project.

export function createRelicStage(canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas) return { setProject: () => {}, burst: () => {}, dispose: () => {} };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    canvas.hidden = true;
    return { setProject: () => {}, burst: () => {}, dispose: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.15, 6.2);

  // Dramatic noir chiaroscuro lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff5ec, 1.8);
  keyLight.position.set(2.5, 4.5, 4.0);
  scene.add(keyLight);

  const crimsonRim = new THREE.PointLight(0xc82924, 5.5, 14);
  crimsonRim.position.set(-2.4, 0.6, 2.2);
  scene.add(crimsonRim);

  const backRim = new THREE.PointLight(0xff4c45, 3.2, 12);
  backRim.position.set(2.2, -1.6, -2.0);
  scene.add(backRim);

  // Shared materials
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x161618,
    metalness: 0.72,
    roughness: 0.22,
  });

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x2c2b2e,
    metalness: 0.85,
    roughness: 0.32,
  });

  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc82924,
    emissive: 0xc82924,
    emissiveIntensity: 1.45,
    roughness: 0.25,
    metalness: 0.3,
  });

  const wireCrimsonMat = new THREE.MeshBasicMaterial({
    color: 0xc82924,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });

  const chalkWireMat = new THREE.MeshBasicMaterial({
    color: 0xf2ede3,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });

  const root = new THREE.Group();
  scene.add(root);

  // Build 4 sculptural relics (one per flagship project)
  const relics = [];

  // 0: Tailorly AI — Tall Obsidian Monolith with etched crimson frame & floating prism shards
  {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.55, 0.42), obsidianMat);
    g.add(slab);

    const clampL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 0.54), gunmetalMat);
    clampL.position.x = -0.8;
    const clampR = clampL.clone();
    clampR.position.x = 0.8;
    g.add(clampL, clampR);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), crimsonGlowMat);
    core.position.z = 0.22;
    core.scale.set(0.75, 1.2, 0.25);
    g.add(core);

    const circuitFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.25, 0.46), wireCrimsonMat);
    g.add(circuitFrame);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.018, 12, 72), crimsonGlowMat);
    ring.rotation.x = Math.PI * 0.42;
    ring.rotation.y = Math.PI * 0.14;
    g.add(ring);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.01, 10, 80), gunmetalMat);
    outerRing.rotation.x = -Math.PI * 0.32;
    outerRing.rotation.z = Math.PI * 0.2;
    g.add(outerRing);

    relics.push(g);
  }

  // 1: Multi-Agent Orchestrator — Central neural octahedron + 3 orbiting agent rings
  {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), obsidianMat);
    g.add(core);
    const lattice = new THREE.Mesh(new THREE.OctahedronGeometry(1.06, 1), wireCrimsonMat);
    g.add(lattice);

    const ringConfigs = [
      [1.45, 0.55, 0.2],
      [1.62, -0.75, 1.1],
      [1.3, 1.25, -0.5],
    ];
    ringConfigs.forEach(([r, rx, ry], i) => {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.024, 12, 64),
        i === 0 ? crimsonGlowMat : gunmetalMat
      );
      torus.rotation.set(rx, ry, 0);
      g.add(torus);

      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), crimsonGlowMat);
      node.position.set(Math.cos(i * 2.1) * r, Math.sin(i * 2.1) * 0.65, Math.sin(i * 1.4) * 0.8);
      g.add(node);
    });

    relics.push(g);
  }

  // 2: Global Client AI & RAG Systems — Faceted obsidian globe with crimson orbital arcs
  {
    const g = new THREE.Group();
    const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 1), obsidianMat);
    g.add(globe);
    const meridian = new THREE.Mesh(new THREE.IcosahedronGeometry(1.16, 1), chalkWireMat);
    g.add(meridian);

    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(1.42 + i * 0.14, 0.018, 10, 64), crimsonGlowMat);
      arc.rotation.set(i * 0.72 + 0.3, i * 0.95, 0.25);
      g.add(arc);
    }

    // 3 Beacon pins (Brazil, Canada, India)
    const pinCoords = [
      [-0.72, -0.45, 0.82],
      [-0.55, 0.78, 0.68],
      [0.92, 0.28, 0.62],
    ];
    pinCoords.forEach(([x, y, z]) => {
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), crimsonGlowMat);
      pin.position.set(x, y, z);
      g.add(pin);
    });

    relics.push(g);
  }

  // 3: Local Voice AI Assistant — Sculpted obsidian acoustic resonator & crimson soundwave rings
  {
    const g = new THREE.Group();
    const center = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.19, 96, 18), obsidianMat);
    g.add(center);

    for (let i = 0; i < 4; i++) {
      const wave = new THREE.Mesh(
        new THREE.TorusGeometry(1.12 + i * 0.22, 0.015, 10, 72),
        i % 2 === 0 ? crimsonGlowMat : gunmetalMat
      );
      wave.rotation.x = Math.PI * 0.5 + (i - 1.5) * 0.22;
      g.add(wave);
    }

    relics.push(g);
  }

  relics.forEach((r, idx) => {
    r.visible = idx === 0;
    root.add(r);
  });

  // Floating ambient crimson embers
  const emberCount = 56;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 6.0;
    emberPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xc82924,
    size: 0.055,
    transparent: true,
    opacity: 0.72,
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  scene.add(embers);

  let currentIdx = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let targetRotY = 0;
  let targetRotX = 0.08;
  let burstEnergy = 0;
  let visibleInViewport = true;
  let rafId = 0;
  let active = true;
  const clock = new THREE.Clock();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver(([entry]) => {
    visibleInViewport = entry.isIntersecting;
  });
  io.observe(canvas);

  function onPointerDown(e) {
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    targetRotY += dx * 0.012;
    targetRotX = Math.max(-0.65, Math.min(0.65, targetRotX + dy * 0.008));
  }
  function onPointerUp() {
    dragging = false;
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);

  function animate() {
    if (!active) return;
    rafId = requestAnimationFrame(animate);
    if (document.hidden || !visibleInViewport) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!dragging && !reducedMotion.matches) {
      targetRotY += dt * (0.42 + burstEnergy * 3.0);
    }

    burstEnergy = Math.max(0, burstEnergy - dt * 1.4);
    crimsonGlowMat.emissiveIntensity = 1.45 + burstEnergy * 2.2;

    root.rotation.y += (targetRotY - root.rotation.y) * Math.min(1, dt * 7);
    root.rotation.x += (targetRotX - root.rotation.x) * Math.min(1, dt * 7);
    root.position.y = reducedMotion.matches ? 0 : Math.sin(t * 1.35) * 0.09;

    const current = relics[currentIdx];
    if (current) {
      const scaleTarget = 1 + burstEnergy * 0.14;
      current.scale.lerp(new THREE.Vector3(scaleTarget, scaleTarget, scaleTarget), Math.min(1, dt * 8));
    }

    embers.rotation.y = t * 0.08;
    embers.position.y = Math.sin(t * 0.6) * 0.12;

    renderer.render(scene, camera);
  }

  animate();

  return {
    setProject(index) {
      currentIdx = ((index % relics.length) + relics.length) % relics.length;
      relics.forEach((r, idx) => {
        r.visible = idx === currentIdx;
        if (idx === currentIdx) {
          r.scale.set(0.84, 0.84, 0.84);
        }
      });
      burstEnergy = 0.55;
    },
    burst() {
      burstEnergy = 1.15;
    },
    dispose() {
      active = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    },
  };
}
