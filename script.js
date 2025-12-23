/* =========================================================
   SOLO LEVELING SYSTEM — MASTER JS ENGINE
   Pure JavaScript | Game-Style Logic
========================================================= */

/* ---------- GLOBAL DATA ---------- */
const RANKS = ["E", "D", "C", "B", "A", "S"];

const QUEST_POOL = [
  "50 Push-ups",
  "100 Squats",
  "10km Run",
  "Shadow Training",
  "Dungeon Simulation",
  "Mana Control Meditation",
  "Strength Training Lv.1",
  "Agility Drill Lv.1"
];

/* ---------- STATE ---------- */
let state = {
  rankIndex: 0,
  stats: {
    str: 10,
    agi: 10,
    end: 10
  },
  quest: "",
  history: []
};

/* ---------- ELEMENTS ---------- */
const el = {
  rank: document.getElementById("rank"),
  quest: document.getElementById("quest"),
  complete: document.getElementById("complete"),
  str: document.getElementById("str"),
  agi: document.getElementById("agi"),
  end: document.getElementById("end"),
  cinematic: document.getElementById("cinematic"),
  cinematicText: document.getElementById("cinematicText"),
  canvas: document.getElementById("particles")
};

/* ---------- UTILITIES ---------- */
const rand = arr => arr[Math.floor(Math.random() * arr.length)];

function vibrate(pattern) {
  if ("vibrate" in navigator) navigator.vibrate(pattern);
}

/* ---------- SAVE / LOAD ---------- */
function save() {
  localStorage.setItem("soloLevelingSystem", JSON.stringify(state));
}

function load() {
  const data = JSON.parse(localStorage.getItem("soloLevelingSystem"));
  if (data) state = data;
}

/* ---------- UI UPDATE ---------- */
function updateUI() {
  el.rank.textContent = `Rank ${RANKS[state.rankIndex]}`;
  el.quest.textContent = state.quest;
  el.str.textContent = state.stats.str;
  el.agi.textContent = state.stats.agi;
  el.end.textContent = state.stats.end;
}

/* ---------- QUEST SYSTEM ---------- */
function generateQuest() {
  state.quest = rand(QUEST_POOL);
  updateUI();
}

/* ---------- CINEMATIC ---------- */
let cinematicLock = false;

function showCinematic(text, duration = 2200) {
  if (cinematicLock) return;
  cinematicLock = true;

  el.cinematicText.textContent = text;
  el.cinematic.classList.remove("hidden");
  vibrate([80, 40, 120]);

  setTimeout(() => {
    el.cinematic.classList.add("hidden");
    cinematicLock = false;
  }, duration);
}

/* ---------- RANK UP ---------- */
function rankUp() {
  if (state.rankIndex < RANKS.length - 1) {
    state.rankIndex++;

    // Stat scaling
    state.stats.str += 5 + state.rankIndex;
    state.stats.agi += 4 + state.rankIndex;
    state.stats.end += 6 + state.rankIndex;

    showCinematic(`RANK UP : ${RANKS[state.rankIndex]}`);
  } else {
    showCinematic("SHADOW MONARCH");
  }
}

/* ---------- QUEST COMPLETE ---------- */
function completeQuest() {
  showCinematic("QUEST COMPLETE");

  state.history.push({
    quest: state.quest,
    time: Date.now()
  });

  setTimeout(() => {
    rankUp();
    generateQuest();
    updateUI();
    save();
  }, 1300);
}

/* ---------- INPUT ---------- */
el.complete.addEventListener("click", completeQuest);

/* ---------- GAMEPAD SUPPORT ---------- */
function gamepadLoop() {
  const gp = navigator.getGamepads?.()[0];
  if (gp && gp.buttons[0].pressed) {
    completeQuest();
  }
  requestAnimationFrame(gamepadLoop);
}

/* ---------- PARTICLES (GPU STYLE) ---------- */
const ctx = el.canvas.getContext("2d");

function resizeCanvas() {
  el.canvas.width = window.innerWidth;
  el.canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const PARTICLES = Array.from({ length: 120 }, () => ({
  x: Math.random() * el.canvas.width,
  y: Math.random() * el.canvas.height,
  r: Math.random() * 2 + 1,
  s: Math.random() * 0.6 + 0.2
}));

function renderParticles() {
  ctx.clearRect(0, 0, el.canvas.width, el.canvas.height);

  for (const p of PARTICLES) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,234,255,0.18)";
    ctx.fill();

    p.y -= p.s;
    if (p.y < 0) p.y = el.canvas.height;
  }

  requestAnimationFrame(renderParticles);
}

/* ---------- PARALLAX ---------- */
document.addEventListener("mousemove", e => {
  document.querySelectorAll(".panel, .top").forEach(layer => {
    const x = (window.innerWidth / 2 - e.clientX) * 0.02;
    const y = (window.innerHeight / 2 - e.clientY) * 0.02;
    layer.style.transform = `translate(${x}px, ${y}px)`;
  });
});

