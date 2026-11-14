import * as THREE from './vendor/three.module.js';
import { googleLogo } from './google-logo.js';

const boxGeometry = new THREE.BoxGeometry();
const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 1, 14);
const sphereGeometry = new THREE.SphereGeometry(1, 16, 10);
const armAxis = new THREE.Vector3(0, 1, 0);
const limbDirection = new THREE.Vector3();
const materials = new Map();
const palettes = {
  hobbies: { floor: '#304154', trim: '#201930', wall: '#474065', side: '#395978', light: '#ffe5bc' },
  opening: { floor: '#594332', trim: '#271d17', wall: '#6d5240', side: '#856247', light: '#ffc289' },
  dublin: { floor: '#323b3f', trim: '#1a2228', wall: '#43545a', side: '#67777a', light: '#b7e6fa' },
  serving: { floor: '#635448', trim: '#342825', wall: '#826951', side: '#8c7057', light: '#ffc695' },
  room: { floor: '#523646', trim: '#201721', wall: '#542b63', side: '#68396e', light: '#e9adfa' },
  events: { floor: '#614832', trim: '#2a2422', wall: '#845244', side: '#6f5944', light: '#ffcaa8' },
  google: { floor: '#485061', trim: '#2a2639', wall: '#554452', side: '#9b6751', light: '#ffd5ab' },
  planet: { floor: '#36454f', trim: '#202733', wall: '#405974', side: '#547088', light: '#c6e6ff' },
  tailorly: { floor: '#4a5242', trim: '#272f22', wall: '#545f44', side: '#727451', light: '#e0f7a3' },
  now: { floor: '#82644f', trim: '#43302a', wall: '#a7876d', side: '#8d7562', light: '#ffebce' },
};

function material(color, emissive = 0) {
  const key = `${color}:${emissive}`;
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshLambertMaterial({
      color, emissive: emissive ? color : 0, emissiveIntensity: emissive,
    }));
  }
  return materials.get(key);
}

function mesh(parent, geometry, color, size, position, emissive) {
  const result = new THREE.Mesh(geometry, material(color, emissive));
  result.scale.set(...size);
  result.position.set(...position);
  parent.add(result);
  return result;
}

const box = (parent, color, size, position, emissive) =>
  mesh(parent, boxGeometry, color, size, position, emissive);
const column = (parent, color, size, position, emissive) =>
  mesh(parent, cylinderGeometry, color, size, position, emissive);
const rounded = (parent, color, size, position) => mesh(parent, sphereGeometry, color, size, position);

function segment(parent, color, a, b, radius = 0.025, emissive = 0) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const direction = end.clone().sub(start);
  const middle = start.clone().lerp(end, 0.5);
  const result = column(parent, color, [radius, direction.length(), radius], middle.toArray(), emissive);
  result.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return result;
}

function surface(parent, size, position, draw, width = 512, height = 288, transparent = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const result = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({
    map: texture, transparent, depthWrite: !transparent,
  }));
  result.position.set(...position);
  parent.add(result);
  return result;
}

function softPool(parent, x, y, z, width, depth, color) {
  const pool = surface(parent, [width, depth], [x, y, z], (ctx, w, h) => {
    const tone = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    tone.addColorStop(0, color);
    tone.addColorStop(1, `${color.slice(0, 7)}00`);
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, w, h);
  }, 64, 64, true);
  pool.rotation.x = -Math.PI / 2;
  return pool;
}

function label(context, text, x, y, size, color, weight = 600) {
  context.fillStyle = color;
  context.font = `${weight} ${size}px system-ui, sans-serif`;
  context.fillText(text, x, y);
}

function display(kind) {
  return (ctx, w, h) => {
    const violet = '#c18bff';
    ctx.fillStyle = kind === 'first' ? '#dbc2a2' : '#151522';
    ctx.fillRect(0, 0, w, h);
    if (kind === 'first') {
      ctx.fillStyle = '#393d3b';
      ctx.fillRect(0, 0, w, 29);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 3 ? '#7c7a68' : '#aa7861';
        ctx.fillRect(33 + (i % 3) * 12, 52 + i * 20, 92 + ((i * 39) % 155), 6);
      }
      ctx.fillStyle = '#baa382';
      ctx.fillRect(330, 49, 148, 194);
      ctx.fillStyle = '#f1dfc2';
      ctx.fillRect(350, 75, 100, 12);
      ctx.fillRect(350, 108, 80, 7);
      return;
    }
    ctx.fillStyle = '#252337';
    ctx.fillRect(0, 0, w, 31);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.fillStyle = i ? '#5b4f6d' : violet;
      ctx.arc(19 + i * 13, 16, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'tracker') {
      label(ctx, 'Applications', 30, 83, 29, '#ede7fa');
      label(ctx, '2,500+', 30, 178, 91, '#fff4ff', 750);
      ctx.fillStyle = '#392d53';
      ctx.fillRect(32, 214, 435, 9);
      ctx.fillStyle = violet;
      ctx.fillRect(32, 214, 391, 9);
    } else if (kind === 'assistant' || kind === 'assistant-ready') {
      label(ctx, 'Local AI', 30, 86, 30, '#ede7fa');
      ctx.strokeStyle = violet;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 28; x <= w - 28; x += 3) {
        const envelope = Math.exp(-((x - 252) ** 2) / 11900);
        const y = 172 + (Math.cos(x * 0.36) * 24 + Math.sin(x * 0.63) * 13) * envelope;
        if (x === 28) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (kind === 'assistant-ready') label(ctx, 'Demo ready', 30, 245, 27, '#e2b3ff');
    } else if (kind === 'tailorly' || kind === 'tailorly-free' || kind === 'tailorly-early') {
      label(ctx, 'Tailorly', 33, 108, 59, '#f5f2e5', 700);
      if (kind === 'tailorly-free') {
        label(ctx, 'Free to use', 35, 164, 32, '#d8efa6');
        label(ctx, '100+ users', 35, 217, 26, '#c2cdb7');
      } else {
        label(ctx, 'Job search automation', 35, 164, 28, '#d8efa6');
        if (kind === 'tailorly') label(ctx, '100+ users', 35, 217, 26, '#c2cdb7');
      }
    } else if (kind === 'planet') {
      label(ctx, 'AI Engineer', 34, 115, 50, '#f0f3ff', 720);
      label(ctx, 'Planet', 36, 174, 38, '#adcaf8');
    } else if (kind === 'detailed-portfolio') {
      const panel = ctx.createLinearGradient(0, 31, w, h);
      panel.addColorStop(0, '#172b3b');
      panel.addColorStop(1, '#212332');
      ctx.fillStyle = panel;
      ctx.fillRect(0, 31, w, h - 31);

      ctx.textAlign = 'center';
      label(ctx, 'Detailed', w / 2, 89, 51, '#f9eddc', 740);
      label(ctx, 'portfolio', w / 2, 138, 54, '#f9eddc', 740);
      ctx.fillStyle = '#ffd39c';
      ctx.beginPath();
      ctx.roundRect(120, 156, 272, 56, 8);
      ctx.fill();
      label(ctx, 'Open portfolio', w / 2 - 16, 194, 28, '#262031', 760);
      ctx.strokeStyle = '#262031';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(351, 190);
      ctx.lineTo(367, 174);
      ctx.moveTo(356, 174);
      ctx.lineTo(367, 174);
      ctx.lineTo(367, 185);
      ctx.stroke();
    } else {
      const title = kind === 'stage' ? 'Project demo' : kind === 'workflow-run' ? 'AI application builder' : 'Agent workflow';
      label(ctx, title, 30, 84, 30, '#ece8f4');
      const colors = ['#9ddbee', '#c69def', '#bfe6b5'];
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 2;
        ctx.strokeRect(33 + i * 156, 120, 124, 71);
        ctx.fillStyle = colors[i];
        if (kind === 'workflow-run') label(ctx, ['Plan', 'Route', 'Verify'][i], 46 + i * 156, 164, 21, colors[i]);
        else {
          ctx.fillRect(52 + i * 156, 143, 41, 5);
          ctx.fillRect(52 + i * 156, 162, 68, 5);
        }
        if (i < 2) ctx.fillRect(157 + i * 156, 154, 32, 2);
      }
      if (kind === 'workflow-run') label(ctx, 'Failed checks go back into the loop', 34, 240, 23, '#c4c0d4');
    }
  };
}

function monitor(parent, x, y, z, kind, width = 1.58, angle = 0, focusedKind) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = angle;
  parent.add(group);
  const height = width * 0.58;
  box(group, '#18161d', [width + 0.1, height + 0.11, 0.11], [0, 0, 0]);
  const screen = surface(group, [width, height], [0, 0, 0.057], display(kind));
  group.userData.screen = screen;
  if (focusedKind) {
    const focused = surface(group, [width, height], [0, 0, 0.057], display(focusedKind));
    focused.visible = false;
    group.userData.setFocus = (active) => {
      screen.visible = !active;
      focused.visible = active;
    };
    group.userData.focusedScreen = focused;
  }
  box(group, '#312c36', [0.14, 0.27, 0.12], [0, -height / 2 - 0.15, -0.02]);
  box(group, '#211f28', [0.46, 0.055, 0.32], [0, -height / 2 - 0.285, 0.01]);
  box(group, '#a394bb', [0.027, 0.012, 0.006], [width / 2 - 0.025, -height / 2 - 0.03, 0.058], 0.3);
  return group;
}

function floorSet(parent, p, { left = false, sideWall = true, boards = true, openTop = false } = {}) {
  const base = box(parent, p.trim, [7.5, 0.36, 4.86], [0, -0.21, 0]);
  box(parent, p.floor, [7.45, 0.07, 4.81], [0, -0.025, 0]);
  if (boards) {
    for (let i = 0; i < 8; i++) {
      const z = -2.1 + i * 0.58;
      box(parent, p.trim, [7.36, 0.006, 0.014], [0, 0.014, z]);
      box(parent, p.trim, [0.013, 0.006, 0.56], [i % 2 ? -1.83 : 1.12, 0.015, z + 0.288]);
    }
  }
  box(parent, p.wall, [7.5, 3.68, 0.14], [0, 1.83, -2.41]);
  box(parent, p.trim, [7.46, 0.12, 0.08], [0, 0.06, -2.31]);
  if (sideWall) {
    const x = left ? -3.68 : 3.68;
    box(parent, p.side, [0.14, 3.68, 4.13], [x, 1.83, -0.30]);
    box(parent, p.trim, [0.08, 0.12, 4.08], [x - (left ? -0.11 : 0.11), 0.06, -0.30]);
  }
  let extensions;
  let interiorActive = false;
  parent.userData.setInterior = (active) => {
    if (active === interiorActive) return;
    interiorActive = active;
    base.visible = !active;
    if (!extensions) {
      extensions = new THREE.Group();
      box(extensions, p.floor, [18, 0.07, 17], [0, -0.026, 5.9]);
      const wallHeight = openTop ? 3.68 : 14;
      const wallCenter = wallHeight / 2 - .01;
      box(extensions, p.wall, [18, wallHeight, 0.13], [0, wallCenter, -2.417]);
      for (const side of [-1, 1]) {
        const color = sideWall && side === (left ? -1 : 1) ? p.side : p.wall;
        box(extensions, color, [0.13, wallHeight, 15], [side * 3.755, wallCenter, 5.04]);
      }
      if (boards) {
        for (let i = 0; i < 18; i++) {
          const z = 2.54 + i * 0.58;
          box(extensions, p.trim, [7.44, 0.006, 0.014], [0, 0.014, z]);
          box(extensions, p.trim, [0.013, 0.006, 0.56], [i % 2 ? -1.83 : 1.12, 0.015, z + 0.288]);
        }
      }
      parent.add(extensions);
    }
    extensions.visible = active;
  };
}

function desk(parent, x, z, width, color = '#80553b') {
  const furniture = new THREE.Group();
  furniture.position.set(x, 0, z);
  parent.add(furniture);
  box(furniture, color, [width, 0.13, 1.34], [0, 1.15, 0]);
  box(furniture, '#35292b', [width * 0.94, 0.11, 0.16], [0, 1.04, -0.49]);
  for (const side of [-1, 1]) {
    box(furniture, '#372c2d', [0.09, 1.1, 1.16], [side * (width / 2 - 0.19), 0.54, 0]);
    box(furniture, color, [0.095, 0.045, 1.18], [side * (width / 2 - 0.19), 0.025, 0]);
  }
  return furniture;
}

function laptop(parent, x, y, z, kind = 'workflow', scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  parent.add(group);
  box(group, '#545265', [0.74, 0.035, 0.52], [0, 0.02, 0]);
  box(group, '#1d1b28', [0.61, 0.007, 0.23], [0, 0.041, -0.06]);
  const screen = new THREE.Group();
  screen.position.set(0, 0.025, -0.24);
  screen.rotation.x = -0.16;
  group.add(screen);
  group.userData.setLid = (closed) => { screen.rotation.x = -0.16 + closed * 1.70; };
  box(screen, '#322d3f', [0.74, 0.44, 0.038], [0, 0.22, 0]);
  group.userData.screen = surface(screen, [0.69, 0.389], [0, 0.22, 0.02], display(kind), 320, 180);
  return group;
}

function keyboard(parent, x, y, z, rgb = false) {
  box(parent, '#201d28', [0.92, 0.046, 0.34], [x, y, z]);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 11; col++) {
      const color = rgb ? ['#df85fe', '#a385fa', '#83d9ee'][Math.floor(col / 4)] : '#8d8284';
      box(parent, color, [0.061, 0.014, 0.065], [x - 0.4 + col * 0.079, y + 0.03, z - 0.10 + row * 0.095], rgb ? 0.4 : 0);
    }
  }
}

function chair(parent, x, z, color = '#28212b') {
  box(parent, color, [0.68, 0.13, 0.64], [x, 0.64, z]);
  const back = box(parent, color, [0.69, 0.67, 0.14], [x, 1.04, z + 0.34]);
  back.rotation.x = -0.09;
  column(parent, '#3e3338', [0.075, 0.59, 0.075], [x, 0.34, z]);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2 + 0.5;
    segment(parent, '#312932', [x, 0.09, z], [x + Math.cos(angle) * 0.37, 0.065, z + Math.sin(angle) * 0.37], 0.032);
  }
}

