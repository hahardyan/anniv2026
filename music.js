// Two local recordings. Only the active chapter loads its track.
const SceneMusic = (() => {
  const tracks = {
    merese: { file: "music01.mp3", volume: 0.37, fade: 1.8 },
    ending: { file: "music02.mp3", volume: 0.41, fade: 2.5 },
  };
  const sound = document.getElementById("introSound");
  const muted = () => sound.getAttribute("aria-pressed") !== "true";
  let active;

  function stop() {
    if (!active) return;
    const { audio, gain, source, raf } = active;
    active = null;
    cancelAnimationFrame(raf);
    audio.pause();
    source?.disconnect();
    gain?.disconnect();
    audio.removeAttribute("src");
    audio.load();
    audio.remove();
  }

  function fadeOut(seconds = 2) {
    if (!active || active.out) return;
    active.out = { start: performance.now(), duration: seconds * 1000 };
  }

  function play(name) {
    if (active?.name === name) return;
    stop();
    const track = tracks[name];
    const audio = document.createElement("audio");
    audio.id = "sceneTrack";
    audio.dataset.track = name;
    audio.muted = muted();
    audio.playsInline = true;
    audio.src = track.file;
    document.body.append(audio);
    const item = (active = { name, audio, raf: 0 });
    // Local file URLs can be opaque origins. Keep native playback for those.
    if (!audio.src.startsWith("file:")) {
      const context = voice.musicContext();
      if (context && context.state !== "closed") {
        try {
          item.gain = context.createGain();
          item.gain.gain.value = 0;
          item.gain.connect(context.destination);
          item.source = context.createMediaElementSource(audio);
          item.source.connect(item.gain);
        } catch {
          item.gain?.disconnect();
          item.gain = null;
        }
      }
    }
    function update() {
      if (active !== item) return;
      const tail = item.out
        ? 1 - (performance.now() - item.out.start) / item.out.duration
        : 1;
      if (tail <= 0) return stop();
      const remaining = Number.isFinite(audio.duration)
        ? audio.duration - audio.currentTime
        : 10;
      const level =
        track.volume *
        Math.max(
          0,
          Math.min(1, audio.currentTime / track.fade, remaining / 2, tail),
        );
      if (item.gain) item.gain.gain.value = level;
      else audio.volume = level;
      item.raf = requestAnimationFrame(update);
    }
    item.resume = () => {
      if (active !== item || document.hidden || audio.ended || !audio.paused)
        return;
      audio.play().catch(() => {});
    };
    audio.onended = () => {
      if (active === item) stop();
    };
    update();
    item.resume();
  }
  sound.addEventListener("click", () => {
    if (!active) return;
    active.audio.muted = muted();
    if (!muted()) active.resume();
  });
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) active.audio.pause();
    else active.resume();
  });
  for (const event of ["pointerdown", "keydown", "click"]) {
    window.addEventListener(event, () => active?.resume(), {
      capture: true,
      passive: true,
    });
  }
  return { play, fadeOut, stop };
})();
