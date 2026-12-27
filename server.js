const http = require("node:http"),
  fs = require("node:fs"),
  os = require("node:os");
const Story = require("./story");
const s = Story.fresh(),
  clients = [null, null];
const pages = [
  "index.html",
  "prologue.png",
  "prologue.js",
  "room.png",
  "desk.png",
  "actors.png",
  "seated.png",
  "walk.png",
  "senior.png",
  "story.js",
  "office.js",
  "play.js",
  "voice.js",
  "mobile.js",
  "dialog.wav",
];
const server = http.createServer((req, res) => {
  let u = new URL(req.url, "http://localhost");
  let file = u.pathname.slice(1) || "index.html";
  if (pages.includes(file)) {
    res.setHeader(
      "Content-Type",
      file.endsWith(".wav")
        ? "audio/wav"
        : file.endsWith(".png")
          ? "image/png"
          : file.endsWith(".js")
            ? "text/javascript"
            : "text/html; charset=utf-8",
    );
    return res.end(fs.readFileSync(__dirname + "/" + file));
  }
  if (file === "stream") {
    let i = Number(u.searchParams.get("role"));
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    });
    if (![0, 1].includes(i) || clients[i])
      return res.end('data: {"error":true}\n\n');
    clients[i] = { id: u.searchParams.get("id"), res };
    res.on("close", () => (clients[i] = null));
    return;
  }
  if (file === "action" && req.method === "POST") {
    let body = "";
    req.on("data", (part) => {
      body += part;
      if (body.length > 1024) req.destroy();
    });
    req.on("end", () => {
      try {
        let { id, dx, dz, cmd, scene, revision } = JSON.parse(body);
        let i = clients.findIndex((c) => c && c.id === id);
        if (i >= 0 && clients.every(Boolean)) {
          if (cmd && scene === s.scene && revision === s.revision)
            Story.act(s, i, cmd, true);
          else if (
            scene === s.scene &&
            revision === s.revision &&
            Story.canWalk(s, i) &&
            Number.isFinite(dx) &&
            Number.isFinite(dz)
          )
            Story.move(s.people[i], dx, dz, 0.125, i);
        }
      } catch {}
      res.end();
    });
    return;
  }
  res.writeHead(404);
  res.end();
});
setInterval(() => {
  let online = clients.every(Boolean);

  for (let c of clients)
    if (c) c.res.write("data: " + JSON.stringify({ s, online }) + "\n\n");
}, 40);
server.listen(3210, "0.0.0.0", () => {
  let nets;
  try {
    nets = os.networkInterfaces();
  } catch {
    nets = { local: [{ family: "IPv4", address: "127.0.0.1" }] };
  }
  for (let net of Object.values(nets).flat()) {
    if (net.family === "IPv4")
      for (let role of ["rus", "pio"])
        console.log(role + "  http://" + net.address + ":3210/?room=" + role);
  }
});
