// The ending is shared by Map 5 and the standalone preview.
function playMemories(layer) {
  const chapters = [
    ["Februari 2021", "Dua orang yang awalnya tidak saling mengenal."],
    ["Juni 2021", "Dua orang yang memutuskan untuk berjalan bersama."],
    ["2026", "Lima tahun dengan segala cerita di dalamnya."],
    ["", "Dan aku masih ingin menulis banyak cerita lainnya bersamamu."],
  ];
  const seconds = 7;
  layer.hidden = false;
  layer.className = "last";
  layer.innerHTML = `
    <video id="memoryFilm" muted playsinline loop autoplay aria-hidden="true"></video>
    <div class="stardust" aria-hidden="true"></div>
    <div class="memories"></div>`;

  const film = layer.querySelector("video");
  film.muted = film.defaultMuted = true;
  film.autoplay = film.loop = film.playsInline = true;
  film.addEventListener("error", () => {
    film.hidden = true;
  });
  film.addEventListener("playing", () => {
    film.classList.add("playing");
  });
  function resumeFilm() {
    if (!document.hidden && !film.error && film.paused) {
      film.play().catch(() => {});
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) film.pause();
    else resumeFilm();
  });
  layer.addEventListener("click", resumeFilm);
  film.src = "./video/ending.mp4";
  resumeFilm();

  const dust = layer.querySelector(".stardust");
  const palette = ["#ffe1a2", "#fff4dc", "#ffccd8"];
  for (let i = 0; i < 58; i++) {
    const dot = document.createElement("i");
    const star = i % 9 === 0;
    const size = star ? 8 : 1 + Math.random() * 2;
    const edge = Math.random() * 25;
    const x = i % 4 === 0 ? Math.random() * 100 : i % 2 ? edge : 100 - edge;
    dot.style.left = x + "%";
    dot.style.width = dot.style.height = size + "px";
    dot.style.color = palette[i % palette.length];
    dot.style.setProperty("--drift", (Math.random() * 48 - 24) + "px");
    const duration = 18 + Math.random() * 19;
    dot.style.animationDuration = duration + "s";
    dot.style.animationDelay = -Math.random() * duration + "s";
    dot.style.setProperty("--blink", 2.4 + Math.random() * 4 + "s");
    if (star) dot.classList.add("spark");
    dust.append(dot);
  }
  const captions = layer.querySelector(".memories");
  for (const [index, [date, text]] of chapters.entries()) {
    const slide = document.createElement("section");
    if (date) {
      const heading = document.createElement("h2");
      heading.textContent = date;
      slide.append(heading);
    }
    const message = document.createElement("p");
    message.textContent = text;
    slide.append(message);
    slide.style.animation = "memoryLine " + seconds + "s ease-in-out " + index*seconds + "s both";
    captions.append(slide);
  }
  const ending = document.createElement("section");
  ending.className = "dedication";
  ending.innerHTML = `<h1>Happy 5th Anniversary, Sayang.</h1>
    <em>I love you so much more, to infinity.</em>
    <small>♡ Hardi &amp; Indy ♡</small>`;
  const delay = seconds * chapters.length + "s";
  ending.style.animation = "finalWords 2.4s ease-out " + delay + " both";
  dust.style.animation = "extraGlitter 3s ease " + delay + " both";
  captions.append(ending);
}
