// The Clockmaker's Last Room — a complete point-and-click escape room in one frame.
// Chain: painting clue (7:24) -> keypad drawer -> brass key + note -> glass cabinet
// -> gear -> grandfather clock -> painting swings open -> dial safe (books: 4·1·9)
// -> crystal key -> door rings (sun, moon, star) -> escape.
// Loaded after audio.js and render.js as classic scripts, so the game also
// plays straight from file:// with no server and no network.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const KEYPAD_CODE = '724';
const DIAL_CODE = [4, 1, 9];
const RING_CODE = ['sun', 'moon', 'star'];
const SYMBOLS = ['sun', 'moon', 'star'];
const ITEM_NAMES = { note: 'the note', brassKey: 'the brass key', gear: 'the gear', crystalKey: 'the crystal key' };

function freshState() {
  return {
    inventory: [], selected: null, overlay: null,
    drawerOpen: false, cabinetOpen: false, gearInClock: false,
    safeRevealed: false, safeOpen: false, won: false,
    keypad: '', dials: [0, 0, 0], rings: ['moon', 'star', 'sun'],
    message: 'You wake in the clockmaker’s study. The door is locked — three ways.',
    objective: 'Examine the room. Something here hides a clue in plain sight.',
    moves: 0, hintsUsed: 0, elapsed: 0, startedAt: performance.now(),
    mouse: { x: 0, y: 0 }, hoverLabel: '',
  };
}
let st = freshState();

function say(msg, objective) {
  st.message = msg;
  if (objective) st.objective = objective;
  statusEl.textContent = msg;
}
function give(item, msg, objective) {
  if (!st.inventory.includes(item)) st.inventory.push(item);
  sfx.pickup();
  say(msg, objective);
}
function has(item) { return st.inventory.includes(item); }

const HINTS = [
  () => !st.drawerOpen && 'Look closely at the painting. Its tower clock stopped at a very specific time…',
  () => !st.drawerOpen && 'The drawer keypad wants 3 digits: the hour, then the minutes — 7:24.',
  () => st.drawerOpen && !st.cabinetOpen && 'Hold the brass key (click it below), then click the glass cabinet.',
  () => st.cabinetOpen && !st.gearInClock && 'Hold the gear, then click the grandfather clock’s empty socket.',
  () => st.safeRevealed && !st.safeOpen && 'Three book spines in the cabinet are numbered. They are the safe dials, left to right.',
  () => st.safeOpen && !st.won && 'Turn the door rings to sun, moon, star — then turn the crystal key.',
];
function useHint() {
  for (const h of HINTS) {
    const tip = h();
    if (tip) { st.hintsUsed++; say('💡 ' + tip); sfx.click(); return; }
  }
  say('💡 You are already out. Enjoy the morning!');
}

