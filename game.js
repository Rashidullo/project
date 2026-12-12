/* =========================================================
   SUBWAY SURFERS 3D — Three.js
   ========================================================= */
(function () {
'use strict';

/* ---------- 1. KONSTANTALAR ---------- */
var canvas = document.getElementById('game');
var W = 800;
var H = 600;

var LANES   = [-2.2, 0, 2.2];
var GRAVITY = 48;
var JUMP_V  = 15;
var ROLL_TIME = 0.55;

var BASE_SPEED = 22;
var MAX_SPEED  = 52;

var SPAWN_Z   = -90;
var DESPAWN_Z = 8;

var KEY_HIGH  = 'subwaySurfers.highScore';
var KEY_COINS = 'subwaySurfers.totalCoins';

/* ---------- 2. DOM ---------- */
var scoreEl      = document.getElementById('score');
var coinsEl      = document.getElementById('coins');
var highEl       = document.getElementById('highscore');
var startScreen  = document.getElementById('start-screen');
var overScreen   = document.getElementById('gameover-screen');
var finalScoreEl = document.getElementById('final-score');
var finalCoinsEl = document.getElementById('final-coins');
var finalHighEl  = document.getElementById('final-highscore');
var newRecordEl  = document.getElementById('new-record');

/* ---------- 3. THREE SETUP ---------- */
var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

var scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9e8);
scene.fog = new THREE.Fog(0x87b9e8, 40, 110);

var camera = new THREE.PerspectiveCamera(62, W / H, 0.1, 300);
camera.position.set(0, 5.2, 8);
camera.lookAt(0, 1.2, -12);

/* ---------- 4. YORUG'LIK ---------- */
scene.add(new THREE.AmbientLight(0xffffff, 0.55));
scene.add(new THREE.HemisphereLight(0xc8e0ff, 0x443322, 0.55));

var sun = new THREE.DirectionalLight(0xfff2cc, 1.35);
sun.position.set(8, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.width  = 1024;
sun.shadow.mapSize.height = 1024;
sun.shadow.camera.left   = -14;
sun.shadow.camera.right  = 14;
sun.shadow.camera.top    = 20;
sun.shadow.camera.bottom = -6;
sun.shadow.camera.near   = 1;
sun.shadow.camera.far    = 60;
sun.shadow.bias = -0.0005;
scene.add(sun);

/* ---------- 5. DUNYO ---------- */
var groundGeo = new THREE.BoxGeometry(9, 0.3, 240);
var groundMat = new THREE.MeshStandardMaterial({ color: 0x3d3d4a, roughness: 0.95 });
var ground = new THREE.Mesh(groundGeo, groundMat);
ground.position.set(0, -0.15, -60);
ground.receiveShadow = true;
scene.add(ground);

var divMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.7 });
[-1.1, 1.1].forEach(function (x) {
  var div = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 240), divMat);
  div.position.set(x, 0.015, -60);
  div.receiveShadow = true;
  scene.add(div);
});

var edgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
[-3.22, 3.22].forEach(function (x) {
  var edge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 240), edgeMat);
  edge.position.set(x, 0.015, -60);
  edge.receiveShadow = true;
  scene.add(edge);
});

/* shpallar (sleepers) */
var sleeperMat = new THREE.MeshStandardMaterial({ color: 0x25252e, roughness: 1.0 });
var sleeperGroup = new THREE.Group();
scene.add(sleeperGroup);
var SLEEPER_COUNT = 70;
var SLEEPER_SPACING = 4;
var SLEEPER_WRAP = SLEEPER_COUNT * SLEEPER_SPACING;
for (var i = 0; i < SLEEPER_COUNT; i++) {
  var s = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.06, 0.25), sleeperMat);
  s.position.set(0, 0.02, -i * SLEEPER_SPACING);
  s.receiveShadow = true;
  sleeperGroup.add(s);
}

