// All drawing for The Milk Frog's Midnight Store: one bright convenience store
// in a single frame, canvas vector shapes only (no image files, fully offline).
// The clerk is Tuantuan the yellow milk frog: black glasses, headphones, apron.
const W = 1280, H = 720;
const LAYOUT = {
  shelf: { x: 30, y: 148, w: 374, h: 356 },
  fridge: { x: 422, y: 138, w: 196, h: 366 },
  counter: { x: 636, y: 404, w: 372, h: 128 },
  register: { x: 652, y: 292, w: 150, h: 118 },
  microwave: { x: 884, y: 316, w: 118, h: 88 },
  frog: { x: 742, y: 150, w: 176, h: 258 },
  list: { x: 654, y: 446, w: 62, h: 44 },
  door: { x: 1026, y: 104, w: 222, h: 428 },
  hintBtn: { x: 1052, y: 10, w: 96, h: 36 },
  resetBtn: { x: 1160, y: 10, w: 96, h: 36 },
  invY: 650, slot: 82, slotGap: 12, invX: 300,
};

const INK = '#173a3a', TEAL = '#0e7c7b', MINT = '#bfe8d8', CREAM = '#fff6df';
const CORAL = '#ff6b5e', SUN = '#ffd23f', SKY = '#7fd8e8';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function box(c, x, y, w, h, fill, stroke, r = 8) {
  rr(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; c.stroke(); }
}
function text(c, s, x, y, size, color = INK, align = 'left', weight = '700') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function circle(c, x, y, r, fill, stroke, lw = 2.5) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function ellipse(c, x, y, rx, ry, fill, stroke) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; c.stroke(); }
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function drawIcon(c, name, x, y, s) {
  if (name === 'star') star(c, x, y, s * 0.55, '#ffb703');
  else if (name === 'moon') {
    circle(c, x, y, s * 0.42, '#ffe08a');
    circle(c, x + s * 0.2, y - s * 0.14, s * 0.36, '#e8fbff');
  } else if (name === 'melon') {
    ellipse(c, x, y, s * 0.5, s * 0.4, '#57cc6a', '#2b8a3e');
    c.strokeStyle = '#2b8a3e'; c.lineWidth = 2;
    [-0.22, 0, 0.22].forEach(d => {
      c.beginPath(); c.moveTo(x + d * s, y - s * 0.36);
      c.quadraticCurveTo(x + d * s * 1.5, y, x + d * s, y + s * 0.36); c.stroke();
    });
  } else { // milk carton
    box(c, x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.84, '#ffffff', '#5aa9c9', 3);
    box(c, x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.24, '#5aa9c9', null, 3);
    text(c, 'M', x, y + s * 0.16, s * 0.42, '#2b6f8e', 'center', '800');
  }
}

// ---- inventory item icons ----
function drawItemIcon(c, id, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 56, s / 56);
  if (id === 'card') {
    box(c, -24, -15, 48, 30, '#ff8fa3', '#c94f6d', 5);
    box(c, -24, -15, 48, 8, '#ffd23f', null, 4);
    star(c, -13, 5, 7, '#fff6df');
    text(c, '★ ☾', 8, 6, 12, '#7a2340', 'center', '800');
  } else if (id === 'iceKey' || id === 'brassKey') {
    const ice = id === 'iceKey';
    if (ice) box(c, -24, -24, 48, 48, 'rgba(160,225,250,0.55)', '#7fd8e8', 9);
    const col = ice ? '#3d9bc4' : '#e8a81c';
    c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
    circle(c, -12, -11, 10, null, col, 6);
    c.beginPath(); c.moveTo(-5, -4); c.lineTo(17, 19); c.stroke();
    c.beginPath(); c.moveTo(9, 12); c.lineTo(18, 6); c.moveTo(15, 18); c.lineTo(23, 12); c.stroke();
    if (ice) { star(c, 14, -15, 6, '#ffffff'); star(c, -18, 14, 5, '#ffffff'); }
  }
  c.restore();
}