// ---- puzzle actions ----
function tryKeypadDigit(k) {
  if (k === 'C') { st.keypad = ''; sfx.click(); return; }
  if (k === '⌫') { st.keypad = st.keypad.slice(0, -1); sfx.click(); return; }
  if (st.keypad.length >= 3) return;
  st.keypad += k; sfx.key(); st.moves++;
  if (st.keypad.length === 3) {
    if (st.keypad === KEYPAD_CODE) {
      st.drawerOpen = true; st.overlay = null; st.keypad = '';
      sfx.unlock();
      give('brassKey', '🔓 Click! The drawer slides open: a brass key and a folded note.',
        'Read the note, then find what the brass key opens.');
      st.inventory.push('note');
    } else {
      sfx.denied();
      say('✕ Wrong code. The keypad blinks red and clears.');
      st.keypad = '';
    }
  }
}
function tryOpenSafe() {
  st.moves++;
  if (st.dials.join() === DIAL_CODE.join()) {
    st.safeOpen = true; st.overlay = null; sfx.unlock();
    give('crystalKey', '🔓 The safe sighs open. Inside: a crystal key, cold as moonlight.',
      'The door: set its three rings, then turn the crystal key.');
  } else {
    sfx.denied();
    say('✕ The dials grind and refuse. The numbers live somewhere in this room…');
  }
}
function tryDoorKey() {
  st.moves++;
  if (!has('crystalKey')) { sfx.denied(); say('The crystal keyhole is empty. You need its key first.'); return; }
  if (st.rings.join() !== RING_CODE.join()) {
    sfx.denied();
    say('✕ The key turns halfway, then sticks. The rings are not in tune.');
    return;
  }
  st.won = true; st.overlay = 'win'; sfx.win();
  say('🌅 The door swings wide. Morning, at last!', 'You escaped the clockmaker’s last room.');
}
function clickCabinet() {
  if (st.cabinetOpen) { say('The cabinet stands open. The numbered books — 4, 1, 9 — watch you.'); return; }
  if (st.selected === 'brassKey') {
    st.cabinetOpen = true; st.selected = null; sfx.unlock();
    give('gear', '🔓 The brass key turns. Behind the glass: a heavy clock gear.',
      'A gear belongs in a clock. The grandfather clock is missing one.');
  } else if (has('brassKey')) {
    say('Locked glass. Hold the brass key first (click it in your inventory).');
    sfx.click();
  } else {
    say('A locked glass cabinet. A gear glints inside; three book spines read 4 · 1 · 9.');
    sfx.click();
  }
}
function clickClock() {
  if (st.gearInClock) { say('Tick… tock… The old clock is alive again.'); sfx.click(); return; }
  if (st.selected === 'gear') {
    st.gearInClock = true; st.safeRevealed = true; st.selected = null;
    st.inventory = st.inventory.filter(i => i !== 'gear');
    sfx.chime();
    say('🔔 The gear seats, the clock chimes — and the painting swings aside, revealing a safe!',
      'Open the dial safe behind the painting.');
  } else if (has('gear')) {
    say('An empty gear socket under the pendulum. Hold the gear, then click the clock.');
    sfx.click();
  } else {
    say('A grandfather clock, stopped at 7:24. A gear is missing from its works.');
    sfx.click();
  }
}
function clickPainting() {
  if (st.safeRevealed) {
    if (st.safeOpen) { say('The safe hangs open and empty.'); sfx.click(); }
    else { st.overlay = 'safe'; sfx.click(); }
  } else { st.overlay = 'painting'; sfx.click(); }
}
function clickDesk() {
  if (st.drawerOpen) { say('The open drawer is empty now. The note said it all.'); sfx.click(); }
  else { st.overlay = 'keypad'; sfx.click(); }
}
function clickDoor() {
  if (st.won) return;
  st.overlay = 'door'; sfx.click();
}

// ---- input plumbing ----
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const inCircle = (p, x, y, r) => (p.x - x) ** 2 + (p.y - y) ** 2 <= r * r;

function inventorySlotAt(p) {
  const items = ['note', 'brassKey', 'gear', 'crystalKey'];
  for (let i = 0; i < items.length; i++) {
    const x = LAYOUT.invX + i * (LAYOUT.slot + LAYOUT.slotGap);
    if (inRect(p, { x, y: LAYOUT.invY, w: LAYOUT.slot, h: 62 })) return items[i];
  }
  return null;
}

function onClick(p) {
  if (inRect(p, LAYOUT.hintBtn)) { useHint(); return; }
  if (inRect(p, LAYOUT.resetBtn)) { st = freshState(); sfx.click(); return; }
  const slot = inventorySlotAt(p);
  if (slot && has(slot)) {
    st.moves++;
    if (slot === 'note') { st.overlay = 'note'; sfx.click(); return; }
    st.selected = st.selected === slot ? null : slot;
    say(st.selected ? `You hold ${ITEM_NAMES[slot]}. Click where to use it.` : 'You put it back.');
    sfx.click();
    return;
  }
  if (st.overlay) { onOverlayClick(p); return; }
  st.moves++;
  if (inRect(p, LAYOUT.cabinet)) clickCabinet();
  else if (inRect(p, LAYOUT.drawer) || inRect(p, LAYOUT.desk)) clickDesk();
  else if (inRect(p, LAYOUT.painting)) clickPainting();
  else if (inRect(p, LAYOUT.clock)) clickClock();
  else if (inRect(p, LAYOUT.door)) clickDoor();
  else say('Nothing there but lamplight and dust. Try the painting, desk, cabinet, clock or door.');
}

