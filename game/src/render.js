// All drawing for The Clockmaker's Last Room: one lamplit room in a single frame,
// drawn with canvas vector shapes (no image files, works fully offline).
const W = 1280, H = 720;
const LAYOUT = {
  cabinet: { x: 52, y: 148, w: 168, h: 392 },
  desk: { x: 252, y: 398, w: 282, h: 182 },
  drawer: { x: 292, y: 452, w: 202, h: 62 },
  painting: { x: 566, y: 104, w: 272, h: 204 },
  clock: { x: 876, y: 122, w: 104, h: 438 },
  door: { x: 1036, y: 104, w: 196, h: 496 },
  hintBtn: { x: 1052, y: 10, w: 96, h: 36 },
  resetBtn: { x: 1160, y: 10, w: 96, h: 36 },
  invY: 646, slot: 76, slotGap: 12, invX: 330,
};

const INK = '#f3e9d2', DIM = '#c9b995', GOLD = '#e8b64c', WOOD = '#5a3d26', WOOD2 = '#77522f';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function box(c, x, y, w, h, fill, stroke, r = 6) {
  rr(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
function text(c, s, x, y, size, color = INK, align = 'left', weight = '600', font = 'Georgia, serif') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function circle(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}

// ---- item icons, drawn as little vector pictograms ----
function drawItemIcon(c, id, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 48, s / 48);
  if (id === 'note') {
    box(c, -14, -18, 28, 36, '#efe3c2', '#a98f5f', 2);
    c.strokeStyle = '#8a744a'; c.lineWidth = 2;
    [-9, -2, 5].forEach(dy => { c.beginPath(); c.moveTo(-9, dy); c.lineTo(9, dy); c.stroke(); });
    text(c, '☾', 0, 13, 13, '#8a744a', 'center');
  } else if (id === 'brassKey' || id === 'crystalKey') {
    const col = id === 'brassKey' ? GOLD : '#9fe8ff';
    c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    circle(c, -12, -10, 9, null, col);
    c.beginPath(); c.moveTo(-6, -4); c.lineTo(16, 18); c.stroke();
    c.beginPath(); c.moveTo(9, 11); c.lineTo(17, 5); c.moveTo(14, 16); c.lineTo(21, 10); c.stroke();
    if (id === 'crystalKey') { circle(c, -12, -10, 4, '#dff7ff'); }
  } else if (id === 'gear') {
    c.fillStyle = '#b8c4d4';
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate(i * Math.PI / 4); c.fillRect(-4, -21, 8, 10); c.restore();
    }
    circle(c, 0, 0, 15, '#b8c4d4', '#7d8ea3');
    circle(c, 0, 0, 6, '#2a2f3a', '#7d8ea3');
  }
  c.restore();
}

