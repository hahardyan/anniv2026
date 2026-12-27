// Negative scene IDs precede the existing office chapter.
// A tap completes a line before advancing to the next one.
const openingScene = (() => {
  const lines = [
    "Akhirnya... hari pertama masuk kantor!",
    "Gimana ya suasana di dalam? Orang-orangnya seperti apa, ya?",
    "Hmm... sedikit gugup, sih. Apalagi masih dalam situasi pandemi seperti ini.",
    "Semoga hari pertamaku berjalan lancar!",
  ];
  const root = document.getElementById("intro");
  const caption = document.getElementById("caption");
  const advance = document.getElementById("advance");
  const status = document.getElementById("introStatus");
  const nextButton = document.getElementById("introNext");
  let previous = "",
    finish;
  document.getElementById("introPanel").onclick = next;
  function next() {
    if (s.scene >= 0 || s.ready[role] || (duo && !online)) return;
    if (caption.textContent !== caption.ariaLabel && s.scene !== -5) {
      finish?.();
      return;
    }
    command("next");
    if (!duo) update();
  }
  advance.onclick = next;
  function update() {
    const key = [s.scene, s.ready[role], online, role].join("/");
    if (previous === key) return;
    const pageChanged = previous.split("/")[0] !== String(s.scene);
    previous = key;
    if (s.scene >= 0) {
      if (!root.hidden) {
        finish?.();
        finish = null;
        root.hidden = true;
        document.body.classList.remove("watching");
        document
          .getElementById("fade")
          .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 750 });
      }
      return;
    }
    document.body.classList.add("watching");
    root.hidden = false;
    const title = s.scene === -5;
    root.classList.toggle("title", title);
    advance.disabled = (duo && !online) || s.ready[role];
    const label =
      duo && !online
        ? "Menunggu kedua pemain…"
        : s.ready[role]
          ? "Menunggu " + Story.names[1 - role] + "…"
          : title
            ? "Mulai cerita  ▶"
            : "";
    nextButton.textContent = label || "Lanjut ▼";
    nextButton.disabled = advance.disabled;
    status.textContent = label;
    status.hidden = !label;
    advance.setAttribute("aria-label", label || "Lanjutkan dialog Indy");
    if (!pageChanged) return;
    finish?.();
    caption.textContent = "";
    if (title) return;
    const activeLine = lines[s.scene + 4];
    caption.setAttribute("aria-label", activeLine);
    finish = voice.type(caption, activeLine, "Indy");
  }
  return { update, next };
})();