// ---- the clerk: Tuantuan, yellow milk frog, glasses + headphones ----
function drawFrog(c, cx, cy, s, t, mood) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  const bob = Math.sin(t / 620) * 3;
  c.translate(0, bob);
  // body + apron
  ellipse(c, 0, 108, 74, 78, '#ffd93b', '#d9a514');
  ellipse(c, 0, 128, 46, 54, '#fff3c4');
  box(c, -52, 66, 104, 112, '#0e7c7b', '#095e5d', 22);
  box(c, -52, 66, 104, 30, '#12a19e', null, 14);
  box(c, 0, 104, 50, 20, '#ffffff', '#095e5d', 4);
  text(c, 'TUANTUAN', 25, 114, 8, INK, 'center', '800');
  star(c, -26, 140, 13, '#ffd23f');
  // arms resting toward the counter
  c.strokeStyle = '#f2c41c'; c.lineWidth = 22; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-58, 92); c.quadraticCurveTo(-92, 132, -76, 168); c.stroke();
  c.beginPath(); c.moveTo(58, 92); c.quadraticCurveTo(92, 132, 76, 168); c.stroke();
  circle(c, -76, 170, 14, '#ffd93b', '#d9a514');
  circle(c, 76, 170, 14, '#ffd93b', '#d9a514');
  // head
  ellipse(c, 0, 0, 82, 70, '#ffd93b', '#d9a514');
  ellipse(c, 0, 34, 52, 34, '#fff3c4');
  // eye bumps
  circle(c, -42, -52, 24, '#ffd93b', '#d9a514');
  circle(c, 42, -52, 24, '#ffd93b', '#d9a514');
  circle(c, -42, -50, 13, '#ffffff');
  circle(c, 42, -50, 13, '#ffffff');
  const look = mood === 'win' ? 0 : Math.sin(t / 1400) * 3;
  circle(c, -42 + look, -49, 6.5, '#173a3a');
  circle(c, 42 + look, -49, 6.5, '#173a3a');
  circle(c, -44 + look, -52, 2.2, '#ffffff');
  circle(c, 40 + look, -52, 2.2, '#ffffff');
  // black glasses over both eyes
  c.strokeStyle = '#1c1c22'; c.lineWidth = 6;
  rr(c, -74, -76, 62, 52, 16); c.stroke();
  rr(c, 12, -76, 62, 52, 16); c.stroke();
  c.beginPath(); c.moveTo(-12, -58); c.lineTo(12, -58); c.stroke();
  c.beginPath(); c.moveTo(-74, -60); c.lineTo(-84, -66); c.moveTo(74, -60); c.lineTo(84, -66); c.stroke();
  // cheeks, nose, smile
  ellipse(c, -56, 16, 13, 8, 'rgba(255,130,130,0.75)');
  ellipse(c, 56, 16, 13, 8, 'rgba(255,130,130,0.75)');
  c.strokeStyle = '#b97e10'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath();
  if (mood === 'win') c.arc(0, 14, 26, 0.15 * Math.PI, 0.85 * Math.PI);
  else c.arc(0, 8, 24, 0.2 * Math.PI, 0.8 * Math.PI);
  c.stroke();
  // headphones: band + teal ear cups with a music note
  c.strokeStyle = '#1c1c22'; c.lineWidth = 11;
  c.beginPath(); c.arc(0, -6, 88, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  box(c, -102, -34, 30, 58, '#0e7c7b', '#173a3a', 13);
  box(c, 72, -34, 30, 58, '#0e7c7b', '#173a3a', 13);
  text(c, '♪', -87, -4, 24, '#ffffff', 'center', '800');
  text(c, '♪', 87, -4, 24, '#ffffff', 'center', '800');
  c.restore();
}

