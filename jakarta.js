// Bab 2. Satu baris = satu dialog, pilihan, atau segmen yang dimainkan.
const Jakarta = (() => {
  const el = (id) => document.getElementById(id);
  const city = new Image(),
    mosque = new Image();
  city.src = "jakarta.webp";
  mosque.src = "istiqlal.webp";
  const crossing = new Image(),
    duet = new Image();
  for (const [image, name] of [
    [crossing, "bridge"],
    [duet, "duet"],
  ]) {
    image.src = name + ".png";
  }
  const scenes = [
    [
      "Pecenongan, Jakarta",
      [
        [
          "Jakarta · Sore hari",
          "Di sela dinas luar, Hardi dan Indy punya waktu senggang sebelum kembali ke hotel.",
        ],
        [
          "Hardi",
          "Ndi, mumpung acaranya udah selesai, jalan-jalan sebentar, yuk?",
        ],
        ["Indy", "Yuk! Tapi pelan-pelan ya, Har. Lihat tuh, rame banget."],
        ["jalan", "Susuri trotoar ke jembatan ↑"],
      ],
    ],
    [
      "Jembatan Penyeberangan",
      [
        [
          "Indy",
          "Har, coba lihat ke bawah. Mobilnya kayak nggak ada habisnya, ya?",
        ],
        ["Hardi", "Iya…"],
        [
          "Hardi · Dalam hati",
          "Dari tadi tangannya deket banget. Kalau aku gandeng, kira-kira dia mau nggak, ya?",
        ],
        ["hati"],
        ["Indy", "Kok tangannya malah mau ditarik lagi?"],
        ["Hardi", "Aku kira kamu nggak mau…"],
        ["Indy", "Kalau nggak mau, ngapain aku genggam balik?"],
        [
          "♥ Genggaman pertama",
          "Di tengah ramainya Jakarta, mereka melanjutkan langkah sambil bergandengan tangan.",
        ],
        ["jalan", "Seberangi jembatan bersama ↑"],
      ],
    ],
    [
      "Masjid Istiqlal",
      [
        ["Indy", "Adem banget anginnya… Padahal di luar tadi rame banget, ya."],
        ["Indy", "Har, kamu sebelumnya udah pernah masuk Istiqlal?"],
        ["Hardi", "Belum. Ini pertama kalinya aku masuk. Kamu?"],
        ["Indy", "Eh, sama dong! Aku juga baru pertama kali."],
        ["Hardi", "Coba lihat langit Jakarta malam ini, Ndi. Bagus, ya?"],
        [
          "Indy",
          "Iya… Boleh duduk di sini sebentar lagi nggak? Dari pagi rasanya yang dipikirin kerjaan terus.",
        ],
        ["Hardi", "Boleh banget. Kita masih punya waktu, kok."],
        ["Indy", "Enak juga ya, bisa santai sebentar kayak gini."],
        ["Hardi", "Hmm… ada satu hal yang masih aku pikirin."],
        ["Indy", "Apa tuh?"],
        ["Hardi", "Kamu udah lapar belum?"],
        ["Indy", "Hahaha, lumayan. Yuk, cari mam!"],
      ],
    ],
    [
      "Sate pinggir jalan",
      [
        ["Indy", "Wangi banget satenya! Mam di sini aja, yuk."],
        ["Hardi", "Boleh. Aku yang pesenin, ya. Kamu mau apa?"],
        [
          "Indy",
          "Aku sate ayam bumbu kecap, ya. Aku nggak bisa mam bumbu kacang.",
        ],
        [
          "Indy",
          "Minumnya air putih biasa aja. Aku lebih suka yang nggak dingin.",
        ],
        [
          "Hardi · Pesanan Indy",
          "Pak, untuk Ndi, satenya…",
          ["Sate kambing", "Sate ayam", "Sate sapi"],
          1,
          "Aku tadi pilih ayam, Har.",
        ],
        [
          "Hardi · Pesanan Indy",
          "Bumbunya pakai…",
          ["Bumbu kecap", "Bumbu kacang", "Sambal pedas"],
          0,
          "Kecap aja, ya. Aku nggak bisa mam bumbu kacang.",
        ],
        [
          "Hardi · Pesanan Indy",
          "Terus minumnya…",
          ["Es teh", "Air putih dingin", "Air putih biasa"],
          2,
          "Air putih yang suhu ruang aja, Har. Nggak pakai es.",
        ],
        [
          "Hardi",
          "Jadi, sate ayam bumbu kecap sama air putih biasa, tanpa es ya, Pak.",
        ],
        ["Indy", "Nah, pas! Kamu juga mau coba satu tusuk nggak?"],
        [
          "♥ Hal kecil yang diingat",
          "Sejak malam itu, Hardi tahu dua hal tentang Indy. Satenya pakai kecap, air putihnya nggak dingin.",
        ],
      ],
    ],
    [
      "Kembali ke hotel",
      [
        ["Hardi", "Udah kenyang? Yuk, kita balik ke hotel."],
        ["Indy", "Har…"],
        ["Hardi", "Hmm?"],
        ["Indy", "Makasih ya, udah ngajakin jalan malam ini."],
        ["Hardi", "Harusnya aku yang bilang makasih."],
        ["Indy", "Lho, kenapa?"],
        ["Hardi", "Karena kamu mau."],
        ["Indy", "Hehehe… Yuk, Har. Besok masih ada kegiatan."],
        ["jalan", "Jalan berdua ke hotel →"],
        [
          "♥ Kita · Jakarta",
          "Sejak hari itu Hardi dan Indy semakin dekat, hari demi hari banyak hal dilakukan bersama, akhirnya mereka resmi berpacaran.",
        ],
      ],
    ],
  ];
  let area,
    index,
    pos,
    auto,
    hits,
    phase,
    moving,
    backward,
    retry,
    score,
    w,
    time;
  const row = () => scenes[area][1][index];
  const walk = () => row()[0] === "jalan";
  const timing = () => row()[0] === "hati";
  const cursor = () => Math.sin(phase) * 0.5 + 0.5;
  let targetPhase = 0;
  const target = () => 0.5 + 0.29 * Math.sin(targetPhase);
  const meter = document.createElement("div");
  meter.id = "courage";
  meter.innerHTML = "<strong></strong><div><i></i><b>♥</b></div><span></span>";
  el("game").append(meter);
  meter.hidden = true;
  const zone = meter.querySelector("i");
  const heartMarker = meter.querySelector("b");
  function drawMeter() {
    zone.style.left = target() * 100 + "%";
    heartMarker.style.left = cursor() * 100 + "%";
  }
  function start() {
    area = index = hits = score = 0;
    retry = false;
    for (const id of [
      "rus",
      "pio",
      "mode",
      "helpBtn",
      "rideUI",
      "help",
      "toast",
    ])
      el(id).hidden = true;
    el("markers").replaceChildren();
    el("chapter").hidden = false;
    el("goal").onclick = action;
    document.body.classList.remove("riding");
    show();
  }
  function show() {
    const [name, line, options] = row();
    mobile.stop();
    typing?.();
    typing = null;
    auto = moving = backward = false;
    pos = 0;
    phase = -Math.PI / 2;
    if (!index)
      el("fade").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620 });
    if (name.startsWith("♥")) score = area === 1 ? 1 : area === 3 ? 2 : 3;
    el("chapter").textContent =
      (area === 0 ? "" : "02  ") +
      scenes[area][0] +
      "   " +
      "♥".repeat(score) +
      "♡".repeat(3 - score);
    el("actions").replaceChildren();
    el("panel").hidden = walk() || timing();
    el("quest").hidden = !walk();
    meter.hidden = !timing();
    el("pad").hidden = !walk() && !timing();
    el("stick").hidden = el("cancel").hidden = !walk();
    el("interact").classList.add("near");
    const label = timing() ? "Genggam" : "Jalan";
    el("interact").querySelector("small").textContent = label;
    el("interact").setAttribute("aria-label", label);
    el("interact").dataset.label = label;
    if (walk()) {
      el("goal").textContent = "★ " + line;
      return;
    }
    if (timing()) {
      targetPhase = 0;
      drawMeter();
      hint("Tekan A saat ♥ masuk zona merah muda");
      return;
    }
    const speaker = retry ? "Indy" : name;
    el("speaker").textContent = speaker;
    el("panel").className = speaker.startsWith("Hardi")
      ? "portrait"
      : speaker === "Indy"
        ? "portrait girl"
        : "";
    typing = voice.type(el("words"), retry ? row()[4] : line, speaker, 23);
    if (area === 4 && index === scenes[4][1].length - 1)
      return endChapter(41, 5900);
    (retry ? ["Pesan lagi ↻"] : options || ["Lanjut ▼"]).forEach(option);
  }
  function next(choice) {
    if (retry) retry = false;
    else if (row()[3] !== undefined && choice !== row()[3]) retry = true;
    else if (area === 4 && index === scenes[4][1].length - 1) {
      return;
    } else if (++index === scenes[area][1].length) {
      area++;
      index = 0;
    }
    show();
  }
  function hint(msg) {
    meter.querySelector("strong").textContent =
      ["Dekati Indy", "Ulurkan tangan", "Genggam tangannya"][hits] +
      "  ·  " +
      hits +
      "/3";
    meter.querySelector("span").textContent = msg;
  }
  function action() {
    if (walk()) {
      auto = true;
      return;
    }
    if (timing()) {
      if (Math.abs(cursor() - target()) > 0.08) {
        hint("Coba lagi pas ♥ di zona merah muda!");
        return;
      }
      voice.pulse("Indy");
      if (++hits === 3) {
        next();
        return;
      }
      phase = -Math.PI / 2;
      drawMeter();
      hint("Pas! Ikuti lagi zona merah mudanya.");
      return;
    }
    if (el("actions").childElementCount === 1) el("actions").firstChild.click();
    else if (document.activeElement.closest("#actions"))
      document.activeElement.click();
  }
  function update(dt) {
    if (timing()) {
      phase += dt * (1.32 + 0.12 * hits);
      targetPhase += dt * (1.02 + hits * 0.16);
      drawMeter();
    }
    if (!walk()) return;
    const d =
      mobile.dx -
      mobile.dz +
      (keys.KeyD || keys.ArrowRight || keys.KeyW || keys.ArrowUp || 0) -
      (keys.KeyA || keys.ArrowLeft || keys.KeyS || keys.ArrowDown || 0);
    if (Math.abs(d) > 0.1) auto = false;
    const dir = auto ? 1 : Math.abs(d) > 0.1 ? Math.sign(d) : 0;
    backward = dir < 0;
    moving = dir !== 0 && (!backward || pos > 0);
    pos = Math.max(0, pos + (dir * dt) / (area === 0 ? 4.2 : 3.6));
    if (pos >= 1) next();
  }
  function rect(x, y, a, b, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b));
  }
  function glow(x, y, r) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#ffe894c9");
    g.addColorStop(0.33, "#ff983950");
    g.addColorStop(1, "#ff8d3300");
    rect(x - r, y - r, r * 2, r * 2, g);
  }
  function text(value, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold " + size + "px monospace";
    ctx.fillText(value, x, y);
  }
  function backdrop(image, zoom = 1) {
    if (!image.naturalWidth) return;
    const scale = Math.max(w / image.width, 450 / image.height) * zoom;
    const width = image.width * scale,
      height = image.height * scale;
    ctx.drawImage(
      image,
      (w - width) * 0.46,
      (450 - height) * 0.53,
      width,
      height,
    );
  }
  function character(i, x, y, k, face, flip) {
    if (!art.actors.naturalWidth || !art.walk.naturalWidth) return;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(flip ? -k : k, k);
    ctx.fillStyle = "#170e28a3";
    ctx.beginPath();
    ctx.ellipse(0, 0, 37, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (moving) walkSprite(i, face, (time * 13 + i * 0.45) % (2 * Math.PI));
    else
      ctx.drawImage(
        art.actors,
        face * 512 + 104,
        i * 512 + 6,
        304,
        486,
        -42,
        -137 + Math.round(Math.sin(time * 2 + i)),
        84,
        137,
      );
    ctx.restore();
  }
  function pair(x, y, k, gap = 78) {
    const distance = (gap * k) / 2;
    character(0, x - distance, y, k, 1, moving && backward);
    character(1, x + distance, y, k, 1, !walk() || backward);
  }
  function street() {
    backdrop(city, 1 + pos * 0.16);
    rect(0, 0, w, 450, "#ff9a3929");
    if (!walk()) return;
    const k = 0.92 - pos * 0.54;
    const y = 437 - 173 * pos,
      x = w * 0.235 + pos * w * 0.14;
    const goal = w * 0.39;
    glow(goal, 218, 30);
    text("▼", goal, 229 + Math.sin(time * 3) * 4, 24, "#442345");
    text("▼", goal, 227 + Math.sin(time * 3) * 4, 21, "#ffe38c");
    character(0, x + 43 * k, y - 12 * k, k, backward ? 0 : 2);
    character(1, x - 39 * k, y, k, backward ? 0 : 2);
  }
  function pavement(y) {
    rect(0, y, w, 450 - y, "#59516a");
    for (let i = 0; i < 10; i++) {
      const step = 92 + i * 6;
      rect(0, y + i * 20, w, 2, "#392f4a");
      rect(0, y + 2 + i * 20, w, 1, "#958097");
      for (let x = -step; x < w; x += step)
        rect(x + (i % 2) * 44, y + i * 20, 2, 20, "#40364d");
    }
  }
  function bridge() {
    const progress = walk() ? pos : 0;
    backdrop(crossing, 1 + 0.12 * progress);
    const x = w * 0.48;
    if (hits < 3) {
      pair(x, timing() ? 380 : 295, timing() ? 1.12 : 0.79, 139 - 26 * hits);
      return;
    }
    if (!duet.naturalWidth) return;
    // Anchor both poses at the soles. Tie steps to distance so stopping freezes the pose.
    const step = Math.floor(progress * 16) % 2;
    const width = duet.naturalWidth / 2;
    const size = walk() ? 187 - 120 * progress : 124;
    const y = walk() ? 397 - 137 * progress : 293;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = "#371a2866";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        side * size * 0.2,
        0,
        size * 0.156,
        size * 0.032,
        0,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const bob = walk() ? 2 * Math.sin(progress * 16 * Math.PI) ** 2 : 0;
    ctx.drawImage(
      duet,
      step * width,
      0,
      width,
      duet.naturalHeight,
      -size / 2,
      -size * 0.922 - bob,
      size,
      size,
    );
    const top = -size * 0.94 - 7 + 3 * Math.sin(time * 3);
    text("♥", 0, top, 23, "#7a243f");
    text("♥", 0, top - 1, 20, "#ff8b9b");
    ctx.restore();
  }
  function night() {
    backdrop(city, 1.15);
    const shade = ctx.createLinearGradient(0, 0, 0, 315);
    shade.addColorStop(0, "#090d38f9");
    shade.addColorStop(1, "#161436a6");
    rect(0, 0, w, 450, shade);
    pavement(273);
    for (let i = 0; i < w; i += 41) {
      const y = 66 + Math.sin(i * 0.014) * 19;
      rect(i, y, 7, 10, "#fff4b2");
      glow(i + 3, y + 4, 36);
    }
    if (area === 3) {
      ctx.save();
      ctx.translate(Math.round(w * 0.55), 0);
      for (let x of [30, 201]) {
        rect(x, 259, 34, 34, "#211728");
        rect(x + 6, 265, 22, 22, "#935241");
        rect(x + 13, 272, 8, 8, "#271d2e");
      }
      rect(10, 128, 244, 142, "#4c2631");
      rect(18, 139, 228, 123, "#bc5a31");
      rect(17, 139, 228, 74, "#ffd482");
      for (let x of [26, 90, 172, 236]) rect(x, 133, 7, 85, "#763130");
      rect(0, 95, 264, 42, "#572231");
      rect(4, 99, 256, 34, "#ac342a");
      text("S A T E   A Y A M", 132, 123, 20, "#fff0ab");
      for (let i = 0; i < 14; i++) {
        rect(i * 19, 134, 19, 11, i % 2 ? "#f1bc69" : "#9d332e");
      }
      rect(100, 160, 65, 5, "#905036");
      for (let i = 0; i < 3; i++) {
        rect(104 + i * 20, 184, 14, 26, "#70332d");
        rect(108 + i * 20, 175, 6, 10, "#b63822");
        rect(104 + i * 20, 190, 14, 8, "#fff5b4");
      }
      rect(5, 209, 252, 9, "#4b2533");
      rect(26, 224, 212, 32, "#702a29");
      text("★  MADURA  ★", 132, 248, 21, "#ffdf84");
      rect(-47, 206, 125, 18, "#221d32");
      for (let x of [-35, 57]) rect(x, 222, 7, 70, "#26182b");
      for (let i = 0; i < 10; i++) {
        rect(i * 11 - 36, 184, 3, 24, "#ffe89e");
        for (let j = 0; j < 3; j++)
          rect(i * 11 - 39, 191 + j * 6, 9, 5, j % 2 ? "#ae4523" : "#733121");
        const h = (time * 21 + i * 23) % 69;
        ctx.globalAlpha = 0.45 * (1 - h / 69);
        rect(i * 10 - 39 + Math.sin(i + h * 0.09) * 7, 184 - h, 9, 7, "white");
        ctx.globalAlpha = 1;
      }
      glow(45, 160, 45);
      glow(210, 160, 45);
      ctx.restore();
      pair(w * 0.353, 298, 0.83, 94);
    } else {
      const x = 0.78 * w;
      rect(x - 105, 0, 210, 288, "#292037");
      for (let i = -90; i < 95; i += 33) rect(x + i, 48, 19, 51, "#ef9752");
      rect(x - 114, 109, 228, 53, "#733f41");
      rect(x - 110, 114, 220, 43, "#392238");
      text("H O T E L", x, 146, 28, "#ffe68a");
      rect(x - 64, 165, 128, 117, "#ffcb7d");
      rect(x - 4, 165, 8, 117, "#593341");
      for (let i = 0; i < 3; i++)
        rect(x - 80 - i * 10, 275 + i * 8, 160 + i * 20, 7, "#b98568");
      glow(x, 224, 104);
      pair(
        w * (walk() ? 0.21 + pos * 0.57 : index === 9 ? 0.78 : 0.4),
        walk() ? 353 - pos * 51 : 295,
        0.8,
        112,
      );
    }
  }
  function frame(t, dt) {
    time = t / 1000;
    w = (view.width * 450) / view.height;
    update(dt);
    ctx.save();
    ctx.setTransform(stage.width / w, 0, 0, stage.height / 450, 0, 0);
    ctx.imageSmoothingEnabled = false;
    rect(0, 0, w, 450, "#121633");
    if (area === 0) street();
    else if (area === 1) bridge();
    else if (area === 2) backdrop(mosque);
    else night();
    ctx.restore();
  }
  return { start, next, action, frame, stop: () => (auto = false) };
})();
