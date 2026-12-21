// The Milk Frog's Midnight Store — a complete point-and-click escape room in
// one bright frame. Chain: shopping list + shelf price tags (milk $5, pudding
// $8, soda $3) -> register keypad 583 -> member card (star, moon, melon) ->
// fridge icon dials -> key frozen in ice -> microwave warm-up -> brass key ->
// front door -> sunrise. Loaded after audio.js and render.js as classic
// scripts, so the game plays straight from file:// with no network.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const KEYPAD_CODE = '583';
const ICONS = ['melon', 'star', 'moon', 'milk'];
const DIAL_CODE = [1, 2, 0]; // star, moon, melon
const ITEM_NAMES = { card: 'the member card', iceKey: 'the key frozen in ice', brassKey: 'the warm brass key' };

function freshState() {
  return {
    inventory: [], selected: null, overlay: null,
    registerOpen: false, fridgeOpen: false, thawed: false, won: false,
    keypad: '', dials: [0, 2, 3],
    message: 'Midnight. The brightest little store in town — and its door just locked itself.',
    objective: 'Tuantuan the milk-frog clerk is smiling. Examine the room: three locks to sunrise.',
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
  () => !st.registerOpen && 'Tuantuan’s list on the counter names three things, in order. Their prices are on the shelf tags…',
  () => !st.registerOpen && 'Milk $5, pudding $8, soda $3 — the register keypad wants 5 · 8 · 3.',
  () => st.registerOpen && !st.fridgeOpen && 'Read the member card in your inventory. Three favourites, in order — that is the fridge dials.',
  () => st.fridgeOpen && !has('iceKey') && !has('brassKey') && 'Something glints inside the open fridge. Click it.',
  () => has('iceKey') && !st.thawed && 'A frozen key will not turn. Hold it, then click the microwave warm-up.',
  () => has('brassKey') && !st.won && 'Hold the warm brass key, then click the front door.',
];
function useHint() {
  for (const h of HINTS) {
    const tip = h();
    if (tip) { st.hintsUsed++; say('💡 ' + tip); sfx.click(); return; }
  }
  say('💡 You are already out. Enjoy the sunrise!');
}

// ---- puzzle actions ----
function tryKeypadDigit(k) {
  if (k === 'C') { st.keypad = ''; sfx.click(); return; }
  if (k === '⌫') { st.keypad = st.keypad.slice(0, -1); sfx.click(); return; }
  if (st.keypad.length >= 3) return;
  st.keypad += k; sfx.key(); st.moves++;
  if (st.keypad.length === 3) {
    if (st.keypad === KEYPAD_CODE) {
      st.registerOpen = true; st.overlay = null; st.keypad = '';
      sfx.unlock();
      give('card', '🔓 Cha-ching! The till drawer pops open: a pink member card.',
        'Read the member card — then face the fridge dials.');
    } else {
      sfx.denied();
      say('✕ Beep-beep. Wrong prices. The list and the shelf tags agree — check both.');
      st.keypad = '';
    }
  }
}
function tryOpenFridge() {
  st.moves++;
  if (st.dials.join() === DIAL_CODE.join()) {
    st.fridgeOpen = true; st.overlay = null; sfx.unlock();
    say('🔓 Click-hiss! The fridge sighs open. Something brass glints inside the ice…',
      'Click the fridge again and take what is frozen inside.');
  } else {
    sfx.denied();
    say('✕ The dials buzz and refuse. Star, moon, melon — but in whose order?');
  }
}
function clickFridge() {
  if (!st.fridgeOpen) { st.overlay = 'dial'; sfx.click(); return; }
  if (!has('iceKey') && !has('brassKey')) {
    give('iceKey', '🧊 You lift out a brass key frozen solid in a block of ice.',
      'Thaw it: hold the key in ice, then click the microwave.');
  } else { say('Cold drinks, humming happily. Nothing else frozen in here.'); sfx.click(); }
}
function clickMicrowave() {
  if (st.selected === 'iceKey') {
    st.inventory = st.inventory.filter(i => i !== 'iceKey');
    st.selected = null; st.thawed = true; sfx.ding();
    give('brassKey', '🔔 Ding! Steam curls up — a warm brass key, ready to turn.',
      'Hold the brass key, then click the front door.');
  } else if (has('iceKey')) {
    say('The warm-up microwave. Hold the key in ice first, then click here.'); sfx.click();
  } else if (st.thawed) {
    say('Still warm, and smelling faintly of pudding.'); sfx.click();
  } else {
    say('A microwave for midnight snacks. It could thaw something frozen…'); sfx.click();
  }
}
function tryDoorKey() {
  st.moves++;
  if (!has('brassKey')) {
    sfx.denied();
    say(has('iceKey') ? '✕ The frozen key will not even fit. Thaw it first.'
      : '✕ One brass keyhole, no key. The locks must chain together.');
    return;
  }
  st.won = true; st.overlay = 'win'; sfx.win();
  say('🌅 The key turns, the bell jingles — sunrise spills in. You escaped!',
    'Tuantuan waves from the counter. Come back tomorrow night ♪');
}
function clickDoor() {
  if (st.won) return;
  if (st.selected === 'brassKey') { tryDoorKey(); return; }
  st.overlay = 'door'; sfx.click();
}
function clickFrog() {
  sfx.chime();
  if (!st.registerOpen) say('🐸 Tuantuan: “My list is on the counter, prices on the shelves. The till remembers both ♪”');
  else if (!st.fridgeOpen) say('🐸 Tuantuan: “Members know my three favourites. It is printed on the card ♪”');
  else if (!st.thawed) say('🐸 Tuantuan: “Frozen keys love the warm-up microwave ♪”');
  else say('🐸 Tuantuan: “That key, that door, that sunrise. Go on ♪”');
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
  const items = ['card', 'iceKey', 'brassKey'];
  for (let i = 0; i < items.length; i++) {
    const x = LAYOUT.invX + i * (LAYOUT.slot + LAYOUT.slotGap);
    if (inRect(p, { x, y: LAYOUT.invY, w: LAYOUT.slot, h: 66 })) return items[i];
  }
  return null;
}

function onClick(p) {
  if (inRect(p, LAYOUT.hintBtn)) { useHint(); return; }
  if (inRect(p, LAYOUT.resetBtn)) { st = freshState(); sfx.click(); return; }
  const slot = inventorySlotAt(p);
  if (slot && has(slot) && !st.overlay) {
    st.moves++;
    if (slot === 'card') { st.overlay = 'card'; sfx.click(); return; }
    st.selected = st.selected === slot ? null : slot;
    say(st.selected ? `You hold ${ITEM_NAMES[slot]}. Click where to use it.` : 'You put it back.');
    sfx.click();
    return;
  }
  if (st.overlay) { onOverlayClick(p); return; }
  st.moves++;
  if (inRect(p, LAYOUT.register)) {
    if (st.registerOpen) { say('The till drawer is open, coins neatly sorted. The card was the prize.'); sfx.click(); }
    else { st.overlay = 'keypad'; sfx.click(); }
  }
  else if (inRect(p, LAYOUT.list)) { st.overlay = 'list'; sfx.click(); }
  else if (inRect(p, LAYOUT.microwave)) clickMicrowave();
  else if (inRect(p, LAYOUT.fridge)) clickFridge();
  else if (inRect(p, LAYOUT.door)) clickDoor();
  else if (inRect(p, LAYOUT.frog)) clickFrog();
  else if (inRect(p, LAYOUT.shelf)) {
    say('Price tags in plain sight: MILK $5 · PUDDING $8 · SODA $3 — three of them glow gold.');
    sfx.click();
  }
  else say('Bright shelves, soft music, one locked door. Try the list, the till, the fridge — or Tuantuan.');
}

function onOverlayClick(p) {
  const o = st.overlay;
  if (o !== 'win' && inRect(p, { x: 876, y: 112, w: 44, h: 44 })) {
    st.overlay = null; sfx.click(); return;
  }
  if (o === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const x = 516 + (i % 3) * 88, y = 282 + Math.floor(i / 3) * 72;
      if (inRect(p, { x, y, w: 76, h: 60 })) tryKeypadDigit(k);
    });
  } else if (o === 'dial') {
    st.dials.forEach((v, i) => {
      if (inCircle(p, 490 + i * 150, 330, 66)) {
        st.dials[i] = (v + 1) % ICONS.length; st.moves++; sfx.dial();
      }
    });
    if (inRect(p, { x: 540, y: 492, w: 200, h: 56 })) tryOpenFridge();
  } else if (o === 'door') {
    if (inRect(p, { x: 560, y: 420, w: 280, h: 60 })) tryDoorKey();
  } else if (o === 'win') {
    if (inRect(p, { x: 520, y: 540, w: 240, h: 48 })) { st = freshState(); sfx.click(); }
  } else if (o === 'list' || o === 'card') {
    st.overlay = null; sfx.click();
  }
}

