const Anniversary = (() => {
  const $ = (id) => document.getElementById(id);
  const questions = [
    "Apa momen paling bahagia yang kamu ingat selama lima tahun bersama?",
    "Hal kecil apa yang sering pasanganmu lakukan dan membuatmu merasa disayang?",
    "Kalau aku lagi ngambek, apa yang bakal kamu lakuin supaya ngambekku mereda?",
    "Apa kebiasaanku yang sering bikin kamu kesel, tapi sebenarnya kamu maklumi?",
    "Apa hal yang paling kamu syukuri dari pasanganmu?",
    "Apa yang ingin kamu perbaiki dari dirimu untuk hubungan kita?",
    "Apa impian sederhana yang ingin kamu wujudkan bersamaku?",
    "Kalau hubungan kita sudah berjalan jauh lebih lama, seperti apa sih yang kamu bayangin tentang kita berdua?",
  ];
  const cafe = [
    ["Hardi", "Sayangkuuu… ini matcha kesukaan kamu."],
    ["Indy", "Waaah, Matcha Sea Salt! Makasih, Beib!"],
    ["Hardi", "Hehehe, udah hafal dong kesukaan kamu."],
    ["Indy", "Harus dong. Udah berapa tahun coba kita?"],
    [
      "Hardi",
      "Lima tahun, Sayang. Dulu aku mau nyapa kamu di kantor aja mikir dulu.",
    ],
    ["Hardi", "Aku bersyukur banget bisa sampai di sini sama kamu."],
    [
      "Hardi",
      "Lima tahun ini banyak banget yang udah kita lewatin. Ada senengnya, ada sedihnya, ada berantemnya…",
    ],
    ["Indy", "Ada ngambeknya juga, Beib. Hehehe."],
    [
      "Hardi",
      "Hahaha, iyaaa. Tapi sampai sekarang kita masih saling sayang, masih saling peduli.",
    ],
    ["Hardi", "Aku seneng kita masih mau belajar buat saling ngerti."],
    ["Indy", "Aku juga bersyukur punya kamu, Beib."],
    [
      "Indy",
      "Beib, setelah lima tahun, kira-kira masih ada hal yang belum kita tahu tentang satu sama lain nggak, ya?",
    ],
    [
      "Hardi",
      "Kita jawab pertanyaan yang sama, yuk. Kamu dulu, habis itu kasih HP-nya ke aku. Nggak boleh saling intip, ya!",
    ],
  ];
  const goodnight = [
    ["Indy", "Beib…"],
    ["Hardi", "Iya, Sayang?"],
    ["Indy", "Makasih ya…"],
    ["Hardi", "Buat apa?"],
    ["Indy", "Buat semuanya. Makasih udah perjuangin cinta kita selama ini."],
    [
      "Indy",
      "Aku tahu nggak semuanya mudah buat kita. Makasih masih di sini, masih sayang sama aku.",
    ],
    [
      "Hardi",
      "Aku juga makasih ya, Sayang. Udah mau bertahan dan berjuang sama-sama.",
    ],
    ["Indy", "I love you, Beib."],
    ["Hardi", "I love you so much more, to infinity."],
  ];
  const photos = {};
  for (const name of ["fore", "couple", "night", "forepair", "kiss"]) {
    photos[name] = new Image();
    photos[name].src = name + ".png";
  }
  const layer = document.createElement("section");
  layer.id = "five";
  layer.hidden = true;
  $("game").append(layer);
  let state,
    lines,
    after,
    pose,
    night,
    patCount,
    patTime,
    auto,
    travel,
    clock,
    move,
    viewMode;
  function button(label, fn, parent = layer) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function clear(next) {
    state = next;
    mobile.stop();
    typing?.();
    typing = null;
    for (const id of [
      "panel",
      "pad",
      "quest",
      "chapter",
      "cancel",
      "interact",
      "stick",
    ])
      $(id).hidden = true;
    $("actions").replaceChildren();
    layer.replaceChildren();
    layer.hidden = true;
  }
  function start() {
    SceneMusic.stop();
    $("game").classList.remove("island", "care");
    for (const id of [
      "mode",
      "rus",
      "pio",
      "help",
      "helpBtn",
      "rideUI",
      "toast",
      "closing",
      "courage",
    ])
      $(id).hidden = true;
    $("markers").replaceChildren();
    night = false;
    viewMode = 0;
    travel = clock = 0;
    auto = move = false;
    if (location.hash === "#akhir") {
      night = true;
      return beginPats();
    }
    clear("walk");
    $("fade").animate([{ opacity: 1 }, { opacity: 0 }], 700);
    for (const id of ["chapter", "pad", "stick", "quest", "interact"])
      $(id).hidden = false;
    $("chapter").textContent = "05  ·  Fore Coffee";
    $("goal").textContent = "Antar Matcha Sea Salt ke Indy";
    $("goal").onclick = () => (auto = true);
    $("interact").querySelector("small").textContent = "Antar";
    $("interact").setAttribute("aria-label", "Antar matcha");
    $("interact").classList.remove("near");
  }
  function say(script, finish) {
    clear("talk");
    lines = [...script];
    after = finish;
    $("panel").className = "";
    $("panel").hidden = false;
    next();
  }
  function next() {
    if (state !== "talk") return;
    if (!lines.length) return after();
    const [speaker, msg] = lines.shift();
    $("speaker").textContent = speaker;
    typing = voice.type($("words"), msg, speaker, 23);
    option("Lanjut ▼", "next");
  }
  function action() {
    if (state === "walk") {
      if (travel < 0.96) {
        auto = true;
        return;
      }
      viewMode = 1;
      say(cafe, quiz);
    } else if (state === "talk") $("actions").firstChild?.click();
    else if (state === "pat") pat();
    else if (state === "gift") unwrap();
  }
  function quiz() {
    clear("questions");
    $("game").inert = true;
    const page = document.createElement("section");
    page.id = "together";
    page.style.setProperty("--pair", "url(" + photos.couple.src + ")");
    page.setAttribute("aria-label", "Saling Mengenal Lebih Dalam");
    document.body.append(page);
    // Keep text entry upright even when the game rotates its stage for portrait phones.
    const viewport = window.visualViewport;
    function fit() {
      page.style.height = (viewport?.height || innerHeight) + "px";
      page.style.top = (viewport?.offsetTop || 0) + "px";
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    page.addEventListener("keydown", (e) => e.stopPropagation());
    const storageKey = "rus-pio:cerita:v098";
    let answers = [],
      index = 0;
    function remember() {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(answers));
      } catch {}
    }
    function reset() {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {}
      answers = [];
      index = 0;
    }
    function card(kind) {
      page.innerHTML = `<article class="talkCard ${kind}">
   <div class="topline"><span>Saling Mengenal Lebih Dalam</span><span>${index + 1} / ${questions.length}</span></div>
   <div class="steps" aria-hidden="true">${questions.map((q, i) => '<i class="' + (i <= index ? "lit" : "") + '"></i>').join("")}</div>
   <h2></h2><div class="contents"></div><div class="controls"></div></article>`;
      page.querySelector("h2").textContent = questions[index];
      page.scrollTop = 0;
      return [page.querySelector(".contents"), page.querySelector(".controls")];
    }
    function nameTag(name) {
      return (
        '<strong class="tagName ' +
        name +
        '"><span></span>' +
        name +
        "</strong>"
      );
    }
    function write(name) {
      const [body, controls] = card("writing");
      body.innerHTML =
        '<label for="reply">' +
        nameTag(name) +
        '<span>Giliranmu menjawab</span></label><textarea id="reply" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Tulis jawabanmu di sini…" rows="3"></textarea>';
      const field = body.querySelector("textarea");
      const note = document.createElement("small");
      note.textContent =
        name === "Indy"
          ? "Jawabanmu disembunyikan saat HP berpindah tangan."
          : "Setelah disimpan, kedua jawaban akan muncul.";
      controls.append(note);
      const save = button(
        "Simpan jawaban",
        () => {
          const value = field.value.trim();
          if (!value) return;
          field.blur();
          field.value = "";
          if (name === "Indy") answers[index] = { Indy: value };
          else answers[index].Hardi = value;
          remember();
          voice.pulse(name);
          if (name === "Indy") handover();
          else reveal();
        },
        controls,
      );
      save.disabled = true;
      field.oninput = () => (save.disabled = !field.value.trim());
      field.onfocus = () =>
        setTimeout(() => field.scrollIntoView({ block: "nearest" }), 260);
    }
    function handover() {
      const [body, controls] = card("handover");
      page.querySelector("h2").textContent = "Sekarang giliran Hardi";
      body.innerHTML =
        nameTag("Hardi") +
        "<p>Jawaban Indy sudah tersimpan. Serahkan HP ke Hardi, ya.</p>";
      button("Aku Hardi, siap jawab", () => write("Hardi"), controls);
    }
    function reveal() {
      const [body, controls] = card("reveal");
      for (const name of ["Indy", "Hardi"]) {
        const block = document.createElement("div");
        block.className = "response " + name;
        block.innerHTML = nameTag(name) + "<p></p>";
        block.lastChild.textContent = answers[index][name];
        body.append(block);
      }
      const final = index === questions.length - 1;
      if (final)
        button("Simpan kenangan ↓", download, controls).className = "soft";
      else {
        const note = document.createElement("small");
        note.textContent = "Bahas dulu, yuk. Lanjut kalau kalian sudah siap.";
        controls.append(note);
      }
      button(
        final ? "Lanjut ke kado ♥" : "Lanjut ke Indy  ›",
        () => {
          if (!final) {
            index++;
            write("Indy");
            return;
          }
          reset();
          page.remove();
          $("game").inert = false;
          viewport?.removeEventListener("resize", fit);
          viewport?.removeEventListener("scroll", fit);
          window.removeEventListener("resize", fit);
          say(
            [
              [
                "Hardi",
                "Ternyata setelah lima tahun pun, masih ada hal yang baru aku tahu tentang kamu, Sayang.",
              ],
              ["Indy", "Iya, Beib… aku seneng kita bisa ngobrol kayak gini."],
              ["Hardi", "Aku juga. Eh, ada sesuatu buat kamu…"],
            ],
            () => gift(0),
          );
        },
        controls,
      );
    }
    // Draw the keepsake locally. Wrap by measured glyph width, including long words.
    function download() {
      const sheet = document.createElement("canvas");
      sheet.width = 1080;
      const g = sheet.getContext("2d");
      const rows = [];
      let y = 160;
      function line(value, font, color, width = 944) {
        g.font = font;
        for (const paragraph of value.split("\n")) {
          let text = "";
          function flush() {
            rows.push({ text, font, color, y });
            y += 43;
            text = "";
          }
          for (const word of paragraph.split(/\s+/)) {
            if (text && g.measureText(text + " " + word).width > width) flush();
            if (text) text += " ";
            for (const char of word) {
              if (g.measureText(text + char).width > width) flush();
              text += char;
            }
          }
          flush();
        }
      }
      answers.forEach((a, i) => {
        line(i + 1 + ". " + questions[i], "bold 32px Georgia", "#43283a");
        for (const name of ["Indy", "Hardi"]) {
          y += 8;
          line(
            name + "  •  " + a[name],
            "28px sans-serif",
            name === "Indy" ? "#90304d" : "#254e72",
          );
        }
        y += 50;
      });
      if (y > 15200) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob(
            [
              answers
                .map(
                  (a, i) =>
                    questions[i] + "\nIndy — " + a.Indy + "\nHardi — " + a.Hardi,
                )
                .join("\n\n"),
            ],
            { type: "text/plain;charset=utf-8" },
          ),
        );
        link.download = "Hardi-Indy-2026.txt";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        return;
      }
      sheet.height = y + 56;
      g.fillStyle = "#fff3db";
      g.fillRect(0, 0, 1080, sheet.height);
      g.strokeStyle = "#cda272";
      g.lineWidth = 3;
      g.strokeRect(22, 22, 1036, y + 12);
      g.fillStyle = "#90304d";
      g.font = "bold 46px Georgia";
      g.fillText("Hardi & Indy   ♥   Lima Tahun Bersama", 68, 90);
      for (const row of rows) {
        g.fillStyle = row.color;
        g.font = row.font;
        g.fillText(row.text, 68, row.y);
      }
      const link = document.createElement("a");
      link.download = "Hardi-Indy-2026.png";
      link.href = sheet.toDataURL();
      link.click();
    }
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey));
      // Pertahankan jawaban yang sudah ditulis di versi sebelumnya.
      const previous = stored?.map((answer) => ({
        Indy: answer.Indy ?? answer.Pio,
        Hardi: answer.Hardi ?? answer.Rus,
      }));
      if (
        Array.isArray(previous) &&
        previous.length > 0 &&
        previous.length <= questions.length &&
        previous.every(
          (a, i) =>
            typeof a?.Indy === "string" &&
            (i === previous.length - 1 || typeof a.Hardi === "string"),
        )
      ) {
        answers = previous;
        index = answers.length - 1;
        const [body, controls] = card("handover");
        page.querySelector("h2").textContent = "Lanjutkan obrolan kalian?";
        body.textContent = "Ada jawaban yang tersimpan di tab ini.";
        button(
          "Mulai ulang",
          () => {
            reset();
            write("Indy");
          },
          controls,
        ).className = "soft";
        button(
          "Lanjutkan",
          () => (answers[index].Hardi ? reveal() : handover()),
          controls,
        );
        return;
      }
    } catch {}
    write("Indy");
  }
  let recipient;
  function gift(which) {
    clear("gift");
    recipient = which;
    layer.hidden = false;
    layer.innerHTML =
      '<div class="giftCard"><small>UNTUK ' +
      (which ? "HARDI" : "INDY") +
      '</small><button class="parcel" aria-label="Buka kado"><i></i><b>♥</b></button><span>Usap pita atau ketuk kado untuk membuka</span></div>';
    const box = layer.querySelector(".parcel");
    if (which) box.classList.add("blue");
    let start;
    box.onpointerdown = (e) => {
      start = [e.clientX, e.clientY];
      box.setPointerCapture(e.pointerId);
    };
    box.onpointermove = (e) => {
      if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 46)
        unwrap();
    };
    box.onpointerup = box.onpointercancel = () => (start = null);
    box.onclick = unwrap;
  }
  function unwrap() {
    if (state !== "gift") return;
    state = "unwrap";
    voice.pulse("Indy");
    layer
      .querySelector(".parcel")
      .animate(
        [
          { transform: "rotate(-6deg)" },
          { transform: "rotate(6deg) scale(1.12)" },
          { opacity: 0, transform: "translateY(-70px) scale(1.4)" },
        ],
        520,
      );
    setTimeout(() => {
      viewMode = recipient ? 3 : 2;
      if (!recipient)
        say(
          [
            [
              "Indy",
              "Haaaah?! Beibbbb! Raket tenis! Warnanya soft pink, lucu bangettt!",
            ],
            ["Hardi", "Suka nggak, Sayang?"],
            ["Indy", "Sukaaaa! Makasih banyak, Beib!"],
            ["Hardi", "Semoga makin semangat main tenisnya, ya."],
            ["Indy", "Sekarang gantian. Ini buat kamu, Beib."],
          ],
          () => gift(1),
        );
      else
        say(
          [
            [
              "Hardi",
              "Waaah… Casio analog! Aku suka banget warna silver-nya, Sayang.",
            ],
            ["Indy", "Coba dipakai, Beib. Suka nggak?"],
            ["Hardi", "Pas banget! Makasih banyak, Sayangku. Aku suka banget."],
            ["Indy", "Hehehe, selamat lima tahun ya, Beib."],
          ],
          bed,
        );
    }, 520);
  }
  function fade(fn) {
    clear("wait");
    const veil = $("fade");
    veil.animate([{ opacity: 0 }, { opacity: 1 }], 650).onfinish = () => {
      fn();
      veil.animate([{ opacity: 1 }, { opacity: 0 }], 800);
    };
  }
  function bed() {
    fade(() => {
      night = true;
      pose = 0;
      say(goodnight, () => {
        clear("wait");
        setTimeout(() => {
          pose = 1;
          setTimeout(
            () =>
              say(
                [
                  ["Indy", "Hehehe…"],
                  ["Indy", "Pukpuk juga, Beib…"],
                  ["Hardi", "Iyaaa, Sayangku… bobo yaaa."],
                ],
                beginPats,
              ),
            1250,
          );
        }, 1500);
      });
    });
  }
  function beginPats() {
    clear("pat");
    layer.hidden = false;
    patCount = 0;
    patTime = -1000;
    pose = 2;
    layer.innerHTML = `<div id="pats">
      <button id="patButton">Pukpuk ☾</button>
      <progress aria-label="Pukpuk" max="15" value="0"></progress>
      <small>0 / 15</small>
      <button id="kissButton">Cium ♥</button>
    </div>`;
    $("patButton").onclick = pat;
    $("kissButton").onclick = kiss;
  }
  let kissStart = -Infinity;
  function kiss() {
    if (state !== "pat") return;
    const now = performance.now();
    // Rapid taps each get a separate burst without interrupting the approach.
    if (now - kissStart > 610) kissStart = now;
    const delay = Math.max(0, kissStart + 280 - now);
    setTimeout(() => {
      if (state !== "pat" && state !== "sleep") return;
      voice.pop();
      const count = 5 + Math.floor(Math.random() * 4);
      const colors = ["#ff789d", "#ff5265", "#ffd0df", "#ffa7bb"];
      for (let i = 0; i < count; i++) {
        const heart = document.createElement("span");
        heart.className = "kissHeart";
        heart.setAttribute("aria-hidden", "true");
        heart.textContent = "♥";
        heart.style.color = colors[i % 4];
        heart.style.fontSize = 18 + Math.random() * 14 + "px";
        const offset = (i / (count - 1) - 0.5) * 245 + Math.random() * 12;
        heart.style.left = "calc(50% + " + offset + "px)";
        heart.style.top = 68 + Math.random() * 18 + "px";
        $("game").append(heart);
        const drift = Math.random() * 36 - 18;
        const motion = heart.animate(
          [
            { opacity: 0, transform: "translate(0,0) scale(.25)" },
            {
              opacity: 1,
              transform: "translate(8px,-25px) scale(1.15)",
              offset: 0.24,
            },
            {
              opacity: 1,
              transform: "translate(-7px,-48px) scale(1)",
              offset: 0.62,
            },
            {
              opacity: 0,
              transform: "translate(" + drift + "px,-86px) scale(.7)",
            },
          ],
          {
            duration: 1150 + Math.random() * 500,
            delay: Math.random() * 65,
            fill: "both",
          },
        );
        motion.onfinish = () => heart.remove();
      }
    }, delay);
  }
  function pat() {
    const now = performance.now();
    if (state !== "pat" || now - patTime < 330) return;
    patTime = now;
    voice.pulse("Hardi");
    layer.querySelector("progress").value = ++patCount;
    layer.querySelector("small").textContent = patCount + " / 15";
    if (patCount === 15) {
      layer.onclick = null;
      clear("sleep");
      SceneMusic.play("ending");
      pose = 3;
      setTimeout(ending, 3600);
    }
  }
  function ending() {
    clear("end");
    layer.hidden = false;
    layer.className = "last";
    const blackout = layer.animate([{opacity:0},{opacity:1}], 3000);
    blackout.onfinish = () => playMemories(layer);
  }
  function oval(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function sprite(i, x, feet, h, flip = false) {
    const extra = i === 8 || i === 9;
    const size = extra ? 887 : 418,
      width = h;
    ctx.save();
    ctx.translate(x, feet);
    if (flip) ctx.scale(-1, 1);
    oval(0, -4, h * 0.29, 9, "#36152952");
    ctx.drawImage(
      extra ? photos.forepair : photos.couple,
      extra ? (i === 8 ? size : 0) : (i % 3) * size,
      extra ? 0 : Math.floor(i / 3) * size,
      size,
      size,
      -width / 2,
      -h,
      width,
      h,
    );
    ctx.restore();
  }
  function table(x, y) {
    ctx.fillStyle = "#402334";
    ctx.fillRect(x - 7, y, 14, 65);
    oval(x, y + 63, 31, 8, "#372536");
    oval(x, y + 6, 62, 17, "#603626");
    oval(x, y, 62, 17, "#ffd392");
    oval(x, y, 58, 15, "#d89254");
  }
  function drawCafe(w, t) {
    const walking = state === "walk";
    const img = photos.fore;
    ctx.drawImage(img, 0, 0, w, 450);
    if (walking) {
      const x = w * 0.21 + (w * 0.51 - 103) * travel;
      const y = 318 + travel * 27;
      sprite(9, w * 0.72 + 76, 345, 157, true);
      table(w * 0.72, 278);
      sprite(1, x, y + (move ? 3 * Math.sin(t * 14) : 0), 171);
      ctx.fillStyle = "#ff7082";
      ctx.strokeStyle = "#5e2940";
      ctx.lineWidth = 3;
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText("♥", w * 0.72 + 78, 181 + Math.sin(t * 3) * 4);
      ctx.fillText("♥", w * 0.72 + 78, 181 + Math.sin(t * 3) * 4);
    } else {
      ctx.fillStyle = "#46253740";
      ctx.fillRect(0, 0, w, 450);
      const y = 318;
      sprite(viewMode === 3 ? 8 : 6, w / 2 - 95, y, 209);
      sprite(viewMode === 2 ? 7 : 4, w / 2 + 95, y, 209, viewMode !== 2);
      if (viewMode === 1) table(w / 2, y - 81);
      else {
        ctx.fillStyle = "#fff595";
        ctx.font = "26px Georgia";
        ctx.textAlign = "center";
        for (let i = 0; i < 6; i++)
          ctx.fillText(
            "✦",
            w / 2 + (viewMode === 3 ? -95 : 95) + Math.cos(i * 1.047) * 96,
            202 + Math.sin(i * 1.047) * 91 + 4 * Math.sin(t * 3 + i),
          );
      }
    }
  }
  function drawNight(w, t) {
    const grad = ctx.createRadialGradient(w / 2, 170, 40, w / 2, 210, w * 0.63);
    grad.addColorStop(0, "#885778");
    grad.addColorStop(1, "#161630");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, 450);
    for (let i = 0; i < 72; i++) {
      ctx.fillStyle =
        "rgba(255,227,178," + (0.38 + 0.24 * Math.sin(i + t)) + ")";
      ctx.fillRect((i * 127) % w, (i * 83) % 450, 2, 2);
    }
    const y = state === "talk" ? 0 : 41;
    const size = state === "talk" ? 315 : 350;
    const breathing = Math.sin(t * 1.7) * 1.6;
    const dr =
      state === "pat" ? Math.max(0, (performance.now() - patTime) / 330) : 2;
    const age = performance.now() - kissStart;
    const kissing = age < 1080;
    const frame = kissing
      ? age < 135
        ? 0
        : age < 335
          ? 1
          : age < 730
            ? 2
            : 3
      : pose === 2 && dr < 0.52
        ? 3
        : pose;
    const x = w / 2 - size * 0.75;
    ctx.drawImage(
      kissing ? photos.kiss : photos.night,
      (frame % 2) * 768,
      Math.floor(frame / 2) * 512,
      768,
      512,
      x,
      y + breathing,
      size * 1.5,
      size,
    );
    if (state === "sleep") {
      ctx.fillStyle = "#fff0bf";
      ctx.font = "italic 23px Georgia";
      ctx.fillText("Zzz…", w / 2 + 150, 115 + 7 * Math.sin(t * 2));
    }
  }
  function frame(now, dt) {
    if (state === "end") return;
    clock = now / 1000;
    if (state === "walk") {
      const d =
        mobile.dx -
        mobile.dz +
        Number(!!(keys.ArrowRight || keys.KeyD || keys.KeyW || keys.ArrowUp)) -
        Number(!!(keys.ArrowLeft || keys.KeyA || keys.KeyS || keys.ArrowDown));
      if (Math.abs(d) > 0.1) auto = false;
      const prev = travel;
      travel = Math.min(
        1,
        Math.max(0, travel + ((auto ? 1 : Math.sign(d)) * dt) / 2.45),
      );
      move = prev !== travel;
      const near = travel >= 0.96;
      $("interact").classList.toggle("near", near);
      $("goal").textContent = near
        ? "Tekan A untuk memberikan matcha"
        : "Antar Matcha Sea Salt ke Indy";
    }
    const w = (view.width * 450) / view.height;
    ctx.save();
    ctx.setTransform(stage.width / w, 0, 0, stage.height / 450, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (night) drawNight(w, clock);
    else drawCafe(w, clock);
    ctx.restore();
  }
  return { start, frame, next, action };
})();