// ---- room pieces ----
function drawShelf(c, st) {
  const { x, y, w, h } = LAYOUT.shelf;
  box(c, x, y, w, h, '#fff1d6', '#d9a05b', 10);
  text(c, 'SNACKS · 24H', x + w / 2, y + 24, 21, CORAL, 'center', '800');
  const rows = [
    [['MILK', '$5', '#5aa9c9', true], ['BREAD', '$2', '#f4a259', false], ['EGGS', '$6', '#ffd23f', false], ['RICE', '$4', '#90be6d', false]],
    [['PUDDING', '$8', '#ff8fa3', true], ['CANDY', '$1', '#c77dff', false], ['CHIPS', '$3', '#ffb703', false], ['CAKE', '$9', '#ff6b5e', false]],
    [['SODA', '$3', '#43d17c', true], ['TEA', '$2', '#8ecae6', false], ['JUICE', '$4', '#fb8500', false], ['SOUP', '$7', '#e07a5f', false]],
  ];
  rows.forEach((row, ri) => {
    const ry = y + 52 + ri * 102;
    row.forEach(([name, price, col, clue], ci) => {
      const px = x + 18 + ci * 90;
      box(c, px, ry, 76, 74, col, 'rgba(23,58,58,0.35)', 9);
      box(c, px, ry, 76, 20, 'rgba(255,255,255,0.75)', null, 8);
      text(c, name, px + 38, ry + 42, name.length > 5 ? 14 : 16, '#ffffff', 'center', '800');
      circle(c, px + 38, ry + 62, 7, 'rgba(255,255,255,0.9)');
      // price tag — the three clue tags glow gold, hidden in plain sight
      circle(c, px + 66, ry + 6, clue ? 17 : 14, clue ? SUN : '#ffffff', clue ? '#d9a514' : '#b08968', 2.5);
      text(c, price, px + 66, ry + 7, clue ? 16 : 13, INK, 'center', '800');
    });
    box(c, x + 10, ry + 78, w - 20, 10, '#d9a05b', null, 4);
  });
}

function drawFridge(c, st, t) {
  const { x, y, w, h } = LAYOUT.fridge;
  box(c, x, y, w, h, '#dff6fb', '#5aa9c9', 12);
  box(c, x + 12, y + 46, w - 24, h - 112, '#bdeaf7', '#5aa9c9', 9);
  text(c, 'COLD DRINKS', x + w / 2, y + 24, 18, '#2b6f8e', 'center', '800');
  const cols = ['#ff6b5e', '#ffb703', '#43d17c', '#c77dff', '#4cc9f0', '#ff8fa3'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) {
    const bx = x + 30 + i * 30, by = y + 66 + r * 58;
    box(c, bx, by, 20, 42, cols[(r * 5 + i) % cols.length], 'rgba(23,58,58,0.25)', 6);
    box(c, bx + 5, by - 7, 10, 9, '#ffffff', 'rgba(23,58,58,0.25)', 2);
  }
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 34, y + h - 84); c.lineTo(x + 84, y + 70); c.stroke();
  // three icon dials along the bottom — lock #2
  box(c, x + 10, y + h - 60, w - 20, 50, st.fridgeOpen ? '#d8f3dc' : '#fff6df', '#d9a05b', 9);
  st.dials.forEach((v, i) => {
    const cx = x + 48 + i * 52, cy = y + h - 35;
    circle(c, cx, cy, 21, '#ffffff', st.fridgeOpen ? '#43d17c' : '#d9a05b', 3);
    drawIcon(c, ICONS[v], cx, cy, 30);
  });
  if (st.fridgeOpen && !st.thawed && !hasItem(st, 'iceKey') && !hasItem(st, 'brassKey')) {
    star(c, x + w / 2, y + 120, 16 + Math.sin(t / 200) * 3, '#ffffff');
  }
}

