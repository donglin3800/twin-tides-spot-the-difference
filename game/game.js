// Twin Tides game logic. scenes.js loads first and provides LEVELS.
const W = 560;
const H = 420;

const els = {
  tabs: document.getElementById("level-tabs"),
  title: document.getElementById("level-title"),
  subtitle: document.getElementById("level-subtitle"),
  remaining: document.getElementById("remaining"),
  foundCount: document.getElementById("found-count"),
  foundDots: document.getElementById("found-dots"),
  timer: document.getElementById("timer"),
  score: document.getElementById("score"),
  mistakes: document.getElementById("mistakes"),
  hintsLeft: document.getElementById("hints-left"),
  hintBtn: document.getElementById("hint-btn"),
  message: document.getElementById("message"),
  left: document.getElementById("board-left"),
  right: document.getElementById("board-right"),
  wrapLeft: document.getElementById("wrap-left"),
  wrapRight: document.getElementById("wrap-right"),
  complete: document.getElementById("complete"),
  completeTitle: document.getElementById("complete-title"),
  completeStats: document.getElementById("complete-stats"),
  stars: document.getElementById("stars"),
  best: document.getElementById("best-score"),
  soundBtn: document.getElementById("sound-btn"),
};

const state = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  score: 0,
  hints: 3,
  startedAt: null,
  elapsed: 0,
  finished: false,
  streak: 0,
  cursor: { x: W / 2, y: H / 2, side: 0, visible: false },
  marks: [], // transient wrong-click crosses {x, y, side, at}
  hintMark: null, // {x, y, at}
  popAt: new Map(), // diff index -> timestamp for the ring pop
  sound: true,
  frozenTime: null, // screenshot/demo states pin the clock
};

const praise = [
  "Found it. Sharp eyes.",
  "Yes — that one was hiding in plain sight.",
  "Got it. The twin gives up another secret.",
  "Exactly right.",
  "Spotted. Keep going.",
];
const misses = [
  "Those two agree there. Look again.",
  "No difference at that spot.",
  "The twins match there — try elsewhere.",
];

let audio = null;
function tone(freq, dur = 0.14, type = "sine", gain = 0.12, when = 0) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    /* sound is a garnish, never a blocker */
  }
}
const sfx = {
  found: () => { tone(880, 0.16); tone(1318, 0.22, "sine", 0.1, 0.09); },
  miss: () => tone(196, 0.18, "triangle", 0.1),
  hint: () => { tone(659, 0.12); tone(988, 0.16, "sine", 0.09, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "sine", 0.11, i * 0.13)),
};

