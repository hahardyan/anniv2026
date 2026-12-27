// Side-view arcade ride. All road positions use a 450-unit vertical scale.
const Ride = (() => {
  const sprite = {};
  for (const name of ["scooter", "traffic", "sunset", "terminal"]) {
    const image = new Image();
    image.src = name + ".png";
    sprite[name] = image;
  }
  const atlas = {
    van: [70, 93, 635, 370, 143, 80],
    car: [851, 126, 595, 336, 135, 76],
    hole: [55, 657, 665, 230, 107, 37],
    puddle: [855, 675, 585, 207, 111, 39],
  };
  const finish = 14400;
  const input = { gas: false, brake: false };
  let r, road, panorama;
  const by = (id) => document.getElementById(id);
  function start() {
    r = {
      pos: 0,
      speed: 190,
      lives: 3,
      hearts: 0,
      lane: 1,
      y: 1,
      cool: 0,
      slow: 0,
      clock: 0,
      paused: false,
      objects: [],
      comment: "",
      until: 0,
    };
    const lanes = [
      0, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 2, 1, 0, 1, 2, 0, 1, 2, 0, 1, 2, 1,
    ];
    lanes.forEach((lane, i) => {
      const x = 560 + i * 573;
      r.objects.push({
        kind: ["van", "hole", "car", "puddle", "van", "car", "hole"][i % 7],
        lane,
        x,
      });
      if (i % 5 === 3)
        r.objects.push({ kind: "hole", lane: (lane + 1) % 3, x: x + 10 });
      const free = i === 0 ? 1 : (lane + 2) % 3;
      for (let j = 0; j < 3; j++)
        r.objects.push({ kind: "heart", lane: free, x: x - 234 + j * 62 });
    });
    input.gas = input.brake = false;
    by("pause").textContent = "Ⅱ";
    by("bubble").hidden = true;
  }
  function say(line, seconds = 2.4) {
    r.comment = line;
    r.speaker = line.split("·")[0].trim();
    r.speechStart = r.clock;
    r.nextBeep = r.clock;
    r.speechEnd =
      r.clock +
      Math.min(seconds - 0.1, line.split("·").pop().trim().length * 0.032);
    r.until = r.clock + seconds;
  }
  function pause() {
    if (s.scene !== 34) return;
    r.paused = !r.paused;
    voice.stop();
    by("pause").textContent = r.paused ? "▶" : "Ⅱ";
    input.gas = input.brake = false;
  }
  function change(step) {
    if (!r || r.paused) return;
    r.lane = Math.max(0, Math.min(2, r.lane + step));
  }
  for (const id of ["up", "down", "gas", "brake"]) {
    const b = by(id);
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add("pressed");
      if (id === "up" || id === "down") change(id === "up" ? -1 : 1);
      else input[id] = true;
    };
    b.onpointercancel =
      b.onpointerup =
      b.onlostpointercapture =
        () => {
          b.classList.remove("pressed");
          input[id] = false;
        };
    b.oncontextmenu = (e) => e.preventDefault();
  }
  by("pause").onclick = pause;
  addEventListener("blur", () => {
    if (s.scene === 34 && !r.paused) pause();
  });
  function key(e, on) {
    const k = e.code;
    if (k === "ArrowRight" || k === "KeyD") input.gas = on;
    if (k === "ArrowLeft" || k === "KeyA") input.brake = on;
    if (!on || e.repeat) return;
    if (k === "ArrowUp" || k === "KeyW") change(-1);
    if (k === "ArrowDown" || k === "KeyS") change(1);
    if (k === "Space" || k === "Escape") {
      e.preventDefault();
      pause();
    }
  }
  function update(dt) {
    if (r.paused) return;
    const before = r.clock;
    r.clock += dt;
    r.cool -= dt;
    r.slow -= dt;
    if (before < 4 && r.clock >= 4) say("Indy  ·  Pelan-pelan aja, ya!");
    if (before < 10 && r.clock >= 10)
      say("Hardi  ·  Tenang, aku hafal jalannya.");
    if (before < 34 && r.clock >= 34) say("Indy  ·  Langitnya bagus banget…");
    if (before < 52 && r.clock >= 52) say("Hardi  ·  Sebentar lagi sampai!");
    const target = r.slow > 0 ? 112 : input.brake ? 95 : input.gas ? 264 : 196;
    r.speed +=
      (Math.min(target, Math.max(42, (finish - r.pos) * 0.74)) - r.speed) *
      Math.min(1, dt * 4);
    r.pos += r.speed * dt;
    r.y += Math.sign(r.lane - r.y) * Math.min(dt * 5.1, Math.abs(r.lane - r.y));
    for (const o of r.objects) {
      const range =
        o.kind === "heart"
          ? 30
          : o.kind === "hole" || o.kind === "puddle"
            ? 44
            : 76;
      if (
        o.hit ||
        Math.abs(o.x - r.pos) > range ||
        Math.abs(o.lane - r.y) > 0.43
      )
        continue;
      o.hit = true;
      if (o.kind === "heart") {
        r.hearts++;
        r.spark = r.clock;
        continue;
      }
      if (r.cool > 0) continue;
      r.slow = 1.3;
      if (o.kind === "puddle") {
        r.splash = r.clock;
        say("Indy  ·  Eh, sepatuku!", 1.4);
        continue;
      }
      r.cool = 2;
      r.lives--;
      say(
        o.kind === "hole"
          ? "Indy  ·  Katanya hafal jalannya?"
          : "Indy  ·  Awas, Hardi!",
      );
      if (!r.lives) {
        enter(35);
        return;
      }
    }
    if (r.pos >= finish) {
      r.pos = finish;
      enter(36);
    }
  }
  function rect(x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }
  function ellipse(x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function heart(x, y) {
    ctx.save();
    ctx.translate(x - 12, y - 10);
    ctx.shadowColor = "#ff5999";
    ctx.shadowBlur = 13;
    const rows = [
      "01100110",
      "12211221",
      "12322221",
      "12222221",
      "01222210",
      "00122100",
      "00011000",
    ];
    rows.forEach((line, j) =>
      [...line].forEach((v, i) => {
        if (v !== "0")
          rect(3 * i, 3 * j, 3, 3, ["", "#89213b", "#ff637e", "#fff"][v]);
      }),
    );
    ctx.restore();
  }
  function scenery(w, pos) {
    // Soften the skyline where two copies of the scrolling street overlap.
    const span = 655;
    if (!panorama) {
      panorama = document.createElement("canvas");
      panorama.width = 2172;
      panorama.height = 667;
      const g = panorama.getContext("2d");
      g.drawImage(sprite.sunset, 0, 0);
      const fade = g.createLinearGradient(0, 0, 160, 0);
      fade.addColorStop(0, "#0000");
      fade.addColorStop(1, "#000");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = fade;
      g.fillRect(0, 0, 2172, 667);
    }
    for (let x = -((pos * 0.137) % span) - span; x < w; x += span)
      ctx.drawImage(panorama, x, 0, 708, 218);
    if (!road) {
      road = document.createElement("canvas");
      road.width = 512;
      road.height = 236;
      const g = road.getContext("2d"),
        shade = g.createLinearGradient(0, 0, 0, 236);
      shade.addColorStop(0, "#553b46");
      shade.addColorStop(0.45, "#89605b");
      shade.addColorStop(1, "#493344");
      g.fillStyle = shade;
      g.fillRect(0, 0, 512, 236);
      for (let i = 0; i < 2800; i++) {
        g.fillStyle = i % 2 ? "#ffd09a11" : "#281e2811";
        g.fillRect(
          Math.floor(Math.random() * 512),
          Math.floor(Math.random() * 236),
          2 + Math.random() * 11,
          1.4,
        );
      }
    }
    for (let x = -(pos % 512); x < w; x += 512)
      ctx.drawImage(road, x, 217, 513, 236);
    for (let x = -(pos % 57); x < w; x += 57)
      for (const y of [277, 345]) rect(x, y, 32, 3, "#ffe3af");
    for (let x = -((pos * 1.18) % 64); x < w; x += 64) {
      rect(x, 415, 33, 14, "#493542");
      rect(x + 32, 415, 33, 14, "#e5b993");
      rect(x, 415, 64, 3, "#ffc793");
    }
    rect(0, 429, w, 21, "#452c3e");
    for (let x = -((pos * 1.35) % 81); x < w; x += 81) {
      for (let i = 0; i < 16; i++) {
        let y = 428 + Math.sin(i * 34) * 6;
        rect(x + i * 5, y, 6, 448 - y, "#434332");
        rect(x + i * 5, y, 6, 4, i % 2 ? "#8a872f" : "#afb340");
        if (i % 5 === 0) rect(x + i * 5, y - 2, 6, 6, "#ff9a72");
      }
    }
  }
  function terminal(x) {
    ctx.drawImage(sprite.terminal, x - 30, 42, 289, 185);
  }
  function bike(x, y, size, t, moving) {
    const k = size / 360;
    ellipse(x, y - 2, size * 0.46, 5, "#351a3066");
    ctx.save();
    ctx.translate(x - size / 2, y - (size * 335) / 360);
    ctx.scale(k, k);
    const bounce = moving ? Math.sin(r.pos / 13) * 2 : 0;
    if (moving && r.cool > 0 && Math.floor(t * 9) % 2 === 0)
      ctx.globalAlpha = 0.55;
    const light = ctx.createLinearGradient(284, 0, 450, 0);
    light.addColorStop(0, "#fff58488");
    light.addColorStop(1, "#ffcb5100");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(275, 161);
    ctx.lineTo(450, 126);
    ctx.lineTo(450, 238);
    ctx.lineTo(275, 184);
    ctx.fill();
    ctx.drawImage(sprite.scooter, 0, bounce, 360, 360);
    for (const x0 of [92, 300]) {
      ctx.save();
      ctx.translate(x0, 299 + bounce);
      ctx.rotate(r.pos / 15);
      for (let j = 0; j < 6; j++) {
        ctx.rotate(Math.PI / 3);
        rect(25, -1, 5, 3, "#d6bf9766");
      }
      ctx.restore();
    }
    if (moving) {
      for (let i = 0; i < 4; i++)
        rect(
          -22 - ((r.pos + i * 38) % 67),
          250 + i * 18,
          35 + i * 5,
          3,
          "#ffdea985",
        );
      if (r.clock - r.spark < 0.35) {
        ctx.fillStyle = "#fffac0";
        ctx.font = "bold 38px monospace";
        ctx.fillText("+1", 295, 91);
      }
      if (r.clock - r.splash < 0.6)
        for (let i = 0; i < 17; i++)
          rect(40 + i * 14, 318 - Math.sin(i) * 60, 6, 10, "#bde6fb");
    }
    ctx.restore();
  }
  function frame(t, dt) {
    if (!r || (s.scene === 33 && r.pos >= finish)) start();
    const moving = s.scene === 34;

    const w = (view.width * 450) / view.height,
      x = w * 0.275;
    ctx.setTransform(stage.width / w, 0, 0, stage.height / 450, 0, 0);
    if (!Object.values(sprite).every((a) => a.naturalWidth)) {
      rect(0, 0, w, 450, "#422c42");
      return;
    }
    if (moving) update(dt);
    scenery(w, r.pos);
    if (s.scene >= 36 || (s.scene === 34 && finish - r.pos < w))
      terminal(w * 0.58 + finish - r.pos);
    if (s.scene === 33) {
      ellipse(w * 0.76, 265, 59, 5, "#362431aa");
      ctx.drawImage(
        sprite.traffic,
        70,
        93,
        635,
        370,
        w * 0.76 - 72,
        189,
        143,
        80,
      );
      for (let i = 0; i < 3; i++) heart(w * 0.51 + i * 34, 260);
    }
    if (s.scene === 34) {
      for (let i = 0; i < 3; i++) {
        const y = 268 + i * 68;
        for (const o of r.objects) {
          if (o.lane !== i || (o.hit && o.kind === "heart")) continue;
          const left = x + o.x - r.pos;
          if (left < -120 || left > w + 120) continue;
          if (o.kind === "heart") {
            heart(left, y - 28 + Math.sin(t / 190 + o.x) * 3);
            continue;
          }
          const [u, v, sw, sh, ww, hh] = atlas[o.kind];
          ellipse(left, y - 5, ww * 0.41, 4, "#2a14274d");
          ctx.drawImage(
            sprite.traffic,
            u,
            v,
            sw,
            sh,
            left - ww / 2,
            y - hh + 3,
            ww,
            hh,
          );
        }
        if (i === Math.round(r.y)) bike(x, 268 + r.y * 68, 158, t / 1000, true);
      }
      by("life").textContent = "♥".repeat(r.lives) + "♡".repeat(3 - r.lives);
      by("distance").textContent =
        Math.ceil((finish - r.pos) / 9) + " m · ♥ " + r.hearts;
      by("progress").style.width = (r.pos / finish) * 100 + "%";
      if (!r.paused && r.clock < r.speechEnd && r.clock >= r.nextBeep) {
        voice.pulse(r.speaker);
        r.nextBeep = r.clock + 0.065;
      }
      by("bubble").hidden = !r.paused && r.clock >= r.until;
      by("bubble").textContent = r.paused
        ? "Jeda · Tekan ▶ untuk lanjut"
        : r.comment;
    } else {
      bike(w * 0.35, 282, 182, 0, false);
      if (s.scene >= 36)
        for (let i = 0; i < 3; i++)
          heart(w * 0.34 - 30 + i * 31, 89 + Math.sin(t / 200 + i) * 3);
    }
  }
  return {
    start,
    frame,
    key,
    get state() {
      return r;
    },
  };
})();