/* relslar */
var railMat = new THREE.MeshStandardMaterial({ color: 0x888899, roughness: 0.6, metalness: 0.3 });
[-3.7, 3.7].forEach(function (x) {
  var rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 240), railMat);
  rail.position.set(x, 0.6, -60);
  rail.castShadow = true;
  rail.receiveShadow = true;
  scene.add(rail);
});

/* binolar */
for (var bi = 0; bi < 40; bi++) {
  var bw = 2 + Math.random() * 5;
  var bh = 6 + Math.random() * 18;
  var bd = 2 + Math.random() * 4;
  var bgeo = new THREE.BoxGeometry(bw, bh, bd);
  var hue = 0.55 + Math.random() * 0.1;
  var bcol = new THREE.Color().setHSL(hue, 0.15, 0.12 + Math.random() * 0.12);
  var bmat = new THREE.MeshStandardMaterial({ color: bcol });
  var bmesh = new THREE.Mesh(bgeo, bmat);
  var side = Math.random() < 0.5 ? -1 : 1;
  bmesh.position.set(
    side * (7 + Math.random() * 10),
    bh / 2 - 1,
    -15 - Math.random() * 110
  );
  scene.add(bmesh);
}

/* ---------- 6. O'YINCHI MODELI ---------- */
var playerGroup = new THREE.Group();
scene.add(playerGroup);

var skinMat  = new THREE.MeshStandardMaterial({ color: 0xffd9a8, roughness: 0.7 });
var shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.5, metalness: 0.1 });
var pantsMat = new THREE.MeshStandardMaterial({ color: 0x0d47a1, roughness: 0.6 });
var eyeMat   = new THREE.MeshStandardMaterial({ color: 0x111111 });

var bodyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.6, 8, 16), shirtMat);
bodyMesh.position.y = 1.0;
bodyMesh.castShadow = true;
playerGroup.add(bodyMesh);

var headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 20), skinMat);
headMesh.position.y = 1.85;
headMesh.castShadow = true;
playerGroup.add(headMesh);

var eyeGeo = new THREE.SphereGeometry(0.045, 8, 8);
var eyeL = new THREE.Mesh(eyeGeo, eyeMat);
eyeL.position.set(-0.11, 1.92, 0.26);
playerGroup.add(eyeL);
var eyeR = new THREE.Mesh(eyeGeo, eyeMat);
eyeR.position.set(0.11, 1.92, 0.26);
playerGroup.add(eyeR);

var armGeo = new THREE.CapsuleGeometry(0.075, 0.35, 4, 8);
var armL = new THREE.Mesh(armGeo, skinMat);
armL.position.set(-0.44, 1.05, 0);
armL.castShadow = true;
playerGroup.add(armL);
var armR = new THREE.Mesh(armGeo, skinMat);
armR.position.set(0.44, 1.05, 0);
armR.castShadow = true;
playerGroup.add(armR);

var legGeo = new THREE.CapsuleGeometry(0.09, 0.5, 4, 8);
var legL = new THREE.Mesh(legGeo, pantsMat);
legL.position.set(-0.16, 0.35, 0);
legL.castShadow = true;
playerGroup.add(legL);
var legR = new THREE.Mesh(legGeo, pantsMat);
legR.position.set(0.16, 0.35, 0);
legR.castShadow = true;
playerGroup.add(legR);

/* ---------- 7. TO'SIQ VA TANGA MATERIALARI ---------- */
var obstMatLow  = new THREE.MeshStandardMaterial({ color: 0xff7043, roughness: 0.6, metalness: 0.1 });
var obstMatHigh = new THREE.MeshStandardMaterial({ color: 0x42a5f5, roughness: 0.6, metalness: 0.1 });
var obstMatFull = new THREE.MeshStandardMaterial({ color: 0x7e57c2, roughness: 0.6, metalness: 0.1 });

var OBSTACLES = {
  low:  { yMin: 0.0, yMax: 0.9, w: 1.5, depth: 0.9, mat: obstMatLow  },
  high: { yMin: 1.3, yMax: 2.5, w: 1.5, depth: 0.9, mat: obstMatHigh },
  full: { yMin: 0.0, yMax: 2.4, w: 1.5, depth: 0.9, mat: obstMatFull }
};

var coinGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.08, 20);
var coinMat = new THREE.MeshStandardMaterial({
  color: 0xffcc33,
  roughness: 0.2,
  metalness: 0.9,
  emissive: 0x886600,
  emissiveIntensity: 0.25
});

/* ---------- 8. O'YIN HOLATI ---------- */
var game = {
  state: 'menu',
  time: 0,
  score: 0,
  coins: 0,
  distance: 0,
  speed: BASE_SPEED,
  entities: [],
  particles: [],
  spawnTimer: 0,
  nextSpawn: 1.2,
  shake: 0
};

var player = {
  lane: 1,
  x: 0,
  y: 0,
  vy: 0,
  onGround: true,
  rolling: false,
  rollTimer: 0,
  runPhase: 0,
  squash: 1
};

/* ---------- 9. OVOZ ---------- */
var audioCtx = null;
function beep(freq, dur, type, vol) {
  try {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var t = audioCtx.currentTime;
    var o = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch (e) {}
}

/* ---------- 10. STORAGE ---------- */
function getHighScore() {
  try {
    var v = parseInt(localStorage.getItem(KEY_HIGH), 10);
    return isNaN(v) ? 0 : v;
  } catch (e) { return 0; }
}
function setHighScore(v) {
  try { localStorage.setItem(KEY_HIGH, String(v)); } catch (e) {}
}
function addTotalCoins(n) {
  try {
    var v = parseInt(localStorage.getItem(KEY_COINS), 10) || 0;
    localStorage.setItem(KEY_COINS, String(v + n));
  } catch (e) {}
}

/* ---------- 11. YORDAMCHI ---------- */
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function clearEntities() {
  for (var i = 0; i < game.entities.length; i++) {
    if (game.entities[i].mesh) scene.remove(game.entities[i].mesh);
  }
  game.entities = [];
  for (var j = 0; j < game.particles.length; j++) {
    var p = game.particles[j];
    if (p.mesh) {
      scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    }
  }
  game.particles = [];
}

/* ---------- 12. BOSHLASH / TUGASH ---------- */
function startGame() {
  clearEntities();

  game.state = 'playing';
  game.score = 0;
  game.coins = 0;
  game.distance = 0;
  game.speed = BASE_SPEED;
  game.spawnTimer = 0;
  game.nextSpawn = 1.3;
  game.shake = 0;

  player.lane = 1;
  player.x = 0;
  player.y = 0;
  player.vy = 0;
  player.onGround = true;
  player.rolling = false;
  player.rollTimer = 0;
  player.runPhase = 0;
  player.squash = 1;

  playerGroup.position.set(0, 0, 0);
  playerGroup.rotation.set(0, 0, 0);
  playerGroup.scale.set(1, 1, 1);

  scoreEl.textContent = '0';
  coinsEl.textContent = '0';
  highEl.textContent = getHighScore();

  startScreen.classList.add('hidden');
  overScreen.classList.add('hidden');

  beep(660, 0.12, 'triangle', 0.05);
  setTimeout(function () { beep(880, 0.16, 'triangle', 0.05); }, 110);
}

function crash() {
  if (game.state !== 'playing') return;
  game.state = 'over';
  game.shake = 1;

  addParticles(player.x, player.y + 1.0, 0, 0xff5252, 24, 1.7);
  addParticles(player.x, player.y + 0.5, 0, 0xffd166, 16, 1.3);
  beep(140, 0.45, 'sawtooth', 0.09);
  setTimeout(function () { beep(90, 0.55, 'sawtooth', 0.07); }, 90);

  addTotalCoins(game.coins);

  var prev = getHighScore();
  var isRecord = game.score > prev;
  if (isRecord) setHighScore(game.score);

  finalScoreEl.textContent = game.score;
  finalCoinsEl.textContent = game.coins;
  finalHighEl.textContent  = isRecord ? game.score : prev;

  if (isRecord) newRecordEl.classList.remove('hidden');
  else          newRecordEl.classList.add('hidden');

  highEl.textContent = getHighScore();

  setTimeout(function () {
    overScreen.classList.remove('hidden');
  }, 480);
}

/* ---------- 13. HARAKATLAR ---------- */
function moveLeft() {
  if (game.state !== 'playing') return;
  if (player.lane > 0) {
    player.lane--;
    beep(520, 0.05, 'sine', 0.02);
  }
}

function moveRight() {
  if (game.state !== 'playing') return;
  if (player.lane < 2) {
    player.lane++;
    beep(520, 0.05, 'sine', 0.02);
  }
}

function jump() {
  if (game.state !== 'playing') return;
  if (player.onGround) {
    player.vy = JUMP_V;
    player.onGround = false;
    player.rolling = false;
    player.rollTimer = 0;
    player.squash = 0.85;
    beep(430, 0.11, 'square', 0.035);
  }
}

function roll() {
  if (game.state !== 'playing') return;
  if (player.rolling) return;
  player.rolling = true;
  player.rollTimer = ROLL_TIME;
  if (!player.onGround) player.vy = Math.min(player.vy, -20);
  beep(260, 0.09, 'square', 0.03);
}

/* ---------- 14. INPUT ---------- */
document.addEventListener('keydown', function (e) {
  var k = e.key;

  if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
    e.preventDefault(); moveLeft();
  } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
    e.preventDefault(); moveRight();
  } else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ' || k === 'Spacebar') {
    e.preventDefault(); jump();
  } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
    e.preventDefault(); roll();
  } else if (k === 'Enter') {
    if (game.state !== 'playing') startGame();
  }
});