function head(parent, y, z = 0, isDhanush = true, shade = '#b67656') {
  const portrait = new THREE.Group();
  portrait.position.set(0, y, z);
  parent.add(portrait);
  const faceProfile = new THREE.CatmullRomCurve3([
    [0.001, 0.202, 0.001], [0.093, 0.179, 0.092], [0.142, 0.125, 0.130],
    [0.157, 0.062, 0.139], [0.161, 0.004, 0.143], [0.154, -0.061, 0.141],
    [0.139, -0.116, 0.122], [0.111, -0.159, 0.100], [0.073, -0.190, 0.071],
    [0.001, -0.205, 0.001],
  ].map((row) => new THREE.Vector3(...row)));
  const face = portraitMesh(isDhanush ? 48 : 28, isDhanush ? 32 : 22, (angle, step) => {
    const profile = faceProfile.getPoint(step);
    const nasalBridge = Math.exp(-((angle / 0.135) ** 2) - (((profile.y + 0.018) / 0.062) ** 2));
    const noseTip = Math.exp(-((angle / 0.17) ** 2) - (((profile.y + 0.054) / 0.022) ** 2));
    const cheeks = (1 - Math.cos(angle) ** 4) * Math.max(0, Math.cos(angle)) *
      0.018 * Math.exp(-(((profile.y + 0.023) / 0.063) ** 2));
    return {
      x: profile.x * Math.sin(angle), y: profile.y,
      z: profile.z * Math.cos(angle) + nasalBridge * 0.013 + noseTip * 0.032 + cheeks,
      v: (profile.y + 0.205) / 0.407,
    };
  });
  const faceTexture = facePaint(shade, isDhanush);
  portrait.add(new THREE.Mesh(face, new THREE.MeshLambertMaterial({ map: faceTexture })));

  const hair = isDhanush ? '#251d28' : '#513638';
  const hairCap = portraitMesh(isDhanush ? 60 : 28, isDhanush ? 23 : 15, (angle, step) => {
    const front = Math.cos(angle);
    const sweep = Math.sin(angle + 0.3);
    const cutoff = (isDhanush ? 1.56 : 1.38) + 0.41 * (1 - front);
    const theta = step * (cutoff - 0.52 * Math.max(0, front) + 0.07 * sweep);
    const curl = Math.sin(angle * 7 + theta * 4) * Math.sin(theta * 11 - angle * 2) * Math.sin(theta);
    const crest = isDhanush ? 1 + 0.065 * Math.sin(angle * 5 + theta * 4) +
      0.04 * Math.sin(angle * 9 - theta * 6) + 0.075 * curl : 1;
    const flare = Math.sin(theta) * crest;
    return {
      x: 0.172 * flare * Math.sin(angle) + (isDhanush ? 0.011 * (1 - step) : 0),
      y: 0.093 + (isDhanush ? 0.176 : 0.129) * Math.cos(theta) + 0.017 * sweep * Math.sin(theta) +
        (isDhanush ? curl * 0.018 : 0),
      z: 0.163 * flare * Math.cos(angle) - 0.013, v: 1 - step,
    };
  });
  portrait.add(new THREE.Mesh(hairCap, material(hair)));

  for (const side of [-1, 1]) {
    const ear = rounded(portrait, shade, [0.023, 0.037, 0.019], [side * 0.153, -0.029, 0.003]);
    ear.rotation.z = side * -0.12;
  }
  return portrait;
}

