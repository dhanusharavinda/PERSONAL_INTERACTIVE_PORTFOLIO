// Butterfly wing geometry adapted from ASCII Animals by Pawan-webdeveloper (MIT).
// See media/ASCII-Animals-MIT.txt.
const TAU = Math.PI * 2;
const colors = [
  ['#597fbd', '#a6c7ff', '#e3ecff'],
  ['#7b68a8', '#c7a9f0', '#eae0ff'],
  ['#517d93', '#83cbd9', '#dcf6fa'],
];
const cell = 6;
const spriteWidth = 21 * cell;
const spriteHeight = 18 * cell;

function spriteAtlas() {
  const atlas = document.createElement('canvas');
  atlas.width = spriteWidth * 2;
  atlas.height = spriteHeight * colors.length;
  const ctx = atlas.getContext('2d');
  ctx.font = '600 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  colors.forEach((palette, color) => {
    const cy = (color + .5) * spriteHeight + cell;
    for (let y = -9; y <= 6; y++) {
      for (let x = -9; x <= 9; x++) {
        const side = Math.abs(x);
        const forward = -y;
        const wing = side - .6;
        const top = ((forward - .8 - .42 * wing) / 3.7) ** 2 + ((wing - 4.4) / 4.7) ** 2;
        const bottom = ((forward + 3.1 + .15 * wing) / 3.1) ** 2 + ((wing - 3.3) / 3.7) ** 2;
        const contour = Math.min(top, bottom);
        const seed = (side * 13 + (y + 9) * 7) % 11;
        let glyph, shade, part = 0;
        if (side === 0 && y >= -5 && y <= 5) {
          glyph = y === -5 ? 'o' : '|';
          shade = 2;
          part = 1;
        } else if (forward > 5.8 && Math.abs(side - (.45 + (forward - 5.8) * .5)) < .55) {
          glyph = forward === 9 ? 'o' : '.';
          shade = 2;
          part = 1;
        } else if (side && contour < 1) {
          shade = contour > .72 ? (seed < 2 ? 2 : 0) : 1;
          glyph = contour > .72 ? (seed < 2 ? '*' : side > 5 ? ':' : '.') : '+=xo#'[seed % 5];
        }
        if (!glyph) continue;
        ctx.fillStyle = palette[shade];
        ctx.fillText(glyph, (part + .5) * spriteWidth + x * cell, cy + y * cell);
      }
    }
  });
  return atlas;
}

const formation = [
  [.26, .13, 1.05, 0], [.56, .075, .9, 1], [.83, .14, 1, 2],
  [.115, .71, .69, 2], [.30, .86, .91, 1], [.68, .85, .72, 0], [.94, .59, .68, 1],
  [.16, .35, .58, 0], [.70, .36, .66, 2],
];

function starTile() {
  const tile = document.createElement('canvas');
  tile.width = 341;
  tile.height = 330;
  const ctx = tile.getContext('2d');
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#9ba5cf4a';
  for (let col = 0; col < 11; col++) {
    for (let row = 0; row < 11; row++) {
      const seed = (col * 61 + row * 71 + col * row * 31) % 27;
      if (seed < 12) ctx.fillText(seed < 3 ? '+' : '.', 14 + col * 31 + (seed % 5) * 2, 13 + row * 30);
    }
  }
  return tile.toDataURL();
}