var touchStart = null;
canvas.addEventListener('touchstart', function (e) {
  var t = e.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });

canvas.addEventListener('touchend', function (e) {
  if (!touchStart) return;
  var t = e.changedTouches[0];
  var dx = t.clientX - touchStart.x;
  var dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 26 && Math.abs(dy) < 26) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0) moveRight(); else moveLeft();
  } else {
    if (dy > 0) roll(); else jump();
  }
}, { passive: true });

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);

/* ---------- 15. SPAWN ---------- */
function addObstacle(lane, type, z) {
  var p = OBSTACLES[type];
  var h = p.yMax - p.yMin;
  var geo = new THREE.BoxGeometry(p.w, h, p.depth);
  var mesh = new THREE.Mesh(geo, p.mat);
  mesh.position.set(LANES[lane], (p.yMin + p.yMax) / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  game.entities.push({
    type: 'obstacle',
    kind: type,
    mesh: mesh,
    x: LANES[lane],
    z: z,
    yMin: p.yMin,
    yMax: p.yMax,
    w: p.w,
    depth: p.depth
  });
}

function addCoin(x, y, z) {
  var mesh = new THREE.Mesh(coinGeo, coinMat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.rotation.order = 'YXZ';
  mesh.rotation.x = Math.PI / 2;
  scene.add(mesh);
  game.entities.push({
    type: 'coin',
    mesh: mesh,
    x: x,
    y: y,
    z: z,
    phase: Math.random() * 6.28
  });
}

function spawnCoinLine(z, lane, count, arc) {
  for (var i = 0; i < count; i++) {
    var t = count > 1 ? i / (count - 1) : 0;
    var y = 1.0;
    if (arc) y = 0.95 + Math.sin(t * Math.PI) * 1.35;
    addCoin(LANES[lane], y, z - i * 2.2);
  }
}

function spawnWave() {
  var z = SPAWN_Z;
  var diff = Math.min(1, game.distance / 2600);

  if (Math.random() < 0.2) {
    var lane = Math.floor(Math.random() * 3);
    spawnCoinLine(z, lane, 5, Math.random() < 0.35);
    return;
  }

  var lanes = shuffle([0, 1, 2]);
  var blockedCount = (Math.random() < 0.12 + diff * 0.42) ? 2 : 1;

  for (var i = 0; i < blockedCount; i++) {
    var lane = lanes[i];
    var r = Math.random();
    var kind;
    if (r < 0.38)      kind = 'low';
    else if (r < 0.72) kind = 'high';
    else               kind = 'full';
    addObstacle(lane, kind, z);
  }

  var freeLanes = lanes.slice(blockedCount);
  if (Math.random() < 0.68 && freeLanes.length > 0) {
    var freeLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
    spawnCoinLine(z, freeLane, 4, false);
  }
}

function updateSpawning(dt) {
  game.spawnTimer += dt;
  if (game.spawnTimer >= game.nextSpawn) {
    game.spawnTimer = 0;
    var base = Math.max(0.62, 1.15 - game.distance / 6000);
    game.nextSpawn = base * (0.85 + Math.random() * 0.4);
    spawnWave();
  }
}

/* ---------- 16. ZARRALAR ---------- */
function addParticles(x, y, z, color, count, power) {
  for (var i = 0; i < count; i++) {
    var size = 0.06 + Math.random() * 0.1;
    var geo = new THREE.SphereGeometry(size, 6, 6);
    var mat = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 1
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);

    var life = 0.55 + Math.random() * 0.45;
    game.particles.push({
      mesh: mesh,
      vx: (Math.random() - 0.5) * 4.5 * power,
      vy: (Math.random() * 0.85 + 0.25) * 5.5 * power,
      vz: (Math.random() - 0.5) * 4.5 * power,
      life: life,
      maxLife: life
    });
  }
}

function updateParticles(dt) {
  var move = (game.state === 'playing') ? game.speed * dt : 0;
  for (var i = game.particles.length - 1; i >= 0; i--) {
    var p = game.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
      game.particles.splice(i, 1);
      continue;
    }
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt + move;
    p.vy -= 13 * dt;
    if (p.mesh.position.y < 0) {
      p.mesh.position.y = 0;
      p.vy *= -0.35;
    }
    p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
  }
}