function portraitMesh(around, levels, point) {
  const vertices = [];
  const uv = [];
  const faces = [];
  const columns = around + 1;
  for (let row = 0; row <= levels; row++) {
    for (let col = 0; col <= around; col++) {
      const u = col / around;
      const sample = point((u - 0.5) * Math.PI * 2, row / levels);
      vertices.push(sample.x, sample.y, sample.z);
      uv.push(u, sample.v);
      if (row < levels && col < around) {
        const a = row * columns + col;
        faces.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

function facePaint(shade, bearded) {
  const art = document.createElement('canvas');
  art.width = 384;
  art.height = 256;
  const ctx = art.getContext('2d');
  const mid = art.width / 2;
  const y = (height) => (0.202 - height) * art.height / 0.407;
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, art.width, art.height);
  if (bearded) {
    const tint = ctx.createLinearGradient(0, y(-0.05), 0, y(-0.19));
    tint.addColorStop(0, '#35273a08');
    tint.addColorStop(0.48, '#39263188');
    tint.addColorStop(0.8, '#33232c');
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.moveTo(mid - 67, y(-0.015));
    ctx.bezierCurveTo(mid - 54, y(-0.061), mid - 38, y(-0.096), mid - 31, y(-0.104));
    ctx.quadraticCurveTo(mid, y(-0.123), mid + 31, y(-0.104));
    ctx.bezierCurveTo(mid + 38, y(-0.096), mid + 54, y(-0.061), mid + 67, y(-0.015));
    ctx.lineTo(mid + 74, art.height);
    ctx.lineTo(mid - 74, art.height);
    ctx.closePath();
    ctx.fill();
  }
  const line = (color, width, path) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    path();
    ctx.stroke();
  };
  for (const side of [-1, 1]) {
    const eye = mid + side * 24;
    line('#39262a', 4.2, () => {
      ctx.moveTo(eye - side * 9, y(0.033));
      ctx.quadraticCurveTo(eye, y(0.052), eye + side * 10, y(0.041));
    });
    ctx.fillStyle = '#d7b29b';
    ctx.beginPath();
    ctx.ellipse(eye, y(0.009), 8.1, 4.3, 0, 0, Math.PI * 2);
    ctx.fill();
    line('#4b3033', 1.6, () => {
      ctx.moveTo(eye - 7.8, y(0.01));
      ctx.quadraticCurveTo(eye, y(0.024), eye + 7.8, y(0.01));
    });
    ctx.fillStyle = '#392630';
    ctx.beginPath();
    ctx.arc(eye - side * 0.7, y(0.008), 3.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8bea2';
    ctx.fillRect(eye - side * 0.7 - 1, y(0.009) - 1.1, 1.1, 1.1);
    if (bearded) {
      line('#452a2b', 3.7, () => {
        ctx.moveTo(mid + side * 1.7, y(-0.074));
        ctx.quadraticCurveTo(mid + side * 8.5, y(-0.071), mid + side * 15, y(-0.087));
      });
    }
  }
  line('#71423f', 2.25, () => {
    ctx.moveTo(mid - 11.5, y(-0.107));
    ctx.quadraticCurveTo(mid, y(-0.116), mid + 11.5, y(-0.107));
  });
  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function positionLimb(limb, start, end) {
  limbDirection.subVectors(end, start);
  limb.position.copy(start).addScaledVector(limbDirection, 0.5);
  limb.scale.y = limbDirection.length();
  limb.quaternion.setFromUnitVectors(armAxis, limbDirection.normalize());
}

function arm(parent, color, shoulder, radius = 0.056, skin = '#b67656', typing = false) {
  const origin = new THREE.Vector3(...shoulder);
  const elbow = new THREE.Vector3();
  const wrist = new THREE.Vector3();
  const upper = column(parent, color, [radius, 0.22, radius], shoulder);
  const fore = column(parent, color, [radius * 0.84, 0.22, radius * 0.84], shoulder);
  const join = rounded(parent, color, [radius * 0.96, radius * 0.96, radius * 0.96], shoulder);
  const hand = new THREE.Group();
  parent.add(hand);
  rounded(hand, skin, typing ? [0.045, 0.026, 0.058] : [0.049, 0.045, 0.067], [0, 0, 0]);
  const fingers = typing ? [-0.023, 0, 0.023].map((x, index) => {
    const joint = new THREE.Group();
    joint.position.set(x, -0.001, -0.037);
    hand.add(joint);
    rounded(joint, skin, [0.011, 0.012, 0.022 + (index === 1 ? 0.004 : 0)], [0, 0, -0.018]);
    return joint;
  }) : [];
  return {
    pose(ex, ey, ez, wx, wy, wz, pitch = Math.atan2(wy - ey, Math.abs(wz - ez)) * -0.6) {
      elbow.set(ex, ey, ez);
      wrist.set(wx, wy, wz);
      positionLimb(upper, origin, elbow);
      positionLimb(fore, elbow, wrist);
      join.position.copy(elbow);
      hand.position.copy(wrist);
      hand.rotation.x = pitch;
    },
    type(t, side) {
      fingers.forEach((finger, index) => {
        const phase = Math.sin(t * (9.2 + index * 1.35) + index * 2.2 + side);
        finger.rotation.x = -0.08 - 0.52 * Math.max(0, phase);
      });
    },
  };
}

function seated(scene, x, z, color = '#413548', keyZ = -0.76) {
  const parent = new THREE.Group();
  parent.position.set(x, 0, z);
  scene.add(parent);
  chair(parent, 0, 0);
  softPool(parent, 0, 0.016, 0.04, 1.72, 1.28, '#191321b0');
  box(parent, '#39313a', [0.48, 0.19, 0.37], [0, 0.76, -0.06]);
  const body = rounded(parent, color, [0.312, 0.344, 0.20], [0, 1.14, -0.12]);
  body.rotation.x = -0.17;
  rounded(parent, '#47384a', [0.23, 0.13, 0.14], [0, 1.38, 0.01]);
  column(parent, '#b67656', [0.087, 0.14, 0.09], [0, 1.47, -0.14]);
  const portrait = head(parent, 1.67, -0.18);
  portrait.scale.setScalar(1.15);
  portrait.rotation.y = Math.PI;
  const arms = [];
  for (const side of [-1, 1]) {
    arms.push(arm(parent, color, [side * 0.235, 1.28, -0.14], 0.072, '#b67656', true));
    segment(parent, '#34303e', [side * 0.12, 0.78, -0.12], [side * 0.14, 0.68, -0.50], 0.079);
    segment(parent, '#34303e', [side * 0.14, 0.68, -0.50], [side * 0.18, 0.12, -0.56], 0.066);
    box(parent, '#251f2d', [0.15, 0.09, 0.24], [side * 0.18, 0.07, -0.64]);
  }
  parent.userData.animate = (t) => {
    arms.forEach((item, index) => {
      const side = index === 0 ? -1 : 1;
      const taps = (1 + Math.sin(t * 3.1 + index * 2.8)) * 0.5;
      item.pose(side * 0.30, 1.274, -0.37, side * 0.18 + Math.sin(t * 3.2 + index) * 0.026,
        1.312 + taps * 0.012, keyZ + Math.cos(t * 4.1 + index) * 0.018, -0.07);
      item.type(t, side);
    });
    portrait.rotation.y = Math.PI + 0.105 * Math.sin(t * 0.7);
    portrait.rotation.x = 0.035 * Math.sin(t * 1.7);
  };
  parent.userData.animate(0);
  return { avatar: parent };
}

function walkingLeg(parent, side) {
  const x = side * 0.125;
  const hip = new THREE.Vector3(x, 0.688, 0);
  const knee = new THREE.Vector3();
  const ankle = new THREE.Vector3();
  const upper = column(parent, '#342e3c', [0.076, 0.33, 0.076], [x, 0.52, 0]);
  const calf = column(parent, '#342e3c', [0.065, 0.32, 0.065], [x, 0.19, 0]);
  const shoe = rounded(parent, '#221b2a', [0.079, 0.039, 0.122], [x, 0.055, 0.039]);
  return (phase, stride, lean) => {
    const stance = phase < 0.57;
    const swing = stance ? 0 : (phase - 0.57) / 0.43;
    const travel = stance ? 1 - (phase / 0.57) * 2 : Math.cos(Math.PI * (1 - swing));
    const lift = Math.sin(Math.PI * swing) * 0.12;
    shoe.position.set(x, 0.054 + lift, stride * travel);
    shoe.rotation.x = stance ? 0 : -0.18 * Math.sin(swing * Math.PI * 2);
    ankle.set(x, shoe.position.y + 0.061, shoe.position.z - 0.03);
    hip.y = 0.688 + lean;
    knee.set(x, (hip.y + ankle.y) * 0.5 + lift * 0.12, ankle.z * 0.55 + 0.086 + lift * 0.18);
    positionLimb(upper, hip, knee);
    positionLimb(calf, knee, ankle);
  };
}

function standing(parent, x, z, color, scale = 1, role = 'guest') {
  const person = new THREE.Group();
  parent.add(person);
  person.position.set(x, 0, z);
  person.scale.setScalar(scale);
  const lead = role !== 'guest';
  const skin = lead ? '#b67656' : x > 1 ? '#926253' : '#c38d6b';
  const suit = role === 'present' || role === 'serve';
  const body = new THREE.Group();
  person.add(body);
  rounded(body, color, [0.252, 0.335, 0.151], [0, 0.99, 0]);
  column(body, skin, [0.086, 0.13, 0.086], [0, 1.29, 0]);
  const portrait = head(body, 1.49, 0, lead, skin);
  if (suit) {
    const shirt = box(body, role === 'serve' ? '#f3d6b0' : '#292632', [0.147, 0.31, 0.035], [0, 1.094, 0.135]);
    shirt.rotation.x = 0.06;
    segment(body, '#716378', [-0.145, 1.219, 0.095], [-0.036, 1.008, 0.157], 0.024);
    segment(body, '#716378', [0.145, 1.219, 0.095], [0.036, 1.008, 0.157], 0.024);
  }
  const arms = [];
  const legs = [];
  const walk = [];
  for (const side of [-1, 1]) {
    if (role === 'serve') {
      walk.push(walkingLeg(person, side));
    } else {
      const leg = new THREE.Group();
      leg.position.set(side * 0.125, 0.70, 0);
      person.add(leg);
      segment(leg, '#342e3c', [0, 0, 0], [0, -0.59, 0], 0.073);
      box(leg, '#221b2a', [0.14, 0.09, 0.24], [0, -0.64, 0.05]);
      legs.push(leg);
    }
    arms.push(arm(body, color, [side * 0.213, 1.17, 0], 0.065, skin));
  }
  if (role === 'serve') {
    box(body, '#675061', [0.288, 0.35, 0.029], [0, 0.92, 0.139]).rotation.x = 0.075;
    box(body, '#aa7a72', [0.112, 0.076, 0.018], [0.050, 0.86, 0.167]);
    for (const side of [-1, 1]) {
      segment(body, '#aa7a72', [side * 0.10, 1.10, 0.153], [side * 0.13, 1.22, 0.123], 0.011);
    }
    const tray = new THREE.Group();
    tray.position.set(0, 0.955, 0.42);
    body.add(tray);
    column(tray, '#513c46', [0.37, 0.042, 0.37], [0, 0, 0]);
    column(tray, '#f7cb9e', [0.245, 0.024, 0.245], [-0.09, 0.024, 0]);
    mug(tray, -0.09, 0.04, 0, '#d1b396');
    column(tray, '#e7c5a1', [0.115, 0.035, 0.115], [0.16, 0.03, 0.035]);
    rounded(tray, '#a76c46', [0.08, 0.045, 0.076], [0.16, 0.061, 0.035]);
  }
  let microphone;
  if (role === 'present') {
    microphone = new THREE.Group();
    body.add(microphone);
    segment(microphone, '#393142', [0, -0.030, 0], [0.091, 0.149, -0.07], 0.023);
    rounded(microphone, '#7a7286', [0.034, 0.039, 0.033], [0.091, 0.149, -0.07]);
  }
  const seed = x * 1.9 + z * 0.36;
  if (role === 'present') {
    person.userData.photoPose = 0;
  }
  person.userData.animate = (t) => {
    const beat = t + seed;
    const sway = Math.sin(beat * 1.8);
    portrait.rotation.y = 0.19 * Math.sin(beat * 1.25);
    body.position.y = 0.012 * sway;
    if (role === 'present') {
      const photo = person.userData.photoPose;
      const emphasis = 0.5 + 0.5 * Math.sin(beat * 1.7);
      const micY = 1.14 + 0.035 * Math.sin(beat * 1.2);
      const mix = THREE.MathUtils.lerp;
      arms[0].pose(mix(-0.28, -.38, photo), mix(.98, 1.19, photo), mix(.12, .21, photo),
        mix(-.19, -.63, photo), mix(micY, 1.40, photo), mix(.275, .32, photo), -.14 * photo);
      microphone.position.set(-0.19, micY, 0.275);
      microphone.visible = photo < .5;
      arms[1].pose(mix(.33 + .06 * emphasis, .30, photo), mix(1.05, .94, photo), .08,
        mix(.34 + .19 * emphasis, .17, photo), mix(1.04 + .24 * emphasis, .83, photo),
        mix(.25 + .10 * Math.sin(beat * 1.15), .10, photo), -.19);
      body.rotation.y = mix(.10 * sway, -.70, photo);
      portrait.rotation.y = mix(portrait.rotation.y, -.28, photo);
    } else if (role === 'serve') {
      arms.forEach((item, i) => {
        const side = i === 0 ? -1 : 1;
        item.pose(side * 0.32, 0.88, 0.16, side * 0.265, 0.92, 0.41);
      });
      const path = t * 0.74 + Math.PI * 0.73;
      const dx = Math.cos(path) * 0.86;
      const dz = -Math.sin(path) * 0.58;
      const step = (t * 1.08) % 1;
      const lean = (1 - Math.cos(step * Math.PI * 4)) * 0.008;
      const stride = Math.hypot(dx, dz) * 0.20;
      person.position.set(x + Math.sin(path) * 0.86, 0, z + 0.34 + Math.cos(path) * 0.58);
      person.rotation.y = Math.atan2(dx, dz);
      body.position.y = lean;
      body.rotation.z = 0.015 * Math.sin(step * Math.PI * 2);
      walk.forEach((pose, i) => pose((step + i * 0.5) % 1, stride, lean));
    } else if (role === 'gym') {
      arms.forEach((item, i) => {
        const side = i === 0 ? -1 : 1;
        item.pose(side * 0.27, 0.94, 0.03, side * 0.35, 1.1 + 0.11 * sway, 0.24);
      });
      body.rotation.z = 0.035 * sway;
    } else if (role === 'guitar') {
      arms[0].pose(-0.30, 0.96, 0.16, -0.14, 0.96 + 0.064 * Math.sin(t * 8), 0.31);
      arms[1].pose(0.29, 0.94, 0.12, 0.38, 1.14, 0.25);
      body.rotation.y = 0.07 * sway;
    } else if (role === 'dance') {
      arms[0].pose(-0.35, 1.08 + 0.19 * sway, 0.05, -0.46, 1.20 + 0.22 * sway, 0.14);
      arms[1].pose(0.36, 1.08 - 0.19 * sway, 0.05, 0.46, 1.20 - 0.22 * sway, 0.14);
      person.position.x = x + 0.16 * sway;
      body.rotation.z = 0.15 * sway;
      legs.forEach((leg, i) => { leg.rotation.z = Math.sin(beat * 1.8 + i * Math.PI) * 0.13; });
    } else {
      arms[0].pose(-0.29, 0.97, 0.01, -0.27, 0.79, 0.08);
      arms[1].pose(0.32, 0.95 + 0.04 * sway, 0.06, 0.32, 0.93 + 0.09 * sway, 0.23);
    }
  };
  person.userData.animate(0);
  person.userData.body = body;
  return person;
}

function departureView(parent, width, height, position) {
  const view = surface(parent, [width, height], position, () => {}, 384, 336);
  const texture = view.material.map;
  const { width: w, height: h } = texture.image;
  const ctx = texture.image.getContext('2d');
  const evening = ['#65598d', '#ae7e9a', '#ec9d84'].map((color) => new THREE.Color(color));
  const daytime = ['#557d9b', '#8fb7d0', '#e4dbce'].map((color) => new THREE.Color(color));
  const tone = new THREE.Color();
  let firstTime;
  let lastStep = -1;
  let lastProgress = -1;
  view.userData.animate = (timestamp, progress = 0) => {
    firstTime ??= timestamp;
    const time = timestamp - firstTime;
    const step = Math.floor(time * 24);
    if (step === lastStep && lastProgress === progress) return;
    lastStep = step;
    lastProgress = progress;
    const daylight = THREE.MathUtils.smoothstep(progress, 0.73, 1);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    [0, 0.60, 1].forEach((offset, index) => {
      sky.addColorStop(offset, '#' + tone.copy(evening[index]).lerp(daytime[index], daylight).getHexString());
    });
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer === 0 ? '#fae0d35c' : '#fff2d8b3';
      const period = w + 156;
      for (let i = 0; i < 5; i++) {
        const drift = time * (layer ? 19 : 8);
        const x = ((i * 113 + layer * 42 - drift) % period + period) % period - 78;
        const y = h * (0.58 + layer * 0.13) + (i % 3) * 17;
        ctx.beginPath();
        ctx.ellipse(x, y, 48 + (i % 3) * 13, 9 + layer * 7, -0.04, 0, Math.PI * 2);
        ctx.ellipse(x - 17, y - 7, 24, 9 + layer * 4, 0.03, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const phase = (0.31 + time * 0.155) % 1;
    const flybyX = -0.18 + phase * 1.36;
    const handoff = THREE.MathUtils.smoothstep(progress, 0.58, 0.91);
    const planeX = THREE.MathUtils.lerp(flybyX, 0.715 + 0.028 * Math.sin(time * 0.9), handoff);
    const planeY = 0.34 + 0.028 * Math.sin(time * 1.13) - 0.035 * handoff;
    view.userData.planeX = planeX;
    view.userData.planeY = planeY;
    ctx.save();
    ctx.translate(planeX * w, planeY * h);
    ctx.rotate(-0.09 + 0.064 * Math.sin(time * 1.23));
    ctx.scale(1 + handoff * 0.34, 1 + handoff * 0.34);
    ctx.fillStyle = '#3e5d70';
    ctx.beginPath();
    ctx.moveTo(-55, -3);
    ctx.lineTo(-68, -24);
    ctx.lineTo(-56, -23);
    ctx.lineTo(-38, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b7c3c6';
    ctx.beginPath();
    ctx.moveTo(-48, 1);
    ctx.lineTo(-65, 10);
    ctx.lineTo(-42, 10);
    ctx.lineTo(-21, 4);
    ctx.closePath();
    ctx.fill();
    const fuselage = ctx.createLinearGradient(0, -10, 0, 11);
    fuselage.addColorStop(0, '#fbefe2');
    fuselage.addColorStop(0.60, '#dce2de');
    fuselage.addColorStop(1, '#8c98ac');
    ctx.fillStyle = fuselage;
    ctx.beginPath();
    ctx.moveTo(-63, 1);
    ctx.quadraticCurveTo(-39, -10, -14, -9);
    ctx.lineTo(40, -9);
    ctx.quadraticCurveTo(59, -9, 65, 0);
    ctx.quadraticCurveTo(61, 9, 40, 10);
    ctx.lineTo(-20, 9);
    ctx.quadraticCurveTo(-44, 7, -63, 1);
    ctx.fill();
    ctx.fillStyle = '#39556a';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(-30 + i * 9, -3, 1.8, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(49, -4, 6, 2.7, 0.20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a2afb8';
    ctx.beginPath();
    ctx.moveTo(16, 3);
    ctx.lineTo(-18, 30);
    ctx.lineTo(-30, 29);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#708a9d';
    ctx.beginPath();
    ctx.ellipse(-4, 12, 8, 4, -0.09, 0, Math.PI * 2);
    ctx.fill();
    const blink = Math.max(0, Math.sin(time * 7.3));
    ctx.globalAlpha = 0.28 + 0.72 * blink ** 5;
    ctx.fillStyle = '#ff8b73';
    ctx.beginPath();
    ctx.arc(-28, 28, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.arc(-65, -22, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    texture.needsUpdate = true;
  };
  return view;
}

function windowView(parent, x, y, z, width, height, daylight = false) {
  box(parent, '#322932', [width + 0.18, height + 0.17, 0.12], [x, y, z]);
  const position = [x, y, z + 0.065];
  const departure = daylight === 'departure' ? departureView(parent, width, height, position) : null;
  if (!departure) surface(parent, [width, height], position, typeof daylight === 'function' ? daylight : (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, daylight ? '#7da1bd' : '#223852');
    sky.addColorStop(1, daylight ? '#e0c19f' : '#60719c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (!daylight) {
      const moonX = w * .72;
      const moonY = h * .23;
      ctx.fillStyle = '#f6d4ff';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c4776';
      ctx.beginPath();
      ctx.arc(moonX + 6, moonY - 4, 14, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 19; i++) {
        ctx.fillStyle = i % 3 ? '#889ccc' : '#c8b5e5';
        ctx.fillRect((i * 73 + 19) % w, 12 + (i * 37 + 8) % (h * .4), i % 3 ? 1.1 : 1.9, 1.9);
      }
    }
    for (let i = 0; i < 12; i++) {
      const bx = i * w / 11;
      const roof = h * 0.6 + Math.sin(i * 12) * 28;
      ctx.fillStyle = daylight ? '#344959' : '#212840';
      ctx.fillRect(bx, roof, w / 13, h - roof);
      ctx.beginPath();
      ctx.moveTo(bx - 3, roof + 3);
      ctx.lineTo(bx + w / 26, roof - 17);
      ctx.lineTo(bx + w / 13 + 3, roof + 3);
      ctx.fill();
      if (i % 3 !== 1) {
        ctx.fillStyle = '#e5b88a';
        ctx.fillRect(bx + 8, roof + 12, 5, 8);
        ctx.fillRect(bx + 20, roof + 12, 5, 8);
      }
    }
  }, 360, 300);
  if (!daylight) {
    const weather = surface(parent, [width, height], [x, y, z + 0.069], () => {}, 192, 144, true);
    const texture = weather.material.map;
    const ctx = texture.image.getContext('2d');
    let lastStep = -1;
    weather.userData.animate = (time) => {
      const step = Math.floor(time * 22);
      if (step === lastStep) return;
      lastStep = step;
      const { width: w, height: h } = texture.image;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(150, 145, 218, .16)';
      const cloud = (step * .36) % (w + 52) - 26;
      for (const offset of [0, 16, 34]) {
        ctx.beginPath();
        ctx.ellipse(cloud + offset, h * .24 - offset * .09, 22, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.lineWidth = .74;
      ctx.strokeStyle = 'rgba(204, 216, 255, .52)';
      ctx.beginPath();
      for (let i = 0; i < 44; i++) {
        const rx = (i * 37 + 19 + Math.floor(step * -.42) % w + w) % w;
        const ry = (i * 23 + 8 + step * (2 + i % 4)) % h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 2, ry + 4 + i % 6);
      }
      ctx.stroke();
      texture.needsUpdate = true;
    };
    weather.userData.animate(0);
  }
  box(parent, '#473344', [0.065, height, 0.07], [x, y, z + 0.083]);
  box(parent, '#473344', [width + 0.23, 0.085, 0.27], [x, y - height / 2 - 0.085, z + 0.11]);
  return departure;
}

function lamp(parent, x, y, z, lit = true) {
  column(parent, '#2f2528', [0.17, 0.04, 0.17], [x, y + 0.026, z]);
  segment(parent, '#3d3031', [x, y, z], [x, y + 0.57, z - 0.12], 0.022);
  segment(parent, '#3d3031', [x, y + 0.57, z - 0.12], [x + 0.19, y + 0.48, z - 0.18], 0.022);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.21, 15, 1, true), material('#6a4842'));
  shade.material.side = THREE.DoubleSide;
  shade.rotation.z = -0.40;
  shade.position.set(x + 0.22, y + 0.43, z - 0.18);
  parent.add(shade);
  if (lit) {
    rounded(parent, '#ffc490', [0.13, 0.036, 0.13], [x + 0.25, y + 0.36, z - 0.18]).material = material('#ffc490', 0.8);
    softPool(parent, x + 0.24, y + 0.007, z - 0.07, 1.32, 0.91, '#ffc389b8');
  }
}

function mug(parent, x, y, z, color = '#e4b5a0') {
  column(parent, color, [0.09, 0.15, 0.09], [x, y + 0.075, z]);
  column(parent, '#563b39', [0.07, 0.009, 0.07], [x, y + 0.15, z]);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.012, 6, 12), material(color));
  handle.position.set(x + 0.093, y + 0.08, z);
  parent.add(handle);
}

function frame(parent, x, y, z, width, height, color, index) {
  box(parent, '#261e2a', [width + 0.06, height + 0.06, 0.035], [x, y, z]);
  surface(parent, [width, height], [x, y, z + 0.019], (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#eac3ad';
    ctx.fillRect(w * 0.11, h * 0.12, w * 0.50, 4);
    ctx.fillRect(w * 0.11, h * 0.18, w * 0.28, 3);
    ctx.fillStyle = '#342537';
    ctx.beginPath();
    ctx.arc(w * (0.45 + index * 0.05), h * 0.54, w * 0.30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.08, h * 0.78, w * 0.83, h * 0.11);
  }, 96, 128);
}

function morningSky(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#85a9ca');
  sky.addColorStop(.52, '#f6c4a6');
  sky.addColorStop(.84, '#ffe7bb');
  sky.addColorStop(1, '#c28e7c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const haze = ctx.createRadialGradient(w * .70, h * .57, 4, w * .70, h * .57, w * .48);
  haze.addColorStop(0, '#fff7d4');
  haze.addColorStop(.25, '#fff3c896');
  haze.addColorStop(1, '#fff3c800');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  ctx.arc(w * .70, h * .57, w * .066, 0, Math.PI * 2);
  ctx.fillStyle = '#fff9dd';
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const x = w * (.07 + (i * .27) % .90);
    const y = h * (.15 + i * .077);
    const cloud = ctx.createLinearGradient(0, y - 3, 0, y + 6);
    cloud.addColorStop(0, '#fff0d100');
    cloud.addColorStop(.68, '#fff5df95');
    cloud.addColorStop(1, '#fff0d100');
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.ellipse(x, y, w * (.19 - i * .013), 8, -.05, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 17; i++) {
    const x = i * w / 16;
    const top = h * (.78 + .05 * Math.sin(i * 9.3));
    const width = w * .066;
    ctx.fillStyle = i % 3 ? '#826e83' : '#665e76';
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x, top);
    ctx.lineTo(x + width * .52, top - h * .035);
    ctx.lineTo(x + width, top);
    ctx.lineTo(x + width, h);
    ctx.fill();
    ctx.fillRect(x + width * .20, top - h * .036, width * .12, h * .057);
  }
}

function deskBookend(scene, morning) {
  floorSet(scene, morning ? palettes.now : palettes.opening, { left: true, openTop: !morning });
  for (let i = 0; i < 10; i++) {
    const slat = morning ? (i % 3 === 0 ? '#956846' : '#9f7756') : (i % 3 === 0 ? '#795341' : '#886249');
    box(scene, slat, [0.072, 3.40, 0.064], [-3.32 + i * 0.18, 1.72, -2.30]);
  }
  softPool(scene, 0, 0.018, -0.84, 5.15, 2.02, '#291b16a6');
  const windowGlow = softPool(scene, 1.35, 0.023, 0.39, 3.45, 3.37, morning ? '#ffda9c78' : '#b07b4736');

  const workspace = desk(scene, 0, -1.04, 4.55, '#80553b');
  const grain = surface(workspace, [4.55, 1.33], [0, 1.216, 0], (ctx, w, h) => {
    for (let i = 0; i < 96; i++) {
      const y = i * h / 96;
      const start = (i * 137) % 187 - 100;
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.bezierCurveTo(w * .25, y + Math.sin(i * .41) * 15, w * .73, y - 7, w, y + Math.sin(i) * 9);
      ctx.strokeStyle = i % 3 ? '#2a151320' : '#ffcd9a31';
      ctx.lineWidth = i % 11 === 0 ? 2 : 0.8;
      ctx.stroke();
    }
  }, 512, 144, true);
  grain.rotation.x = -Math.PI / 2;
  box(workspace, '#a67453', [4.51, 0.021, 0.011], [0, 1.197, 0.673]);

  const screen = monitor(workspace, 0.05, 2.04, -0.27, morning ? 'detailed-portfolio' : 'first', 1.90);
  keyboard(workspace, 0.05, 1.24, 0.28);
  lamp(workspace, -1.83, 1.22, -0.18, !morning);
  for (let i = 0; i < 3; i++) {
    box(workspace, ['#624953', '#9a6649', '#616d67'][i], [0.43 - i * .037, 0.052, 0.36], [-1.53, 1.25 + i * .049, 0.31]).rotation.y = .12 + i * .17;
    box(workspace, '#c7af92', [0.32 - i * .034, 0.028, 0.008], [-1.54, 1.25 + i * .049, 0.475 - i * .003]);
  }
  softPool(workspace, 1.59, 1.219, 0.42, 0.44, 0.36, '#24181998');
  column(workspace, '#9a684b', [.142, .012, .142], [1.59, 1.223, .40]);
  mug(workspace, 1.59, 1.23, 0.40, '#c9926b');
  const notebook = new THREE.Group();
  notebook.position.set(1.03, 1.222, .26);
  notebook.rotation.y = .19;
  workspace.add(notebook);
  box(notebook, '#55535f', [.54, .022, .56], [0, .01, 0]);
  box(notebook, '#dec8a3', [.51, .023, .52], [0, .029, 0]);
  box(notebook, '#a58c76', [.009, .008, .50], [0, .045, 0]);
  for (let i = 0; i < 6; i++) {
    box(notebook, '#b9a386', [.177, .0015, .005], [-.125, .043, -.16 + i * .064]);
    box(notebook, '#b9a386', [.177, .0015, .005], [.125, .043, -.16 + i * .064]);
  }
  segment(notebook, '#5c4149', [.095, .055, -.16], [.20, .055, .05], .011);

  const steam = surface(workspace, [.20, .33], [1.585, 1.56, .42], (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#fff3de00');
    fade.addColorStop(.42, '#fff3de5e');
    fade.addColorStop(.76, '#fff3de8c');
    fade.addColorStop(1, '#fff3de00');
    ctx.strokeStyle = fade;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * .45, h);
    ctx.bezierCurveTo(w * .82, h * .72, w * .10, h * .44, w * .55, 0);
    ctx.moveTo(w * .59, h * .86);
    ctx.bezierCurveTo(w * .64, h * .62, w * .96, h * .50, w * .69, h * .16);
    ctx.stroke();
  }, 64, 96, true);
  steam.userData.animate = (time) => {
    steam.position.x = 1.59 + .02 * Math.sin(time * 1.3);
    steam.rotation.z = .12 * Math.sin(time * .9);
    steam.material.opacity = .56 + .24 * Math.sin(time * 1.35);
  };

  const shelf = new THREE.Group();
  shelf.position.set(-2.76, 2.84, -2.10);
  scene.add(shelf);
  box(shelf, '#846550', [1.16, .077, .46], [.07, -.04, 0]);
  box(shelf, '#604338', [1.14, .021, .011], [.07, -.017, .235]);
  for (let i = 0; i < 3; i++) {
    const height = .23 + .047 * (i % 2);
    box(shelf, ['#765160', '#608175', '#a07659'][i], [.09, height, .15], [-.32 + i * .109, height / 2, .035]).rotation.z = .04 + i * .07;
    box(shelf, '#aa8f75', [.05, .012, .003], [-.32 + i * .109, height * .78, .111]);
  }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.11, .081, .17, 12), material('#b1735f'));
  pot.position.set(.45, .086, .075);
  shelf.add(pot);
  column(shelf, '#463432', [.10, .015, .10], [.45, .171, .075]);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const leafX = .45 + Math.cos(a) * (.13 + (i % 2) * .075);
    const leafY = .27 + (i % 3) * .078;
    const leafZ = .075 + Math.sin(a) * .095;
    segment(shelf, '#618369', [.45, .166, .075], [leafX, leafY, leafZ], .009);
    const leaf = rounded(shelf, i % 2 ? '#7c9b6e' : '#587658', [.091, .025, .038], [leafX, leafY, leafZ]);
    leaf.rotation.set(0, -a, Math.cos(a) * .47);
  }

  if (morning) {
    laptop(workspace, 1.63, 1.22, -.28, 'tailorly-free', .83).rotation.y = -.24;
    const sunlight = new THREE.PointLight('#ffd2a0', 4.6, 5.2, 2);
    sunlight.position.set(2.06, 2.9, -1.63);
    scene.add(sunlight);
    const beam = surface(scene, [3.05, 3.3], [1.06, .022, .50], (ctx, w, h) => {
      const fade = ctx.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, '#ffd28e00');
      fade.addColorStop(.23, '#ffdaa256');
      fade.addColorStop(.81, '#ffe2ad47');
      fade.addColorStop(1, '#ffd28e00');
      ctx.fillStyle = fade;
      ctx.beginPath();
      ctx.moveTo(w * .62, 0);
      ctx.lineTo(w * .98, 0);
      ctx.lineTo(w * .56, h);
      ctx.lineTo(w * .06, h);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000a';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(w * .81, 0);
      ctx.lineTo(w * .30, h);
      ctx.stroke();
    }, 192, 192, true);
    beam.rotation.x = -Math.PI / 2;
    beam.userData.animate = (time) => {
      const warmth = .94 + .045 * Math.sin(time * .62);
      beam.material.opacity = warmth;
      windowGlow.material.opacity = warmth;
    };
  }

  const departure = windowView(scene, 2.20, 2.57, -2.30, 1.46, 1.44, morning ? morningSky : 'departure');
  return {
    ...seated(scene, .05, .08, '#463d3e', -.81),
    screen: screen.userData.screen,
    departure,
    focus: [[.05, 2.04, -1.25]],
  };
}

function opening(scene) {
  return deskBookend(scene, false);
}

function university(scene) {
  floorSet(scene, palettes.dublin, { left: true });
  windowView(scene, 0.2, 2.28, -2.31, 2.81, 1.93, true);
  softPool(scene, 0.45, 0.017, -0.39, 6.2, 3.25, '#d6a96b42');
  const daylight = new THREE.PointLight('#ffdbb1', 6.2, 6, 2);
  daylight.position.set(0.5, 2.25, -2.0);
  scene.add(daylight);
  const windowLight = surface(scene, [4.6, 4.1], [0.81, 0.013, -.16], (ctx, w, h) => {
    const wash = ctx.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, '#ffe7b032');
    wash.addColorStop(.58, '#ffe7b047');
    wash.addColorStop(1, '#ffe7b000');
    ctx.fillStyle = wash;
    for (const pane of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(w * (.06 + pane * .35), 0);
      ctx.lineTo(w * (.375 + pane * .35), 0);
      ctx.lineTo(w * (.63 + pane * .35), h);
      ctx.lineTo(w * (.315 + pane * .35), h);
      ctx.closePath();
      ctx.fill();
    }
  }, 256, 240, true);
  windowLight.rotation.x = -Math.PI / 2;
  const workspace = desk(scene, 0.05, -0.95, 4.85, '#725847');
  softPool(scene, .03, .018, -.45, 4.7, 1.76, '#17243165');
  laptop(workspace, -0.57, 1.22, -0.04, 'first', 1.30);
  lamp(workspace, -1.83, 1.22, -0.13, true);
  const notebook = box(workspace, '#afb6a9', [0.61, 0.046, 0.79], [0.63, 1.24, 0.18]);
  notebook.rotation.y = 0.19;
  for (let i = 0; i < 5; i++) box(workspace, '#6f817f', [0.40, 0.005, 0.016], [0.63, 1.268, i * 0.087 - 0.03]);
  const tray = column(workspace, '#58444a', [0.46, 0.048, 0.46], [1.75, 1.24, 0.12]);
  tray.rotation.y = 0.22;
  mug(workspace, 1.69, 1.27, 0.02);
  mug(workspace, 1.93, 1.27, 0.20, '#b9b8a8');
  box(scene, '#203341', [1.52, 0.96, 0.045], [-2.61, 2.52, -2.31]);
  surface(scene, [1.43, 0.87], [-2.61, 2.52, -2.284], (ctx, w, h) => {
    ctx.fillStyle = '#e2d6b8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#183f56';
    ctx.fillRect(0, 0, 22, h);
    label(ctx, 'Dublin City University', 45, 88, 42, '#213c4e', 700);
    label(ctx, 'MSc Computing', 45, 165, 39, '#213c4e');
    label(ctx, 'Data Analytics', 45, 224, 33, '#52636a');
  }, 512, 300);
  box(scene, '#52443c', [0.74, 0.058, .25], [2.38, 1.55, -2.20]);
  for (let i = 0; i < 4; i++) {
    const height = [.27, .34, .31, .24][i];
    const book = box(scene, ['#64808b', '#9c8065', '#ccab82', '#627b6b'][i], [.085, height, .17],
      [2.17 + .13 * i, 1.579 + height * .5, -2.2]);
    book.rotation.z = i === 3 ? .15 : 0;
  }
  chair(scene, -0.32, 0.25, '#464955');
  return { focus: [[0.20, 2.28, -2.24]] };
}

function aircraftWing(parent, points, y, color) {
  const outline = new THREE.Shape();
  points.forEach(([x, z], index) => {
    if (index === 0) outline.moveTo(x, -z);
    else outline.lineTo(x, -z);
  });
  outline.closePath();
  const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: 0.065, bevelEnabled: false }), material(color));
  wing.rotation.x = -Math.PI / 2;
  wing.position.y = y;
  parent.add(wing);
}