function drawCounter(c, st) {
  const { x, y, w, h } = LAYOUT.counter;
  // microwave with a little window
  const m = LAYOUT.microwave;
  box(c, m.x, m.y, m.w, m.h, '#f1fa8c', '#b8a642', 10);
  box(c, m.x + 10, m.y + 12, 72, 52, '#264653', '#173a3a', 6);
  if (st.thawed) star(c, m.x + 46, m.y + 38, 15, SUN);
  else text(c, '◷', m.x + 46, m.y + 39, 30, '#a8dadc', 'center');
  circle(c, m.x + 98, m.y + 26, 10, '#ffffff', '#b8a642');
  box(c, m.x + 88, m.y + 46, 20, 30, '#ffffff', '#b8a642', 4);
  text(c, 'WARM-UP', m.x + m.w / 2, m.y - 12, 13, TEAL, 'center', '800');
  // register with keypad — lock #1
  const r = LAYOUT.register;
  box(c, r.x, r.y + 34, r.w, 62, '#ff8fa3', '#c94f6d', 10);
  box(c, r.x + 22, r.y, 106, 44, '#264653', '#173a3a', 8);
  text(c, st.registerOpen ? 'OPEN ♪' : '¥ · · ·', r.x + 75, r.y + 23, 19, '#7bf1a8', 'center', '800');
  for (let i = 0; i < 9; i++) {
    box(c, r.x + 16 + (i % 3) * 34, r.y + 44 + Math.floor(i / 3) * 16, 28, 12, '#ffffff', '#c94f6d', 3);
  }
  box(c, r.x + 118, r.y + 44, 22, 44, SUN, '#d9a514', 5);
  text(c, '⌨', r.x + 129, r.y + 67, 17, INK, 'center', '800');
  // drawer under the register slides out when open
  if (st.registerOpen) {
    box(c, r.x + 6, r.y + 96, r.w - 12, 20, '#ffd6de', '#c94f6d', 5);
    circle(c, r.x + 40, r.y + 106, 7, SUN, '#d9a514');
    circle(c, r.x + 66, r.y + 106, 7, '#c0c8d4', '#7d8ea3');
    circle(c, r.x + 92, r.y + 106, 7, '#90be6d', '#5a8a3c');
  }
  // counter body
  box(c, x, y, w, h, '#0e7c7b', '#095e5d', 12);
  box(c, x - 8, y - 14, w + 16, 26, '#ffd93b', '#d9a514', 10);
  text(c, '★ MILK FROG MART ★', x + w / 2 + 34, y + 42, 23, '#ffffff', 'center', '800');
  text(c, 'open all night · snacks · smiles', x + w / 2 + 34, y + 74, 15, MINT, 'center', '600');
  // shopping list pinned on the counter — the clue that orders the prices
  const l = LAYOUT.list;
  c.save(); c.translate(l.x + l.w / 2, l.y + l.h / 2); c.rotate(-0.06);
  box(c, -l.w / 2, -l.h / 2, l.w, l.h, '#ffffff', '#b08968', 4);
  text(c, 'LIST', 0, -13, 12, CORAL, 'center', '800');
  text(c, 'milk→pudding', 0, 2, 10.5, INK, 'center', '700');
  text(c, '→soda ♪', 0, 15, 10.5, INK, 'center', '700');
  c.restore();
}

function drawDoor(c, st, t) {
  const { x, y, w, h } = LAYOUT.door;
  box(c, x - 8, y - 8, w + 16, h + 16, '#0e7c7b', '#095e5d', 14);
  const g = c.createLinearGradient(x, y, x, y + h);
  if (st.won) { g.addColorStop(0, '#ffd9a0'); g.addColorStop(1, '#ff9e7d'); }
  else { g.addColorStop(0, '#14264d'); g.addColorStop(1, '#274b73'); }
  box(c, x, y, w, h, g, null, 10);
  if (st.won) {
    circle(c, x + w / 2, y + 150, 52, '#fff3b0');
    star(c, x + 46, y + 80, 12, '#ffffff'); star(c, x + w - 46, y + 110, 10, '#ffffff');
  } else {
    drawIcon(c, 'moon', x + w - 48, y + 62, 52);
    [[40, 60], [90, 110], [150, 46], [60, 170], [180, 150]].forEach(([dx, dy], i) =>
      star(c, x + dx, y + dy, 7 + (i % 3) * 2, '#fff6df'));
    // sleepy street lamp + rooftops outside
    c.fillStyle = '#0d1b33';
    c.fillRect(x, y + h - 90, w, 90);
    circle(c, x + 44, y + h - 150, 13, '#ffe08a');
    c.fillRect(x + 41, y + h - 150, 6, 80);
  }
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  // neon OPEN sign (ironic: the door is locked)
  const flicker = st.won || Math.sin(t / 90) > -0.92;
  box(c, x + 34, y + 196, w - 68, 52, 'rgba(20,38,77,0.72)', flicker ? '#ff8fa3' : '#7a4a5a', 12);
  text(c, st.won ? 'SEE YOU ♪' : 'OPEN 24H', x + w / 2, y + 223, 27,
    flicker ? '#ffb3c1' : '#8a5a68', 'center', '800');
  // padlock + keyhole — lock #3
  const lx = x + w / 2, ly = y + 316;
  if (!st.won) {
    c.strokeStyle = '#c0c8d4'; c.lineWidth = 9;
    c.beginPath(); c.arc(lx, ly - 22, 24, Math.PI, 0); c.stroke();
    box(c, lx - 36, ly - 24, 72, 62, SUN, '#d9a514', 10);
    circle(c, lx, ly + 2, 10, INK);
    c.fillStyle = INK; c.fillRect(lx - 4, ly + 2, 8, 18);
  } else {
    text(c, '🔓', lx, ly, 44, INK, 'center');
  }
  box(c, x + 18, y + h - 52, w - 36, 36, 'rgba(255,246,223,0.92)', null, 9);
  text(c, st.won ? 'sunrise — you are out!' : 'front door · 1 brass key', x + w / 2, y + h - 33, 15, INK, 'center', '800');
}