function onOverlayClick(p) {
  const o = st.overlay;
  if (inRect(p, { x: 876, y: 112, w: 44, h: 44 })) { st.overlay = null; sfx.click(); return; }
  if (o === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const x = 516 + (i % 3) * 88, y = 282 + Math.floor(i / 3) * 72;
      if (inRect(p, { x, y, w: 76, h: 60 })) tryKeypadDigit(k);
    });
  } else if (o === 'safe') {
    st.dials.forEach((v, i) => {
      if (inCircle(p, 490 + i * 150, 360, 66)) {
        st.dials[i] = (v + 1) % 10; st.moves++; sfx.dial();
      }
    });
    if (inRect(p, { x: 540, y: 492, w: 200, h: 56 })) tryOpenSafe();
  } else if (o === 'door') {
    st.rings.forEach((sym, i) => {
      if (inCircle(p, 490 + i * 150, 330, 68)) {
        st.rings[i] = SYMBOLS[(SYMBOLS.indexOf(sym) + 1) % SYMBOLS.length];
        st.moves++; sfx.dial();
      }
    });
    if (inRect(p, { x: 500, y: 506, w: 280, h: 56 })) tryDoorKey();
  } else if (o === 'win') {
    if (inRect(p, { x: 520, y: 442, w: 240, h: 56 })) { st = freshState(); sfx.click(); }
  } else if (o === 'painting' || o === 'note') {
    st.overlay = null; sfx.click();
  }
}

function hoverLabelFor(p) {
  if (st.overlay) return '';
  if (inRect(p, LAYOUT.cabinet)) return st.cabinetOpen ? 'Glass cabinet (open)' : '🔒 Glass cabinet — books 4·1·9';
  if (inRect(p, LAYOUT.desk)) return st.drawerOpen ? 'Desk drawer (open)' : '⌨ Desk drawer — keypad lock';
  if (inRect(p, LAYOUT.painting)) return st.safeRevealed ? '🎛 Dial safe' : '🖼 Painting — look closer';
  if (inRect(p, LAYOUT.clock)) return st.gearInClock ? 'Grandfather clock — ticking' : '🕰 Grandfather clock — gear missing';
  if (inRect(p, LAYOUT.door)) return '🚪 Door — 3 symbol rings + crystal key';
  return '';
}

canvas.addEventListener('pointermove', e => {
  st.mouse = toGame(e);
  st.hoverLabel = hoverLabelFor(st.mouse);
});
canvas.addEventListener('pointerdown', e => onClick(toGame(e)));
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') st.overlay = null;
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (st.overlay === 'keypad' && /^[0-9]$/.test(e.key)) tryKeypadDigit(e.key);
  else if (st.overlay === 'keypad' && e.key === 'Backspace') tryKeypadDigit('⌫');
});

// Screenshot presets (?shot=cover|keypad|safe|win): real states of the same game,
// used to capture the entry's screenshots in a browser.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  st.inventory = ['note', 'brassKey', 'gear'];
  st.drawerOpen = true; st.cabinetOpen = true; st.selected = 'gear';
  st.moves = 14; st.elapsed = 96;
  say('🔓 The brass key turns. Behind the glass: a heavy clock gear.',
    'A gear belongs in a clock. The grandfather clock is missing one.');
} else if (shot === 'keypad') {
  st.overlay = 'keypad'; st.keypad = '72'; st.moves = 6; st.elapsed = 41;
  say('The tower clock stopped at 7:24. Three digits…', 'Open the keypad drawer on the desk.');
} else if (shot === 'safe') {
  st.inventory = ['note', 'brassKey'];
  st.drawerOpen = true; st.cabinetOpen = true; st.gearInClock = true;
  st.safeRevealed = true; st.overlay = 'safe'; st.dials = [4, 1, 8];
  st.moves = 23; st.elapsed = 158;
  say('The books remember: 4 · 1 · 9. One dial to go…', 'Open the dial safe behind the painting.');
} else if (shot === 'win') {
  st.inventory = ['note', 'brassKey', 'crystalKey'];
  st.drawerOpen = true; st.cabinetOpen = true; st.gearInClock = true;
  st.safeRevealed = true; st.safeOpen = true; st.won = true;
  st.rings = [...RING_CODE]; st.overlay = 'win';
  st.moves = 31; st.elapsed = 214; st.hintsUsed = 1;
  say('🌅 The door swings wide. Morning, at last!', 'You escaped the clockmaker’s last room.');
}

function frame(t) {
  if (!st.won && !shot) st.elapsed = (performance.now() - st.startedAt) / 1000;
  // letterbox: fit 1280x720 into the window, centred
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr)) {
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0f16'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawScene(ctx, st, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
