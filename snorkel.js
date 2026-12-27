// One shared depth. Negative vertical velocity carries both swimmers upward.
function createReef({
  ctx,
  rect,
  ellipse,
  heart,
  sprite,
  text,
  clamp,
  finish,
}) {
  const el = (id) => document.getElementById(id);
  const ui = document.createElement("div");
  ui.id = "reef";
  ui.hidden = true;
  ui.innerHTML = `<div id="swim-meter"><span id="swim-life"></span><div id="swim-travel"><i></i></div><span id="swim-distance"></span><b id="swim-score"></b></div>
 <button id="swim-pause" aria-label="Jeda">Ⅱ</button><div id="swim-tip"></div>
 <div hidden id="swim-resume"><button>Terus berenang ▶</button></div>`;
  for (const id of ["left", "right"]) {
    const b = document.createElement("button");
    b.id = id;
    b.className = "stroke";
    b.innerHTML =
      '<svg viewBox="0 0 46 40"><path d="M7 25Q11 31 17 25T27 25T38 25M7 34Q11 40 17 34T27 34T38 34M34 14H11M20 5L11 14L20 22"/></svg>' +
      (id === "left" ? "KIRI" : "KANAN");
    ui.append(b);
    b.onpointerdown = (e) => {
      e.preventDefault();
      if (e.button === 0) stroke(id);
    };
    b.onclick = (e) => {
      if (e.detail === 0) stroke(id);
    };
    b.oncontextmenu = (e) => e.preventDefault();
  }
  el("game").append(ui);
  const duration = 48,
    flowStart = 21.5,
    flowEnd = 26.5;
  const obstacles = [
    [6, "reef", 300],
    [10, "jelly", 120],
    [14, "rock", 274],
    [18, "jelly", 140],
    [29, "reef", 305],
    [33, "jelly", 113],
    [37, "rock", 250],
    [41, "jelly", 157],
    [45, "reef", 307],
  ];
  const prizes = [
    [3, 203],
    [6, 170],
    [9, 255],
    [12, 233],
    [14, 166],
    [17, 234],
    [20, 229],
    [23, 189],
    [26, 208],
    [29, 168],
    [32, 248],
    [35, 204],
    [37, 140],
    [40, 270],
    [43, 226],
    [46, 171],
  ];
  let running,
    paused,
    elapsed,
    y,
    v,
    last,
    hitTime,
    lives,
    score,
    danger,
    objects,
    push,
    floorTime,
    pulse,
    done,
    flow;
  function reset() {
    running = paused = done = flow = false;
    elapsed = v = score = push = floorTime = 0;
    last = null;
    hitTime = -10;
    pulse = -1;
    danger = 0;
    y = 208;
    lives = 3;
    objects = [...obstacles, ...prizes.map(([at, h]) => [at, "heart", h])].map(
      ([at, type, h]) => ({ at, type, h, used: false }),
    );
    ui.hidden = true;
    el("swim-resume").hidden = true;
  }
  function begin() {
    reset();
    running = true;
    ui.hidden = false;
    hud();
  }
  function pause() {
    if (!running || paused) return;
    paused = true;
    el("swim-resume").hidden = false;
  }
  el("swim-pause").onclick = pause;
  el("swim-resume").querySelector("button").onclick = () => {
    paused = false;
    el("swim-resume").hidden = true;
  };
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  function stroke(side) {
    if (!running || paused) return;
    if (side === last) {
      danger = elapsed + 0.53;
      return;
    }
    last = side;
    danger = 0;
    pulse = elapsed;
    v = Math.max(-176, v - 54);
    const button = el(side);
    button.classList.add("hit");
    setTimeout(() => button.classList.remove("hit"), 105);
    hud();
  }
  window.addEventListener("keydown", (e) => {
    if (!running || e.repeat) return;
    if (["KeyA", "ArrowLeft"].includes(e.code)) stroke("left");
    if (["KeyD", "ArrowRight"].includes(e.code)) stroke("right");
    if (e.code === "Escape") {
      if (paused) el("swim-resume").firstChild.click();
      else pause();
    }
  });
  function hud() {
    el("swim-life").textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
    el("swim-score").textContent = "♥ " + score;
    el("swim-distance").textContent = Math.floor((elapsed / duration) * 100) + "%";
    el("swim-travel").firstChild.style.width = (elapsed / duration) * 100 + "%";
    for (const id of ["left", "right"])
      el(id).classList.toggle("lit", last !== id);
    el("swim-tip").classList.toggle("strong", flow || floorTime > 0.3);
    el("swim-tip").textContent = flow
      ? "Arus kuat! 6 ketuk/detik · " +
        Math.ceil(flowEnd - elapsed) +
        " dtk"
      : elapsed > flowStart - 2.6 && elapsed < flowStart
        ? "Bersiap, ada arus dari depan!"
        : danger > elapsed
          ? "Ganti ke " + (last === "left" ? "KANAN" : "KIRI")
          : floorTime > 0.25
            ? "Naik! Ketuk kiri dan kanan bergantian"
            : elapsed - hitTime < 1.5
              ? "Tetap bersama, Sayang!"
              : !last
                ? "Ketuk KIRI dan KANAN bergantian"
                : elapsed < 6
                  ? "4 ketuk/detik · Jeda untuk turun"
                  : "Hindari rintangan  •  Kumpulkan ♥";
  }
  function lose() {
    if (elapsed - hitTime < 2) return;
    lives--;
    hitTime = elapsed;
    voice.pulse("Hardi");
    if (!lives) {
      running = false;
      ui.hidden = true;
      finish(false);
    }
  }
  function position(o, w) {
    return [
      w * 0.3 + (o.at - elapsed) * 137,
      o.h + (o.type === "jelly" ? Math.sin(elapsed * 1.6 + o.at) * 26 : 0),
    ];
  }
  function update(dt, w) {
    if (!running || paused) return;
    elapsed = Math.min(duration, elapsed + dt);
    flow = elapsed >= flowStart && elapsed < flowEnd;
    push += ((flow ? 1 : 0) - push) * (1 - Math.exp(-dt * 4));
    // Linear drag and buoyancy tuned for four alternating taps per second, six in a strong current.
    const sink = flow ? 108 : 72;
    const drag = Math.exp(-3 * dt);
    y += sink * dt + ((v - sink) * (1 - drag)) / 3;
    v = sink + (v - sink) * drag;
    if (y < 91) {
      v = Math.max(v, 0);
      y = 91;
    }
    if (y >= 354) {
      y = 354;
      v = 0;
      floorTime += dt;
      if (floorTime > 1.1) {
        lose();
        floorTime = 0;
      }
    } else floorTime = 0;
    if (!running) return;
    for (const o of objects) {
      if (o.used) continue;
      const [x, h] = position(o, w),
        dx = x - (w * 0.3 - push * 52);
      if (o.type === "heart") {
        if (Math.abs(dx) < 88 && Math.abs(h - y) < 63) {
          o.used = true;
          o.got = elapsed;
          score++;
          voice.pulse("Indy");
        }
      } else {
        // Two small hit areas, following Hardi and Indy rather than their fins.
        for (const side of [-1, 1]) {
          const a = Math.abs(dx - side * (42 - push * 15)),
            b = y - side * 18;
          const touch =
            o.type === "jelly"
              ? a < 39 && Math.abs(b - (h + 7)) < 41
              : a < 42 && b > h - 12;
          if (touch) {
            o.used = true;
            lose();
            break;
          }
        }
      }
      if (!running) return;
    }
    hud();
    if (elapsed >= duration) {
      running = false;
      done = true;
      ui.hidden = true;
      finish(true);
    }
  }
  function rock(x, h, base) {
    for (let j = 0; j < 3; j++) {
      const cx = x + (j - 1) * 24,
        top = h + Math.abs(j - 1) * 30;
      for (let i = 0; i < base - top; i += 4) {
        const r = 12 + Math.min(18, i * 0.45);
        rect(cx - r, top + i, 2 * r, 5, "#162947");
        rect(
          cx - r + 3,
          top + i + 2,
          2 * r - 6,
          4,
          i < 6 ? "#7598ae" : "#43517a",
        );
        rect(cx + 4, top + i + 2, r - 8, 4, "#28365b");
        if (i < 31) rect(cx - r + 6, top + i + 2, 8, 4, "#647ba0");
      }
    }
  }
  function coral(x, h) {
    rock(x, h + 64, 450);
    for (const side of [-1, 1, 0]) {
      const top = h + Math.abs(side) * 20;
      const xx = x + side * 23;
      for (const [r, c] of [
        [6, "#7a2850"],
        [4, "#ee5560"],
        [1, "#ffbb84"],
      ]) {
        rect(xx - r, top, r * 2, 85, c);
        for (let j = 0; j < 2; j++) {
          const a = top + 20 + j * 27,
            k = j ? 1 : -1;
          rect(xx - r + Math.min(0, 13 * k), a, 13 + 2 * r, 2 * r, c);
          rect(xx - r + 13 * k, a - 12, 2 * r, 14, c);
        }
      }
    }
  }
  function jelly(x, h, t) {
    const r = 23 + Math.sin(t * 4) * 2;
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 10; j++) {
        rect(
          x + i * 8 + Math.sin(t * 4 + i + j * 0.54) * 3,
          h + j * 4,
          3,
          5,
          j % 3 ? "#f4a9ff" : "#ae63f2",
        );
      }
    }
    ellipse(x, h - 5, r + 2, 20, "#652870");
    ellipse(x, h - 6, r, 19, "#cf68eb");
    ellipse(x - 4, h - 11, r - 6, 11, "#fbabed");
    ellipse(x - 8, h - 15, 5, 3, "#fffbe7");
    for (let i = -2; i <= 2; i++) ellipse(x + i * 9, h + 6, 6, 5, "#fdd8ec");
    text("!", x, h - 30, 17, "#fffbd4");
  }
  function school(w, time, speed) {
    const colors = ["#ff9d47", "#ffff86", "#82efdc", "#ff99bc"];
    for (let i = 0; i < (done ? 19 : 10); i++) {
      const x =
        (i * 229 -
          speed * (0.48 + (i % 4) * 0.09) -
          time * (19 + (i % 4) * 5)) %
        (w + 120);
      const h = 84 + ((i * 89) % 246) + Math.sin(time * 2 + i) * 12;
      ctx.save();
      ctx.translate(((x + w + 120) % (w + 120)) - 60, h);
      ctx.scale(0.7 + (i % 3) * 0.15, 0.7 + (i % 3) * 0.15);
      ctx.globalAlpha = done ? 0.98 : 0.68;
      const color = colors[i % 4];
      ellipse(0, 0, 14, 7, "#144071");
      ellipse(0, -1, 13, 6, color);
      for (let j = 0; j < 5; j++) rect(10 + j * 2, -2 - j, 3, 4 + 2 * j, color);
      rect(-9, -4, 3, 3, "#192740");
      rect(-3, -6, 3, 11, "#fff9c7");
      rect(5, -4, 3, 8, "#fff9c7");
      ctx.restore();
    }
  }
  function draw(w, time, dialog) {
    const timeSea = running ? elapsed : time;
    const speed = elapsed * 137 + push * 92;
    const x = running ? w * 0.3 - 52 * push : w * 0.5;
    const cy = running ? y : 193;
    // Scrolling silhouettes and plankton behind the interactive layer.
    for (let j = 0; j < 20; j++) {
      const a =
        ((((j * 127 - speed * 0.57) % (w + 160)) + w + 160) % (w + 160)) - 80;
      const h = 411 + Math.sin(j * 14) * 18;
      ellipse(a, h, 57, 37, "#07366488");
      for (let k = -2; k < 3; k++) {
        const height = 20 + Math.sin(j * 3 + k) * 15;
        rect(
          a + k * 9,
          h - height,
          6,
          height + 11,
          k % 2 ? "#11618a" : "#198da1",
        );
        rect(a + k * 9 - 3, h - height, 12, 4, "#46bcc1");
      }
    }
    const drift = 150 * clamp(elapsed - flowStart, 0, flowEnd - flowStart);
    school(w, timeSea, speed + drift);
    for (let i = 0; i < 48; i++) {
      const xx =
        ((((i * 157 - speed * 0.66) % (w + 50)) + w + 50) % (w + 50)) - 25;
      const yy = 425 - ((i * 71 + timeSea * 23) % 396);
      rect(xx, yy, flow ? 26 : 3, 2, "#c0ffff6e");
    }
    if (flow) {
      rect(0, 0, w, 450, "#083b9950");
      for (let i = 0; i < 28; i++) {
        const a =
          ((((i * 181 - elapsed * 650) % (w + 100)) + w + 100) % (w + 100)) -
          50;
        const h = 58 + ((i * 41) % 324);
        rect(a, h, 28 + (i % 6) * 9, 2, "#defdffa8");
        ellipse(a - 4, h, 3, 2, "#c4eaff");
      }
    }
    if (running)
      for (const o of objects) {
        const [a, h] = position(o, w);
        if (a < -85 || a > w + 90) continue;
        if (o.type === "heart") {
          if (!o.used) {
            const r = ctx.createRadialGradient(a, h, 0, a, h, 30);
            r.addColorStop(0, "#ffb4b5ee");
            r.addColorStop(1, "#ffa68d00");
            rect(a - 30, h - 30, 60, 60, r);
            heart(a - 2, h - 10 + Math.sin(elapsed * 4 + o.at) * 3, 3.5);
          } else if (elapsed - o.got < 0.75)
            text("+1 ♥", a + 45, h - (elapsed - o.got) * 50, 18, "#fffbd1");
        } else if (o.type === "jelly") jelly(a, h, elapsed);
        else if (o.type === "reef") coral(a, h);
        else rock(a, h, 450);
      }
    ctx.save();
    if (running && elapsed - hitTime < 2 && Math.floor(elapsed * 9) % 2)
      ctx.globalAlpha = 0.42;
    for (const i of [1, 0]) {
      const side = i ? -1 : 1;
      const cx = x + side * (running ? 42 - push * 15 : 79);
      const h = cy - side * (running ? 18 : 8) + Math.sin(timeSea * 3 + i) * 3;
      const tilt = running
        ? clamp(v * 0.0026, -0.29, 0.24)
        : Math.sin(timeSea * 2 + i) * 0.06;
      sprite(i, cx, h, running ? 109 : 164, !running && !i, tilt);
      for (let j = 0; j < 5; j++) {
        const u = (timeSea * (flow ? 72 : 38) + j * 17) % 86;
        const xx =
          cx +
          (running || i ? 23 : -23) -
          u * (flow ? 1.5 : 0.36) +
          Math.sin(u * 0.2) * 4;
        ctx.strokeStyle = "#d3ffffb5";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(xx, h - 17 - u, 1.8 + u * 0.038, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (!running && done) heart(x, 100 + Math.sin(time * 3) * 3, 3);
  }
  return { reset, begin, draw, update };
}
