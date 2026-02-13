const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;
const SEA_FLOOR_Y = H - 75;
const BOAT_ZONE_HEIGHT = 90;

const levelSpecies = [
  ["Alforreca"],
  ["Alforreca", "Tartaruga"],
  ["Alforreca", "Tartaruga", "Peixe"],
  ["Alforreca", "Tartaruga", "Peixe", "Polvo"],
];

const sprites = {
  Alforreca: "🪼",
  Tartaruga: "🐢",
  Peixe: "🐟",
  Polvo: "🐙",
  Caranguejo: "🦀",
  "roupa velha": "👕",
  latas: "🥫",
  pneu: "🛞",
  caixa: "📦",
  "bicicleta velha": "🚲",
  diver: "🤿",
};

const trashPool = ["roupa velha", "latas", "pneu", "caixa", "bicicleta velha"];

const game = {
  level: 1,
  maxLevels: 4,
  lives: 5,
  score: 0,
  state: "playing",
  diver: {
    x: W / 2,
    y: 130,
    radius: 20,
    speed: 4.2,
    carrying: null,
    immunity: 0,
  },
  trash: [],
  hazards: [],
  crabs: [],
  keys: new Set(),
  lastTime: 0,
  bgImage: null,
};

const bg = new Image();
bg.src = "assets/background.png";
bg.onload = () => (game.bgImage = bg);

function rnd(min, max) {
  return Math.random() * (max - min) + min;
}

function chooseTrash() {
  const shuffled = [...trashPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 4);
}

function spawnLevel(level) {
  const selectedTrash = chooseTrash();
  game.trash = selectedTrash.map((name, idx) => ({
    name,
    x: 160 + idx * 260 + rnd(-60, 60),
    y: SEA_FLOOR_Y - rnd(10, 40),
    radius: 22,
    collected: false,
    delivered: false,
  }));

  game.hazards = [];
  levelSpecies[level - 1].forEach((species, i) => {
    for (let j = 0; j < level + 1; j++) {
      const leftToRight = Math.random() > 0.5;
      game.hazards.push({
        species,
        x: leftToRight ? -80 - j * 120 : W + 80 + j * 120,
        y: rnd(150, SEA_FLOOR_Y - 110),
        radius: 22,
        vx: (leftToRight ? 1 : -1) * rnd(1.2, 2.4 + i * 0.2),
      });
    }
  });

  game.crabs = Array.from({ length: 4 }, (_, i) => ({
    x: 120 + i * 300 + rnd(-40, 40),
    y: SEA_FLOOR_Y - 10,
    radius: 22,
    vx: Math.random() > 0.5 ? 1.2 : -1.2,
  }));

  game.diver.x = W / 2;
  game.diver.y = 140;
  game.diver.carrying = null;
}