function level() {
  return LEVELS[state.level];
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function currentElapsed() {
  if (state.frozenTime !== null) return state.frozenTime;
  if (state.startedAt === null) return state.elapsed;
  return state.elapsed + (performance.now() - state.startedAt) / 1000;
}

function say(text, bad = false) {
  els.message.textContent = text;
  els.message.classList.toggle("bad", bad);
}

function buildTabs() {
  els.tabs.innerHTML = "";
  LEVELS.forEach((lv, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span class="tab-num">${i + 1}</span>${lv.name}`;
    b.classList.toggle("active", i === state.level);
    b.addEventListener("click", () => startLevel(i));
    els.tabs.appendChild(b);
  });
}

function syncHud() {
  const total = level().diffs.length;
  const left = total - state.found.size;
  els.remaining.textContent = left;
  els.foundCount.textContent = `${state.found.size} / ${total}`;
  els.foundDots.innerHTML = level().diffs
    .map((_, i) => `<i class="${state.found.has(i) ? "on" : ""}"></i>`)
    .join("");
  els.score.textContent = state.score;
  els.mistakes.textContent = state.mistakes;
  els.hintsLeft.textContent = `${state.hints} left · H`;
  els.hintBtn.disabled = state.hints <= 0 || state.finished;
  els.timer.textContent = fmtTime(currentElapsed());
  const best = Number(localStorage.getItem(`twin-tides-best-${state.level}`) || 0);
  els.best.textContent = best ? `Best on this picture: ${best}` : "";
}

function drawBoard(canvas, alt, side) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  level().paint(ctx, alt);
  const now = performance.now();

  // Found markers: gold rings on both pictures.
  for (const i of state.found) {
    const d = level().diffs[i];
    const age = now - (state.popAt.get(i) || 0);
    const pop = age < 320 ? 1 + Math.sin((age / 320) * Math.PI) * 0.35 : 1;
    const r = Math.max(24, d.r * 0.78) * pop;
    ctx.strokeStyle = "rgba(23,35,59,0.55)";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#f2b33d";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#f2b33d";
    ctx.beginPath(); ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a2a05";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 4.5, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1.2, d.y - r * 0.72 + 3.6);
    ctx.lineTo(d.x + r * 0.72 + 4.8, d.y - r * 0.72 - 3.8);
    ctx.stroke();
  }

  // Hint pulse.
  if (state.hintMark) {
    const age = now - state.hintMark.at;
    if (age < 1600) {
      const phase = (age % 800) / 800;
      ctx.strokeStyle = `rgba(239,111,92,${0.95 - phase * 0.7})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.arc(state.hintMark.x, state.hintMark.y, 26 + phase * 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      state.hintMark = null;
    }
  }

  // Wrong-click crosses fade out.
  state.marks = state.marks.filter((m) => now - m.at < 750);
  for (const m of state.marks) {
    if (m.side !== side) continue;
    const a = 1 - (now - m.at) / 750;
    ctx.strokeStyle = `rgba(194,67,47,${a})`;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11); ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11); ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }

  // Keyboard ring.
  if (state.cursor.visible && state.cursor.side === side && !state.finished) {
    const { x, y } = state.cursor;
    ctx.strokeStyle = "rgba(23,35,59,0.6)";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ef6f5c";
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function draw() {
  drawBoard(els.left, false, 0);
  drawBoard(els.right, true, 1);
}

function startLevel(i, preset = null) {
  state.level = i;
  state.found = new Set(preset?.found || []);
  state.mistakes = preset?.mistakes || 0;
  state.score = preset?.score || 0;
  state.hints = preset?.hints ?? 3;
  state.elapsed = 0;
  state.startedAt = preset ? null : performance.now();
  state.frozenTime = preset?.time ?? null;
  state.finished = false;
  state.streak = 0;
  state.marks = [];
  state.hintMark = null;
  state.popAt = new Map([...state.found].map((d) => [d, 0]));
  state.cursor = { x: W / 2, y: H / 2, side: 0, visible: false };
  els.title.textContent = level().name;
  els.subtitle.textContent = level().sub;
  els.complete.hidden = true;
  buildTabs();
  say(preset?.message || "Click either picture when you spot a difference.");
  syncHud();
  draw();
}

function guess(x, y, side) {
  if (state.finished) return;
  if (state.startedAt === null && state.frozenTime === null) {
    state.startedAt = performance.now();
  }
  const diffs = level().diffs;
  let hit = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) {
      hit = i;
      bestDist = dist;
    }
  });

  if (hit >= 0) {
    state.found.add(hit);
    state.popAt.set(hit, performance.now());
    state.streak += 1;
    const gained = 100 + Math.min(50, (state.streak - 1) * 10);
    state.score += gained;
    sfx.found();
    const left = diffs.length - state.found.size;
    if (left > 0) {
      say(`${praise[Math.floor(Math.random() * praise.length)]} +${gained} — ${left} to go.`);
    }
    syncHud();
    draw();
    if (left === 0) finishLevel();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.marks.push({ x, y, side, at: performance.now() });
    const wrap = side === 0 ? els.wrapLeft : els.wrapRight;
    wrap.classList.remove("shake");
    void wrap.offsetWidth;
    wrap.classList.add("shake");
    sfx.miss();
    say(misses[Math.floor(Math.random() * misses.length)], true);
    syncHud();
    draw();
  }
}