export const campusStart = 0.60;
export const googlePhotoBeat = [0.38, 0.53, 0.60, 0.72, 0.79];
const aircraftHeight = 2.05;
const cabinRadius = 0.77;
const cabinWindowHeight = 2.24;
const cabinWindowWidth = 0.12;
const cabinWindowHalfHeight = 0.16;

function windowOutline(width, height) {
  const cap = height - width;
  return [
    ...Array.from({ length: 13 }, (_, i) => {
      const angle = i * Math.PI / 12;
      return [width * Math.cos(angle), cap + width * Math.sin(angle)];
    }),
    ...Array.from({ length: 13 }, (_, i) => {
      const angle = Math.PI + i * Math.PI / 12;
      return [width * Math.cos(angle), -cap + width * Math.sin(angle)];
    }),
  ];
}

function windowTrace(ctx, outline, map) {
  ctx.beginPath();
  outline.forEach(([x, y], i) => {
    const [tx, ty] = map(x, y);
    if (i === 0) ctx.moveTo(tx, ty);
    else ctx.lineTo(tx, ty);
  });
  ctx.closePath();
}

function windowSkinGeometry(width, height, x, y, distance) {
  const geometry = new THREE.PlaneGeometry(width, height, 1, 24);
  const points = geometry.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    const worldY = y + points.getY(i);
    const z = Math.sqrt(cabinRadius ** 2 - (worldY - aircraftHeight) ** 2);
    points.setXYZ(i, x + points.getX(i), worldY, z + distance);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function hullWindowSurface(plane, x, isOccupied) {
  const width = 0.30;
  const height = 0.38;
  const type = isOccupied ? 'occupiedWindowMaterial' : 'emptyWindowMaterial';
  if (!plane.userData[type]) {
    const texturePlane = surface(plane, [width, height], [0, 0, 0], (ctx, w, h) => {
      const map = (dx, dy) => [w * (0.5 + dx / width), h * (0.5 - dy / height)];
      windowTrace(ctx, windowOutline(cabinWindowWidth + 0.012, cabinWindowHalfHeight + 0.012), map);
      ctx.fillStyle = '#a4b8be';
      ctx.fill();
      windowTrace(ctx, windowOutline(cabinWindowWidth, cabinWindowHalfHeight), map);
      ctx.fillStyle = '#273f51';
      ctx.fill();
      windowTrace(ctx, windowOutline(cabinWindowWidth - 0.008, cabinWindowHalfHeight - 0.008), map);
      if (isOccupied) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
      } else {
        const reflection = ctx.createLinearGradient(0, 0, w * 0.22, h);
        reflection.addColorStop(0, '#739cad');
        reflection.addColorStop(0.52, '#3d5e76');
        reflection.addColorStop(1, '#263847');
        ctx.fillStyle = reflection;
      }
      ctx.fill();
    }, 160, 208, true);
    plane.remove(texturePlane);
    texturePlane.geometry.dispose();
    plane.userData[type] = texturePlane.material;
  }
  const window = new THREE.Mesh(windowSkinGeometry(width, height, x, cabinWindowHeight, 0.004), plane.userData[type]);
  plane.add(window);
}

function passengerWindow(plane, x) {
  const cabin = new THREE.Group();
  cabin.position.set(x, cabinWindowHeight, 0);
  plane.add(cabin);
  box(cabin, '#5a6a79', [0.80, 0.67, 0.035], [0, 0, -0.14]);
  rounded(cabin, '#354e6a', [0.176, 0.187, 0.064], [-0.105, -0.035, 0.09]);
  rounded(cabin, '#223645', [0.235, 0.164, 0.105], [0.026, -0.171, 0.385]);
  column(cabin, '#9e644d', [0.044, 0.088, 0.046], [0.010, -0.09, 0.45]);
  const portrait = head(cabin, -0.011, 0.442);
  portrait.scale.setScalar(0.59);
  portrait.rotation.y = 0.22;
  portrait.rotation.z = -0.05;
  const width = 0.247;
  const height = 0.327;
  const glaze = surface(plane, [width, height], [0, 0, 0], (ctx, w, h) => {
    const outline = windowOutline(cabinWindowWidth - 0.008, cabinWindowHalfHeight - 0.008);
    windowTrace(ctx, outline, (dx, dy) => [w * (0.5 + dx / width), h * (0.5 - dy / height)]);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, h * 0.20, w, h * 0.65);
    sky.addColorStop(0, '#acd8e831');
    sky.addColorStop(0.60, '#dcf0ff07');
    sky.addColorStop(1, '#bcd6fa36');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2f8ff1c';
    ctx.beginPath();
    ctx.moveTo(w * 0.54, 0);
    ctx.lineTo(w * 0.70, 0);
    ctx.lineTo(w, h * 0.22);
    ctx.lineTo(w, h * 0.31);
    ctx.closePath();
    ctx.fill();
  }, 144, 192, true);
  glaze.geometry.dispose();
  glaze.geometry = windowSkinGeometry(width, height, x, cabinWindowHeight, 0.007);
  const passenger = new THREE.Object3D();
  passenger.position.set(0, 0, 0.768);
  cabin.add(passenger);
  return { passenger, portrait };
}