/* ---------- MOBILE TOUCH INIT ---------- */
document.addEventListener("touchstart", () => {}, { passive: true });

/* ---------- INIT ---------- */
load();
generateQuest();
updateUI();
renderParticles();
gamepadLoop();
const SAVE_KEY = "soloLevelingSave_v1";
const SAVE_VERSION = 1;

let state = {
  version: SAVE_VERSION,

  player: {
    rankIndex: 0,
    stats: {
      str: 10,
      agi: 10,
      end: 10
    }
  },

  quest: {
    current: "",
    history: []
  },

  meta: {
    createdAt: Date.now(),
    lastSaved: Date.now()
  }
};
function saveGame() {
  state.meta.lastSaved = Date.now();

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    console.log(" Game Saved");
  } catch (e) {
    console.error("❌ Save failed", e);
  }
}
function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;

  try {
    const data = JSON.parse(raw);

    // Version check (future proof)
    if (data.version !== SAVE_VERSION) {
      console.warn(" Save version mismatch");
      return false;
    }

    state = data;
    console.log(" Save Loaded");
    return true;

  } catch (e) {
    console.error(" Load failed", e);
    return false;
  }
}
setInterval(() => {
  saveGame();
}, 30000); // every 30 seconds
window.addEventListener("beforeunload", saveGame);
function onQuestComplete() {
  state.quest.history.push({
    quest: state.quest.current,
    time: Date.now()
  });

  saveGame();
}
function resetGame() {
  if (!confirm("Reset all progress?")) return;

  localStorage.removeItem(SAVE_KEY);
  location.reload();
}
function exportSave() {
  const data = localStorage.getItem(SAVE_KEY);
  const blob = new Blob([data], { type: "application/json" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "solo-leveling-save.json";
  a.click();
}
function importSave(file) {
  const reader = new FileReader();
  reader.onload = e => {
    localStorage.setItem(SAVE_KEY, e.target.result);
    location.reload();
  };
  reader.readAsText(file);
}
let difficulty = "normal";

document.getElementById("difficulty").onchange = e => {
  difficulty = e.target.value;
};

function statMultiplier() {
  if (difficulty === "easy") return 1;
  if (difficulty === "hard") return 1.5;
  return 1.2;
}

let difficulty = "normal";

document.getElementById("difficulty").onchange = e => {
  difficulty = e.target.value;
};

function statMultiplier() {
  if (difficulty === "easy") return 1;
  if (difficulty === "hard") return 1.5;
  return 1.2;
}
let questEnd = Date.now() + 12 * 60 * 60 * 1000;

function updateTimer() {
  let diff = questEnd - Date.now();
  if (diff <= 0) {
    document.getElementById("timer").textContent = "QUEST FAILED";
    return;
  }

  let h = Math.floor(diff / 3600000);
  let m = Math.floor(diff % 3600000 / 60000);
  let s = Math.floor(diff % 60000 / 1000);

  timer.textContent = `Time Left: ${h}:${m}:${s}`;
}

setInterval(updateTimer, 1000);
function toggleMode() {
  document.body.classList.toggle("abyss");
}
let soundOn = true;

function toggleSound() {
  soundOn = !soundOn;
}

function playSystemSound() {
  if (!soundOn) return;
  new Audio("system.mp3").play();
}
const achievements = {
  firstQuest: false,
  rankS: false
};

function checkAchievements() {
  if (!achievements.firstQuest) {
    achievements.firstQuest = true;
    showCinematic("ACHIEVEMENT UNLOCKED");
  }

  if (state.rankIndex === 5 && !achievements.rankS) {
    achievements.rankS = true;
    showCinematic("S-RANK ACHIEVED");
  }
}
function viewHistory() {
  history.innerHTML = state.history
    .map(q => `<div>${q.quest}</div>`)
    .join("");
}
function training() {
  state.stats.str += 1;
  state.stats.agi += 1;
  state.stats.end += 1;
  updateUI();
  showCinematic("TRAINING COMPLETE");
}
function prestige() {
  if (state.rankIndex < 5) return;

  state.rankIndex = 0;
  state.stats.str = 5;
  state.stats.agi = 5;
  state.stats.end = 5;

  showCinematic("PRESTIGE ACTIVATED");
}
function openPage(name) {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.remove("active")
  );

  document.getElementById(`page-${name}`).classList.add("active");

  navigator.vibrate?.(30);

  // Update stats page dynamically
  if (name === "stats") {
    document.getElementById("m-str").textContent = state.stats.str;
    document.getElementById("m-agi").textContent = state.stats.agi;
    document.getElementById("m-end").textContent = state.stats.end;
  }

  // Quest history
  if (name === "quests") {
    questHistory.innerHTML = state.history
      .map(q => `<div>• ${q.quest}</div>`)
      .join("");
  }
}let startX = 0;

document.addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
});

document.addEventListener("touchend", e => {
  let diff = e.changedTouches[0].clientX - startX;
  if (diff > 80) openPage("system");
  if (diff < -80) openPage("stats");
});



