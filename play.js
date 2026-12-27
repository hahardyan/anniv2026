const el = (id) => document.getElementById(id);
const duo = false,
  online = true;
let s = Story.fresh(),
  role = 1,
  route = [],
  destination = -1,
  keys = {},
  last = performance.now(),
  typing,
  stamp = "",
  msgTimer;
function notify(line) {
  el("toast").textContent = line;
  el("toast").hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => (el("toast").hidden = true), 2100);
}
el("helpBtn").onclick = el("mode").onclick = () =>
  (el("help").hidden = !el("help").hidden);
function pathTo(x, z, j = -1) {
  if (!Story.canWalk(s, role)) return;
  let p = s.people[role];
  let grid = (v) => Math.round(v * 4);
  let q = [[grid(p.x), grid(p.z), []]],
    seen = new Set();
  while (q.length) {
    let [a, b, path] = q.shift();
    if (Math.hypot(a / 4 - x, b / 4 - z) < 0.22) {
      route = path;
      destination = j;
      return;
    }
    for (let [u, v] of [
      [a + 1, b],
      [a - 1, b],
      [a, b + 1],
      [a, b - 1],
    ]) {
      let key = u + "," + v;
      if (!seen.has(key) && Story.free(u / 4, v / 4, role)) {
        seen.add(key);
        q.push([u, v, [...path, [u / 4, v / 4]]]);
      }
    }
  }
  notify("Ketuk lantai yang kosong.");
}
function go(j) {
  pathTo(...Story.spots[j].slice(0, 2), j);
}
el("goal").onclick = () => go(Story.goals(s)[0]);
// Each numbered beat is a dialogue, a player goal or a timed entrance.
const goals = {
  0: "Kenalan dengan Gita dan Aldi",
  2: "Hampiri Indy",
  8: "Tekan A · Cek laptop Indy",
  11: "Bantu Indy di meja Program",
  17: "Ambil milk tea di dispenser",
  19: "Antarkan milk tea ke Indy",
  26: "Menuju pintu keluar",
};
function dialogue() {
  if (s.talk) return Story.conversation(s);
  const chat = [
    [
      "Pagi! Aku Hardi, dari Tim DAI. Mejaku yang di seberang sana.",
      "Aku Indy, dari Tim Program. Baru hari ini aku masuk.",
      "Kalau laptopnya rewel, panggil aku aja, ya.",
      "Siap! Makasih, Hardi.",
    ],
    [
      "Pagi! Hari pertama di sini, ya?",
      "Kelihatan banget, ya? Hehe… Aku Indy.",
      "Aku Hardi, dari Tim DAI. Tadi pas masuk aku mikir, kok ada yang belum pernah kulihat?",
      "Sekarang udah kenal, kan? Pagi, Hardi!",
    ],
  ][s.opener];
  return {
    1: [
      "Hardi · dalam hati",
      "Eh… kayaknya ada pegawai baru di Tim Program. Kenalan dulu kali, ya?",
    ],
    3: [
      "Hardi · dalam hati",
      "Hmm… mulai dari mana, ya?",
      ["Kenalkan diri", "Tanya hari pertama"],
    ],
    4: ["Hardi", chat[0]],
    5: ["Indy", chat[1]],
    6: ["Hardi", chat[2]],
    7: ["Indy", chat[3]],
    9: [
      "Indy",
      "Aduh… kok layarnya merah? Baru hari pertama, lho. Jangan bikin panik, dong…",
    ],
    10: [
      "Indy · dalam hati",
      "Tadi Hardi bilang boleh minta tolong. Coba panggil dia di Tim DAI, deh.",
      ["Switch ⇄ Hardi"],
    ],
    12: [
      "Indy",
      "Hardi, laptopku tiba-tiba begini. Bisa bantu lihat?",
      ["Cek kabel", "Restart", "Tenangin PC-nya dulu"],
    ],
    13: [
      "Hardi",
      [
        "Nah, kabelnya agak longgar. Coba sekarang.",
        "Aku coba nyalakan ulang, ya. Nah, sudah muncul lagi!",
        "Tenang ya, Laptop. Indy juga baru hari pertama. Yuk, nyala lagi… sambil aku cek kabelmu.",
      ][s.repair],
    ],
    14: [
      "♥ Keping Kenangan 1 · Error di Meja Program",
      s.repair === 2
        ? "Indy tertawa. “Ternyata dia cuma butuh diajak ngobrol, ya?”"
        : "“Sudah bisa! Makasih, Hardi.” Indy menghela napas lega.",
    ],
    15: [
      "Siang hari",
      "Menjelang istirahat, Indy masih menatap layar laptopnya.",
    ],
    16: ["Hardi · dalam hati", "Indy keliatan fokus kerja banget.. kayanya dia butuh yang seger-seger."],
    18: ["Hardi", "Satu milk tea buat Indy. Semoga dia suka.", ["Bawa milk tea"]],
    20: [
      "Hardi",
      "Indy, nih. Milk tea buat kamu. Biar semangat lagi.",
      ["Switch ⇄ Indy"],
    ],
    21: [
      "Indy · dalam hati",
      "Lho, dibawain minum…",
      [
        "Wah, ada maunya ya?",
        "Makasih, pas banget lagi haus!",
        "Kok tahu aku suka milk tea?",
      ],
    ],
    22: [
      "Indy",
      [
        "Wah, ada maunya ya?",
        "Makasih banyak, pas banget lagi haus!",
        "Kok tahu aku suka milk tea?",
      ][s.response],
    ],
    23: [
      "Hardi",
      [
        "Iya, mau lihat kamu senyum lagi.",
        "Pas banget, dong. Istirahat dulu, yuk.",
        "Berarti tebakanku benar, dong?",
      ][s.response],
    ],
    24: [
      "♥ Keping Kenangan 2 · Segelas Milk Tea",
      "Satu teguk, satu senyum. Langkah Hardi jadi lebih ringan!",
    ],
    25: [
      "Sore hari",
      "Cahaya sore jatuh di sela-sela meja. Hardi bersiap pulang, tapi Indy masih sibuk melihat HP.",
      ["Switch ⇄ Hardi"],
    ],
    27: ["Hardi", "Indy, belum pulang?"],
    28: [
      "Indy",
      "Tiket travel yang jamnya aku mau udah habis. Jadi aku pesan travel lain.",
    ],
    29: [
      "Indy",
      "Cuma, tempat berangkatnya beda. Aku lagi lihat jalan ke sana.",
    ],
    30: [
      "Hardi",
      "Lho, itu searah sama jalan pulangku. Bareng aja, aku antar!",
      ["Tawarkan tumpangan"],
    ],
    31: ["Indy", "Boleh? Wah, pas banget. Makasih, Hardi!"],
    33: [
      "🛵  Kebetulan Searah",
      "Pindah jalur dengan ▲ dan ▼. Hindari kendaraan dan lubang. Ambil hati untuk menambah skor. Motor melaju otomatis.",
      ["Mulai perjalanan"],
    ],
    35: [
      "Coba lagi, yuk!",
      "Tiga kesempatan sudah terpakai. Dua keping kenanganmu tetap tersimpan.",
      ["Ulangi perjalanan"],
    ],
    36: [
      "Indy",
      "Sampai juga! Makasih sudah nganterin aku, Hardi. Hati-hati pulangnya, ya!",
    ],
    37: ["Hardi", "Sama-sama, Indy. Kabari kalau sudah sampai, ya."],
    38: [
      "♥ Keping Kenangan 3 · Kebetulan Searah · " +
        (Ride.state?.hearts || 0) +
        " hati",
      "Seandainya waktu itu tiketnya belum habis, mungkin sore kita akan berbeda.",
    ],
    39: [
      "♥ ♥ ♥   Awal Pertemuan · Februari 2021",
      "Hari itu, aku cuma berniat mengantarmu ke tempat travel. Siapa sangka, kelak aku ingin menemanimu ke mana pun kamu pergi.",
      ["Cerita selanjutnya"],
    ],
  }[s.scene];
}
function seat(i) {
  const [x, z] = Story.seats[i];
  Object.assign(s.people[i], { x, z, a: Math.PI });
}
// Let the last line finish before a hands-free chapter change.
function endChapter(target, ms) {
  const chapter = s.scene;
  setTimeout(() => {
    if (s.scene !== chapter) return;
    const veil = el("fade");
    const out = veil.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 670,
      fill: "forwards",
    });
    out.onfinish = () => {
      out.cancel();
      if (s.scene === chapter) enter(target);
    };
  }, ms);
}
let showingDate = false;
function enter(n) {
  if (showingDate) return;
  const date = n === 43 ? "2026" : n === 40 ? "Juni 2021" : n === 42 ? "September 2023" : "";
  if (!date || location.hash === "#merese") return beginScene(n);

  showingDate = true;
  mobile.stop();
  const game = el("game");
  game.inert = true;
  const title = document.createElement("div");
  title.id = "chapterDate";
  const label = document.createElement("span");
  label.textContent = date;
  title.append(label);
  game.append(title);
  label.animate([
    { opacity: 0, offset: 0 },
    { opacity: 1, offset: 0.28 },
    { opacity: 1, offset: 0.72 },
    { opacity: 0, offset: 1 }
  ], { duration: 2700, easing: "ease-in-out", fill: "both" }).onfinish = () => {
    title.remove();
    game.inert = false;
    showingDate = false;
    beginScene(n);
  };
}
function beginScene(n) {
  mobile.stop();
  typing?.();
  typing = null;
  stamp = "";
  if ([8, 15, 25, 33, 36, 39].includes(n)) {
    el("fade").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 580 });
  }
  s.scene = n;
  s.clock = 0;
  if (n === 43) {
    openingScene.update();
    return Anniversary.start();
  }
  if (n === 42) {
    openingScene.update();
    return Island.start();
  }
  if (n === 41) {
    openingScene.update();
    return Care.start();
  }
  if (n === 40) {
    openingScene.update();
    Jakarta.start();
    return;
  }
  el("help").hidden = true;
  el("toast").hidden = true;
  if (n === 1) {
    seat(1);
    role = 0;
    notify("Sekarang kamu bermain sebagai Hardi");
  }
  if (n === 8) {
    seat(0);
    role = 1;
  }
  if (n === 11 || n === 26) role = 0;
  if (n === 14) s.hearts = 1;
  if (n === 15) seat(0);
  if (n === 21) role = 1;
  if (n === 24) s.hearts = 2;
  if (n === 25) seat(0);
  if (n === 26) s.boost = 5;
  if (n === 32) Object.assign(s.people[1], { x: -4, z: 4.5, a: Math.PI / 2 });
  if (n === 34) {
    Ride.start();
    voice.pulse("Hardi");
  }
  if (n === 36) s.hearts = 3;
  if (n === -5) {
    s = Story.fresh();
    role = 1;
  }
}
function command(cmd) {
  if (s.scene === 43) return Anniversary.next();
  if (s.scene === 42) return Island.next();
  if (s.scene === 41) return Care.next(cmd);
  if (s.scene === 40) return Jakarta.next(cmd);
  if (s.scene === 34 || s.scene === 32) return;
  const n = s.scene;
  if (n < 0) {
    if (cmd === "next") enter(n + 1);
    return;
  }
  if (s.talk) {
    const step = Story.conversation(s)[2];
    const next = Array.isArray(step) ? step[cmd]?.[1] : step;
    if (next) s.talk.node = next;
    else {
      s.met.push(s.talk.npc);
      s.talk = null;
    }
    stamp = "";
    return;
  }
  if (n in goals) {
    if (cmd !== "use") return;
    const j = Story.near(s, role);
    if (j === undefined) return;
    if (n === 0 && j >= 5) {
      mobile.stop();
      s.people[1].a = Math.PI;
      s.talk = { npc: j - 5, node: "start" };
      stamp = "";
      return;
    }
    if (j === 0)
      Object.assign(s.people[0], { x: -2.5, z: 4.5, a: -Math.PI / 2 });
    if (n === 26)
      Object.assign(s.people[0], { x: 0, z: 4.75, a: -Math.PI / 2 });
    enter(n + 1);
    return;
  }
  if (n === 3) s.opener = cmd;
  if (n === 12) s.repair = cmd;
  if (n === 21) s.response = cmd;
  enter(n === 35 ? 34 : n + 1);
}
function place(node, x, y) {
  node.style.left = camera.x + x * camera.scale + "px";
  node.style.top = camera.y + y * camera.scale + "px";
}
function option(label, cmd) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = () => {
    typing?.();
    typing = null;
    el("actions").replaceChildren();
    command(cmd);
  };
  el("actions").append(b);
}
const locations = [
  [208, 355],
  [166, 382],
  [648, 382],
  [384, 475],
  [735, 100],
  [128, 129],
  [641, 129],
];
function refresh() {
  const n = s.scene,
    walk = Story.canWalk(s, role),
    moving = n === 32 || (n === 1 && s.clock < 3.35);
  const game = n === 34;
  const hud = n >= 0 && n < 33;
  const id = [n, s.talk?.node, s.met.length, moving, s.hearts].join("/");
  if (id !== stamp) {
    stamp = id;
    document.body.classList.toggle("riding", game);
    el("rideUI").hidden = !game;
    el("chapter").hidden = !hud;
    el("chapter").textContent =
      (n < 8
        ? "01  Awal Pertemuan"
        : n < 15
          ? "01  Laptop Indy"
          : n < 25
            ? "02  Milk Tea"
            : "03  Searah") +
      "  " +
      "♥".repeat(s.hearts) +
      "♡".repeat(3 - s.hearts);
    el("mode").textContent = Story.names[role];
    el("mode").hidden = n >= 33;
    el("helpBtn").hidden = n >= 33;
    el("markers").replaceChildren();
    el("actions").replaceChildren();
    el("quest").hidden = !walk && n !== 8;
    el("panel").hidden = n < 0 || walk || moving || game || n === 8;
    el("rus").hidden = el("pio").hidden = true;
    typing?.();
    typing = null;
    if (walk || n === 8) {
      const targets = Story.goals(s);
      el("goal").onclick = () => (n === 8 ? command("use") : go(targets[0]));
      el("goal").textContent =
        n === 0
          ? s.met.length === 2
            ? "★ Duduk di meja Indy"
            : "★ Sapa " +
              targets.map((j) => Story.spots[j][2]).join(" & ") +
              " · " +
              s.met.length +
              "/2"
          : "★ " + goals[n];
      if (walk) el(role ? "pio" : "rus").hidden = false;
      for (const j of targets) {
        const b = document.createElement("button");
        b.dataset.j = j;
        b.textContent = j >= 5 ? "★ " + Story.spots[j][2] : "★";
        b.title = Story.spots[j][2];
        b.onclick = () => go(j);
        el("markers").append(b);
      }
    } else if (!el("panel").hidden) {
      const [name, text, options] = dialogue();
      el("speaker").textContent = name;
      el("panel").className = name.startsWith("Hardi")
        ? "portrait"
        : name.startsWith("Indy")
          ? "portrait girl"
          : "";
      typing = voice.type(el("words"), text, name, 23);
      if (Array.isArray(options))
        options.forEach((entry, index) =>
          option(Array.isArray(entry) ? entry[0] : entry, index),
        );
      else option("Lanjut ▼", "next");
    }
  }
  if (walk) {
    let p = s.people[role];
    place(el(role ? "pio" : "rus"), X(p.x), Y(p.z) - 85);
    for (const b of el("markers").children) place(b, ...locations[b.dataset.j]);
  }
}
stage.onpointerdown = (e) => {
  if (s.scene === 43) return Anniversary.action();
  if (s.scene === 42) return Island.tap(e);
  if (s.scene === 41) return Care.tap(e);
  if (s.scene === 40) return Jakarta.action();
  if (!Story.canWalk(s, role)) return;
  const [x, y] = mobile.point(e);
  const u = (x - camera.x) / camera.scale,
    v = (y - camera.y) / camera.scale;
  for (const j of Story.goals(s)) {
    const [a, b] = locations[j];
    if (Math.abs(u - a) < 55 && v > b - 30 && v < b + 115) return go(j);
  }
  pathTo((u - 384) / 44, (v - 315) / 29);
};
onkeydown = (e) => {
  if (el("together")) return;
  if (showingDate) return;
  if (e.target === el("full") || e.target === el("introSound")) return;
  if (s.scene === 43 && ["KeyE","Space","Enter"].includes(e.code)) {
    if(e.target.closest("#five button")) return;
    e.preventDefault();
    if (!e.repeat) Anniversary.action();
    return;
  }
  if (s.scene === 34) {
    Ride.key(e, true);
    return;
  }
  if (s.scene === 41 && ["KeyE", "Space", "Enter"].includes(e.code)) {
    if (e.target.closest("#actions,#lunch")) return;
    e.preventDefault();
    if (!e.repeat) Care.action();
    return;
  }
  if (s.scene === 42 && ["KeyE", "Space", "Enter"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) Island.action();
    return;
  }
  keys[e.code] = 1;
  if (e.repeat) return;
  if (s.scene === 40 && ["KeyE", "Space", "Enter"].includes(e.code)) {
    e.preventDefault();
    Jakarta.action();
    return;
  }
  if (e.code === "KeyE" && (s.scene === 8 || Story.canWalk(s, role)))
    command("use");
  if (["Space", "Enter"].includes(e.code)) {
    e.preventDefault();
    if (s.scene < 0) openingScene.next();
    else if (s.scene === 8) command("use");
    else if (el("actions").childElementCount === 1)
      el("actions").firstChild.click();
    else if (e.target.closest("#actions")) e.target.click();
  }
};
onkeyup = (e) => {
  keys[e.code] = 0;
  if (s.scene === 34) Ride.key(e, false);
};
function walkFrame(dt) {
  const p = s.people[role];
  let dx =
    mobile.dx ||
    (keys.KeyD || keys.ArrowRight || 0) - (keys.KeyA || keys.ArrowLeft || 0);
  let dz =
    mobile.dz ||
    (keys.KeyS || keys.ArrowDown || 0) - (keys.KeyW || keys.ArrowUp || 0);
  if (dx || dz) {
    route = [];
    destination = -1;
  }
  if (route.length) {
    dx = route[0][0] - p.x;
    dz = route[0][1] - p.z;
    if (Math.hypot(dx, dz) < 0.065) route.shift();
  }
  if (dx || dz) Story.move(p, dx, dz, dt * (s.boost > 0 ? 3.35 : 2.6), role);
  if (s.boost > 0 && (dx || dz)) s.boost -= dt;
  if (!route.length && destination >= 0) {
    if (Story.near(s, role) === destination) command("use");
    destination = -1;
  }
}
function frame(t) {
  const dt = Math.min(0.12, (t - last) / 1000);
  last = t;
  if (showingDate) return requestAnimationFrame(frame);
  if (s.scene === 43) {
    Anniversary.frame(t,dt);
    requestAnimationFrame(frame);
    return;
  }
  if (s.scene === 42) {
    Island.frame(t, dt);
    requestAnimationFrame(frame);
    return;
  }
  if (s.scene === 41) {
    Care.frame(t, dt);
    requestAnimationFrame(frame);
    return;
  }
  if (s.scene === 40) {
    Jakarta.frame(t, dt);
    requestAnimationFrame(frame);
    return;
  }
  if (el("help").hidden) s.clock += dt;
  if (s.scene === 1) {
    Object.assign(s.people[0], {
      x: Math.min(6, (s.clock * 6) / 2.65),
      z: 4.5,
      a: Math.PI / 2,
    });
  }
  if (s.scene === 32) {
    s.people[1].x = Math.min(-1.25, -4 + s.clock * 2.5);
    if (s.clock > 1.6) enter(33);
  }
  const walking = Story.canWalk(s, role) && el("help").hidden;
  mobile.sync(walking || s.scene === 8);
  el("stick").hidden = el("cancel").hidden = s.scene === 8;
  if (walking) walkFrame(dt);
  openingScene.update();
  if (s.scene >= 33) Ride.frame(t, dt);
  else if (s.scene >= 0) draw(s, role, dt);
  refresh();
  requestAnimationFrame(frame);
}
if (location.hash === "#map5" || location.hash === "#akhir") enter(43);
else if (location.hash === "#map4" || location.hash === "#merese") enter(42);
else if (location.hash === "#map3") enter(41);
else if (location.hash === "#map2") enter(40);
frame(performance.now());