function resetGame() {
  game.level = 1;
  game.lives = 5;
  game.score = 0;
  game.state = "playing";
  spawnLevel(1);
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function loseLife() {
  if (game.diver.immunity > 0) return;

  if (game.diver.carrying) {
    game.diver.carrying.collected = false;
    game.diver.carrying.x = game.diver.x;
    game.diver.carrying.y = game.diver.y;
  }

  game.lives -= 1;
  game.diver.immunity = 90;
  game.diver.x = W / 2;
  game.diver.y = 120;
  game.diver.carrying = null;

  if (game.lives <= 0) {
    game.state = "gameover";
  }
}

function update() {
  if (game.state !== "playing") return;

  const d = game.diver;
  const up = game.keys.has("ArrowUp") || game.keys.has("w") || game.keys.has("W");
  const down = game.keys.has("ArrowDown") || game.keys.has("s") || game.keys.has("S");
  const left = game.keys.has("ArrowLeft") || game.keys.has("a") || game.keys.has("A");
  const right = game.keys.has("ArrowRight") || game.keys.has("d") || game.keys.has("D");

  if (up) d.y -= d.speed;
  if (down) d.y += d.speed;
  if (left) d.x -= d.speed;
  if (right) d.x += d.speed;

  d.x = Math.max(30, Math.min(W - 30, d.x));
  d.y = Math.max(60, Math.min(SEA_FLOOR_Y - 10, d.y));

  if (d.immunity > 0) d.immunity -= 1;

  for (const hazard of game.hazards) {
    hazard.x += hazard.vx;
    if (hazard.x < -120) {
      hazard.x = W + 120;
      hazard.y = rnd(150, SEA_FLOOR_Y - 120);
    } else if (hazard.x > W + 120) {
      hazard.x = -120;
      hazard.y = rnd(150, SEA_FLOOR_Y - 120);
    }

    if (dist(d, hazard) < d.radius + hazard.radius - 6) {
      loseLife();
    }
  }

  for (const crab of game.crabs) {
    crab.x += crab.vx;
    if (crab.x < 30 || crab.x > W - 30) crab.vx *= -1;

    if (dist(d, crab) < d.radius + crab.radius - 8) {
      loseLife();
    }
  }

  if (!d.carrying) {
    for (const t of game.trash) {
      if (!t.collected && dist(d, t) < d.radius + t.radius - 4) {
        t.collected = true;
        d.carrying = t;
        break;
      }
    }
  } else {
    d.carrying.x = d.x + 24;
    d.carrying.y = d.y - 18;
    if (d.y < BOAT_ZONE_HEIGHT) {
      d.carrying.delivered = true;
      d.carrying = null;
      game.score += 100;
    }
  }

  const delivered = game.trash.filter((t) => t.delivered).length;
  if (delivered === 4) {
    if (game.level === game.maxLevels) {
      game.state = "victory";
    } else {
      game.level += 1;
      spawnLevel(game.level);
    }
  }
}

function drawBackground() {
  if (game.bgImage) {
    ctx.drawImage(game.bgImage, 0, 0, W, H);
    return;
  }
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#4bd2ff");
  grad.addColorStop(0.45, "#1a96eb");
  grad.addColorStop(1, "#083f8f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#f3df9f";
  ctx.fillRect(0, SEA_FLOOR_Y, W, H - SEA_FLOOR_Y);
}

function drawBoatAndTube() {
  const d = game.diver;
  ctx.fillStyle = "#6b4025";
  ctx.fillRect(W / 2 - 110, 20, 220, 45);
  ctx.fillStyle = "#e7eef7";
  ctx.fillRect(W / 2 - 30, 10, 60, 20);

  ctx.strokeStyle = "#d4f5ff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2, 65);
  ctx.lineTo(d.x, d.y);
  ctx.stroke();
}

function drawEmoji(x, y, emoji, size = 34) {
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, x, y);
}

function drawHUD() {
  const delivered = game.trash.filter((t) => t.delivered).length;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(12, 10, 380, 72);

  ctx.fillStyle = "#ffffff";
  ctx.font = "24px sans-serif";
  ctx.fillText(`Nível: ${game.level}/4   Vidas: ${game.lives}   Pontos: ${game.score}`, 24, 36);
  ctx.fillText(`Lixo entregue: ${delivered}/4`, 24, 65);

  if (game.state === "gameover" || game.state === "victory") {
    ctx.fillStyle = "rgba(0,0,0,0.62)";
    ctx.fillRect(W / 2 - 310, H / 2 - 95, 620, 190);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "48px sans-serif";
    ctx.fillText(game.state === "victory" ? "Vitória! Oceano salvo!" : "Game Over", W / 2, H / 2 - 20);
    ctx.font = "28px sans-serif";
    ctx.fillText("Pressiona Enter para recomeçar", W / 2, H / 2 + 38);
    ctx.textAlign = "left";
  }
}

function draw() {
  drawBackground();
  drawBoatAndTube();

  for (const t of game.trash) {
    if (!t.delivered) drawEmoji(t.x, t.y, sprites[t.name], t.collected ? 28 : 36);
  }

  for (const h of game.hazards) drawEmoji(h.x, h.y, sprites[h.species], 36);
  for (const c of game.crabs) drawEmoji(c.x, c.y, sprites.Caranguejo, 34);

  const diverSize = game.diver.immunity > 0 && game.diver.immunity % 10 < 5 ? 30 : 36;
  drawEmoji(game.diver.x, game.diver.y, sprites.diver, diverSize);

  drawHUD();
}

function tick() {
  update();
  draw();
  requestAnimationFrame(tick);
}

window.addEventListener("keydown", (e) => {
  game.keys.add(e.key);
  if (e.key === "Enter" && (game.state === "gameover" || game.state === "victory")) {
    resetGame();
  }
});

window.addEventListener("keyup", (e) => game.keys.delete(e.key));

resetGame();
tick();
