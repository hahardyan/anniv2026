// Play a single pulse of the supplied WAV per pair of letters.
const voice = (() => {
  let context,
    sample,
    current,
    muted = false,
    last = -1;
  const rates = { Indy: 1.06, Gita: 1.13, Hardi: 0.94, Aldi: 0.83 };
  const button = document.getElementById("introSound");
  // Decode the local PCM synchronously so even file:// and the first tap work.
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || muted) return;
    if (!context || context.state === "closed") {
      context = new Audio();
      const raw = Uint8Array.from(atob(dialogPulse), (c) => c.charCodeAt(0));
      const pcm = new DataView(raw.buffer);
      sample = context.createBuffer(1, raw.length / 2, 48000);
      const channel = sample.getChannelData(0);
      for (let i = 0; i < channel.length; i++)
        channel[i] = pcm.getInt16(i * 2, true) / 32768;
    }
    if (context.state !== "running") context.resume().catch(() => {});
  }
  for (const event of [
    "pointerdown",
    "pointerup",
    "touchend",
    "keydown",
    "click",
  ])
    window.addEventListener(event, unlock, { capture: true, passive: true });
  function stop() {
    if (current) {
      current.stop();
      current = null;
    }
    last = -1;
  }
  button.onclick = () => {
    muted = !muted;
    stop();
    button.textContent = muted ? "Suara mati" : "Suara aktif";
    button.setAttribute("aria-pressed", String(!muted));
    button.blur();
    if (!muted) {
      unlock();
      pulse("Indy");
    }
  };
  function pulse(name) {
    const rate = rates[name.split(" ·")[0]];
    if (!rate || muted || !sample || context.state === "closed") return;
    const t = context.currentTime;
    if (t - last < 0.055) return;
    last = t;
    const node = context.createBufferSource(),
      volume = context.createGain();
    node.buffer = sample;
    node.playbackRate.value = rate;
    volume.gain.value = 0.46;
    node.connect(volume).connect(context.destination);
    node.start(t, 0, 0.055);
    current = node;
  }
  function type(element, line, name, delay = 32) {
    stop();
    let timer,
      index = 0;
    element.textContent = "";
    function step() {
      const letter = line[index++];
      element.textContent = line.slice(0, index);
      if (/[a-z0-9]/i.test(letter)) pulse(name);
      if (index < line.length)
        timer = setTimeout(
          step,
          delay + (/[?!,…]|\.(?!\.)/.test(letter) ? 115 : 0),
        );
    }
    timer = setTimeout(step, delay);
    return () => {
      clearTimeout(timer);
      stop();
      element.textContent = line;
    };
  }
  function pop() {
    if (muted || !context || context.state !== "running") return;
    const t = context.currentTime;
    const wave = context.createOscillator(),
      level = context.createGain();
    wave.frequency.setValueAtTime(450, t);
    wave.frequency.exponentialRampToValueAtTime(940, t + 0.09);
    level.gain.setValueAtTime(0.0001, t);
    level.gain.exponentialRampToValueAtTime(0.075, t + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    wave.connect(level).connect(context.destination);
    wave.start(t);
    wave.stop(t + 0.15);
  }
  return { type, pulse, stop, pop, musicContext: () => context };
})();