function flight(scene) {
  surface(scene, [112, 92], [0, 1, -9.0], (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#315c88');
    sky.addColorStop(0.48, '#78a8cb');
    sky.addColorStop(0.68, '#a7cbda');
    sky.addColorStop(1, '#ead9bb');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
  }, 32, 256);

  const cloudLayers = [
    { z: -8.3, scale: [74, 32], center: 0.48, spread: 0.56, speed: 0.012, size: 40, count: 27, opacity: 0.50 },
    { z: -5.3, scale: [66, 28], center: 0.53, spread: 0.37, speed: 0.025, size: 52, count: 17, opacity: 0.66 },
    { z: -2.4, scale: [60, 24], center: 0.61, spread: 0.33, speed: 0.043, size: 72, count: 12, opacity: 0.76 },
  ];
  const cloudLobe = (ctx, x, y, width, height, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    const vapor = ctx.createRadialGradient(-0.16, -0.25, 0.05, 0, 0, 1);
    vapor.addColorStop(0, color);
    vapor.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = vapor;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  for (const [layerIndex, layer] of cloudLayers.entries()) {
    const cloud = surface(scene, layer.scale, [0, 2.3, layer.z], (ctx, w, h) => {
      ctx.globalAlpha = layer.opacity;
      for (let i = 0; i < layer.count; i++) {
        const x = w * ((0.08 + layerIndex * 0.117 + i * 0.618034) % 1);
        const y = h * (layer.center + layer.spread * ((i * 0.372913 + layerIndex * 0.17) % 1 - 0.5));
        const span = layer.size * (0.64 + (i % 5) * 0.17);
        const lift = span * (0.12 + (i % 4) * 0.035);
        for (const tile of [-w, 0, w]) {
          const center = x + tile;
          if (center < -span || center > w + span) continue;
          cloudLobe(ctx, center + span * 0.07, y + lift * 0.35, span, lift, '#788da6bd');
          cloudLobe(ctx, center, y, span, lift * 0.86, '#f8e9d7cb');
          cloudLobe(ctx, center - span * 0.33, y - lift * 0.35, span * 0.57, lift, '#faf1e5c2');
          cloudLobe(ctx, center + span * 0.21, y - lift * 0.52, span * 0.42, lift * 1.2, '#fff9eba9');
        }
      }
    }, 1024, 448, true);
    const texture = cloud.material.map;
    texture.wrapS = THREE.RepeatWrapping;
    cloud.userData.animate = (time, progress) => {
      texture.offset.x = (time * layer.speed + progress * layer.speed * 5) % 1;
    };
  }

  const plane = new THREE.Group();
  scene.add(plane);
  const passengerX = 1.66;
  const fuselageProfile = [
    [0.001, -4.35], [0.16, -4.19], [0.38, -3.86], [0.60, -3.24],
    [0.74, -2.38], [cabinRadius, -0.91], [cabinRadius, 2.72], [0.72, 3.32],
    [0.57, 3.80], [0.34, 4.20], [0.001, 4.42],
  ];
  const fuselage = new THREE.LatheGeometry(fuselageProfile.map(([radius, x]) => new THREE.Vector2(radius, x)), 96);
  fuselage.rotateZ(-Math.PI / 2);
  const skin = document.createElement('canvas');
  skin.width = 1536;
  skin.height = 1024;
  const ctx = skin.getContext('2d');
  ctx.fillStyle = '#d4dbdb';
  ctx.fillRect(0, 0, skin.width, skin.height);
  ctx.globalCompositeOperation = 'destination-out';
  // Lathe U follows its angle. V indexes the profile points.
  windowTrace(ctx, windowOutline(cabinWindowWidth + 0.004, cabinWindowHalfHeight + 0.004), (dx, dy) => {
    const angle = Math.asin((cabinWindowHeight + dy - aircraftHeight) / cabinRadius);
    const u = ((2 * Math.PI - angle) / (2 * Math.PI)) * skin.width;
    const meridian = 5 + (passengerX + dx - fuselageProfile[5][1]) / (fuselageProfile[6][1] - fuselageProfile[5][1]);
    const v = (1 - meridian / (fuselageProfile.length - 1)) * skin.height;
    return [u, v];
  });
  ctx.fill();
  const skinTexture = new THREE.CanvasTexture(skin);
  skinTexture.colorSpace = THREE.SRGBColorSpace;
  const shell = new THREE.Mesh(fuselage, new THREE.MeshLambertMaterial({ map: skinTexture, alphaTest: 0.50 }));
  shell.position.set(0, aircraftHeight, 0);
  plane.add(shell);

  aircraftWing(plane, [[1.25, .22], [-1.25, .42], [-2.88, 4.28], [-2.28, 4.35], [-.12, 2.10]], 1.61, '#aab7bd');
  aircraftWing(plane, [[1.25, -.24], [-1.25, -.45], [-2.88, -4.28], [-2.28, -4.35], [-.12, -2.10]], 1.61, '#c4cbd0');
  aircraftWing(plane, [[-2.82, .12], [-4.10, .12], [-4.68, 1.62], [-4.27, 1.66]], 2.04, '#68858c');
  aircraftWing(plane, [[-2.82, -.12], [-4.10, -.12], [-4.68, -1.62], [-4.27, -1.66]], 2.04, '#68858c');
  const navigationLights = [
    mesh(plane, sphereGeometry, '#f98471', [0.043, 0.043, 0.043], [-2.77, 1.68, 4.26], 1.5),
    mesh(plane, sphereGeometry, '#95e6bc', [0.043, 0.043, 0.043], [-2.77, 1.68, -4.26], 1.5),
    mesh(plane, sphereGeometry, '#fff2cd', [0.028, 0.028, 0.028], [-4.40, 2.07, 0.01], 1.5),
  ];
  plane.userData.animate = (time) => {
    const pulse = Math.max(0, Math.sin(time * 7.3)) ** 6;
    navigationLights.forEach((light, index) => light.scale.setScalar((index === 2 ? 0.028 : 0.043) * (0.65 + 0.60 * pulse)));
  };
  const fin = new THREE.Shape();
  fin.moveTo(-2.50, 2.38);
  fin.lineTo(-3.83, 2.37);
  fin.lineTo(-4.48, 3.82);
  fin.lineTo(-4.05, 3.82);
  fin.closePath();
  mesh(plane, new THREE.ExtrudeGeometry(fin, { depth: 0.07, bevelEnabled: false }), '#356674', [1, 1, 1], [0, 0, -0.035]);

  for (const z of [1.56, -1.56]) {
    const engine = column(plane, '#a6b3b9', [0.35, 0.96, 0.35], [-0.12, 1.43, z]);
    engine.rotation.z = -Math.PI / 2;
    const intake = column(plane, '#263a44', [0.29, 0.036, 0.29], [0.366, 1.43, z]);
    intake.rotation.z = -Math.PI / 2;
    const turbine = column(plane, '#72848d', [0.11, 0.045, 0.11], [0.388, 1.43, z]);
    turbine.rotation.z = -Math.PI / 2;
  }
  const windscreen = rounded(plane, '#213d4c', [0.38, 0.115, 0.063], [3.46, 2.41, 0.58]);
  windscreen.rotation.z = -0.27;
  windscreen.rotation.y = 0.37;
  for (let i = -6; i <= 2; i++) {
    hullWindowSurface(plane, passengerX + i * 0.42, i === 0);
  }
  const passengerView = passengerWindow(plane, passengerX);
  const reflectionWidth = 0.247;
  const reflectionHeight = 0.327;
  const reflection = surface(plane, [reflectionWidth, reflectionHeight], [0, 0, 0], (ctx, w, h) => {
    const outline = windowOutline(cabinWindowWidth - 0.008, cabinWindowHalfHeight - 0.008);
    windowTrace(ctx, outline, (dx, dy) => [w * (0.5 + dx / reflectionWidth), h * (0.5 - dy / reflectionHeight)]);
    ctx.clip();
  }, 96, 128, true);
  reflection.geometry.dispose();
  reflection.geometry = windowSkinGeometry(reflectionWidth, reflectionHeight, passengerX, cabinWindowHeight, 0.009);
  reflection.renderOrder = 4;
  const reflectionTexture = reflection.material.map;
  const { width, height } = reflectionTexture.image;
  const reflectionContext = reflectionTexture.image.getContext('2d');
  let lastReflectionFrame = -1;
  reflection.userData.animate = (time, progress) => {
    reflection.material.opacity = 0.44 * (1 - THREE.MathUtils.smoothstep(progress, 0.36, 0.56));
    reflection.material.visible = reflection.material.opacity > 0;
    const frame = Math.floor(time * 24);
    if (frame === lastReflectionFrame || !reflection.material.visible) return;
    lastReflectionFrame = frame;
    reflectionContext.clearRect(0, 0, width, height);
    const sweep = (time * 0.47 + progress * 1.1) % 1;
    const x = width * (1.38 - 1.77 * sweep);
    cloudLobe(reflectionContext, x, height * 0.30, width * 0.46, height * 0.10, '#eef8ffd9');
    cloudLobe(reflectionContext, x + width * 0.22, height * 0.25, width * 0.31, height * 0.08, '#f4f5eb99');
    cloudLobe(reflectionContext, x - width * 0.62, height * 0.66, width * 0.32, height * 0.065, '#c7e7fc85');
    reflectionTexture.needsUpdate = true;
  };
  return { plane, ...passengerView };
}

const lightning = [
  [0.20, 0.46], [-0.25, 0.46], [-0.40, -0.08], [-0.09, -0.08],
  [-0.19, -0.46], [0.40, 0.17], [0.05, 0.17], [0.20, 0.46],
];
const foamBoltSize = 0.24;
const roomBoltSize = 1.03;
const roomBolt = [-2.57, 2.80, -2.277];

function cappuccino(parent, x, y, z) {
  column(parent, '#ae8265', [0.335, 0.038, 0.335], [x, y + 0.019, z]);
  column(parent, '#b98b75', [0.209, 0.14, 0.209], [x, y + 0.101, z]);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.017, 8, 18), material('#b98b75'));
  handle.position.set(x + 0.22, y + 0.102, z);
  parent.add(handle);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.018, 8, 40), material('#dcb9a0'));
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(x, y + 0.17, z);
  parent.add(rim);
  const foam = surface(parent, [0.389, 0.389], [x, y + 0.173, z], (ctx, w, h) => {
    const center = w / 2;
    const coffee = ctx.createRadialGradient(w * 0.44, h * 0.39, 5, center, center, center);
    coffee.addColorStop(0, '#c69259');
    coffee.addColorStop(0.76, '#ad7545');
    coffee.addColorStop(0.94, '#81522f');
    coffee.addColorStop(1, '#674026');
    ctx.beginPath();
    ctx.arc(center, center, center - 1, 0, Math.PI * 2);
    ctx.fillStyle = coffee;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 190; i++) {
      const radius = Math.sqrt((i * 0.61803398875) % 1) * center;
      const angle = i * 2.3999632297;
      ctx.fillStyle = i % 3 ? '#edd3a045' : '#5d2f1b57';
      ctx.beginPath();
      ctx.arc(center + radius * Math.cos(angle), center + radius * Math.sin(angle), 0.5 + (i % 7) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    const scale = w * foamBoltSize / 0.389;
    lightning.forEach(([u, v], index) => {
      const px = center + u * scale;
      const py = h / 2 - v * scale;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#f0d1a2';
    ctx.lineWidth = scale * 0.089;
    ctx.stroke();
    ctx.strokeStyle = '#ffe7c2';
    ctx.lineWidth = scale * 0.045;
    ctx.stroke();
    ctx.restore();
  }, 256, 256, true);
  foam.rotation.x = -Math.PI / 2;
  return [x + parent.position.x, y + 0.173 + parent.position.y, z + parent.position.z];
}

function serving(scene) {
  floorSet(scene, palettes.serving, { left: true });
  for (let i = 0; i < 12; i++) {
    box(scene, '#746350', [0.51, 0.40, 0.06], [-3.2 + i * 0.57, 1.52, -2.30]);
    box(scene, '#8e795d', [0.51, 0.40, 0.06], [-3.2 + i * 0.57, 1.96, -2.30]);
  }
  const counter = desk(scene, 0, -0.62, 5.55, '#825840');
  softPool(scene, 0.10, .018, -0.44, 5.9, 2.31, '#3021279c');
  box(counter, '#544335', [5.28, 0.86, 0.09], [0, 0.48, 0.51]);
  for (let i = 0; i < 12; i++) box(counter, '#69513e', [0.045, 0.80, 0.03], [-2.54 + i * 0.46, 0.49, 0.56]);
  const espresso = new THREE.Group();
  espresso.position.set(1.72, 1.22, -.40);
  counter.add(espresso);
  box(espresso, '#493933', [.73, .08, .43], [0, .04, .03]);
  box(espresso, '#746960', [.68, .39, .36], [0, .275, -.02]);
  box(espresso, '#c18c68', [.73, .075, .43], [0, .51, -.02]);
  box(espresso, '#3e3634', [.54, .14, .055], [0, .39, .182]);
  for (const x of [-.16, 0, .16]) {
    rounded(espresso, '#cfac89', [.031, .031, .015], [x, .40, .216]);
  }
  box(espresso, '#2c2931', [.48, .19, .05], [0, .205, .18]);
  segment(espresso, '#d1b19a', [0, .29, .23], [.17, .29, .28], .018);
  mug(espresso, -.16, .55, -.03, '#e4c5a3');
  mug(espresso, .14, .55, -.04, '#c8a28a');
  box(scene, '#674837', [1.14, .58, .055], [-.02, 2.85, -2.29]);
  surface(scene, [1.03, .47], [-.02, 2.85, -2.258], (ctx, w, h) => {
    ctx.fillStyle = '#352e2d';
    ctx.fillRect(0, 0, w, h);
    label(ctx, 'Coffee', 23, 40, 29, '#ecd0a6', 700);
    label(ctx, 'Espresso', 24, 79, 23, '#dbbe9d');
    label(ctx, 'Cappuccino', 24, 110, 23, '#dbbe9d');
  }, 256, 128);
  column(counter, '#493b3b', [0.64, 0.052, 0.64], [0.18, 1.24, 0.22]);
  const coffee = cappuccino(counter, 0.31, 1.269, 0.22);
  const steam = surface(counter, [0.38, 0.49], [0.31, 1.66, 0.22], (ctx, w, h) => {
    const tint = ctx.createLinearGradient(0, h, 0, 0);
    tint.addColorStop(0, '#ffe6c788');
    tint.addColorStop(0.42, '#ffe6c759');
    tint.addColorStop(1, '#ffe6c700');
    ctx.strokeStyle = tint;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = w * (0.35 + i * 0.16);
      ctx.lineWidth = 3 - i * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.98);
      ctx.bezierCurveTo(x + 16, h * .74, x - 13, h * .53, x + 3, h * (.24 - i * .04));
      ctx.stroke();
    }
  }, 96, 128, true);
  steam.userData.animate = (t, progress) => {
    steam.position.x = 0.31 + Math.sin(t * 1.2) * 0.029;
    steam.position.y = 1.66 + Math.sin(t * 1.65 + 0.4) * 0.026;
    steam.rotation.z = 0.11 * Math.sin(t * 1.3);
    steam.material.opacity = (1 - THREE.MathUtils.smoothstep(progress, .60, .83)) * (.72 + .21 * Math.sin(t * 1.6));
  };
  const server = standing(scene, -1.04, 0.85, '#413349', 1.12, 'serve');
  const serverShadow = softPool(scene, -1.04, .021, .85, .95, .72, '#2a2135b6');
  serverShadow.userData.animate = () => {
    serverShadow.position.x = server.position.x;
    serverShadow.position.z = server.position.z;
  };
  for (const x of [-2.10, 1.94]) {
    segment(scene, '#34272a', [x, 3.7, -0.20], [x, 2.69, -0.20], 0.022);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.29, 12), material('#a07148'));
    shade.position.set(x, 2.58, -0.20);
    scene.add(shade);
    column(scene, '#f7cb96', [0.21, 0.021, 0.21], [x, 2.43, -0.20], 0.7);
    const light = new THREE.PointLight('#ffba73', 1.36, 2.75, 2);
    light.position.set(x, 2.37, -.2);
    scene.add(light);
    softPool(counter, x, 1.226, -0.10, 1.4, 1.05, '#f4ba7aa2');
  }
  return { coffee };
}

function dublin(scene) {
  const stages = [flight, university].map((build) => {
    const set = new THREE.Group();
    scene.add(set);
    Object.assign(set.userData, build(set));
    set.visible = false;
    return set;
  });
  return { stages };
}

function roomDeskGrain(workspace) {
  const grain = surface(workspace, [5.24, 1.33], [0, 1.217, 0], (ctx, w, h) => {
    ctx.fillStyle = '#785360';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 96; i++) {
      const y = (i * 73) % h;
      const amplitude = 1.5 + (i % 9) * .34;
      ctx.strokeStyle = i % 3 ? '#3d26374d' : '#dca68d54';
      ctx.lineWidth = .35 + (i % 5) * .18;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const ridge = y + Math.sin(x / (42 + i % 18) + i) * amplitude + Math.sin(x / 15 + i) * .7;
        if (x === 0) ctx.moveTo(x, ridge);
        else ctx.lineTo(x, ridge);
      }
      ctx.stroke();
    }
    const edges = ctx.createLinearGradient(0, 0, 0, h);
    edges.addColorStop(0, '#1b122949');
    edges.addColorStop(.4, '#24143500');
    edges.addColorStop(.84, '#20162400');
    edges.addColorStop(1, '#efa9ae50');
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, w, h);
  }, 512, 128);
  grain.rotation.x = -Math.PI / 2;
}

