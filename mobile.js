// Keep the entire scene, controls and pointer coordinates in one responsive space.
const mobile = (() => {
  const game = document.getElementById("game");
  const pad = document.getElementById("pad");
  const stick = document.getElementById("stick");
  const thumb = document.getElementById("thumb");
  const action = document.getElementById("interact");
  const cancel = document.getElementById("cancel");
  const full = document.getElementById("full");

  let rotated = false,
    zoom = 1,
    pointer = null,
    dx = 0,
    dz = 0;
  function point(e) {
    const rect = game.getBoundingClientRect();
    return rotated
      ? [(e.clientY - rect.top) / zoom, (rect.right - e.clientX) / zoom]
      : [(e.clientX - rect.left) / zoom, (e.clientY - rect.top) / zoom];
  }
  function release() {
    if (pointer !== null && stick.hasPointerCapture(pointer))
      stick.releasePointerCapture(pointer);
    pointer = null;
    dx = dz = 0;
    thumb.style.transform = "";
    stick.classList.remove("held");
  }
  function fitScreen() {
    release();
    const w = innerWidth,
      h = innerHeight;
    rotated = h > w;
    const width = Math.max(w, h),
      height = Math.min(w, h);
    zoom = Math.min(height / 450, width / 740);
    view.width = width / zoom;
    view.height = height / zoom;
    game.style.width = view.width + "px";
    game.style.height = view.height + "px";
    resizeMap(zoom);
    game.style.transform =
      "translate(-50%,-50%) rotate(" +
      (rotated ? 90 : 0) +
      "deg) scale(" +
      zoom +
      ")";
  }
  function watchDensity() {
    const query = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener?.(
      "change",
      () => {
        fitScreen();
        watchDensity();
      },
      { once: true },
    );
  }
  watchDensity();
  fitScreen();
  addEventListener("resize", fitScreen);
  window.visualViewport?.addEventListener("resize", fitScreen);
  function updateFull() {
    const isFull = !!(
      document.fullscreenElement || document.webkitFullscreenElement
    );
    full.setAttribute("aria-pressed", String(isFull));
    full.title = isFull ? "Keluar layar penuh" : "Layar penuh";
    full.setAttribute("aria-label", full.title);
    full
      .querySelector("path")
      .setAttribute(
        "d",
        isFull
          ? "M9 3V9H3 M15 3V9H21 M3 15H9V21 M21 15H15V21"
          : "M3 9V3H9 M15 3H21V9 M3 15V21H9 M15 21H21V15",
      );
    fitScreen();
  }
  updateFull();
  document.addEventListener("fullscreenchange", updateFull);
  document.addEventListener("webkitfullscreenchange", updateFull);
  full.onclick = async () => {
    full.blur();
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(
          document,
        );
      } else {
        const root = document.documentElement;
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        await request.call(root);
        try {
          await screen.orientation.lock("landscape");
        } catch {}
      }
      updateFull();
    } catch {
      notify(
        "Layar penuh tidak tersedia di browser ini. Putar HP untuk bermain mendatar.",
      );
    }
  };
  function stop() {
    release();
    route = [];
    destination = -1;
    keys = {};
  }
  addEventListener("blur", stop);
  document.addEventListener("visibilitychange", stop);
  function steer(e) {
    if (e.pointerId !== pointer) return;
    const [x, y] = point(e);
    const a = x - stick.offsetLeft - stick.offsetWidth / 2;
    const b = y - stick.offsetTop - stick.offsetHeight / 2;
    const length = Math.hypot(a, b);
    dx = dz = 0;
    if (length > 9) {
      if (s.scene === 42) {
        dx = a / length;
        dz = b / length;
      } else if (Math.abs(a) > Math.abs(b)) dx = Math.sign(a);
      else dz = Math.sign(b);
    }
    const factor = Math.min(1, 37 / Math.max(length, 1));
    thumb.style.transform =
      "translate(" + a * factor + "px," + b * factor + "px)";
  }
  stick.onpointerdown = (e) => {
    if (pointer !== null || e.button !== 0) return;
    stop();
    pointer = e.pointerId;
    stick.setPointerCapture(pointer);
    stick.classList.add("held");
    steer(e);
  };
  stick.onpointermove = steer;
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId === pointer) release();
      };
  stick.oncontextmenu = (e) => e.preventDefault();
  cancel.onclick = () => {
    stop();
    if (s.scene === 40) Jakarta.stop();
  };
  action.onclick = () => {
    if (s.scene === 43) return Anniversary.action();
    if (s.scene === 42) return Island.action();
    if (s.scene === 41) return Care.action();
    if (s.scene === 40) return Jakarta.action();
    if (s.scene === 8) {
      command("use");
      return;
    }
    if (!Story.canWalk(s, role)) return;
    stop();
    if (Story.near(s, role) !== undefined) command("use");
    else go(Story.goals(s)[0]);
  };
  function sync(active) {
    if (!active) {
      if (!pad.hidden) stop();
      pad.hidden = true;
      return;
    }
    pad.hidden = false;
    const near = Story.near(s, role);
    const label =
      s.scene === 8
        ? "Cek PC"
        : near === undefined
          ? "Tujuan"
          : near === 1
            ? "Duduk"
            : near === 4
              ? "Ambil"
              : near === 3
                ? "Keluar"
                : "Sapa";
    if (action.dataset.label !== label) {
      action.dataset.label = label;
      action.setAttribute("aria-label", label);
      action.querySelector("small").textContent = label;
      action.classList.toggle("near", near !== undefined);
    }
  }
  return {
    point,
    sync,
    stop,
    get dx() {
      return dx;
    },
    get dz() {
      return dz;
    },
  };
})();