function finishLevel() {
  state.finished = true;
  state.elapsed = currentElapsed();
  state.startedAt = null;
  const timeBonus = Math.max(0, 300 - Math.floor(state.elapsed) * 2);
  state.score += timeBonus;
  const key = `twin-tides-best-${state.level}`;
  const best = Number(localStorage.getItem(key) || 0);
  if (state.score > best) localStorage.setItem(key, String(state.score));
  const stars = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
  els.stars.innerHTML = "★".repeat(stars) + `<span class="dim">${"★".repeat(3 - stars)}</span>`;
  els.completeTitle.textContent = `${level().name} complete`;
  els.completeStats.textContent =
    `${level().diffs.length} differences in ${fmtTime(state.elapsed)} · ` +
    `${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"} · ` +
    `time bonus +${timeBonus} · score ${state.score}`;
  document.getElementById("next-btn").textContent =
    state.level < LEVELS.length - 1 ? "Next picture" : "Back to the harbor";
  els.complete.hidden = false;
  say("Every difference found. The twins agree at last.");
  sfx.win();
  confetti();
  syncHud();
  draw();
}

function confetti() {
  const colors = ["#f2b33d", "#0e7c86", "#ef6f5c", "#8fd694", "#7fc8e8"];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 3800);
  }
}

function useHint() {
  if (state.finished || state.hints <= 0) return;
  const remaining = level().diffs
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => !state.found.has(i));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintMark = { x: pick.d.x, y: pick.d.y, at: performance.now() };
  sfx.hint();
  say(`Hint: look around ${pick.d.label}.`);
  syncHud();
  draw();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

for (const [canvas, side] of [[els.left, 0], [els.right, 1]]) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { x: p.x, y: p.y, side, visible: false };
    guess(p.x, p.y, side);
  });
}

els.hintBtn.addEventListener("click", useHint);
document.getElementById("restart-btn").addEventListener("click", () => startLevel(state.level));
document.getElementById("again-btn").addEventListener("click", () => startLevel(state.level));
document.getElementById("next-btn").addEventListener("click", () => {
  startLevel((state.level + 1) % LEVELS.length);
});
els.soundBtn.addEventListener("click", () => {
  state.sound = !state.sound;
  els.soundBtn.textContent = state.sound ? "Sound on" : "Sound off";
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};
document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (MOVE_KEYS[key]) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 16;
    const [dx, dy] = MOVE_KEYS[key];
    state.cursor.x = Math.min(W - 8, Math.max(8, state.cursor.x + dx * step));
    state.cursor.y = Math.min(H - 8, Math.max(8, state.cursor.y + dy * step));
    state.cursor.visible = true;
    draw();
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement?.tagName === "BUTTON") return;
    event.preventDefault();
    state.cursor.visible = true;
    guess(state.cursor.x, state.cursor.y, state.cursor.side);
  } else if (key === "q" || key === "e") {
    state.cursor.side = key === "q" ? 0 : 1;
    state.cursor.visible = true;
    draw();
  } else if (key === "h") {
    useHint();
  } else if (key === "r") {
    startLevel(state.level);
  } else if (key === "m") {
    els.soundBtn.click();
  } else if (["1", "2", "3", "4"].includes(key)) {
    startLevel(Number(key) - 1);
  }
});

// Animation loop: timer, fading marks, hint pulse, ring pops.
function frame() {
  if (!state.finished && state.frozenTime === null) {
    els.timer.textContent = fmtTime(currentElapsed());
  }
  if (state.marks.length || state.hintMark ||
      [...state.popAt.values()].some((t) => performance.now() - t < 340)) {
    draw();
  }
  requestAnimationFrame(frame);
}

// A shareable mid-game state: ?level=2&found=3&time=74&score=340&mistakes=1
function presetFromUrl() {
  const q = new URLSearchParams(location.search);
  if (!q.has("level") && !q.has("found")) return null;
  const lvl = Math.min(LEVELS.length - 1, Math.max(0, Number(q.get("level") || 1) - 1));
  const foundCount = Math.min(
    LEVELS[lvl].diffs.length - 1,
    Math.max(0, Number(q.get("found") || 0)),
  );
  return {
    level: lvl,
    preset: {
      found: Array.from({ length: foundCount }, (_, i) => i),
      time: Number(q.get("time") || 64),
      score: Number(q.get("score") || foundCount * 110),
      mistakes: Number(q.get("mistakes") || 1),
      hints: Number(q.get("hints") ?? 2),
      message: q.get("message") || "Found it. Sharp eyes.",
    },
  };
}

const preset = presetFromUrl();
if (preset) startLevel(preset.level, preset.preset);
else startLevel(0);
requestAnimationFrame(frame);