function drawSymbol(c, sym, x, y, r, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 3; c.lineCap = 'round';
  if (sym === 'sun') {
    circle(c, 0, 0, r * 0.45, color);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke();
    }
  } else if (sym === 'moon') {
    c.beginPath(); c.arc(0, 0, r * 0.85, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(r * 0.45, 0, r * 0.68, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else { // star
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  }
  c.restore();
}

function drawRoomShell(c, t) {
  // wallpaper
  const wall = c.createLinearGradient(0, 56, 0, 480);
  wall.addColorStop(0, '#2e3a4a'); wall.addColorStop(1, '#243040');
  c.fillStyle = wall; c.fillRect(0, 56, W, 424);
  c.fillStyle = 'rgba(232,182,76,0.07)';
  for (let x = 24; x < W; x += 48) for (let y = 84; y < 470; y += 48) {
    c.save(); c.translate(x + ((y / 48) % 2) * 24, y); c.rotate(Math.PI / 4);
    c.fillRect(-4, -4, 8, 8); c.restore();
  }
  // wainscot + skirting
  c.fillStyle = '#1c2735'; c.fillRect(0, 440, W, 40);
  c.fillStyle = GOLD; c.fillRect(0, 438, W, 3);
  for (let x = 30; x < W; x += 130) box(c, x, 448, 104, 24, null, 'rgba(201,185,149,0.25)', 3);
  // floorboards in perspective
  const floor = c.createLinearGradient(0, 480, 0, 646);
  floor.addColorStop(0, '#4a3421'); floor.addColorStop(1, '#2e2013');
  c.fillStyle = floor; c.fillRect(0, 480, W, 166);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 70, 480); c.lineTo(640 + i * 130, 646); c.stroke();
  }
  [512, 552, 600].forEach(y => { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
  // rug
  c.save(); c.translate(640, 592); c.scale(1, 0.32);
  circle(c, 0, 0, 300, '#6e2f35'); circle(c, 0, 0, 268, null, GOLD);
  circle(c, 0, 0, 210, '#7d383f'); circle(c, 0, 0, 150, null, 'rgba(232,182,76,0.6)');
  c.restore();
  // warm lamp glow + moonlight shaft
  const glow = c.createRadialGradient(392, 330, 20, 392, 330, 430);
  glow.addColorStop(0, 'rgba(255,190,90,0.34)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = glow; c.fillRect(0, 56, W, 590);
  const flicker = 0.05 + 0.015 * Math.sin(t / 90);
  const glow2 = c.createRadialGradient(1134, 300, 10, 1134, 300, 320);
  glow2.addColorStop(0, `rgba(160,200,255,${flicker + 0.05})`); glow2.addColorStop(1, 'rgba(160,200,255,0)');
  c.fillStyle = glow2; c.fillRect(800, 56, 480, 590);
}

function drawCabinet(c, st) {
  const { x, y, w, h } = LAYOUT.cabinet;
  box(c, x, y, w, h, WOOD, '#2c1c0e', 8);
  box(c, x + 10, y + 10, w - 20, h - 20, '#3d2a18', WOOD2, 6);
  // shelves of books; three spines carry the dial clue in plain sight: 4 · 1 · 9
  const shelfYs = [y + 118, y + 228, y + 338];
  const palette = ['#7d383f', '#2f5d50', '#31517d', '#8a6a2f', '#5b3a6e', '#74624a'];
  shelfYs.forEach((sy, si) => {
    let bx = x + 20;
    for (let i = 0; bx < x + w - 34; i++) {
      const bw = 15 + ((i * 7 + si * 5) % 9), bh = 72 + ((i * 11 + si) % 22);
      c.fillStyle = palette[(i + si * 2) % palette.length];
      c.fillRect(bx, sy - bh, bw, bh);
      c.fillStyle = 'rgba(243,233,210,0.75)'; c.fillRect(bx + 2, sy - bh + 8, bw - 4, 3);
      bx += bw + 3;
    }
    c.fillStyle = WOOD2; c.fillRect(x + 14, sy, w - 28, 8);
  });
  // the three numbered spines, front and centre on the middle shelf
  [['4', '#a33b3b'], ['1', '#31517d'], ['9', '#2f5d50']].forEach(([n, col], i) => {
    const bx = x + 52 + i * 26;
    c.fillStyle = col; c.fillRect(bx, shelfYs[1] - 92, 22, 92);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(bx + 2, shelfYs[1] - 90, 18, 88);
    text(c, n, bx + 11, shelfYs[1] - 46, 24, '#ffe9b0', 'center', '700');
  });
  if (!st.cabinetOpen) {
    // glass door with brass lock; the gear glints inside
    c.fillStyle = 'rgba(170,210,235,0.13)'; c.fillRect(x + 12, y + 12, w - 24, h - 24);
    c.strokeStyle = 'rgba(220,240,255,0.35)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + 30, y + h - 30); c.lineTo(x + w - 46, y + 40); c.stroke();
    drawItemIcon(c, 'gear', x + w / 2, y + 66, 44);
    circle(c, x + w - 26, y + h / 2, 13, GOLD, '#8a6420');
    circle(c, x + w - 26, y + h / 2 - 3, 4, '#2c1c0e');
    c.fillStyle = '#2c1c0e'; c.fillRect(x + w - 28, y + h / 2, 4, 8);
    text(c, 'LOCKED', x + w / 2, y + h - 26, 15, DIM, 'center', '700');
  } else {
    text(c, 'OPEN', x + w / 2, y + h - 26, 15, '#9fe8a8', 'center', '700');
  }
}

function drawDesk(c, st, t) {
  const { x, y, w } = LAYOUT.desk;
  // lamp
  const flick = Math.sin(t / 120) * 2;
  c.strokeStyle = '#22262f'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 66, y); c.lineTo(x + 66, y - 74); c.lineTo(x + 108, y - 104); c.stroke();
  c.fillStyle = '#1f6f5b';
  c.beginPath(); c.moveTo(x + 76, y - 82); c.lineTo(x + 142, y - 82); c.lineTo(x + 128, y - 118); c.lineTo(x + 90, y - 118); c.closePath(); c.fill();
  circle(c, x + 109, y - 80 + flick * 0.3, 10, '#ffd98a');
  // papers, ink, pocket watch on the desktop
  box(c, x + 150, y - 16, 74, 12, '#efe3c2', '#a98f5f', 2);
  box(c, x + 158, y - 24, 62, 10, '#e4d5ae', '#a98f5f', 2);
  circle(c, x + 246, y - 12, 15, GOLD, '#8a6420');
  circle(c, x + 246, y - 12, 11, '#fdf6df');
  c.strokeStyle = '#333'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 246, y - 12); c.lineTo(x + 246, y - 20);
  c.moveTo(x + 246, y - 12); c.lineTo(x + 252, y - 9); c.stroke();
  // desk body + legs
  box(c, x, y, w, 26, WOOD2, '#2c1c0e', 4);
  box(c, x + 14, y + 26, w - 28, 104, WOOD, '#2c1c0e', 6);
  c.fillStyle = '#3d2a18'; c.fillRect(x + 26, y + 130, 20, 52); c.fillRect(x + w - 46, y + 130, 20, 52);
  // the keypad drawer (lock 1)
  const d = LAYOUT.drawer;
  box(c, d.x, d.y, d.w, d.h, st.drawerOpen ? '#2c1c0e' : '#6b4a2c', GOLD, 6);
  if (st.drawerOpen) {
    box(c, d.x + 8, d.y + 8, d.w - 16, d.h - 16, '#191007', null, 4);
    text(c, 'drawer open — empty now', d.x + d.w / 2, d.y + d.h / 2, 16, DIM, 'center');
  } else {
    // miniature keypad plate on the drawer front
    box(c, d.x + d.w / 2 - 34, d.y + 8, 68, 46, '#20242e', '#8a93a5', 5);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++)
      circle(c, d.x + d.w / 2 - 20 + col * 20, d.y + 19 + r * 14, 5, '#39404f', '#9aa5b8');
    circle(c, d.x + 26, d.y + d.h / 2, 7, '#e05252', '#7d2222');
    text(c, 'KEYPAD LOCK', d.x + d.w / 2, d.y + d.h - 9, 12, '#ffe9b0', 'center', '700');
  }
}