function drawRoom(c, st, t) {
  // bright mint walls, warm ceiling lights — the opposite of a dark room
  const g = c.createLinearGradient(0, 56, 0, 540);
  g.addColorStop(0, '#d9f6e3'); g.addColorStop(1, '#a8e6cf');
  c.fillStyle = g; c.fillRect(0, 56, W, 484);
  // bunting
  const cols = [CORAL, SUN, SKY, '#ff8fa3', '#90be6d'];
  for (let i = 0; i < 16; i++) {
    const bx = 24 + i * 80, by = 74 + Math.sin(i * 0.9) * 7;
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 34, by); c.lineTo(bx + 17, by + 30);
    c.closePath(); c.fillStyle = cols[i % cols.length]; c.fill();
  }
  // store sign + clock (stopped just before midnight rush)
  box(c, 430, 66, 420, 54, '#0e7c7b', '#095e5d', 14);
  text(c, "THE MILK FROG'S MIDNIGHT STORE", 640, 94, 23, '#ffffff', 'center', '800');
  circle(c, 392, 94, 27, '#ffffff', TEAL, 4);
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(392, 94); c.lineTo(392, 76); c.moveTo(392, 94); c.lineTo(404, 100); c.stroke();
  text(c, '11:58', 392, 134, 13, TEAL, 'center', '800');
  // poster: frog's favourites (a nudge toward the card)
  box(c, 916, 140, 96, 150, '#fff6df', '#d9a05b', 10);
  text(c, "FROG'S", 964, 164, 15, CORAL, 'center', '800');
  text(c, 'FAVOURITES', 964, 186, 11.5, CORAL, 'center', '800');
  drawIcon(c, 'star', 938, 228, 30); drawIcon(c, 'moon', 964, 228, 30); drawIcon(c, 'melon', 990, 228, 30);
  text(c, 'members know ♪', 964, 266, 11, INK, 'center', '600');
  // checkered floor
  for (let r = 0; r < 3; r++) for (let i = 0; i < 20; i++) {
    c.fillStyle = (r + i) % 2 ? '#f7e8c9' : '#8fd8c0';
    c.fillRect(i * 64, 532 + r * 22, 64, 22);
  }
  drawShelf(c, st);
  drawFridge(c, st, t);
  drawCounter(c, st);
  drawFrog(c, 830, 232, 0.98, t, st.won ? 'win' : 'idle');
  // speech bubble from Tuantuan
  box(c, 622, 126, 188, 56, '#ffffff', '#d9a05b', 14);
  c.beginPath(); c.moveTo(786, 182); c.lineTo(812, 206); c.lineTo(750, 182); c.closePath();
  c.fillStyle = '#ffffff'; c.fill();
  text(c, st.won ? 'Come back soon ♪' : 'Welcome in! ♪', 716, 147, 17, INK, 'center', '800');
  text(c, st.won ? '— Tuantuan' : 'the door… locked?!', 716, 169, 14, CORAL, 'center', '700');
  drawDoor(c, st, t);
  if (st.hoverLabel && !st.overlay) {
    const m = st.mouse;
    box(c, Math.min(m.x + 16, W - 330), Math.max(m.y - 44, 64), 314, 34, 'rgba(23,58,58,0.92)', null, 9);
    text(c, st.hoverLabel, Math.min(m.x + 16, W - 330) + 14, Math.max(m.y - 44, 64) + 18, 15, '#ffffff', 'left', '700');
  }
}