export function createButterflies(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const atlas = spriteAtlas();
  canvas.style.backgroundImage = 'url(' + starTile() + ')';
  const flock = formation.map(([x, y, scale, color], i) => ({
    x, y, scale, color, phase: i * 2.17, burstX: 0, burstY: 0, vx: 0, vy: 0, lit: false,
    hoverX: 0, hoverY: 0, drawX: 0, drawY: 0,
  }));
  let width = 0, height = 0, active = false, reduced = false, frame = 0, last = 0, time = 0;
  let pointer = null;
  let ripple = null;

  function draw(dt = 0) {
    ctx.clearRect(0, 0, width, height);
    const compact = width < 760 || height < 265;
    const count = compact ? 5 : flock.length;
    const ease = 1 - Math.exp(-dt / .19);
    for (let i = 0; i < count; i++) {
      const bug = flock[i];
      const driftX = (compact ? 11 : 37) * Math.sin(time * .32 + bug.phase);
      const driftY = (compact ? 7 : 22) * Math.sin(time * .48 + bug.phase + 1);
      const baseX = bug.x * width + driftX + bug.burstX;
      const baseY = (compact && i < 3 ? .11 + (bug.y - .1) * .6 : bug.y) * height + driftY + bug.burstY;
      let awayX = 0, awayY = 0;
      if (pointer && !reduced) {
        const dx = baseX - pointer.x;
        const dy = baseY - pointer.y;
        const distance = Math.hypot(dx, dy);
        const near = Math.max(0, 1 - distance / 108);
        const pressure = near * near * (3 - 2 * near) * 20 / Math.max(distance, 9);
        awayX = dx * pressure;
        awayY = dy * pressure;
      }
      bug.hoverX += (awayX - bug.hoverX) * ease;
      bug.hoverY += (awayY - bug.hoverY) * ease;
      bug.drawX = baseX + bug.hoverX;
      bug.drawY = baseY + bug.hoverY;
      const fold = reduced ? 1 : .79 + .21 * Math.cos(time * 6.2 + bug.phase);
      const scale = bug.scale * (compact ? .66 : Math.min(1.2, 1 + width / 7000));
      const bodyWidth = spriteWidth * scale;
      const wingWidth = bodyWidth * fold;
      const sizeY = spriteHeight * scale;
      ctx.save();
      ctx.translate(bug.drawX, bug.drawY);
      ctx.rotate(.12 + .34 * Math.sin(bug.phase + time * .38) + bug.vx * .0016);
      ctx.globalAlpha = bug.lit ? 1 : compact ? .92 : .64 + bug.scale * .26;
      ctx.drawImage(atlas, 0, bug.color * spriteHeight, spriteWidth, spriteHeight,
        -wingWidth * .5, -sizeY * .5, wingWidth, sizeY);
      ctx.drawImage(atlas, spriteWidth, bug.color * spriteHeight, spriteWidth, spriteHeight,
        -bodyWidth * .5, -sizeY * .5, bodyWidth, sizeY);
      ctx.restore();
    }
    if (ripple) {
      const age = reduced ? .22 : time - ripple.start;
      const radius = 10 + age * 58;
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffe2af';
      for (let i = 0; i < 14; i++) {
        const angle = i / 14 * TAU;
        ctx.globalAlpha = Math.max(0, (1 - age / .86) * (.54 + (i % 3) * .17));
        ctx.fillText(i % 3 ? '.' : '+', ripple.x + Math.cos(angle) * radius,
          ripple.y + Math.sin(angle) * radius);
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    time += dt;
    const damping = Math.exp(-dt * 3.6);
    for (const bug of flock) {
      bug.vx = (bug.vx - bug.burstX * dt * 14) * damping;
      bug.vy = (bug.vy - bug.burstY * dt * 14) * damping;
      bug.burstX += bug.vx * dt;
      bug.burstY += bug.vy * dt;
    }
    if (ripple && time - ripple.start > .86) ripple = null;
    draw(dt);
  }

  return {
    update(w, h, visible, reduceMotion) {
      const nextWidth = Math.round(w);
      const nextHeight = Math.round(h);
      const resized = width !== nextWidth || height !== nextHeight;
      if (resized) {
        width = nextWidth;
        height = nextHeight;
        const density = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(1_100_000 / Math.max(1, width * height)));
        canvas.width = Math.max(1, Math.round(width * density));
        canvas.height = Math.max(1, Math.round(height * density));
        ctx.setTransform(density, 0, 0, density, 0, 0);
      }
      const changed = active !== visible || reduced !== reduceMotion;
      if (reduced !== reduceMotion) {
        ripple = null;
        for (const bug of flock) {
          bug.vx = bug.vy = bug.burstX = bug.burstY = 0;
          bug.hoverX = bug.hoverY = 0;
          bug.lit = false;
        }
      }
      active = visible;
      reduced = reduceMotion;
      if (!active || reduced) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
      if (!active && changed) {
        pointer = null;
        ctx.clearRect(0, 0, width, height);
      }
      if (active && (resized || changed)) draw();
      if (active && !reduced && !frame) frame = requestAnimationFrame(tick);
    },
    point(x, y) {
      pointer = x === undefined ? null : { x, y };
    },
    scatter(x = width * .56, y = height * .12) {
      if (!active) return;
      ripple = { x, y, start: time };
      const reach = Math.min(260, Math.max(120, width * .29));
      for (const bug of flock) {
        const dx = bug.drawX - x;
        const dy = bug.drawY - y;
        const distance = Math.hypot(dx, dy);
        const force = Math.max(0, 1 - distance / reach);
        if (reduced) {
          bug.lit = force > 0 && !bug.lit;
        } else if (force > 0) {
          const angle = distance > 4 ? Math.atan2(dy, dx) : bug.phase;
          bug.vx = Math.cos(angle) * 330 * force;
          bug.vy = Math.sin(angle) * 330 * force - 20 * force;
        }
      }
      if (reduced) draw();
    },
  };
}