function drawPaintingAndSafe(c, st) {
  const p = LAYOUT.painting;
  if (st.safeRevealed) {
    // the painting has swung aside: a dial safe sits in the wall (lock 2)
    box(c, p.x + 26, p.y + 14, p.w - 52, p.h - 28, '#39404f', '#14181f', 10);
    box(c, p.x + 40, p.y + 28, p.w - 80, p.h - 56, '#454f61', '#22262f', 8);
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    circle(c, cx, cy, 52, '#2a2f3a', GOLD);
    circle(c, cx, cy, 40, '#39404f', '#8a93a5');
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2;
      text(c, String(i), cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, 13, DIM, 'center', '700');
    }
    c.strokeStyle = GOLD; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 30); c.stroke();
    circle(c, cx, cy, 8, GOLD, '#8a6420');
    text(c, st.safeOpen ? 'SAFE OPEN' : 'DIAL SAFE', cx, p.y + p.h - 24, 15,
      st.safeOpen ? '#9fe8a8' : '#ffe9b0', 'center', '700');
    // swung painting, edge-on at the side
    c.save(); c.translate(p.x + p.w - 6, p.y); c.transform(0.24, 0.06, 0, 1, 0, 0);
    box(c, 0, 0, p.w, p.h, '#8a6420', '#5c4212', 4);
    c.fillStyle = '#7fa6c9'; c.fillRect(14, 14, p.w - 28, p.h - 28);
    c.restore();
    return;
  }
  // gilt frame; the picture hides the clue in plain sight: a clock tower at 7:24
  box(c, p.x, p.y, p.w, p.h, '#8a6420', '#5c4212', 6);
  box(c, p.x + 10, p.y + 10, p.w - 20, p.h - 20, GOLD, null, 4);
  const ix = p.x + 20, iy = p.y + 20, iw = p.w - 40, ih = p.h - 40;
  const sky = c.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#1d2c4e'); sky.addColorStop(0.7, '#4a5f8a'); sky.addColorStop(1, '#c98a4b');
  c.fillStyle = sky; c.fillRect(ix, iy, iw, ih);
  // stars + crescent moon
  c.fillStyle = '#fff3c9';
  [[30, 22], [70, 14], [120, 30], [180, 16], [215, 40], [52, 48], [200, 66]].forEach(([dx, dy]) =>
    c.fillRect(ix + dx, iy + dy, 3, 3));
  circle(c, ix + iw - 34, iy + 32, 15, '#f7ead0');
  circle(c, ix + iw - 26, iy + 28, 13, '#26365c');
  // rooftops
  c.fillStyle = '#141c2e';
  c.beginPath(); c.moveTo(ix, iy + ih);
  c.lineTo(ix, iy + ih - 34); c.lineTo(ix + 52, iy + ih - 58); c.lineTo(ix + 96, iy + ih - 34);
  c.lineTo(ix + 150, iy + ih - 52); c.lineTo(ix + iw, iy + ih - 30); c.lineTo(ix + iw, iy + ih);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98a';
  [[26, 128], [66, 140], [176, 132], [206, 144]].forEach(([dx, dy]) => c.fillRect(ix + dx, iy + dy, 7, 9));
  // clock tower, hands frozen at 7:24
  const tx = ix + iw / 2;
  c.fillStyle = '#232f47'; c.fillRect(tx - 26, iy + 52, 52, ih - 52);
  c.fillStyle = '#10182a';
  c.beginPath(); c.moveTo(tx - 34, iy + 54); c.lineTo(tx, iy + 14); c.lineTo(tx + 34, iy + 54); c.closePath(); c.fill();
  circle(c, tx, iy + 86, 24, '#fdf6df', GOLD);
  c.strokeStyle = '#22262f'; c.lineCap = 'round';
  c.lineWidth = 4; c.beginPath(); c.moveTo(tx, iy + 86);
  c.lineTo(tx + Math.sin(7.4 / 12 * Math.PI * 2) * 13, iy + 86 - Math.cos(7.4 / 12 * Math.PI * 2) * 13); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(tx, iy + 86);
  c.lineTo(tx + Math.sin(24 / 60 * Math.PI * 2) * 19, iy + 86 - Math.cos(24 / 60 * Math.PI * 2) * 19); c.stroke();
  // sun · moon · star carved along the frame's foot
  drawSymbol(c, 'sun', p.x + p.w / 2 - 52, p.y + p.h - 15, 10, '#5c4212');
  drawSymbol(c, 'moon', p.x + p.w / 2, p.y + p.h - 15, 10, '#5c4212');
  drawSymbol(c, 'star', p.x + p.w / 2 + 52, p.y + p.h - 15, 10, '#5c4212');
}