/* ---------- 17. UPDATE ---------- */
function updatePlayer(dt) {
  var targetX = LANES[player.lane];
  var diff = targetX - player.x;
  player.x += diff * Math.min(1, dt * 18);
  if (Math.abs(targetX - player.x) < 0.008) player.x = targetX;

  if (!player.onGround) {
    player.vy -= GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y <= 0) {
      player.y = 0;
      player.vy = 0;
      player.onGround = true;
      player.squash = 1.18;
    }
  }

  if (player.rollTimer > 0) {
    player.rollTimer -= dt;
    if (player.rollTimer <= 0) {
      player.rollTimer = 0;
      player.rolling = false;
    }
  }

  player.runPhase += dt * (9 + game.speed * 0.28);
  player.squash += (1 - player.squash) * Math.min(1, dt * 12);

  /* MUHIM: sakrash balandligini pozitsiyaga qo'llash */
  playerGroup.position.set(player.x, player.y, 0);

  if (player.rolling) {
    playerGroup.scale.set(1.15, 0.55, 1.15);
    playerGroup.rotation.x = Math.sin(player.runPhase * 3) * 0.15;
  } else {
    playerGroup.scale.set(player.squash, 1 / player.squash, player.squash);
    playerGroup.rotation.x = 0;
  }

  if (player.onGround && !player.rolling) {
    var swing  = Math.sin(player.runPhase) * 0.55;
    var swing2 = Math.sin(player.runPhase + Math.PI) * 0.55;
    legL.rotation.x = swing;
    legR.rotation.x = swing2;
    armL.rotation.x = swing2 * 0.7;
    armR.rotation.x = swing * 0.7;
    bodyMesh.position.y = 1.0 + Math.abs(Math.sin(player.runPhase * 2)) * 0.03;
    headMesh.position.y = 1.85 + Math.abs(Math.sin(player.runPhase * 2)) * 0.03;
  } else if (!player.onGround) {
    legL.rotation.x = -0.5;
    legR.rotation.x = -0.3;
    armL.rotation.x = -1.2;
    armR.rotation.x = -1.2;
    bodyMesh.position.y = 1.0;
    headMesh.position.y = 1.85;
  } else {
    legL.rotation.x = 0;
    legR.rotation.x = 0;
    armL.rotation.x = 0;
    armR.rotation.x = 0;
    bodyMesh.position.y = 1.0;
    headMesh.position.y = 1.85;
  }
}

