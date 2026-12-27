const Story = (() => {
  const names = ["Hardi", "Indy"];
  // Logical coordinates shared by rendering, pathfinding and multiplayer.
  const seats = [
    [6, 4.5],
    [-4, 4.5],
  ];
  const atSeat = (p, i) =>
    Math.hypot(p.x - seats[i][0], p.z - seats[i][1]) < 0.16;
  const spots = [
    [-2.5, 4.5, "Hampiri Indy"],
    [...seats[1], "Meja Indy"],
    [6, 4.5, "Meja Hardi"],
    [0, 4.8, "Pintu keluar"],
    [7, -3.75, "Ambil milk tea"],
    [-5.75, 0, "Gita"],
    [5.75, 0, "Aldi"],
  ];
  // Each choice points to a named line. Shared replies join up before the mission ends.
  const meetings = [
    {
      start: ["Indy", "Pagi! Aku boleh kenalan?", "ask"],
      ask: [
        "Gita",
        "Pagi, aku Gita. Kamu yang baru masuk hari ini, ya? Gimana rasanya?",
        [
          ["Masih deg-degan", "nervous"],
          ["Senang bisa ke sini", "happy"],
        ],
      ],
      nervous: [
        "Indy",
        "Iya, aku Indy. Masih deg-degan. Tadi di depan pintu sampai latihan nyapa dulu.",
        "warm",
      ],
      warm: [
        "Gita",
        "Aku juga dulu begitu! Kalau bingung, panggil aku aja, Indy.",
      ],
      happy: [
        "Indy",
        "Aku Indy. Senang banget akhirnya bisa ketemu langsung!",
        "invite",
      ],
      invite: [
        "Gita",
        "Sama! Biasanya cuma lihat nama di grup. Nanti istirahat bareng, yuk.",
      ],
    },
    {
      start: [
        "Indy",
        "Selamat pagi, Pak. Saya Indy, hari ini baru mulai masuk.",
        "welcome",
      ],
      welcome: [
        "Aldi",
        "Pagi, Indy. Saya Aldi. Selamat bergabung! Di ruangan ini ada Tim Program dan Tim Data (DAI).",
        "difference",
      ],
      difference: ["Indy", "Kalau boleh tahu, bedanya apa, Pak?", "program"],
      program: [
        "Aldi",
        "Misalnya kita mau mengadakan pelatihan guru. Tim Program menyusun materi, mengatur jadwal, dan menyiapkan kegiatannya.",
        "data",
      ],
      data: [
        "Aldi",
        "Tim DAI mengolah data guru, mengecek daftar peserta, lalu merekap hasil pelatihan.",
        "ask",
      ],
      ask: [
        "Aldi",
        "Kedua tim sering kerja bareng. Ada lagi yang mau kamu tanyakan, Indy?",
        [
          ["Meja saya di mana?", "seat"],
          ["Kok masih sepi, Pak?", "quiet"],
        ],
      ],
      quiet: [
        "Indy",
        "Kok masih sepi, Pak? Apa saya datang terlalu pagi?",
        "schedule",
      ],
      schedule: [
        "Aldi",
        "Jamnya sudah pas, kok. Selama pandemi, kami masuk bergantian. Nanti masih ada yang datang.",
        [["Kalau saya duduk di mana, Pak?", "seat"]],
      ],
      seat: ["Indy", "Saya duduk di mana, Pak?", "directions"],
      directions: [
        "Aldi",
        "Dari pintu masuk, lihat meja pertama di sebelah kiri. Kursimu yang di kanan, dekat lorong tengah. Laptopnya sudah siap.",
        "thanks",
      ],
      thanks: ["Indy", "Oh, yang dekat lorong itu, ya. Terima kasih, Pak!"],
    },
  ];
  function conversation(s) {
    return meetings[s.talk.npc][s.talk.node];
  }
  function choices(s) {
    if (!s.talk) return null;
    const next = conversation(s)[2];
    return Array.isArray(next) ? next : null;
  }
  function free(x, z, i = 1) {
    if (i === 1 && s.scene === 41 && Math.hypot(x - 6, z - 4.5) < 1.15)
      return false;
    if (i === 0 && Math.hypot(x - seats[1][0], z - seats[1][1]) < 1.15)
      return false;
    if (Math.abs(x) > 9.5 || z > 4.95 || z < -4.12) return false;
    const inColumn = Math.abs(Math.abs(x) - 5) < 2.32;
    if (inColumn && ((z > -3.26 && z < -0.45) || (z > 0.62 && z < 4.27)))
      return false;
    return true;
  }
  function move(p, dx, dz, speed, i = 1) {
    let d = Math.hypot(dx, dz);
    if (d < 0.01) return;
    let f = Math.min(1, speed / d);
    if (free(p.x + dx * f, p.z, i)) p.x += dx * f;
    if (free(p.x, p.z + dz * f, i)) p.z += dz * f;
    p.a = Math.atan2(dx, dz);
  }

  function fresh() {
    return {
      scene: -5,
      people: [
        { x: 0, z: 4.75, a: Math.PI },
        { x: 0, z: 4.75, a: Math.PI },
      ],
      ready: [false, false],
      met: [],
      talk: null,
      hearts: 0,
      repair: 0,
      response: 0,
      opener: 0,
      boost: 0,
      clock: 0,
    };
  }
  function goals(s) {
    if (s.scene === 0 && !s.talk)
      return s.met.length === 2
        ? [1]
        : [5, 6].filter((j) => !s.met.includes(j - 5));
    return { 2: [0], 11: [0], 17: [4], 19: [0], 26: [3] }[s.scene] || [];
  }
  function canWalk(s, i) {
    if (s.scene === 41) return s.roaming;
    return goals(s).length > 0 && i === (s.scene === 0 ? 1 : 0);
  }
  function near(s, i) {
    if (s.scene === 8) return 1;
    if (!canWalk(s, i)) return;
    const p = s.people[i];
    return goals(s).find(
      (j) => Math.hypot(p.x - spots[j][0], p.z - spots[j][1]) < 0.85,
    );
  }
  return {
    names,
    spots,
    seats,
    atSeat,
    conversation,
    choices,
    goals,
    near,
    canWalk,
    fresh,
    free,
    move,
  };
})();