function drawClock(c, st, t) {
  const { x, y, w, h } = LAYOUT.clock;
  box(c, x, y, w, h, WOOD, '#2c1c0e', 10);
  box(c, x + 8, y + 8, w - 16, 118, '#3d2a18', WOOD2, 8);
  circle(c, x + w / 2, y + 66, 44, '#fdf6df', GOLD);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), x + w / 2 + Math.sin(a) * 34, y + 66 - Math.cos(a) * 34, 12, '#44403a', 'center', '700');
  }
  const mins = st.gearInClock ? (t / 1000) % 60 : 24;
  const hrs = st.gearInClock ? 7 + ((t / 1000) % 3600) / 3600 : 7.4;
  c.strokeStyle = '#22262f'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y + 66);
  c.lineTo(x + w / 2 + Math.sin(hrs / 12 * Math.PI * 2) * 24, y + 66 - Math.cos(hrs / 12 * Math.PI * 2) * 24); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(x + w / 2, y + 66);
  c.lineTo(x + w / 2 + Math.sin(mins / 60 * Math.PI * 2) * 34, y + 66 - Math.cos(mins / 60 * Math.PI * 2) * 34); c.stroke();
  // pendulum case; an empty gear socket waits below the face
  box(c, x + 16, y + 140, w - 32, h - 170, 'rgba(20,14,8,0.85)', WOOD2, 8);
  const swing = st.gearInClock ? Math.sin(t / 480) * 0.32 : 0.18;
  c.save(); c.translate(x + w / 2, y + 150); c.rotate(swing);
  c.strokeStyle = GOLD; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 190); c.stroke();
  circle(c, 0, 206, 24, GOLD, '#8a6420');
  c.restore();
  if (st.gearInClock) drawItemIcon(c, 'gear', x + w / 2, y + h - 44, 40);
  else {
    c.setLineDash([5, 5]); circle(c, x + w / 2, y + h - 44, 19, null, 'rgba(232,182,76,0.7)');
    c.setLineDash([]);
    text(c, 'a gear is missing', x + w / 2, y + h - 14, 12.5, DIM, 'center');
  }
}

