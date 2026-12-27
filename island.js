// Lombok • world coordinates are independent of screen density and rotation.
const Island = (() => {
  const $ = (id) => document.getElementById(id);
  const sheet = {};
  for (const name of ["lombok", "divers", "holiday"]) {
    const img = new Image();
    img.src = name + ".png";
    sheet[name] = img;
  }
  const talks = {
    beach: [
      [
        "Lombok",
        "Kali ini, nggak ada jadwal dinas. Cuma Hardi, Indy, dan suara ombak.",
      ],
      ["Indy", "Beib… akhirnya kita liburan juga!"],
      ["Hardi", "Iya, Sayang. Akhirnya bisa manjain kamu bebas."],
      ["Indy", "Emangnya selama ini nggak bebas? Hahaha."],
      ["Hardi", "Kalau di kantor kan harus jaga sikap, Sayang."],
      ["Indy", "Hahaha… awas ya, aku tagih terus nanti!"],
      ["Hardi", "Siap, Sayang!"],
    ],
    sea: [
      ["Indy", "Beib, lihat deh… banyak banget ikannya!"],
      ["Hardi", "Iya, Sayang. Kita berenang bareng, ya. Aku di samping kamu."],
      [
        "Cara berenang",
        "Ketuk KIRI dan KANAN bergantian, 4 kali per detik. Lebih cepat untuk naik, jeda untuk turun.",
      ],
      [
        "Snorkeling",
        "Kumpulkan hati. Hindari karang, batu, dan ubur-ubur. Saat arus menguat, ketuk 6 kali per detik!",
      ],
    ],
    retry: [
      ["Indy", "Beib… kita coba lagi, yuk!"],
      ["Hardi", "Siap, Sayang!"],
    ],
    afterSea: [
      ["Indy", "Beib… cantik banget ya bawah lautnya."],
      ["Hardi", "Iya, Sayang. Seru kan?"],
      ["Indy", "Seru… tapi tadi aku sempet kaget pas ada arus yang kuat."],
      [
        "Hardi",
        "Iya, aku juga ngerasain. Makanya tadi aku langsung deketin kamu.",
      ],
      ["Indy", "Untung Beib langsung jagain aku."],
      ["Hardi", "Iya dong, Sayang. Aku nggak mau kamu kenapa-kenapa."],
      ["Indy", "Makasih ya, Beib."],
      ["Hardi", "Aku bakal selalu jagain kamu, Sayang."],
    ],
    hill: [
      [
        "Bukit Merese",
        "Sore harinya, Hardi dan Indy menyusuri jalan setapak menuju puncak Bukit Merese.",
      ],
      ["Hardi", "Pelan-pelan aja, Sayang. Kalau capek, kita berhenti dulu."],
    ],
    rest: [
      ["Indy", "Beib… masih jauh nggak sih?"],
      ["Hardi", "Dikit lagi, Sayang."],
      ["Indy", "Dari tadi dikit lagi terus!"],
      ["Hardi", "Hahaha… sini, tangannya."],
    ],
    summit: [
      ["Indy", "Waaah… Beib, lihat lautnya!"],
      ["Hardi", "Gimana, Sayang? Masih kesel gara-gara aku bilang dikit lagi?"],
      ["Indy", "Masih. Tapi boleh deh dimaafin. Hahaha."],
      ["Hardi", "Katanya tadi mau nagih dimanjain. Mau apa, Sayang?"],
      [
        "Indy",
        "Duduk sini aja, Beib. Temenin aku sampai mataharinya tenggelam.",
      ],
      ["Hardi", "Sini, Sayang. Kita nikmatin berdua."],
    ],
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  let w = 800,
    t = 0,
    mode,
    dialog,
    line,
    lock,
    aim,
    progress,
    energy,
    helped,
    walking,
    steps,
    waiting,
    clock;
  const closing = document.createElement("div");
  closing.id = "closing";
  closing.hidden = true;
  closing.innerHTML =
    "<h1>Hardi & Indy</h1><span>LOMBOK &nbsp; ♥ &nbsp; BUKIT MERESE</span>";
  $("game").append(closing);
  // A filtered noise loop gives the beach a soft, non-musical surf sound.
  let audio, gain, filter;
  function waves() {
    if (
      s.scene !== 42 ||
      $("introSound").getAttribute("aria-pressed") !== "true"
    )
      return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (audio) {
      if (audio.state === "suspended") audio.resume().catch(() => {});
      return;
    }
    audio = new AC();
    const buf = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      samples = buf.getChannelData(0);
    for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1;
    const noise = audio.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    gain = audio.createGain();
    gain.gain.value = 0;
    filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start();
  }
  for (const kind of ["pointerdown", "keydown"])
    window.addEventListener(kind, waves, { capture: true });
  $("introSound").addEventListener("click", waves);
  document.addEventListener("visibilitychange", () => {
    if (audio && document.hidden) audio.suspend();
    else if (!document.hidden) waves();
  });
  function start() {
    $("game").classList.remove("care");
    $("game").classList.add("island");
    $("game").style.setProperty(
      "--outfits",
      'url("' + sheet.holiday.src + '")',
    );
    for (const id of [
      "mode",
      "rus",
      "pio",
      "help",
      "helpBtn",
      "toast",
      "rideUI",
      "courage",
    ])
      $(id).hidden = true;
    $("markers").replaceChildren();
    $("goal").tabIndex = -1;
    $("goal").onclick = null;
    lock = false;
    progress = steps = 0;
    energy = 1;
    walking = helped = waiting = false;
    setup(
      location.hash === "#merese"
        ? "end"
        : location.hash === "#snorkel"
          ? "sea"
          : "beach",
    );
    fadeIn();
  }
  function fadeIn() {
    $("fade").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 710 });
  }
  function change(to) {
    if (lock) return;
    lock = true;
    mobile.stop();
    aim = null;
    const f = $("fade").animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 550,
      fill: "forwards",
    });
    f.onfinish = () => {
      f.cancel();
      lock = false;
      setup(to);
      fadeIn();
    };
  }
  function setup(to) {
    mode = to;
    clock = 0;
    aim = null;
    closing.hidden = true;
    Reef.reset();
    if (mode === "hill") {
      progress = steps = 0;
      energy = 1;
      walking = helped = waiting = false;
    }
    if (mode === "end") {
      hideUI();
      closing.hidden = false;
      if (location.hash === "#merese") SceneMusic.play("merese");
      MeresePhotos.play(closing).then(async (shown) => {
        if (!shown) await new Promise(resolve => setTimeout(resolve, 6500));
        if (s.scene === 42) SceneMusic.fadeOut(2.1);
        if (location.hash === "#merese" || s.scene !== 42) return;
        endChapter(43, 2200);
      });
      return;
    }
    say(mode);
  }
  function hideUI() {
    mobile.stop();
    typing?.();
    typing = null;
    dialog = null;
    $("actions").replaceChildren();
    for (const id of ["chapter", "panel", "pad", "quest"]) $(id).hidden = true;
  }
  function say(id) {
    hideUI();
    dialog = id;
    line = 0;
    aim = null;
    walking = false;
    $("panel").hidden = false;
    showLine();
  }
  function showLine() {
    const [speaker, msg] = talks[dialog][line];
    $("speaker").textContent = speaker;
    $("panel").className =
      speaker === "Hardi" ? "portrait" : speaker === "Indy" ? "portrait girl" : "";
    typing = voice.type($("words"), msg, speaker, 23);
    option("Lanjut ▼", "next");
  }
  function next() {
    if (lock || !dialog) return;
    if (++line < talks[dialog].length) return showLine();
    const id = dialog;
    hideUI();
    if (id === "sea" || id === "retry") {
      Reef.begin();
      return;
    }
    if (id === "afterSea") {
      lock = true;
      setTimeout(() => {
        lock = false;
        change("hill");
      }, 1500);
      return;
    }
    if (id === "summit") SceneMusic.play("merese");
    if (id === "beach" || id === "summit") {
      lock = true;
      setTimeout(() => {
        lock = false;
        change(id === "beach" ? "sea" : "end");
      }, 1050);
      return;
    }
    $("chapter").hidden = $("pad").hidden = $("quest").hidden = false;
    $("stick").hidden = false;
    $("cancel").hidden = true;
    if (id === "rest") waiting = true;
    hud();
  }
  function hint(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  function hud() {
    let label = "",
      goal = "",
      title = "";
    {
      title = "04 · Bukit Merese   " + Math.floor(progress * 100) + "%";
      goal = waiting
        ? "Ulurkan tangan untuk Indy"
        : energy < 0.22
          ? "Berhenti sebentar untuk istirahat"
          : "Ikuti jalan setapak ↑";
      if (waiting) label = "Bantu";
    }
    hint($("chapter"), title);
    hint($("goal"), goal);
    const b = $("interact");
    b.hidden = !label;
    if (label) {
      b.classList.add("near");
      hint(b.querySelector("small"), label);
      b.setAttribute("aria-label", label);
    }
  }
  function action() {
    if (lock) return;
    if (dialog) return $("actions").firstChild?.click();
    if (mode === "hill" && waiting) {
      waiting = false;
      helped = true;
      energy = 1;
      voice.pulse("Hardi");
      hud();
    }
  }
  function tap(e) {
    if (lock) return;
    if (dialog) return action();
    const [x, y] = mobile.point(e);

    if (mode === "hill" && !waiting)
      aim = {
        p: clamp(progress + (trail().y - (y * 450) / view.height) / 580, 0, 1),
      };
  }
  function input() {
    const dx =
      mobile.dx ||
      Number(!!(keys.KeyD || keys.ArrowRight)) -
        Number(!!(keys.KeyA || keys.ArrowLeft));
    const dy =
      mobile.dz ||
      Number(!!(keys.KeyS || keys.ArrowDown)) -
        Number(!!(keys.KeyW || keys.ArrowUp));
    if (dx || dy) aim = null;
    return [dx, dy];
  }
  // Trace the switchbacks from the foot of Merese up to the ridge.
  const path = [
    [380, 453],
    [390, 408],
    [421, 367],
    [420, 337],
    [398, 317],
    [341, 286],
    [324, 264],
    [335, 237],
    [376, 207],
    [438, 190],
    [469, 171],
    [479, 140],
    [456, 123],
    [397, 103],
    [375, 80],
    [404, 51],
    [460, 33],
    [484, 19],
  ];
  function trail() {
    const f = progress * (path.length - 1),
      i = Math.min(Math.floor(f), path.length - 2);
    const lerp = (k) => path[i][k] + (f - i) * (path[i + 1][k] - path[i][k]);
    const scale = Math.max(1.69, w / 830),
      top = clamp(lerp(1) * scale - 254, 0, 464 * scale - 450);
    return {
      scale,
      top,
      x: w / 2 + (lerp(0) - 416) * scale,
      y: lerp(1) * scale - top,
      slope: path[i + 1][0] - path[i][0],
    };
  }
  function climb(dt) {
    const [dx, dy] = input();
    let step = Math.abs(dy) > 0.12 ? -dy : dx * Math.sign(trail().slope);
    if (aim) step = Math.sign(aim.p - progress);
    if (waiting) step = 0;
    walking = !!step && !(step < 0 && progress <= 0);
    if (walking) {
      const prev = progress;
      const pace = dt * (helped ? 0.112 : 0.095) * (energy < 0.16 ? 0.45 : 1);
      progress = clamp(progress + step * pace, 0, 1);
      if (aim && Math.abs(aim.p - progress) < pace) {
        progress = aim.p;
        aim = null;
      }
      energy = Math.max(
        0,
        energy - Math.abs(progress - prev) * (helped ? 1.15 : 1.5),
      );
      steps += dt * 12;
      if (!helped && progress >= 0.53) {
        progress = 0.53;
        say("rest");
        return;
      }
      if (progress >= 1) {
        walking = false;
        hud();
        change("summit");
        return;
      }
    } else energy = Math.min(1, energy + dt * 0.36);
    hud();
  }
  function rect(x, y, a, b, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), a, b);
  }
  function ellipse(x, y, a, b, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function text(str, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold " + size + "px system-ui";
    ctx.fillText(str, x, y);
  }
  function heart(x, y, size) {
    const rows = [
      "0110110",
      "1111111",
      "1111111",
      "0111110",
      "0011100",
      "0001000",
    ];
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 7; i++)
        if (rows[j][i] === "1") {
          rect(x + (i - 3) * size, y + j * size + 2, size, size, "#921947");
          rect(x + (i - 3) * size, y + j * size, size, size, "#ff5578");
        }
    rect(x - size * 2, y + size, size, size, "#ffefce");
  }
  function background(i) {
    const image = sheet.lombok;
    if (!image.naturalWidth) return;
    let x = 0,
      y = 0,
      a = w,
      b = 450;
    if (i === 2) {
      const { scale, top } = trail();
      a = 832 * scale;
      b = 464 * scale;
      x = (w - a) / 2;
      y = -top;
    }
    ctx.drawImage(
      image,
      2 + (i % 2) * 836,
      3 + Math.floor(i / 2) * 470,
      832,
      464,
      x,
      y,
      a,
      b,
    );
  }
  function sprite(i, x, y, size, flip = false, tilt = 0) {
    if (!sheet.divers.naturalWidth) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.rotate(tilt);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
      sheet.divers,
      (i % 2) * 768,
      Math.floor(i / 2) * 512,
      768,
      512,
      -size / 2,
      -size / 3,
      size,
      (size * 2) / 3,
    );
    ctx.restore();
  }
  function person(i, x, y, k, side = false) {
    if (!sheet.holiday.naturalWidth) return;
    const otherFoot = walking && Math.sin(steps + i * 0.6) < 0;
    const col = side ? 1 : otherFoot ? i : 2;
    const row = side ? i : otherFoot ? 2 : i;
    const bob = walking
      ? -Math.abs(Math.sin(steps + i * 0.6)) * 3
      : Math.sin(t * 2 + i);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side && i ? -k : k, k);
    ellipse(0, 0, 33, 7, "#44243755");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      sheet.holiday,
      col * 418,
      row * 418,
      418,
      418,
      -77,
      -145 + bob,
      154,
      154,
    );
    ctx.restore();
  }
  function sparkles(y, color) {
    for (let i = 0; i < 54; i++) {
      ctx.globalAlpha = 0.35 + 0.32 * Math.sin(i * 1.8 + t * 2);
      rect(
        (i * 137.2 + Math.sin(t + i) * 4) % w,
        y + ((i * 67) % 58),
        2 + (i % 7),
        1.7,
        color,
      );
    }
    ctx.globalAlpha = 1;
  }
  function beach() {
    background(0);
    sparkles(213, "#fff");
    const y = dialog ? 295 : 341;
    person(0, w * 0.5 - 43, y, 0.93, true);
    person(1, w * 0.5 + 43, y, 0.93, true);
    if (!dialog || line >= 4) heart(w / 2, y - 143 + Math.sin(t * 3) * 3, 3);
  }
  const Reef = createReef({
    ctx,
    rect,
    ellipse,
    heart,
    sprite,
    text,
    clamp,
    finish: (won) => say(won ? "afterSea" : "retry"),
  });
  function hike() {
    background(2);
    const { x, y } = trail(),
      k = 0.56;
    const base = dialog ? Math.min(y, 280) : Math.min(y, 380);
    const gap = waiting || dialog === "rest" ? 74 : helped ? 39 : 55;
    if (!dialog) {
      const next =
        path[
          Math.min(
            path.length - 1,
            Math.floor(progress * (path.length - 1)) + 2,
          )
        ];
      const { top, scale } = trail();
      const xx = w * 0.5 + (next[0] - 416) * scale,
        yy = Math.max(44, next[1] * scale - top - 9 + 3 * Math.sin(t * 3));
      text("▲", xx, yy, 21, "#453735");
      text("▲", xx, yy - 2, 18, "#fff0ac");
    }
    person(0, x - gap / 2, base, k, waiting || dialog === "rest");
    person(
      1,
      x + gap / 2,
      base + (helped || dialog || waiting ? 0 : 12),
      k,
      waiting || dialog === "rest",
    );
    if (helped) {
      rect(x - 8, base - 31, 16, 4, "#56313a");
      rect(x - 7, base - 31, 14, 3, "#ffc497");
      heart(x, base - 100, 2);
    }
    if (!dialog) {
      const yy = base - 90;
      rect(x - 32, yy, 64, 9, "#39253d");
      rect(
        x - 30,
        yy + 2,
        60 * energy,
        5,
        energy < 0.25 ? "#ff896c" : "#85eb90",
      );
      if (waiting) heart(x, base - 119 + Math.sin(t * 3) * 3, 3);
    }
  }
  function summit() {
    ctx.save();
    if (dialog) ctx.scale(1, 0.82);
    background(3);
    sparkles(165, "#fffbc4");
    ctx.restore();
    const y = dialog ? 297 : 390;
    const size = dialog ? 132 : 178;
    ellipse(w * 0.48, y - 2, size * 0.38, 8, "#4724368a");
    if (sheet.holiday.naturalWidth) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        sheet.holiday,
        836,
        836,
        418,
        418,
        w * 0.48 - size / 2,
        y - size * 0.89,
        size,
        size,
      );
      ctx.restore();
    }
    if (!dialog) heart(w * 0.48, y - size * 0.86 + Math.sin(t * 2) * 3, 3);
    for (let j = 0; j < 19; j++) {
      const x = (j * 171 + t * 7) % w,
        yy = 322 + Math.sin(j + t * 0.7) * 37 + (j % 6) * 12;
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + j);
      rect(x, yy, 3, 3, "#fff2a3");
    }
    ctx.globalAlpha = 1;
  }
  function render() {
    ctx.save();
    ctx.setTransform(stage.width / w, 0, 0, stage.height / 450, 0, 0);
    ctx.imageSmoothingEnabled = false;
    rect(0, 0, w, 450, "#191c38");
    if (mode === "beach") beach();
    else if (mode === "sea") {
      background(1);
      rect(0, 0, w, 450, "#01255142");
      Reef.draw(w, t, dialog);
    }
    else if (mode === "hill") hike();
    else summit();
    ctx.restore();
  }
  function frame(now, dt) {
    t = now / 1000;
    clock += dt;
    w = (view.width * 450) / view.height;
    if (gain) {
      const muted = $("introSound").getAttribute("aria-pressed") === "false";
      filter.frequency.value =
        mode === "sea" ? 280 : mode === "hill" ? 510 : 970;
      gain.gain.setTargetAtTime(
        muted || (mode === "end" && clock > 2) ? 0 : 0.048 + 0.021 * Math.sin(t * 1.25),
        audio.currentTime,
        0.1,
      );
    }
    if (!dialog && !lock) {
      if (mode === "sea") Reef.update(dt, w);
      if (mode === "hill") climb(dt);
    }
    render();
  }
  return { start, next, tap, action, frame };
})();