// ---- chrome: title bar, message, inventory ----
function drawChrome(c, st) {
  c.fillStyle = '#0b4f4e'; c.fillRect(0, 0, W, 56);
  text(c, "🐸 The Milk Frog's Midnight Store", 22, 29, 22, '#ffffff', 'left', '800');
  const mm = String(Math.floor(st.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(st.elapsed % 60)).padStart(2, '0');
  text(c, `⏱ ${mm}:${ss}   👣 ${st.moves}`, 700, 29, 17, MINT, 'left', '700');
  [[LAYOUT.hintBtn, '💡 Hint'], [LAYOUT.resetBtn, '↺ Reset']].forEach(([b, label]) => {
    box(c, b.x, b.y, b.w, b.h, '#12a19e', '#7fd8c8', 9);
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, '#ffffff', 'center', '800');
  });
  // message + objective strip (full width, above the inventory row)
  c.fillStyle = '#fff6df'; c.fillRect(0, 596, W, 124);
  c.fillStyle = SUN; c.fillRect(0, 596, W, 5);
  text(c, st.message, 24, 614, 18, INK, 'left', '700');
  text(c, '🎯 ' + st.objective, 24, 636, 15.5, TEAL, 'left', '700');
  // inventory of what you have found
  text(c, 'INVENTORY', 24, 682, 14, '#7a6a4a', 'left', '800');
  text(c, 'click an item to hold it', 24, 704, 12, '#7a6a4a', 'left', '600');
  const items = ['card', 'iceKey', 'brassKey'];
  const labels = { card: 'member card', iceKey: 'key in ice', brassKey: 'brass key' };
  items.forEach((id, i) => {
    const x = LAYOUT.invX + i * (LAYOUT.slot + LAYOUT.slotGap), y = LAYOUT.invY;
    const held = hasItem(st, id);
    box(c, x, y, LAYOUT.slot, 62, held ? '#ffffff' : 'rgba(23,58,58,0.08)',
      st.selected === id ? CORAL : '#d9c9a3', 10);
    if (held) {
      drawItemIcon(c, id, x + LAYOUT.slot / 2, y + 24, 40);
      text(c, labels[id], x + LAYOUT.slot / 2, y + 52, 11.5, INK, 'center', '800');
    } else text(c, '·', x + LAYOUT.slot / 2, y + 31, 22, '#c9b995', 'center');
  });
  const locks = [st.registerOpen, st.fridgeOpen, st.won];
  text(c, 'LOCKS', 640, 682, 14, '#7a6a4a', 'left', '800');
  locks.forEach((open, i) => {
    const x = 720 + i * 92;
    box(c, x, LAYOUT.invY, 82, 62, open ? '#c9f2d4' : '#ffd9d4', open ? '#2b8a3e' : CORAL, 10);
    text(c, open ? '✓ OPEN' : '🔒 LOCKED', x + 41, LAYOUT.invY + 22, 13, INK, 'center', '800');
    text(c, ['till', 'fridge', 'door'][i], x + 41, LAYOUT.invY + 46, 12.5, INK, 'center', '800');
  });
  text(c, 'H = hint · Esc = close', 1040, 682, 13.5, '#7a6a4a', 'left', '600');
}

