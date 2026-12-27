// Map 3 reuses the office camera, seats, collisions, joystick and dialogue.
const Care = (() => {
  const $ = (id) => document.getElementById(id);
  const scenes = {
    greetIndy: [
      ["Hardi", "Sayang, kamu kenapa? Kok kelihatannya nggak enak badan?"],
      ["Indy", "Aku pusing nih, Beib…"],
      ["Hardi", "Udah mam belum?"],
      [
        "Indy",
        "Belum… Tadi terlalu fokus ngerjain kerjaan. Nggak kerasa udah siang.",
      ],
      [
        "Hardi",
        "Ya ampun, Sayang. Sesibuk apa pun, jangan sampai lupa mam, ya.",
      ],
      ["Indy", "Hehehe… Iya, Beib."],
      ["Hardi", "Tunggu ya, aku pesenin mam dulu."],
    ],
    lunch: [
      ["Hardi", "Sayangku.. ini udah aku beliin mam"],
      ["Indy", "Wahhh, nasi goreng sapi cabe hijau Solaria!"],
      ["Hardi", "Iya dong, kesukaan kamu kan?"],
      ["Indy", "Hehehe… makasih ya, Beib."],
      ["Hardi", "Ini aku bawain Panadol juga, Sayang."],
    ],
    water: [
      ["Hardi", "Nih, Sayang. Air putihnya juga. Yang biasa, nggak dingin."],
      ["Indy", "Makasih ya, Beib… Perhatian banget sih."],
      ["Hardi", "Lain kali jangan sampai telat mam lagi ya, Sayang."],
      ["Indy", "Iyaaa, Beib. Hehehe."],
      [
        "♥ Jangan Lupa Mam",
        "Keping Kenangan 1 · Seporsi nasi goreng dan segelas air putih.",
      ],
    ],
    greetHardi: [
      ["Indy", "Beib, kamu kenapa?"],
      ["Hardi", "Pusing nih, Sayang…"],
      ["Indy", "Udah ngopi belum?"],
      ["Hardi", "Belum nih, Sayang."],
      ["Indy", "Aaaa kamu mah, Beib…"],
      ["Indy", "Yaudah, aku bikinin kopi susu ya."],
      ["Hardi", "Hehehe… makasih, Sayang."],
    ],
    coffee: [
      ["Indy", "Ini ya beib kopi susunya.. Selamat menikmati beib.."],
      ["Hardi", "Makasih ya, Sayang, udah bikinin aku kopi susu."],
      ["Hardi", "Emang paling enak kopi buatan kamu."],
      ["Indy", "Hehehe… Gombal, Beib!"],
      ["♥ Secangkir Perhatian", "Keping Kenangan 2 · Kopi susu racikan Indy."],
      [
        "♥ ♥  Hal Kecil Tentang Kita",
        "Kemarin kamu yang ingat aku belum mam. Hari ini aku yang ingat kamu belum ngopi.",
      ],
    ],
  };
  const prompts = {
    pio: "Sapa",
    dispenser: "Ambil",
    glass: "Berikan",
    rus: "Sapa",
    brew: "Buat kopi",
  };
  let mode, line, points, pantry;
  function fade(duration = 500) {
    $("fade").animate([{ opacity: 1 }, { opacity: 0 }], { duration });
  }
  function start() {
    s = Story.fresh();
    s.scene = 41;
    $("game").classList.add("care");
    for (const id of [
      "mode",
      "helpBtn",
      "rus",
      "pio",
      "help",
      "rideUI",
      "toast",
      "courage",
    ])
      $(id).hidden = true;
    $("markers").replaceChildren();
    $("goal").onclick = null;
    $("goal").tabIndex = -1;
    $("stick").hidden = $("cancel").hidden = false;
    day(0);
    fade();
  }
  function day(i) {
    role = i;
    points = i;
    seat(1 - role);
    Object.assign(s.people[role], {
      x: i ? -2.5 : 4.5,
      z: 4.5,
      a: i ? Math.PI / 2 : -Math.PI / 2,
    });
    set(i ? "rus" : "pio");
  }
  function set(next) {
    mode = next;
    line = 0;
    mobile.stop();
    typing?.();
    typing = null;
    $("actions").replaceChildren();
    $("toast").hidden = true;
    s.roaming = !!prompts[mode];
    $("panel").hidden = !scenes[mode];
    $("pad").hidden = !s.roaming;
    $("quest").hidden = mode !== "rus" && mode !== "pio";
    $("goal").textContent = $("quest").hidden
      ? ""
      : (role ? "Hardi" : "Indy") + " sepertinya sedang pusing…";
    $("chapter").hidden = false;
    title();
    if (s.roaming) sync();
    else if (scenes[mode]) speak();
  }
  function title() {
    $("chapter").textContent =
      "03 · " +
      Story.names[role] +
      "   " +
      "♥".repeat(points) +
      "♡".repeat(2 - points);
  }
  function speak() {
    const [name, msg] = scenes[mode][line];
    if (name.startsWith("♥")) {
      points = role + 1;
      title();
    }
    $("speaker").textContent = name;
    $("panel").className =
      name === "Indy" ? "portrait girl" : name === "Hardi" ? "portrait" : "";
    typing = voice.type($("words"), msg, name, 23);
    if (mode === "coffee" && line >= scenes.coffee.length - 2) {
      if (line === scenes.coffee.length - 1) return endChapter(42, 4600);
      setTimeout(() => {
        if (s.scene === 41 && mode === "coffee") {
          typing?.();
          next();
        }
      }, 2600);
      return;
    }
    option("Lanjut ▼", "next");
  }
  function next() {
    if (!scenes[mode]) return;
    if (++line < scenes[mode].length) return speak();
    if (mode === "greetIndy") order();
    else if (mode === "lunch") set("dispenser");
    else if (mode === "water") transition();
    else if (mode === "greetHardi") set("brew");
  }
  function transition() {
    set("transition");
    const card = document.createElement("div");
    card.id = "newDay";
    card.textContent = "Di hari yang lain…";
    $("game").append(card);
    card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 550 });
    setTimeout(() => {
      day(1);
      $("pad").hidden = true;
      mode = "transition";
      s.roaming = false;
    }, 650);
    setTimeout(() => {
      card.remove();
      day(1);
      fade(720);
    }, 2100);
  }
  function order() {
    set("ordering");
    const menu = document.createElement("div");
    menu.id = "lunch";
    menu.innerHTML =
      '<article><h2>Solaria</h2><p>Hardi · Mam siang buat Sayang</p><output aria-live="polite"></output></article>';
    $("game").append(menu);
    const feedback = menu.querySelector("output");
    ["Seafood", "Teri Medan", "Sapi Cabe Hijau", "Ayam"].forEach((food, i) => {
      const btn = document.createElement("button");
      const color = ["#f09264", "#ad7040", "#6c9339", "#d6823b"][i];
      btn.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 46 33"><ellipse cx="23" cy="20" rx="22" ry="11" fill="#f6dfb3" stroke="#66384a" stroke-width="2"/><ellipse cx="23" cy="18" rx="17" ry="9" fill="#be6c36"/><ellipse cx="23" cy="15" rx="15" ry="9" fill="#eab453"/><path fill="' +
        color +
        '" d="M10 12h7v4h-7zM21 8h5v4h-5zM20 18h8v4h-8zM29 12h6v6h-6z"/><ellipse cx="15" cy="10" rx="8" ry="6" fill="#fff6df"/><circle cx="15" cy="10" r="4" fill="#f39927"/></svg>';
      btn.append("Nasi Goreng " + food);
      btn.onclick = () => {
        voice.pulse("Hardi");
        if (i !== 2) {
          feedback.textContent = "Hmm… yang biasa Ndi suka apa, ya?";
          return;
        }
        menu.remove();
        set("lunch");
      };
      feedback.before(btn);
    });
  }
  function beside() {
    const [x, z] = Story.seats[1 - role];
    Object.assign(s.people[role], {
      x: x + (role ? -1.5 : 1.5),
      z,
      a: role ? Math.PI / 2 : -Math.PI / 2,
    });
  }
  function openCoffee() {
    set("pantry");
    pantry = document.createElement("iframe");
    pantry.id = "pantry";
    pantry.title = "Kopi untuk Beib";
    pantry.onload = () => {
      if (!pantry) return;
      const toggle = pantry.contentDocument.getElementById("introSound");
      if (
        toggle &&
        toggle.getAttribute("aria-pressed") !==
          $("introSound").getAttribute("aria-pressed")
      )
        toggle.click();
    };
    pantry.srcdoc = pantryPage;
    $("game").append(pantry);
  }
  window.addEventListener("message", (e) => {
    if (
      !pantry ||
      mode !== "pantry" ||
      e.source !== pantry.contentWindow ||
      e.data !== "kopi-siap"
    )
      return;
    const sound = pantry.contentDocument.getElementById("introSound");
    if (
      sound.getAttribute("aria-pressed") !==
      $("introSound").getAttribute("aria-pressed")
    )
      $("introSound").click();
    pantry.remove();
    pantry = null;
    // Return directly to the chair. No extra walking or interaction required.
    beside();
    set("coffee");
    draw(s, role, 2);
    fade(480);
  });
  function atWater() {
    return mode === "dispenser" || mode === "brew";
  }
  function nearby() {
    const p = s.people[role],
      [x, z] = atWater() ? Story.spots[4] : Story.seats[1 - role];
    return Math.hypot(p.x - x, p.z - z) < (atWater() ? 1.35 : 2);
  }
  function sync() {
    const b = $("interact"),
      near = nearby(),
      label = near ? prompts[mode] : "";
    if (b.dataset.label !== label) {
      b.dataset.label = label;
      b.querySelector("small").textContent = label;
      b.setAttribute("aria-label", label || "A");
      b.classList.toggle("near", near);
    }
  }
  function action() {
    if (!s.roaming) {
      if ($("actions").childElementCount === 1) $("actions").firstChild.click();
      return;
    }
    if (!nearby()) return;
    if (mode === "dispenser") {
      voice.pulse("Hardi");
      return set("glass");
    }
    if (mode === "brew") return openCoffee();
    beside();
    set(mode === "pio" ? "greetIndy" : mode === "rus" ? "greetHardi" : "water");
  }
  function tap(e) {
    if (!s.roaming) return;
    const [u, v] = mobile.point(e),
      x = (u - camera.x) / camera.scale,
      y = (v - camera.y) / camera.scale;
    const [sx, sz] = Story.seats[1 - role];
    if (Math.abs(x - X(sx)) < 48 && y > Y(sz) - 130 && y < Y(sz) + 22)
      return pathTo(sx + (role ? -1.5 : 1.5), sz);
    if (Math.abs(x - 724) < 55 && y > 55 && y < 237) return pathTo(7, -3.75);
    pathTo((x - 384) / 44, (y - 315) / 29);
  }
  function frame(t, dt) {
    if (pantry) return;
    if (s.roaming) {
      walkFrame(dt);
      sync();
    }
    draw(s, role, dt);
  }
  function effects(t) {
    ctx.save();
    const [sx, sz] = Story.seats[1 - role];
    const p = s.people[role];
    if (mode === "coffee") {
      ctx.save();
      ctx.translate(612, 390);
      ctx.fillStyle = "#8a583f";
      ctx.beginPath();
      ctx.ellipse(0, 5, 11, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "#563529";
      ctx.fillStyle = "#fff0c4";
      ctx.beginPath();
      ctx.roundRect(3, -2, 8, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-7, -5, 14, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -5, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#854529";
      ctx.fill();
      ctx.strokeStyle = "#fff3da";
      ctx.stroke();
      ctx.fillStyle = "#d34b61";
      ctx.font = "bold 7px sans-serif";
      ctx.fillText("♥", -3, 4);
      for (let j = 0; j < 2; j++) {
        ctx.fillStyle = "#fff7d8cc";
        ctx.fillRect(
          -4 + j * 6 + Math.sin(t / 250 + j),
          -11 - ((t / 125 + j * 5) % 8),
          1.5,
          4,
        );
      }
      ctx.restore();
    }
    if (
      (mode === "water" || mode === "coffee") &&
      line >= scenes[mode].length - 2
    ) {
      ctx.font = "bold 21px sans-serif";
      ctx.fillStyle = "#f3376d";
      for (let i = 0; i < 5; i++)
        ctx.fillText(
          "♥",
          X(sx) + (role ? -78 : 0) + i * 18,
          371 - ((t / 18 + i * 21) % 68),
        );
    }
    if (s.roaming) {
      const glass = mode === "glass";
      const x = atWater() ? 718 : glass ? X(p.x) : X(sx);
      const y = atWater()
        ? 104
        : glass
          ? Math.max(72, Y(p.z) - 103)
          : Y(sz) - 109;
      ctx.translate(x, y + Math.sin(t / 240) * 4);
      ctx.fillStyle = "#fff4d8";
      ctx.strokeStyle = "#452139";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (glass) {
        ctx.fillStyle = "#73cefa";
        ctx.fillRect(-7, -4, 14, 14);
        ctx.strokeStyle = "#345575";
        ctx.strokeRect(-8, -11, 16, 22);
        ctx.fillStyle = "white";
        ctx.fillRect(-5, -2, 3, 9);
      } else if (mode === "dispenser") {
        ctx.fillStyle = "#228fe6";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.bezierCurveTo(-33, 21, 33, 21, 0, -14);
        ctx.fill();
        ctx.fillStyle = "#d2faff";
        ctx.fillRect(-6, 1, 3, 5);
      } else if (mode === "brew") {
        ctx.fillStyle = "#995330";
        ctx.fillRect(-11, -3, 19, 13);
        ctx.strokeStyle = "#995330";
        ctx.strokeRect(7, 0, 5, 6);
        ctx.fillStyle = "#ecac61";
        ctx.fillRect(-9, -2, 15, 3);
        for (let j = -7; j <= 5; j += 6)
          ctx.fillRect(j, -12 + Math.sin(t / 160 + j) * 2, 2, 6);
      } else {
        ctx.rotate(t / 350);
        ctx.strokeStyle = "#b96d21";
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ffbd22";
        ctx.strokeStyle = "#a44527";
        ctx.lineWidth = 1.5;
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5,
              r = i % 2 ? 3 : 7;
            ctx.lineTo(sign * 12 + r * Math.cos(a), r * Math.sin(a));
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  return { start, frame, effects, tap, action, next };
})();