function collectCoin(e) {
  game.coins++;
  coinsEl.textContent = game.coins;
  addParticles(e.x, e.y, e.z, 0xffd166, 8, 0.9);
  beep(820 + Math.random() * 260, 0.09, 'square', 0.032);
  scene.remove(e.mesh);
}

function updateEntities(dt, move) {
  var pTop = player.y + (player.rolling ? 0.85 : 2.0);
  var pBot = player.y;

  for (var i = game.entities.length - 1; i >= 0; i--) {
    var e = game.entities[i];
    e.z += move;
    e.mesh.position.z = e.z;

    if (e.z > DESPAWN_Z) {
      scene.remove(e.mesh);
      game.entities.splice(i, 1);
      continue;
    }

    if (e.type === 'coin') {
      e.mesh.rotation.y = game.time * 4 + e.phase;
      e.mesh.position.y = e.y + Math.sin(game.time * 3 + e.phase) * 0.08;

      if (Math.abs(e.x - player.x) < 0.9 && Math.abs(e.z) < 0.9) {
        if (e.y + 0.35 > pBot && e.y - 0.35 < pTop) {
          collectCoin(e);
          game.entities.splice(i, 1);
        }
      }
    } else {
      if (Math.abs(e.z) < e.depth / 2 + 0.45 &&
          Math.abs(e.x - player.x) < e.w / 2 + 0.42) {
        if (pBot < e.yMax && pTop > e.yMin) {
          crash();
          return;
        }
      }
    }
  }
}

function updateSleepers(move) {
  for (var i = 0; i < sleeperGroup.children.length; i++) {
    var s = sleeperGroup.children[i];
    s.position.z += move;
    if (s.position.z > 8) {
      s.position.z -= SLEEPER_WRAP;
    }
  }
}

function update(dt) {
  game.time += dt;

  if (game.state === 'playing') {
    game.speed = Math.min(MAX_SPEED, BASE_SPEED + game.distance * 0.0125);

    var move = game.speed * dt;
    game.distance += move;

    var newScore = Math.floor(game.distance) + game.coins * 10;
    if (newScore !== game.score) {
      game.score = newScore;
      scoreEl.textContent = newScore;
    }

    updatePlayer(dt);
    updateEntities(dt, move);
    updateSpawning(dt);
    updateSleepers(move);
  } else {
    updateSleepers(14 * dt);
    updatePlayer(dt);
  }

  updateParticles(dt);

  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 3);
}

/* ---------- 18. RENDER ---------- */
function render() {
  var shakeX = 0, shakeY = 0;
  if (game.shake > 0) {
    shakeX = (Math.random() - 0.5) * game.shake * 0.4;
    shakeY = (Math.random() - 0.5) * game.shake * 0.3;
  }

  var bob = game.state === 'playing' ? Math.sin(player.runPhase * 2) * 0.03 : 0;

  camera.position.x = player.x * 0.35 + shakeX;
  camera.position.y = 5.2 + shakeY + bob;
  camera.position.z = 8;
  camera.lookAt(player.x * 0.2, 1.2, -12);

  renderer.render(scene, camera);
}

/* ---------- 19. LOOP ---------- */
var lastTime = 0;
function loop(t) {
  if (!lastTime) lastTime = t;
  var dt = (t - lastTime) / 1000;
  lastTime = t;
  if (dt > 0.1) dt = 0.1;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

highEl.textContent = getHighScore();
requestAnimationFrame(loop);

})();