function drawDoor(c, st, t) {
  const d = LAYOUT.door;
  box(c, d.x - 12, d.y - 12, d.w + 24, d.h + 12, '#2c1c0e', null, 10);
  if (st.won) {
    const light = c.createLinearGradient(d.x, 0, d.x + d.w, 0);
    light.addColorStop(0, '#fff2c4'); light.addColorStop(1, '#ffd98a');
    c.fillStyle = light; c.fillRect(d.x, d.y, d.w, d.h);
    drawSymbol(c, 'sun', d.x + d.w / 2, d.y + 130, 44, '#e8a13c');
    text(c, 'MORNING!', d.x + d.w / 2, d.y + 220, 30, '#7a4d12', 'center', '700');
    // door swung open
    c.save(); c.translate(d.x + d.w, d.y); c.transform(-0.32, 0.05, 0, 1, 0, 0);
    box(c, 0, 0, d.w, d.h, '#4a3421', '#2c1c0e', 6);
    c.restore();
    return;
  }
  box(c, d.x, d.y, d.w, d.h, '#4a3421', '#2c1c0e', 8);
  [26, 196, 366].forEach(dy => box(c, d.x + 22, d.y + dy, d.w - 44, 128, null, 'rgba(232,182,76,0.35)', 6));
  // three symbol rings (lock 3)
  st.rings.forEach((sym, i) => {
    const cx = d.x + d.w / 2, cy = d.y + 92 + i * 92;
    circle(c, cx, cy, 36, '#2a2f3a', GOLD);
    circle(c, cx, cy, 28, '#39404f', '#8a93a5');
    drawSymbol(c, sym, cx, cy, 19, '#ffe9b0');
  });
  // crystal keyhole plate
  box(c, d.x + d.w / 2 - 30, d.y + 392, 60, 76, '#20242e', GOLD, 8);
  circle(c, d.x + d.w / 2, d.y + 420, 11, '#9fe8ff', '#4d7d99');
  c.fillStyle = '#0d1420'; c.fillRect(d.x + d.w / 2 - 4, d.y + 424, 8, 24);
  text(c, '3 RINGS + KEY', d.x + d.w / 2, d.y + d.h - 18, 13, '#ffe9b0', 'center', '700');
  // plant beside the door
  c.fillStyle = '#7d383f';
  c.beginPath(); c.moveTo(d.x - 52, 596); c.lineTo(d.x - 12, 596); c.lineTo(d.x - 20, 548); c.lineTo(d.x - 44, 548); c.closePath(); c.fill();
  c.strokeStyle = '#2f7d50'; c.lineWidth = 5; c.lineCap = 'round';
  [[-32, 500], [-48, 516], [-16, 512], [-38, 488]].forEach(([dx, dy], i) => {
    c.beginPath(); c.moveTo(d.x - 32, 552);
    c.quadraticCurveTo(d.x + dx, 530, d.x + dx + Math.sin(t / 700 + i) * 3, dy); c.stroke();
  });
}