function wetRoomWindow(scene, x, y, z, width, height) {
  const haze = surface(scene, [width, height], [x, y, z + .074], (ctx, w, h) => {
    const reflection = ctx.createLinearGradient(0, h, w, 0);
    reflection.addColorStop(0, '#c784df29');
    reflection.addColorStop(.32, '#b884dd04');
    reflection.addColorStop(.53, '#a3b9eb00');
    reflection.addColorStop(.79, '#bbd7ff25');
    reflection.addColorStop(1, '#d9e4ff35');
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) {
      const dx = 3 + (i * 59) % (w - 6);
      const dy = 3 + (i * 43) % (h - 6);
      ctx.fillStyle = i % 3 ? '#bbd8ff52' : '#e0d5fa8c';
      ctx.beginPath();
      ctx.ellipse(dx, dy, .8 + (i % 4) * .36, 1.25 + (i % 5) * .43, -.26, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 384, 240, true);
  haze.renderOrder = 1;
  const rain = surface(scene, [width, height], [x, y, z + .079], () => {}, 288, 176, true);
  rain.renderOrder = 2;
  const texture = rain.material.map;
  const ctx = texture.image.getContext('2d');
  const { width: w, height: h } = texture.image;
  let lastStep = -1;
  rain.userData.animate = (t) => {
    const step = Math.floor(t * 14);
    if (step === lastStep) return;
    lastStep = step;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const dx = 5 + (i * 67) % (w - 10);
      const dy = ((i * 41 + step * (1.03 + (i % 4) * .31)) % (h + 25)) - 13;
      const length = 7 + (i * 3) % 18;
      const track = ctx.createLinearGradient(0, dy - length, 0, dy);
      track.addColorStop(0, '#bfdbfd00');
      track.addColorStop(.72, '#b5ccf144');
      track.addColorStop(1, '#dbdafaad');
      ctx.strokeStyle = track;
      ctx.lineWidth = .65 + (i % 3) * .36;
      ctx.beginPath();
      ctx.moveTo(dx + 1.2, dy - length);
      ctx.quadraticCurveTo(dx - .7, dy - length * .48, dx, dy);
      ctx.stroke();
    }
    texture.needsUpdate = true;
  };
  rain.userData.animate(0);
}

function room(scene) {
  floorSet(scene, palettes.room);
  box(scene, '#84459e', [6.98, 0.028, 0.026], [0, 3.43, -2.31], 0.7);
  const neonLight = new THREE.PointLight('#ed5bca', 2.5, 3.4, 2);
  neonLight.position.set(roomBolt[0], roomBolt[1] - .13, roomBolt[2] + .25);
  neonLight.userData.animate = (t) => { neonLight.intensity = 2.35 + Math.sin(t * .51) * .14; };
  scene.add(neonLight);
  const tube = lightning.map(([x, y]) => new THREE.Vector3(
    roomBolt[0] + x * roomBoltSize, roomBolt[1] + y * roomBoltSize, roomBolt[2],
  ));
  for (let i = 1; i < tube.length; i++) {
    segment(scene, '#db4df4', tube[i - 1].toArray(), tube[i].toArray(), 0.046, 0.47);
    segment(scene, '#ffb7fd', tube[i - 1].toArray(), tube[i].toArray(), 0.027, 0.82).position.z += 0.035;
  }
  for (const point of tube.slice(1)) rounded(scene, '#ffb7fd', [0.027, 0.027, 0.027], [point.x, point.y, point.z + 0.035]).material = material('#ffb7fd', 0.82);
  frame(scene, -1.73, 2.99, -2.30, 0.63, 0.72, '#ab566b', 1);
  frame(scene, -3.21, 2.21, -2.30, 0.53, 0.70, '#765096', 0);
  frame(scene, -1.54, 2.18, -2.30, 0.47, 0.63, '#8d3e66', 2);
  windowView(scene, 0.95, 2.66, -2.30, 1.97, 1.23);
  wetRoomWindow(scene, 0.95, 2.66, -2.30, 1.97, 1.23);
  const door = new THREE.Group();
  door.position.set(3.55, 1.25, 0.21);
  door.rotation.y = -Math.PI / 2;
  scene.add(door);
  box(door, '#35293e', [1.23, 2.53, 0.10], [0, 0, 0]);
  box(door, '#684b70', [1.07, 2.36, 0.08], [0, -0.025, 0.07]);
  box(door, '#785477', [0.84, 1.98, 0.025], [0, 0.05, 0.119]);
  box(door, '#c8a889', [0.14, 0.04, 0.045], [0.36, -0.17, 0.17]);
  box(scene, '#66506d', [1.46, 0.23, 2.65], [-2.86, 0.21, 0.83]);
  box(scene, '#9b7899', [1.39, 0.22, 2.53], [-2.86, 0.40, 0.83]);
  box(scene, '#755773', [1.41, 0.10, 1.54], [-2.86, 0.55, 1.31]);
  box(scene, '#c5a4bb', [0.96, 0.15, 0.53], [-2.86, 0.57, -0.13]).rotation.y = 0.04;
  softPool(scene, 0.29, 0.017, -0.80, 5.78, 2.05, '#231326b3');
  const screenSpill = softPool(scene, 0.46, 0.020, -0.15, 4.05, 2.95, '#b660ea57');
  screenSpill.userData.animate = (t) => { screenSpill.material.opacity = 0.85 + 0.12 * Math.sin(t * 1.5); };
  const workspace = desk(scene, 0.38, -1.06, 5.25, '#76515b');
  roomDeskGrain(workspace);
  for (const x of [-2.42, 2.42]) softPool(workspace, x, .018, .11, .52, 1.53, '#251526b8');
  softPool(scene, .41, .022, .21, 1.24, 1.31, '#271b32a8');
  const screenLight = new THREE.PointLight('#a9bbff', 1.4, 4.1, 2);
  screenLight.position.set(.12, 2.02, .44);
  screenLight.userData.animate = (t) => { screenLight.intensity = 1.35 + .12 * Math.sin(t * .49) + .06 * Math.sin(t * 1.9); };
  workspace.add(screenLight);
  const left = monitor(workspace, -1.62, 1.94, -0.20, 'tracker', 1.48, 0.20);
  const center = monitor(workspace, 0, 2.07, -0.29, 'workflow', 1.73, 0, 'workflow-run');
  const right = monitor(workspace, 1.65, 1.93, -0.22, 'assistant', 1.47, -0.20, 'assistant-ready');
  keyboard(workspace, 0, 1.24, 0.31, true);
  const deskMat = box(workspace, '#343049', [2.10, 0.013, 0.57], [0.18, 1.225, 0.30]);
  deskMat.rotation.y = -0.023;
  const mouse = rounded(workspace, '#5b526f', [0.071, 0.028, 0.105], [0.89, 1.257, 0.32]);
  mouse.rotation.y = 0.12;
  segment(workspace, '#c287df', [0.89, 1.282, 0.29], [0.89, 1.281, 0.36], 0.006, 0.5);
  box(workspace, '#403653', [0.36, 0.043, 0.44], [-1.12, 1.25, 0.49]).rotation.y = -0.18;
  box(workspace, '#dab9c7', [0.308, 0.026, 0.39], [-1.12, 1.27, 0.49]).rotation.y = -0.18;
  segment(workspace, '#664762', [-1.29, 1.293, 0.39], [-1.02, 1.293, 0.49], 0.012);
  box(workspace, '#2b203a', [0.20, 0.27, 0.18], [-2.37, 1.34, 0.21]);
  const speaker = rounded(workspace, '#8e6ab0', [0.044, 0.044, 0.010], [-2.37, 1.37, 0.304]);
  speaker.userData.animate = (t) => { speaker.scale.z = .010 + .004 * Math.sin(t * 7); };
  const deskGlow = softPool(workspace, .19, 1.225, .10, 4.36, 1.10, '#9baff775');
  deskGlow.userData.animate = (t) => { deskGlow.material.opacity = .76 + .12 * Math.sin(t * .72 + .65); };
  const deskAccent = softPool(workspace, 1.60, 1.227, .22, 1.94, .88, '#d37cc960');
  deskAccent.userData.animate = (t) => { deskAccent.material.opacity = .72 + .15 * Math.sin(t * .46); };
  lamp(workspace, -2.20, 1.22, -0.15);
  mug(workspace, 2.03, 1.22, 0.39, '#c795b0');
  const travelLaptop = laptop(workspace, 1.27, 1.22, 0.45, 'tailorly-early', 0.74);
  travelLaptop.rotation.y = -0.20;
  box(workspace, '#252131', [0.53, 0.73, 0.68], [2.15, 0.38, 0.18]);
  box(workspace, '#3d3050', [0.43, 0.64, 0.035], [2.15, 0.39, 0.53]);
  for (const y of [0.25, 0.53]) {
    const fan = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.015, 6, 18), material('#e193ff', 0.75));
    fan.position.set(2.15, y, 0.56);
    workspace.add(fan);
    const rotor = new THREE.Group();
    rotor.position.set(2.15, y, 0.559);
    workspace.add(rotor);
    rounded(rotor, '#9f75cb', [0.022, 0.022, 0.01], [0, 0, 0]);
    for (let blade = 0; blade < 4; blade++) {
      const angle = blade * Math.PI / 2;
      const fin = box(rotor, '#725b9e', [0.038, 0.063, 0.012], [Math.cos(angle) * 0.045, Math.sin(angle) * 0.045, 0]);
      fin.rotation.z = angle - 0.46;
    }
    rotor.userData.animate = (t) => { rotor.rotation.z = t * (7 + y * 5); };
  }
  return {
    ...seated(scene, 0.38, 0.08), focus: [[-1.24, 1.94, -1.20], [0.38, 2.07, -1.28], [2.03, 1.93, -1.19]],
    monitors: [left, center, right],
    travelLaptop,
    updateFocus(focus) {
      center.userData.setFocus(focus === 'center');
      right.userData.setFocus(focus === 'right');
    },
  };
}

function events(scene) {
  floorSet(scene, palettes.events, { left: true });
  box(scene, '#825943', [7.27, 0.72, 0.09], [0, 0.37, -2.30]);
  for (let i = 0; i < 12; i++) box(scene, '#674237', [0.035, 0.66, 0.022], [-3.45 + i * 0.63, 0.37, -2.25]);
  surface(scene, [2.86, 0.68], [-0.05, 2.71, -2.32], (ctx, w, h) => {
    ctx.fillStyle = '#603f36';
    ctx.fillRect(0, 0, w, h);
    label(ctx, 'Dublin AI meetups', 37, 111, 49, '#fee1bc', 700);
  }, 512, 164);
  const table = desk(scene, -1.02, -0.91, 2.80, '#8b6447');
  const travelLaptop = laptop(table, -0.34, 1.22, 0.14, 'workflow-run', 1.35);
  mug(table, 0.64, 1.22, -0.04);
  softPool(scene, -0.95, 0.016, -0.68, 3.4, 2.4, '#24171c96');
  softPool(scene, 1.28, 0.018, 0.43, 3.39, 2.7, '#ffca914c');
  const meetupLight = new THREE.PointLight('#ffb77c', 8.4, 7, 2);
  meetupLight.position.set(0.55, 3.25, 0.3);
  scene.add(meetupLight);
  const notes = box(table, '#d9be92', [0.31, 0.022, 0.44], [-0.96, 1.231, 0.19]);
  notes.rotation.y = -0.19;
  segment(table, '#342e41', [-0.82, 1.249, 0.05], [-0.92, 1.249, 0.27], 0.011);
  standing(scene, 0.14, -0.22, '#413349', 1.12, 'present').rotation.y = 0.34;
  standing(scene, 0.53, 0.47, '#61736e', 1.05).rotation.y = -0.55;
  standing(scene, 1.63, -0.36, '#844e57', 1.10).rotation.y = -0.88;
  standing(scene, 2.38, 0.89, '#5e6a81').rotation.y = -1.01;
  frame(scene, -2.79, 2.52, -2.29, 0.67, 0.80, '#a66253', 0);
  frame(scene, 2.69, 2.52, -2.29, 0.67, 0.80, '#926745', 1);
  return { travelLaptop, focus: [[-1.33, 1.57, -0.91]] };
}

function google(scene) {
  floorSet(scene, palettes.google, { left: true, boards: false });
  for (let row = 0; row < 2; row++) {
    for (let index = 0; index < 11; index++) {
      const x = -3.4 + index * .62;
      box(scene, index % 3 === 0 ? '#6c493b' : '#775244', [.59, .65, .035], [x, .62 + row * .7, -2.302]);
    }
  }
  box(scene, '#815a52', [6.50, 0.17, 1.86], [0, 0.08, -1.34]);
  const stageLight = softPool(scene, 1.43, 0.173, -1.03, 2.68, 1.79, '#ffce9f85');
  stageLight.userData.animate = (t) => { stageLight.material.opacity = 0.84 + 0.09 * Math.sin(t * 0.86); };
  box(scene, '#b48a69', [6.45, 0.031, 0.016], [0, 0.128, -0.403], 0.31);
  for (let i = 0; i < 9; i++) box(scene, i % 3 === 0 ? '#bc805a' : '#a16852', [0.055, 3.12, 0.045], [2.13 + i * 0.145, 1.70, -2.31]);
  box(scene, '#22242b', [3.70, 1.78, 0.10], [-0.55, 2.27, -2.24]);
  surface(scene, [3.55, 1.63], [-0.55, 2.27, -2.182], display('workflow-run'));
  const slideActivity = box(scene, '#adeac8', [0.055, 0.018, 0.009], [-1.91, 1.63, -2.165], .62);
  slideActivity.userData.animate = (t) => {
    slideActivity.position.x = -1.91 + .68 * (1 + Math.sin(t * 0.8));
    slideActivity.scale.x = 0.051 + 0.035 * (1 + Math.sin(t * 2.5));
  };
  const avatar = standing(scene, 1.51, -1.13, '#3d344c', 1.27, 'present');
  avatar.position.y = 0.17;
  avatar.rotation.y = -0.15;
  const lectern = desk(scene, 2.49, -1.45, 1.02, '#784c4f');
  const travelLaptop = laptop(lectern, -0.07, 1.22, 0.05, 'workflow-run', 0.94);
  for (let row = 0; row < 2; row++) {
    const z = 0.48 + row * 0.96;
    box(scene, row ? '#5d4a5a' : '#503e50', [6.46, 0.11 + row * 0.12, 0.81], [0, (0.11 + row * 0.12) / 2, z]);
    for (let i = 0; i < 5; i++) {
      const x = -2.32 + i * 1.15;
      const color = ['#8a7062', '#65718c', '#775d85'][i % 3];
      const upholstery = ['#b68b46', '#a75b63', '#5a8791', '#8466a0', '#9e7348'][(i + row * 2) % 5];
      box(scene, upholstery, [0.53, 0.13, 0.48], [x, 0.35 + row * 0.12, z]);
      box(scene, upholstery, [0.54, 0.33, 0.14], [x, 0.52 + row * 0.12, z + 0.21]);
      if ((row + i) % 4 !== 0) {
        const audience = new THREE.Group();
        audience.position.set(x, 0.67 + row * 0.12, z - 0.04);
        audience.rotation.y = Math.PI + 0.10 * (i - 2);
        scene.add(audience);
        rounded(audience, color, [0.21, 0.23, 0.14], [0, 0, 0]);
        const visitor = head(audience, 0.29, 0, false, ['#bc8569', '#8e5c4d', '#ce976e'][i % 3]);
        visitor.scale.setScalar(0.71);
        const asksQuestion = row === 1 && i === 2;
        const listenerArm = asksQuestion ? arm(audience, color, [-0.17, 0.05, 0], 0.046, '#ce976e') : null;
        audience.userData.animate = (t) => {
          visitor.rotation.y = 0.19 * Math.sin(t * 0.8 + i);
          const nod = Math.max(0, Math.sin(t * 1.9 + i * row)) ** 5;
          visitor.rotation.x = 0.035 * Math.cos(t * 1.35 + i) + .11 * nod;
          if (listenerArm) {
            const wave = Math.max(0, Math.sin(t * 0.78 + 0.5)) ** 2;
            listenerArm.pose(-0.26, -0.11 + 0.24 * wave, 0.045, -0.25, -0.11 + 0.48 * wave, 0.19, -0.14);
          }
        };
      }
    }
  }
  googleWallLogo(scene, [1.85, 2.95, -2.23]);
  const frontWall = new THREE.Group();
  frontWall.position.z = 2.36;
  scene.add(frontWall);
  box(frontWall, '#523e57', [7.5, 3.15, 0.10], [0, 1.58, 0]);
  googleWallLogo(frontWall, [0.30, 2.12, -0.065], Math.PI);
  frontWall.visible = false;
  const photoLight = new THREE.PointLight('#9ac8ff', 0, 3.5, 2);
  photoLight.position.set(.45, 2.35, -1.4);
  scene.add(photoLight);
  return { avatar, frontWall, travelLaptop, photoLight, focus: [[-0.55, 2.27, -2.12]] };
}