// ---- close-up overlays ----
function overlayPanel(c, title) {
  c.fillStyle = 'rgba(11,79,78,0.55)'; c.fillRect(0, 0, W, H);
  box(c, 360, 96, 560, 500, '#fffaf0', '#d9a05b', 20);
  text(c, title, 640, 140, 27, INK, 'center', '800');
  box(c, 876, 112, 44, 44, CORAL, '#c94f3d', 10);
  text(c, '✕', 898, 135, 22, '#ffffff', 'center', '800');
}
function drawOverlay(c, st, t) {
  const o = st.overlay;
  if (!o) return;
  if (o === 'keypad') {
    overlayPanel(c, '🧾 Register — keypad lock');
    box(c, 500, 176, 280, 64, '#264653', '#173a3a', 12);
    text(c, st.keypad.padEnd(3, '·').split('').join(' '), 640, 209, 38, '#7bf1a8', 'center', '800');
    text(c, 'Three prices, in the order of Tuantuan’s list.', 640, 262, 16, TEAL, 'center', '700');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const x = 516 + (i % 3) * 88, y = 282 + Math.floor(i / 3) * 72;
      box(c, x, y, 76, 60, '#ffffff', '#d9c9a3', 12);
      text(c, k, x + 38, y + 31, 26, INK, 'center', '800');
    });
  } else if (o === 'dial') {
    overlayPanel(c, '🧊 Fridge — three icon dials');
    text(c, 'Click a dial to turn it. The member card remembers the order.', 640, 182, 16, TEAL, 'center', '700');
    st.dials.forEach((v, i) => {
      const cx = 490 + i * 150, cy = 330;
      circle(c, cx, cy, 66, '#e8fbff', '#5aa9c9', 5);
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        circle(c, cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 3.5, '#5aa9c9');
      }
      drawIcon(c, ICONS[v], cx, cy, 72);
      text(c, ICONS[v].toUpperCase(), cx, cy + 92, 16, INK, 'center', '800');
    });
    box(c, 540, 492, 200, 56, TEAL, '#095e5d', 14);
    text(c, 'OPEN FRIDGE', 640, 521, 19, '#ffffff', 'center', '800');
  } else if (o === 'list') {
    overlayPanel(c, '📝 Tuantuan’s shopping list');
    box(c, 470, 190, 340, 300, '#ffffff', '#d9c9a3', 8);
    text(c, 'tonight, in this order ♪', 640, 232, 18, CORAL, 'center', '800');
    ['1.  milk', '2.  pudding', '3.  soda'].forEach((s, i) =>
      text(c, s, 530, 292 + i * 56, 28, INK, 'left', '800'));
    text(c, '“Prices are on the shelf tags!” — Tuantuan', 640, 536, 16, TEAL, 'center', '700');
  } else if (o === 'card') {
    overlayPanel(c, '💳 Milk Frog Mart member card');
    box(c, 440, 220, 400, 230, '#ff8fa3', '#c94f6d', 20);
    box(c, 440, 220, 400, 52, SUN, null, 18);
    text(c, '★ MILK FROG MART ★', 640, 247, 22, INK, 'center', '800');
    drawIcon(c, 'star', 540, 340, 64); drawIcon(c, 'moon', 640, 340, 64); drawIcon(c, 'melon', 740, 340, 64);
    text(c, 'star  →  moon  →  melon', 640, 404, 19, '#7a2340', 'center', '800');
    text(c, '“My three favourites, in order.” — Tuantuan', 640, 512, 16, TEAL, 'center', '700');
  } else if (o === 'door') {
    overlayPanel(c, '🚪 Front door — the last lock');
    drawFrog(c, 500, 300, 0.62, t, 'idle');
    text(c, hasItem(st, 'brassKey') ? 'The warm brass key fits!' :
      hasItem(st, 'iceKey') ? 'A key frozen in ice will not turn…' :
      'One brass keyhole. No key yet.', 700, 280, 20, INK, 'center', '800');
    text(c, 'Outside: a quiet street, almost sunrise.', 700, 322, 16, TEAL, 'center', '700');
    box(c, 560, 420, 280, 60, hasItem(st, 'brassKey') ? TEAL : '#c9b995', '#095e5d', 14);
    text(c, 'TURN THE KEY 🔑', 700, 451, 20, '#ffffff', 'center', '800');
  } else if (o === 'win') {
    c.fillStyle = 'rgba(255,170,90,0.35)'; c.fillRect(0, 0, W, H);
    box(c, 330, 84, 620, 522, '#fffaf0', '#ffb703', 24);
    drawFrog(c, 640, 262, 0.72, t, 'win');
    text(c, '🌅 YOU ESCAPED AT SUNRISE!', 640, 438, 30, INK, 'center', '800');
    const mm = Math.floor(st.elapsed / 60), ss = Math.floor(st.elapsed % 60);
    text(c, `Time ${mm}:${String(ss).padStart(2, '0')} · Moves ${st.moves} · Hints ${st.hintsUsed}`,
      640, 476, 18, TEAL, 'center', '700');
    text(c, 'Tuantuan waves: “Come back tomorrow night ♪”', 640, 504, 16, CORAL, 'center', '700');
    box(c, 520, 532, 240, 48, TEAL, '#095e5d', 14);
    text(c, '↺ PLAY AGAIN', 640, 557, 19, '#ffffff', 'center', '800');
  }
}

function hasItem(st, id) { return st.inventory.includes(id); }

function drawScene(c, st, t) {
  drawRoom(c, st, t);
  drawChrome(c, st);
  drawOverlay(c, st, t);
}