function hoverLabelFor(p) {
  if (st.overlay) return '';
  if (inRect(p, LAYOUT.register)) return st.registerOpen ? 'Register (open)' : '⌨ Register — keypad lock';
  if (inRect(p, LAYOUT.list)) return '📝 Tuantuan’s shopping list';
  if (inRect(p, LAYOUT.microwave)) return '♨ Microwave warm-up';
  if (inRect(p, LAYOUT.fridge)) return st.fridgeOpen ? 'Fridge (open)' : '🧊 Fridge — 3 icon dials';
  if (inRect(p, LAYOUT.door)) return '🚪 Front door — brass key';
  if (inRect(p, LAYOUT.frog)) return '🐸 Tuantuan, milk-frog clerk';
  if (inRect(p, LAYOUT.shelf)) return 'Shelves — milk $5 · pudding $8 · soda $3';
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
  else if (st.overlay === 'dial' && /^[1-3]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    st.dials[i] = (st.dials[i] + 1) % ICONS.length; sfx.dial();
  }
  else if (e.key === 'Enter' && st.overlay === 'dial') tryOpenFridge();
  else if (e.key === 'Enter' && st.overlay === 'door') tryDoorKey();
});

// Screenshot presets (?shot=cover|keypad|dial|win): real states of the same
// game, used to capture the entry's screenshots in a browser.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  st.inventory = ['card', 'iceKey'];
  st.registerOpen = true; st.fridgeOpen = true; st.selected = 'iceKey';
  st.dials = [...DIAL_CODE]; st.moves = 16; st.elapsed = 104;
  say('🧊 A brass key, frozen solid. Tuantuan points at the microwave, grinning.',
    'Thaw the key, then unlock the front door before sunrise.');
} else if (shot === 'keypad') {
  st.overlay = 'keypad'; st.keypad = '58'; st.moves = 7; st.elapsed = 48;
  say('Milk $5, pudding $8… one price to go.', 'Open the register keypad lock.');
} else if (shot === 'dial') {
  st.inventory = ['card'];
  st.registerOpen = true; st.overlay = 'dial'; st.dials = [1, 2, 3];
  st.moves = 21; st.elapsed = 167;
  say('Star, moon… and the card says melon. One dial to turn.',
    'Open the fridge icon dials.');
} else if (shot === 'win') {
  st.inventory = ['card', 'brassKey'];
  st.registerOpen = true; st.fridgeOpen = true; st.thawed = true; st.won = true;
  st.dials = [...DIAL_CODE]; st.overlay = 'win';
  st.moves = 29; st.elapsed = 228; st.hintsUsed = 1;
  say('🌅 The key turns, the bell jingles — sunrise spills in. You escaped!',
    'Tuantuan waves from the counter. Come back tomorrow night ♪');
}

function frame(t) {
  if (!st.won && !shot) st.elapsed = (performance.now() - st.startedAt) / 1000;
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr)) {
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b4f4e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawScene(ctx, st, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