function googleWallLogo(parent, position, rotation = 0) {
  const sign = new THREE.Group();
  sign.position.set(...position);
  sign.rotation.y = rotation;
  parent.add(sign);
  box(sign, '#fff9e9', [1.45, 0.56, 0.026], [0, 0, 0]);
  const texture = new THREE.TextureLoader().load(googleLogo);
  texture.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.23, 0.416), new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false,
  }));
  logo.position.z = 0.014;
  sign.add(logo);
}

function office(scene, id) {
  if (id === 'now') return deskBookend(scene, true);

  const p = palettes[id];
  floorSet(scene, p, { left: id !== 'tailorly' });
  windowView(scene, 1.91, 2.43, -2.30, 2.39, 1.56, id !== 'planet');
  const workspace = desk(scene, -0.28, -1.05, 4.98, id === 'planet' ? '#607184' : '#74644e');
  const screen = monitor(workspace, -0.49, 2.05, -0.23, id, 1.90, 0.06,
    id === 'tailorly' ? 'tailorly-free' : undefined);
  const arrivalScreen = id === 'tailorly'
    ? surface(screen, [1.90, 1.90 * .58], [0, 0, 0.059], display('planet'), 512, 288, true)
    : null;
  keyboard(workspace, -0.49, 1.24, 0.34);
  laptop(workspace, 1.45, 1.22, 0.28, id === 'planet' ? 'planet' : 'tailorly-early', 0.92).rotation.y = -0.22;
  lamp(workspace, -2.00, 1.22, -0.17, id !== 'planet');
  mug(workspace, 1.89, 1.22, 0.35);
  const planet = id === 'planet';
  softPool(scene, -0.3, 0.017, -0.52, 5.4, 2.4, '#17212b8c');
  softPool(workspace, -0.45, 1.222, -0.04, 2.87, 0.92, planet ? '#a8d8ff64' : '#cde79460');
  const deskLight = new THREE.PointLight(planet ? '#a8d8ff' : '#cde794', 2.8, 2.85, 2);
  deskLight.position.set(-0.42, 1.92, 0.21);
  workspace.add(deskLight);
  deskLight.userData.animate = (t) => {
    deskLight.intensity = 2.8 + Math.sin(t * 1.3) * 0.24;
  };
  const journal = box(workspace, planet ? '#37445d' : '#535949', [0.37, 0.052, 0.49], [0.77, 1.25, 0.38]);
  journal.rotation.y = 0.14;
  box(workspace, '#d2c8aa', [0.30, 0.018, 0.47], [0.78, 1.25, 0.38]).rotation.y = 0.14;
  frame(scene, -2.43, 2.67, -2.30, 0.76, 0.85, p.wall, 1);
  return {
    ...seated(scene, -0.77, 0.07, '#484252', -0.78), focus: [[-0.77, 2.05, -1.20]],
    screen: screen.userData.screen,
    updateFocus(focus, progress) {
      screen.userData.setFocus?.(focus === 'present');
      if (arrivalScreen) {
        const arrival = focus ? 0 : 1 - THREE.MathUtils.smoothstep(progress, .04, .19);
        arrivalScreen.visible = arrival > 0;
        arrivalScreen.material.opacity = arrival;
      }
    },
  };
}

function hobbies(scene) {
  const sets = [
    { x: -2.60, wall: '#db745c', floor: '#ad5049', trim: '#6b3b46', label: 'Gym', color: '#303a59', activity: 'gym' },
    { x: 0, wall: '#d69e59', floor: '#95594f', trim: '#664759', label: 'Guitar', color: '#476583', activity: 'guitar' },
    { x: 2.60, wall: '#855ba6', floor: '#573b7d', trim: '#46315c', label: 'Dance', color: '#ec818b', activity: 'dance' },
  ];
  for (const set of sets) {
    const { x } = set;
    box(scene, set.trim, [2.42, 0.26, 2.75], [x, -0.17, 0]);
    box(scene, set.floor, [2.39, 0.08, 2.72], [x, 0, 0]);
    box(scene, set.wall, [2.40, 2.67, 0.13], [x, 1.31, -1.35]);
    box(scene, set.trim, [2.38, 0.11, 0.062], [x, 0.093, -1.25]);
    surface(scene, [2.12, 0.34], [x, 2.28, -1.276], (ctx, w, h) => {
      ctx.fillStyle = set.trim;
      ctx.fillRect(0, 0, w, h);
      label(ctx, set.label, 13, 47, 36, '#fff6d6', 700);
    }, 380, 64);
    softPool(scene, x, 0.045, -0.1, 1.84, 1.73, '#281e3ab3');
    const person = standing(scene, x, 0.03, set.color, 1.08, set.activity);
    person.rotation.y = set.x === 0 ? -0.09 : x * -0.065;
    const body = person.userData.body;
    if (set.activity === 'gym') {
      const props = [-1, 1].map((side) => {
        const weight = new THREE.Group();
        body.add(weight);
        segment(weight, '#c9c0bd', [-0.11, 0, 0], [0.11, 0, 0], 0.024);
        for (const end of [-1, 1]) {
          const disc = column(weight, '#354054', [0.066, 0.055, 0.066], [end * 0.10, 0, 0]);
          disc.rotation.z = Math.PI / 2;
        }
        return [weight, side];
      });
      body.userData.animate = (t) => {
        for (const [weight, side] of props) {
          weight.position.set(side * 0.35, 1.1 + 0.11 * Math.sin((t + x * 1.9 + 0.03 * 0.36) * 1.8), 0.24);
        }
      };
      box(scene, '#34485b', [0.95, 0.11, 0.35], [x, 0.46, -0.72]);
      for (const side of [-1, 1]) box(scene, '#41354a', [0.07, 0.46, 0.26], [x + side * 0.37, 0.23, -0.72]);
      const mat = box(scene, '#433b52', [0.74, 0.018, 1.23], [x + .63, 0.049, .48]);
      mat.rotation.y = -.11;
      for (const end of [-1, 1]) box(scene, '#805c65', [.68, .004, .024], [x + .63 + end * -.06, .060, .48 + end * .53]);
    } else if (set.activity === 'guitar') {
      rounded(body, '#c2684b', [0.16, 0.13, 0.052], [-0.14, 0.93, 0.25]);
      rounded(body, '#da8b5a', [0.13, 0.115, 0.050], [-0.015, 0.976, 0.25]);
      segment(body, '#85505a', [-0.06, 0.966, 0.268], [0.38, 1.133, 0.26], 0.038);
      rounded(body, '#402f43', [0.051, 0.046, 0.014], [-0.049, 0.971, 0.30]);
      for (let i = 0; i < 4; i++) {
        segment(body, '#e9cb8d', [-0.17, 0.92 + i * 0.008, 0.306], [0.40, 1.116 + i * 0.008, 0.277], 0.002);
      }
      box(scene, '#61424f', [0.40, 0.45, 0.24], [x - 0.73, 0.25, -0.55]);
      box(scene, '#d7a984', [0.34, 0.27, 0.017], [x - 0.73, 0.24, -0.42]);
      lamp(scene, x + .76, .048, -.86, true);
      softPool(scene, x + .67, .048, -.79, 1.04, 1.22, '#ffba7e65');
      frame(scene, x - .62, 1.57, -1.277, .46, .57, '#a55e4e', 1);
    } else {
      for (let index = -2; index <= 2; index++) {
        box(scene, '#a48ab3', [0.012, 0.003, 1.96], [x + index * .34, .042, .16]);
      }
      for (const side of [-1, 1]) {
        const bar = box(scene, side === -1 ? '#ffbb91' : '#80ecfb', [0.034, 1.30, 0.045], [x + side * 0.78, 1.13, -1.243], 0.55);
        bar.rotation.z = side * -0.18;
      }
      const spot = softPool(scene, x + 0.2, 0.047, 0.41, 1.57, 1.66, '#f196ff94');
      spot.userData.animate = (t) => {
        spot.position.x = x + Math.sin(t * 1.7) * 0.28;
        spot.material.opacity = 0.76 + 0.24 * Math.sin(t * 2.1);
      };
    }
  }
  return {};
}

const builders = { opening, dublin, serving, room, events, google, planet: office, tailorly: office, now: office };
const deskView = [3.35, 4.30, 9.84];
const view = {
  hobbies: [0.4, 3.2, 9.85],
  opening: deskView, dublin: [3.25, 4.13, 10.05], serving: [3.1, 4.24, 9.7], room: [-3.15, 4.02, 10.02],
  events: [3.7, 4.37, 10.0], google: [3.45, 4.21, 10.30], planet: [3.00, 4.10, 9.93],
  tailorly: [-3.35, 4.30, 9.85], now: deskView,
};

const compactStageMedia = '(max-width: 820px), (max-width: 960px) and (max-height: 520px)';

function setCorners(halfWidth, halfDepth, wallHeight) {
  const bounds = [];
  for (const x of [-halfWidth, halfWidth]) {
    bounds.push(
      new THREE.Vector3(x, -0.39, -halfDepth),
      new THREE.Vector3(x, -0.39, halfDepth),
      new THREE.Vector3(x, wallHeight, -halfDepth),
    );
  }
  return bounds;
}

const hobbyCorners = setCorners(3.81, 1.39, 2.65);
const deskInterior = { target: [0.25, 1.72, -1.25], size: [5.65, 2.65], angle: [.12, .18] };
const interiorViews = {
  opening: { ...deskInterior, target: [0.25, 2.18, -1.25] },
  dublin: { target: [0.05, 1.7, -1.22], size: [5.6, 2.65], angle: [.12, .17] },
  serving: { target: [-.43, 1.42, .13], size: [6.35, 2.65], angle: [.06, .12] },
  room: { target: [0.08, 1.96, -1.25], size: [6.15, 2.65], angle: [-.045, .065] },
  events: { target: [0.35, 1.62, -.65], size: [5.6, 2.65], angle: [.10, .14] },
  google: { target: [0.08, 1.81, -1.32], size: [6.4, 2.8], angle: [.05, .12] },
  planet: { target: [0.03, 1.73, -1.12], size: [5.6, 2.65], angle: [.10, .17] },
  tailorly: { target: [0.08, 1.72, -1.15], size: [5.65, 2.65], angle: [-.1, .16] },
  now: deskInterior,
};