function drawTopBar(c, st) {
  c.fillStyle = '#141922'; c.fillRect(0, 0, W, 56);
  c.fillStyle = GOLD; c.fillRect(0, 56, W, 2);
  text(c, "🕰  The Clockmaker's Last Room", 22, 29, 24, INK, 'left', '700');
  const mm = String(Math.floor(st.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(st.elapsed % 60)).padStart(2, '0');
  text(c, `⏱ ${mm}:${ss}   ·   ${st.moves} moves`, 640, 29, 19, DIM, 'center');
  [LAYOUT.hintBtn, LAYOUT.resetBtn].forEach((b, i) => {
    box(c, b.x, b.y, b.w, b.h, '#232b3a', GOLD, 8);
    text(c, i === 0 ? '💡 Hint' : '↺ Restart', b.x + b.w / 2, b.y + b.h / 2 + 1, 17, INK, 'center', '700');
  });
  // objective ribbon
  box(c, 300, 66, 680, 34, 'rgba(16,20,28,0.82)', 'rgba(232,182,76,0.55)', 17);
  text(c, `🎯 ${st.objective}`, 640, 84, 17.5, '#ffe9b0', 'center');
}

function drawInventory(c, st) {
  c.fillStyle = '#141922'; c.fillRect(0, 640, W, 80);
  c.fillStyle = GOLD; c.fillRect(0, 640, W, 2);
  text(c, '🎒 INVENTORY', 36, 680, 19, DIM, 'left', '700');
  text(c, st.selected ? 'now click where to use it' : 'click an item to hold it', 36, 704, 13.5, '#8a93a5');
  const items = ['note', 'brassKey', 'gear', 'crystalKey'];
  const labels = { note: 'Note', brassKey: 'Brass key', gear: 'Gear', crystalKey: 'Crystal key' };
  items.forEach((id, i) => {
    const x = LAYOUT.invX + i * (LAYOUT.slot + LAYOUT.slotGap), y = LAYOUT.invY;
    const has = st.inventory.includes(id);
    const sel = st.selected === id;
    box(c, x, y, LAYOUT.slot, 62, sel ? '#3a3520' : '#1d2431', sel ? GOLD : '#39404f', 10);
    if (sel) { rr(c, x, y, LAYOUT.slot, 62, 10); c.fillStyle = 'rgba(232,182,76,0.18)'; c.fill(); }
    if (has) {
      drawItemIcon(c, id, x + LAYOUT.slot / 2, y + 24, 40);
      text(c, labels[id], x + LAYOUT.slot / 2, y + 52, 12.5, sel ? '#ffe9b0' : DIM, 'center', '700');
    } else {
      text(c, '?', x + LAYOUT.slot / 2, y + 32, 24, '#39404f', 'center', '700');
    }
  });
  // locks progress, right side
  const locks = [['Keypad', st.drawerOpen], ['Dial safe', st.safeOpen], ['Door', st.won]];
  text(c, '🔐 LOCKS', 880, 662, 15, DIM, 'left', '700');
  locks.forEach(([name, open], i) => {
    const x = 880 + i * 128;
    box(c, x, 676, 116, 34, open ? 'rgba(47,125,80,0.35)' : '#1d2431', open ? '#57c785' : '#39404f', 8);
    text(c, `${open ? '✓' : '✕'} ${name}`, x + 58, 694, 15, open ? '#9fe8a8' : DIM, 'center', '700');
  });
}

function drawMessage(c, st) {
  if (!st.message) return;
  c.font = '600 19px Georgia, serif';
  const w = Math.min(980, c.measureText(st.message).width + 56);
  box(c, 640 - w / 2, 596, w, 40, 'rgba(13,16,22,0.92)', GOLD, 20);
  text(c, st.message, 640, 617, 19, INK, 'center');
}

function panel(c, title, subtitle) {
  c.fillStyle = 'rgba(8,10,15,0.72)'; c.fillRect(0, 56, W, 584);
  box(c, 340, 96, 600, 500, '#1d2431', GOLD, 16);
  text(c, title, 640, 140, 30, INK, 'center', '700');
  if (subtitle) text(c, subtitle, 640, 174, 17, DIM, 'center');
  box(c, 876, 112, 44, 44, '#2a2f3a', '#8a93a5', 10);
  text(c, '✕', 898, 135, 22, INK, 'center', '700');
}

function drawOverlay(c, st) {
  const o = st.overlay;
  if (!o) return;
  if (o === 'painting') {
    panel(c, '🖼  “The Tower at Dusk”', 'A clue hidden in plain sight…');
    box(c, 440, 200, 400, 300, '#8a6420', '#5c4212', 8);
    const sky = c.createLinearGradient(0, 216, 0, 484);
    sky.addColorStop(0, '#1d2c4e'); sky.addColorStop(1, '#c98a4b');
    c.fillStyle = sky; c.fillRect(456, 216, 368, 268);
    circle(c, 764, 258, 26, '#f7ead0'); circle(c, 778, 250, 22, '#26365c');
    c.fillStyle = '#232f47'; c.fillRect(596, 300, 88, 184);
    c.fillStyle = '#10182a';
    c.beginPath(); c.moveTo(584, 304); c.lineTo(640, 236); c.lineTo(696, 304); c.closePath(); c.fill();
    circle(c, 640, 356, 44, '#fdf6df', GOLD);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      text(c, String(i === 0 ? 12 : i), 640 + Math.sin(a) * 33, 356 - Math.cos(a) * 33, 13, '#44403a', 'center', '700');
    }
    c.strokeStyle = '#22262f'; c.lineCap = 'round';
    c.lineWidth = 6; c.beginPath(); c.moveTo(640, 356);
    c.lineTo(640 + Math.sin(7.4 / 12 * Math.PI * 2) * 24, 356 - Math.cos(7.4 / 12 * Math.PI * 2) * 24); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(640, 356);
    c.lineTo(640 + Math.sin(24 / 60 * Math.PI * 2) * 35, 356 - Math.cos(24 / 60 * Math.PI * 2) * 35); c.stroke();
    drawSymbol(c, 'sun', 560, 548, 16, GOLD);
    drawSymbol(c, 'moon', 640, 548, 16, GOLD);
    drawSymbol(c, 'star', 720, 548, 16, GOLD);
    text(c, 'The tower clock stopped at 7:24. Sun, moon, star are carved below.', 640, 580, 16.5, DIM, 'center');
  } else if (o === 'keypad') {
    panel(c, '⌨  Desk drawer — keypad lock', 'Three digits. Somewhere in this room, a time is frozen…');
    box(c, 520, 200, 240, 58, '#0d1420', '#57c785', 10);
    const shown = (st.keypad + '···').slice(0, 3).split('').join('  ');
    text(c, shown, 640, 231, 36, '#9fe8a8', 'center', '700', 'monospace');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const x = 516 + (i % 3) * 88, y = 282 + Math.floor(i / 3) * 72;
      box(c, x, y, 76, 60, '#2a2f3a', '#8a93a5', 10);
      text(c, k, x + 38, y + 32, 26, INK, 'center', '700');
    });
  } else if (o === 'safe') {
    panel(c, '🎛  Wall safe — three dials', 'Click a dial to turn it. The bookcase remembers the numbers.');
    st.dials.forEach((v, i) => {
      const cx = 490 + i * 150, cy = 360;
      circle(c, cx, cy, 62, '#2a2f3a', GOLD);
      circle(c, cx, cy, 50, '#39404f', '#8a93a5');
      for (let n = 0; n < 10; n++) {
        const a = (n - v) * Math.PI / 5 - Math.PI / 2;
        text(c, String(n), cx + Math.cos(a) * 38, cy + Math.sin(a) * 38, n === v ? 20 : 14,
          n === v ? '#ffe9b0' : DIM, 'center', '700');
      }
      c.fillStyle = GOLD;
      c.beginPath(); c.moveTo(cx - 9, cy - 74); c.lineTo(cx + 9, cy - 74); c.lineTo(cx, cy - 60); c.closePath(); c.fill();
      text(c, '▲ turn', cx, cy + 92, 15, DIM, 'center');
    });
    box(c, 540, 492, 200, 56, '#1f6f5b', '#57c785', 12);
    text(c, 'OPEN SAFE', 640, 521, 22, '#eafff0', 'center', '700');
  } else if (o === 'door') {
    panel(c, '🚪  The door — three symbol rings', 'Click a ring to turn it. Then use the crystal key.');
    st.rings.forEach((sym, i) => {
      const cx = 490 + i * 150, cy = 330;
      circle(c, cx, cy, 64, '#2a2f3a', GOLD);
      circle(c, cx, cy, 52, '#39404f', '#8a93a5');
      drawSymbol(c, sym, cx, cy, 34, '#ffe9b0');
      text(c, sym.toUpperCase(), cx, cy + 92, 16, DIM, 'center', '700');
    });
    const ready = st.rings.join() === 'sun,moon,star';
    text(c, ready ? 'The rings hum in tune… now the crystal key.' : 'Sun wakes, moon watches, star guides — so the note said.',
      640, 478, 18, ready ? '#9fe8a8' : DIM, 'center');
    box(c, 500, 506, 280, 56, st.inventory.includes('crystalKey') ? '#31517d' : '#2a2f3a', '#9fe8ff', 12);
    text(c, '🗝  TURN CRYSTAL KEY', 640, 535, 20, '#e8f7ff', 'center', '700');
  } else if (o === 'note') {
    panel(c, '📜  The clockmaker’s note', '');
    box(c, 450, 210, 380, 320, '#efe3c2', '#a98f5f', 6);
    const lines = ['“If you are reading this,', 'the room has locked itself', 'again. Forgive an old man', 'his habits:', '',
      '· my tower keeps the hour', '· my books keep the numbers', '· sun wakes, moon watches,', '   star guides you home.”'];
    lines.forEach((s, i) => text(c, s, 640, 252 + i * 31, 20, '#4a3a22', 'center'));
  } else if (o === 'win') {
    c.fillStyle = 'rgba(8,10,15,0.45)'; c.fillRect(0, 56, W, 584);
    box(c, 340, 150, 600, 380, 'rgba(29,36,49,0.96)', GOLD, 18);
    drawSymbol(c, 'sun', 640, 238, 40, GOLD);
    text(c, '🎉 YOU ESCAPED!', 640, 322, 44, INK, 'center', '700');
    const mm = Math.floor(st.elapsed / 60), ss = Math.floor(st.elapsed % 60);
    text(c, `Out in ${mm}m ${ss}s · ${st.moves} moves · ${st.hintsUsed} hints`, 640, 372, 21, DIM, 'center');
    text(c, 'The clockmaker tips his hat from the tower window.', 640, 410, 18, DIM, 'center');
    box(c, 520, 442, 240, 56, '#1f6f5b', '#57c785', 12);
    text(c, '↺  PLAY AGAIN', 640, 471, 21, '#eafff0', 'center', '700');
  }
}

function drawScene(c, st, t) {
  c.clearRect(0, 0, W, H);
  drawRoomShell(c, t);
  drawCabinet(c, st);
  drawDesk(c, st, t);
  drawPaintingAndSafe(c, st);
  drawClock(c, st, t);
  drawDoor(c, st, t);
  drawTopBar(c, st);
  drawInventory(c, st);
  drawMessage(c, st);
  drawOverlay(c, st);
  // hover label
  if (st.hoverLabel && !st.overlay) {
    c.font = '600 16px Georgia, serif';
    const w = c.measureText(st.hoverLabel).width + 28;
    const x = Math.min(W - w - 8, Math.max(8, st.mouse.x - w / 2));
    const y = Math.max(64, st.mouse.y - 46);
    box(c, x, y, w, 32, 'rgba(13,16,22,0.92)', GOLD, 16);
    text(c, st.hoverLabel, x + w / 2, y + 17, 16, INK, 'center');
  }
}