builders.hobbies = hobbies;

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 40);
  const compactStage = window.matchMedia(compactStageMedia);
  const scenes = new Map();
  let last;
  let aspect = 1;
  let current = null;
  let progress = 0;
  let focus = null;
  let frame = 0;
  let disposed = false;
  let active = true;
  let lastFrameTime = 0;
  let lastCameraTime = 0;
  let exteriorStarted = 0;
  const position = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const wantedPosition = new THREE.Vector3();
  const wantedAim = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const wantedUp = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const planeFocus = new THREE.Vector3();
  const screenNormal = new THREE.Vector3();
  const screenRotation = new THREE.Quaternion();
  const widePosition = new THREE.Vector3();
  const wideAim = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const right = new THREE.Vector3();
  const localUp = new THREE.Vector3();
  const composition = new THREE.Vector2();
  const wantedComposition = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let displayedId;
  let displayedShot;
  let pendingResize = true;
  let pixelWidth = 0;
  let pixelHeight = 0;
  let fullWidth = 1;
  let fullHeight = 1;
  let viewOffsetX;
  let viewOffsetY;
  let lastCompactId;
  let lastCompactProgress;
  let lastCompactAspect;

  function getScene(id) {
    if (scenes.has(id)) return scenes.get(id);
    const scene = new THREE.Scene();
    const p = palettes[id];
    scene.add(new THREE.HemisphereLight('#fff5eb', '#766581', 2.0));
    const main = new THREE.DirectionalLight(p.light, 2.05);
    main.position.set(id === 'room' ? -2 : 3.2, 5.6, 4.7);
    scene.add(main);
    const fill = new THREE.DirectionalLight(id === 'room' ? '#9f78f4' : '#aab5e6', 0.88);
    fill.position.set(-5, 1.8, 0.9);
    scene.add(fill);
    const data = builders[id](scene, id);
    const record = { scene, ...data };
    scenes.set(id, record);
    if (scenes.size > 3) {
      const oldest = scenes.keys().next().value;
      release(scenes.get(oldest).scene);
      scenes.delete(oldest);
    }
    return record;
  }

  function release(scene) {
    const releasedMaps = new Set();
    scene.traverse((object) => {
      if (!object.isMesh) return;
      if (object.geometry !== boxGeometry && object.geometry !== sphereGeometry && object.geometry !== cylinderGeometry) object.geometry.dispose();
      if (object.material.map && !releasedMaps.has(object.material.map)) {
        releasedMaps.add(object.material.map);
        object.material.map.dispose();
        object.material.dispose();
      }
    });
  }

  function resize() {
    pendingResize = true;
    if (active && current && !frame && !disposed) frame = requestAnimationFrame(draw);
  }

  function frameCompactSet(id) {
    if (id === lastCompactId && progress === lastCompactProgress && aspect === lastCompactAspect) return;
    lastCompactId = id;
    lastCompactProgress = progress;
    lastCompactAspect = aspect;
    const interior = interiorViews[id];
    const slopeY = Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5);
    const slopeX = slopeY * aspect;
    if (interior) {
      wideAim.set(...interior.target);
      const [width, height] = interior.size;
      const [yaw, pitch] = interior.angle;
      const distance = Math.max(width / (2 * slopeX), height / (2 * slopeY));
      widePosition.copy(wideAim);
      widePosition.x += distance * yaw;
      widePosition.y += distance * pitch;
      widePosition.z += distance;
      return;
    }
    const bounds = hobbyCorners;
    const panoramic = THREE.MathUtils.smoothstep(aspect, 1.75, 4.50);
    const margin = 0.90;
    wideAim.set(0, 1.20, -0.12);
    axis.copy(wantedPosition).sub(wideAim);
    axis.x *= 0.79 - 0.39 * panoramic;
    axis.y *= 1 - 0.42 * panoramic;
    axis.normalize();
    right.set(axis.z, 0, -axis.x).normalize();
    localUp.crossVectors(axis, right);
    const projectCorner = (vertex) => {
      corner.copy(vertex);
      corner.y = THREE.MathUtils.lerp(corner.y, THREE.MathUtils.clamp(corner.y, 0.66, 3.12), panoramic);
      corner.sub(wideAim);
    };

    let distance = 0;
    let left = 0;
    let rightEdge = 0;
    let bottom = 0;
    let top = 0;
    for (let pass = 0; pass < 2; pass++) {
      distance = 0;
      for (const vertex of bounds) {
        projectCorner(vertex);
        const x = Math.abs(corner.dot(right)) / slopeX;
        const y = Math.abs(corner.dot(localUp)) / slopeY;
        distance = Math.max(distance, corner.dot(axis) + Math.max(x, y) / margin);
      }
      left = Infinity;
      rightEdge = -Infinity;
      bottom = Infinity;
      top = -Infinity;
      for (const vertex of bounds) {
        projectCorner(vertex);
        const depth = distance - corner.dot(axis);
        const x = corner.dot(right) / depth;
        const y = corner.dot(localUp) / depth;
        left = Math.min(left, x);
        rightEdge = Math.max(rightEdge, x);
        bottom = Math.min(bottom, y);
        top = Math.max(top, y);
      }
      if (pass === 0) {
        wideAim.addScaledVector(right, (left + rightEdge) * distance * 0.42);
        wideAim.addScaledVector(localUp, (bottom + top) * distance * 0.42);
      }
    }
    widePosition.copy(wideAim).addScaledVector(axis, distance);
  }

  function matchScreen(screen, amount, width, height, scale = 1) {
    if (amount === 0) return;
    screen.getWorldPosition(point);
    screen.getWorldQuaternion(screenRotation);
    wantedAim.lerp(point, amount);
    const frameHeight = Math.min(height, width / aspect);
    const distance = (frameHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))) * scale * 0.91;
    screenNormal.set(0, 0, 1).applyQuaternion(screenRotation);
    wantedPosition.lerp(point.addScaledVector(screenNormal, distance), amount);
  }

  function matchLaptop(laptop, amount) {
    matchScreen(laptop.userData.screen, amount, .69, .389, laptop.scale.x);
  }

  function draw(timestamp) {
    frame = 0;
    if (disposed || !active || !current) return;
    const frameInterval = compactStage.matches ? 1000 / 36 : 1000 / 60;
    if (timestamp - lastFrameTime + 0.6 < frameInterval) {
      frame = requestAnimationFrame(draw);
      return;
    }
    lastFrameTime = timestamp;
    if (pendingResize) {
      pendingResize = false;
      const width = Math.max(canvas.clientWidth, 1);
      const height = Math.max(canvas.clientHeight, 1);
      if (width !== fullWidth || height !== fullHeight) {
        viewOffsetX = undefined;
        viewOffsetY = undefined;
      }
      fullWidth = width;
      fullHeight = height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.35, Math.sqrt(1_100_000 / (width * height)));
      const nextWidth = Math.max(1, Math.round(width * ratio));
      const nextHeight = Math.max(1, Math.round(height * ratio));
      if (nextWidth !== pixelWidth || nextHeight !== pixelHeight || aspect !== width / height) {
        renderer.setSize(nextWidth, nextHeight, false);
        pixelWidth = nextWidth;
        pixelHeight = nextHeight;
        aspect = width / height;
        camera.aspect = aspect;
        camera.fov = THREE.MathUtils.clamp(39 * (1.30 / Math.min(1.30, aspect)), 39, 70);
        camera.updateProjectionMatrix();
      }
    }
    const id = current;
    const sceneChanged = id !== displayedId;
    if (sceneChanged) last = getScene(id);
    last.scene.userData.setInterior?.(compactStage.matches);
    last.stages?.[1]?.userData.setInterior?.(compactStage.matches);
    const t = THREE.MathUtils.smoothstep(progress, 0, 1);
    const eye = view[id];
    const fit = 1 + Math.max(0, 1.05 - aspect) * 0.75;
    let wide = 1;
    let screenMatch = 0;
    let boltMatch = 0;
    wantedUp.set(0, 1, 0);
    wantedPosition.set(eye[0] * (1 - 0.24 * t), eye[1] - 0.32 * t, eye[2] - 1.09 * t);
    wantedPosition.z *= fit;
    wantedAim.set(0, 1.44 + 0.06 * t, -0.10);
    if (compactStage.matches) {
      frameCompactSet(id);
      wantedPosition.copy(widePosition);
      wantedAim.copy(wideAim);
    } else {
      lastCompactId = undefined;
      widePosition.set(eye[0], eye[1], eye[2] * fit);
      wideAim.set(0, 1.44, -0.1);
    }
    let shot = 0;
    if (last.stages) {
      shot = progress < campusStart ? 0 : 1;
      last.stages.forEach((set, index) => { set.visible = index === shot; });
      if (shot === 0) {
        if (sceneChanged || displayedShot !== shot) exteriorStarted = timestamp;
        const { plane, portrait, passenger } = last.stages[0].userData;
        const reveal = THREE.MathUtils.smoothstep(progress, 0.01, 0.16);
        const track = THREE.MathUtils.smoothstep(progress, 0.19, campusStart - 0.02);
        const flightTime = (timestamp - exteriorStarted) / 1000;
        const motion = (0.94 * (1 - Math.exp(-flightTime / 1.7)) + 0.18 * Math.sin(flightTime * 1.17)) * (1 - 0.9 * track);
        plane.position.set(
          THREE.MathUtils.lerp(aspect < 1 ? -0.90 : -3.20, 0, reveal) + motion,
          -0.055 + 0.055 * reveal + 0.055 * Math.sin(flightTime * 1.30) * (1 - track),
          0,
        );
        plane.rotation.x = 0.030 * Math.sin(flightTime * 1.10) * (1 - track);
        plane.rotation.z = (-0.025 + 0.022 * Math.sin(flightTime * 1.35)) * (1 - track);
        plane.updateMatrixWorld(true);
        passenger.getWorldPosition(planeFocus);
        portrait.rotation.y = 0.20 + 0.12 * Math.sin(timestamp * 0.0013);
        wantedPosition.set(3.20, 5.62, (14.5 - 2.3 * reveal) * fit);
        const windowDistance = 0.66 + Math.min(0.04, Math.max(0, 1 - aspect) * 0.08);
        wantedPosition.lerp(point.set(planeFocus.x - 0.035, planeFocus.y + 0.016, planeFocus.z + windowDistance), track);
        wantedAim.set(0.10 + plane.position.x * 0.30, 2.03, 0.25).lerp(planeFocus, track);
        wide = (0.50 + reveal * 0.50) * (1 - track);
      } else {
        const pull = THREE.MathUtils.smoothstep(progress, campusStart, 0.81);
        wantedPosition.set(0.20, 2.28, -1.21).lerp(widePosition, pull);
        wantedAim.set(0.20, 2.28, -2.24).lerp(wideAim, pull);
        wide = pull;
      }
    }
    last.updateFocus?.(focus, progress);
    const coffeeDistance = compactStage.matches ? 0.42 * Math.max(1, Math.min(1.45, 1.28 / aspect)) : 0.42;
    if (id === 'serving') {
      const push = THREE.MathUtils.smoothstep(progress, 0.62, 0.96);
      boltMatch = push;
      const coffee = last.coffee;
      wantedPosition.lerp(point.set(coffee[0], coffee[1] + coffeeDistance, coffee[2]), push);
      wantedAim.lerp(point.set(...coffee), push);
      wantedUp.set(0, 1 - push, -push).normalize();
      wide = 1 - push;
    } else if (id === 'room' && last.travelLaptop) {
      const reveal = THREE.MathUtils.smoothstep(progress, 0.02, 0.29);
      boltMatch = 1 - reveal;
      wantedPosition.lerp(point.set(roomBolt[0], roomBolt[1], roomBolt[2] + 0.035 + coffeeDistance * roomBoltSize / foamBoltSize), 1 - reveal);
      wantedAim.lerp(point.set(...roomBolt), 1 - reveal);
      const close = focus === 'depart' ? 1 : !focus ? THREE.MathUtils.smoothstep(progress, 0.81, 1) : 0;
      last.travelLaptop.userData.setLid(close);
      wantedPosition.lerp(point.set(1.59, 2.14, 1.14), close);
      wantedAim.lerp(point.set(1.65, 1.27, -0.57), close);
      wide = reveal * (1 - close);
    } else if (id === 'events') {
      const open = THREE.MathUtils.smoothstep(progress, 0.02, 0.22);
      screenMatch = focus === 'handoff' ? 1 : THREE.MathUtils.smoothstep(progress, 0.72, 0.98);
      last.travelLaptop.userData.setLid((1 - open) * (1 - screenMatch));
      wantedPosition.lerp(point.set(-1.45, 2.51, 1.68), 1 - open);
      wantedAim.lerp(point.set(-1.36, 1.25, -0.78), 1 - open);
      matchLaptop(last.travelLaptop, screenMatch);
      wide = open * (1 - screenMatch);
    } else if (id === 'google' && !focus) {
      screenMatch = 1 - THREE.MathUtils.smoothstep(progress, 0.02, 0.24);
      matchLaptop(last.travelLaptop, screenMatch);
      wide = 1 - screenMatch;
    }
    if (focus && focus !== 'depart' && focus !== 'handoff' && last.focus) {
      const index = ['left', 'center', 'right'].indexOf(focus);
      const target = last.focus[index] ?? last.focus[0];
      wantedAim.set(...target);
      wantedPosition.set(target[0] * 0.93, target[1] + 0.18, id === 'room' ? 1.28 : 1.30);
      wide = 0;
      if (id === 'google') {
        wantedPosition.set(1.45, 2.14, -1.23);
        wantedAim.set(0.23, 1.45, 2.20);
      }
    } else if (id === 'opening') {
      const pan = THREE.MathUtils.smoothstep(progress, 0.49, 0.72);
      const push = THREE.MathUtils.smoothstep(progress, 0.66, 0.99);
      last.departure.userData.animate(timestamp / 1000, progress);
      const x = 2.20 + (last.departure.userData.planeX - 0.5) * 1.46 * push;
      const y = 2.57 + (0.5 - last.departure.userData.planeY) * 1.44 * push;
      wantedAim.lerp(point.set(x, y, -2.235), pan);
      wantedPosition.lerp(point.set(x, y, -1.37), push);
      wide = 1 - pan;
    } else if (id === 'google' && progress > 0.79) {
      const push = THREE.MathUtils.smoothstep(progress, 0.79, 1);
      wantedPosition.lerp(point.set(-0.55, 2.26, -0.38), push);
      wantedAim.lerp(point.set(-0.55, 2.27, -2.12), push);
      wide = 1 - push;
    } else if (id === 'planet' && progress < 0.23) {
      const pull = 1 - THREE.MathUtils.smoothstep(progress, 0, 0.23);
      wantedPosition.lerp(point.set(-0.76, 2.05, -0.53), pull);
      wantedAim.lerp(point.set(-0.77, 2.05, -1.22), pull);
      wide = 1 - pull;
    }
    if (id === 'google') {
      const [approach, , hold, leave, end] = googlePhotoBeat;
      const pose = focus ? 0 : THREE.MathUtils.smoothstep(progress, approach, hold) *
        (1 - THREE.MathUtils.smoothstep(progress, leave, end));
      last.avatar.userData.photoPose = pose;
      last.photoLight.intensity = 4.2 * pose;
      wantedPosition.lerp(point.set(.74, 1.87, compactStage.matches ? 3.75 : 4.15), pose);
      wantedAim.lerp(point.set(.61, 1.53, -1.48), pose);
      if (compactStage.matches) wide *= 1 - pose;
    }
    if (!focus) {
      if (id === 'planet') {
        screenMatch = THREE.MathUtils.smoothstep(progress, .73, .98);
      } else if (id === 'tailorly') {
        const arrival = 1 - THREE.MathUtils.smoothstep(progress, .02, .26);
        const departure = THREE.MathUtils.smoothstep(progress, .76, .98);
        screenMatch = Math.max(arrival, departure);
      } else if (id === 'hobbies') {
        const arrival = 1 - THREE.MathUtils.smoothstep(progress, .02, .26);
        const departure = THREE.MathUtils.smoothstep(progress, .76, .98);
        const amount = Math.max(arrival, departure);
        wantedPosition.lerp(point.set(-2.45 * arrival + 2.45 * departure, 1.7, 2.75), amount);
        wantedAim.lerp(point.set(-2.6 * arrival + 2.6 * departure, 1.30, -.7), amount);
      } else if (id === 'now') {
        screenMatch = 1 - THREE.MathUtils.smoothstep(progress, .01, .24);
      }
      if (last.screen && screenMatch > 0) {
        matchScreen(last.screen, screenMatch, 1.90, 1.90 * .58);
        wide *= 1 - screenMatch;
      }
    }
    const horizontal = compactStage.matches ? 0 : Math.min(0.18, Math.max(0, (aspect - 0.88) * 0.18));
    const presenting = id === 'google' && focus === 'present';
    const offset = id === 'hobbies' ? 0 : -horizontal * (presenting ? 0.80 : wide);
    wantedComposition.set(offset, compactStage.matches ? 0 : 0.020 * wide);
    const elapsed = Math.min(Math.max(timestamp - lastCameraTime, 1), 80);
    lastCameraTime = timestamp;
    const lockFraming = screenMatch === 1 && focus !== 'handoff' || compactStage.matches && boltMatch === 1 && !focus;
    const shotChanged = sceneChanged || displayedShot !== shot;
    if (shotChanged) renderer.setClearColor(0x78a8cb, id === 'dublin' && shot === 0 ? 1 : 0);
    if (shotChanged || lockFraming) {
      displayedId = id;
      displayedShot = shot;
      position.copy(wantedPosition);
      aim.copy(wantedAim);
      up.copy(wantedUp);
      composition.copy(wantedComposition);
    } else {
      const cameraTime = screenMatch > 0 || compactStage.matches && boltMatch >= 0.75 ? 108 : 190;
      const ease = 1 - Math.exp(-elapsed / cameraTime);
      position.lerp(wantedPosition, ease);
      aim.lerp(wantedAim, ease);
      up.lerp(wantedUp, ease).normalize();
      composition.lerp(wantedComposition, ease);
    }
    const offsetX = Math.round(composition.x * fullWidth);
    const offsetY = Math.round(composition.y * fullHeight);
    if (offsetX !== viewOffsetX || offsetY !== viewOffsetY) {
      camera.setViewOffset(fullWidth, fullHeight, offsetX, offsetY, fullWidth, fullHeight);
      viewOffsetX = offsetX;
      viewOffsetY = offsetY;
    }
    camera.up.copy(up);
    camera.position.copy(position);
    camera.lookAt(aim);
    if (last.avatar) last.avatar.visible = !(focus && (id === 'room' || id === 'google') && position.z < 2.3);
    if (last.frontWall) last.frontWall.visible = Boolean(focus && position.z < -0.6);
    last.scene.traverseVisible((object) => object.userData.animate?.(timestamp / 1000, progress));
    renderer.render(last.scene, camera);
    frame = requestAnimationFrame(draw);
  }

  return {
    render(id, value = 0, selection = null) {
      if (disposed) return;
      const nextId = Object.hasOwn(builders, id) ? id : 'opening';
      const nextProgress = THREE.MathUtils.clamp(value, 0, 1);
      if (current === nextId && Math.abs(progress - nextProgress) < 0.0008 && focus === selection && !pendingResize) return;
      current = nextId;
      progress = nextProgress;
      focus = selection;
      if (active && !frame) frame = requestAnimationFrame(draw);
    },
    pickMonitor(clientX, clientY) {
      const picksPortfolio = displayedId === 'now' && last?.screen;
      const picksRoom = displayedId === 'room' && last?.monitors;
      if (disposed || (!picksPortfolio && !picksRoom)) return null;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return null;
      pointer.set(((clientX - bounds.left) / bounds.width) * 2 - 1, -((clientY - bounds.top) / bounds.height) * 2 + 1);
      if (Math.abs(pointer.x) > 1 || Math.abs(pointer.y) > 1) return null;
      raycaster.setFromCamera(pointer, camera);
      if (picksPortfolio) return raycaster.intersectObject(last.screen, false).length ? 'portfolio' : null;

      const screens = last.monitors.map(({ userData }) => userData.focusedScreen?.visible ? userData.focusedScreen : userData.screen);
      const hit = raycaster.intersectObjects(screens, false)[0];
      return hit ? ['left', 'center', 'right'][screens.indexOf(hit.object)] : null;
    },
    resize,
    setActive(visible) {
      active = visible;
      if (!active && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (active && current && !frame) frame = requestAnimationFrame(draw);
    },
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      for (const record of scenes.values()) release(record.scene);
      scenes.clear();
      renderer.dispose();
    },
  };
}
