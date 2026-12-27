(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const startOverlay = document.getElementById("start-overlay");
  const menuOverlay = document.getElementById("menu-overlay");
  const endOverlay = document.getElementById("end-overlay");
  const endModal = document.getElementById("end-modal");
  const endEyebrow = document.getElementById("end-eyebrow");
  const endTitle = document.getElementById("end-title");
  const endDesc = document.getElementById("end-desc");
  const btnNextLevel = document.getElementById("btn-next-level");
  const daveLayer = document.getElementById("dave-layer");
  const daveActor = document.getElementById("dave-actor");
  const daveImg = document.getElementById("dave-img");
  const daveText = document.getElementById("dave-text");
  const dialogStageTag = document.getElementById("dialog-stage-tag");

  // Perspective grid pixel-calibrated to PopCap 2.8K HD 1376x726 Front Yard Day backgrounds
  const ROW_Y = [171, 269, 367, 464, 562, 660];
  const COLS = 9;
  const ROWS = 5;
  const PEA_DAMAGE = 20;           // Normal Zombie = 200 HP (10 Peas), Mordekaiser = 600 HP (30 Peas = 3x)
  const NORMAL_ZOMBIE_BITE = 30;   // Mordekaiser Mace Smash = 60 DMG (2x Normal Zombie attack!)

  // Hero Definitions (with concise in-game card tooltip summaries!)
  const HERO_DEFS = {
    uzi: {
      id: "uzi",
      shortName: "Uzi",
      briefTip: "经济核心 · 每 15.4 秒产出 +25 奖杯（产杯量再 +25%）",
      cost: 50,
      cdMax: 5.0,
      cardKey: "uzi_card",
      spriteKey: "uzi_normal"
    },
    bin: {
      id: "bin",
      shortName: "钢背兽 Bin",
      briefTip: "左键点击切换：钢背坚果级减伤 / 健身近战三连拳",
      cost: 100,
      cdMax: 15.0,
      cardKey: "bin_card",
      spriteKey: "bin_box_full"
    },
    knight: {
      id: "knight",
      shortName: "knight",
      briefTip: "灵体婴儿普攻 · 每 3 击完全隐身，破隐手里剑 5 倍暴击(100伤)",
      cost: 100,
      cdMax: 5.0,
      cardKey: "knight_card",
      spriteKey: "knight_normal"
    },
    jkl: {
      id: "jkl",
      shortName: "哥哥 JackeyLove",
      briefTip: "上中下三路齐发 · 3倍攻速音符(15伤) · 0.5%概率魅惑反杀",
      cost: 300,
      cdMax: 10.0,
      cardKey: "jkl_card",
      spriteKey: "jkl_normal"
    },
    creme: {
      id: "creme",
      shortName: "小奶油 Creme",
      briefTip: "无普攻 · 点击释放永恩 E+R 斩杀整路(1800伤秒杀) · 15秒冷却",
      cost: 225,
      cdMax: 15.0,
      cardKey: "creme_card",
      spriteKey: "creme_normal"
    }
  };

  // Level Definitions
  const LEVELS = {
    "1-1": {
      id: "1-1",
      nextId: "1-2",
      bgKey: "bg_day_1_1",
      activeRows: [2],
      startTrophies: 150,
      deck: ["knight"],
      daveLines: [
        "【第一章 · 暗影破晓】午夜的 LPL 荣誉陈列室警报大作！一群狂热的“姜丝”冲破了外院栅栏，眼里冒着绿光，直奔大厅里那座金光闪闪的全球总决赛奖杯而来！",
        "千钧一发之际，整片前院只剩正中一条小路还能死守。左手 knight 默默走上草坪拉低兜帽：“别慌，大赛舞台我最熟——先隐个身，等他们走到脸上再一刀带走。”",
        "兄弟们顶住啊！门外第一波先锋已经摸到草坪边了，守住这第一道防线，绝不能让他们把咱们的家给偷了！"
      ],
      waves: [
        { t: 10.0, type: "normal", row: 2 },
        { t: 26.0, type: "normal", row: 2 },
        { t: 41.0, type: "normal", row: 2 },
        { t: 50.0, type: "normal", row: 2 },
        { t: 66.0, type: "flag", row: 2, isHugeWave: true },
        { t: 68.0, type: "normal", row: 2 },
        { t: 70.5, type: "normal", row: 2 },
        { t: 73.2, type: "normal", row: 2 }
      ]
    },
    "1-2": {
      id: "1-2",
      nextId: "1-3",
      bgKey: "bg_day_1_2",
      activeRows: [1, 2, 3],
      startTrophies: 100,
      deck: ["uzi", "knight"],
      daveLines: [
        "【第二章 · 铁铠降临】刚击退先锋，天边骤然卷起暗绿色的冥界死雾——前院两侧的篱笆被硬生生震碎，战线瞬间扩成三路！",
        "迷雾深处传来一阵标志性的爽朗大笑，身披重甲的 TheShy 铁男扛着夜陨巨锤大步逼近，仿佛要把整片草坪都拖进他的“单挑领域”！",
        "就在全队经费见底的绝境时刻，那个男人穿着黑金战袍捧着奖杯走上了后排——Uzi 笑着回头：“别急，经济交给我来补，今天在草坪上亲自给你们发个够！”"
      ],
      waves: [
        // Early farming window: calm PvZ pacing so Uzi economy develops comfortably
        { t: 15.0, type: "normal", row: 2 },
        { t: 33.0, type: "normal", row: 1 },
        { t: 49.0, type: "normal", row: 3 },
        { t: 63.0, type: "normal", row: 1 },
        // Mid-game ramp: elites enter steadily
        { t: 76.0, type: "morde", row: 2 },
        { t: 88.0, type: "normal", row: 3 },
        { t: 98.0, type: "normal", row: 2 },
        { t: 106.0, type: "morde", row: 1 },
        { t: 114.0, type: "normal", row: 3 },
        // Final Huge Wave climax
        { t: 129.0, type: "flag", row: 2, isHugeWave: true },
        { t: 131.0, type: "normal", row: 1 },
        { t: 132.5, type: "morde", row: 3 },
        { t: 134.5, type: "normal", row: 2 },
        { t: 137.0, type: "morde", row: 1 },
        { t: 139.5, type: "normal", row: 3 },
        { t: 142.0, type: "normal", row: 2 }
      ]
    },
    "1-3": {
      id: "1-3",
      nextId: "1-4",
      bgKey: "bg_day_full",
      activeRows: [0, 1, 2, 3, 4],
      startTrophies: 125,
      deck: ["uzi", "bin", "knight"],
      daveLines: [
        "【第三章 · 钢背迎敌】五路大门彻底失守！漫山遍野的姜丝与铁男顺着整片前院压了过来，连底线塞恩战车的引擎都在发烫轰鸣！",
        "危急关头，一道身披白色战袍的孤傲背影大步跨到最前排，背对千军万马亮出背后的“BIN”字，随即猛然转身摆出拳击抱架：“对面人多又怎样？这把上路我来扛！”",
        "太硬了兄弟们！钢背兽亲自顶在最前面给全队兜底，咱们五路全开，跟对面打一场堂堂正正的决胜团！"
      ],
      waves: [
        // Early farming phase (0-76s): generous spacing to build Uzi economy & first defenders
        { t: 16.0, type: "normal", row: 2 },
        { t: 34.0, type: "normal", row: 0 },
        { t: 50.0, type: "normal", row: 4 },
        { t: 64.0, type: "normal", row: 1 },
        { t: 76.0, type: "normal", row: 3 },
        // Mid-game escalation
        { t: 88.0, type: "morde", row: 2 },
        { t: 99.0, type: "normal", row: 0 },
        { t: 107.0, type: "normal", row: 4 },
        { t: 116.0, type: "morde", row: 1 },
        { t: 123.0, type: "normal", row: 3 },
        { t: 130.0, type: "normal", row: 2 },
        { t: 137.0, type: "morde", row: 4 },
        { t: 143.0, type: "normal", row: 0 },
        { t: 148.0, type: "normal", row: 1 },
        // Grand 5-Lane Final Huge Wave!
        { t: 163.0, type: "flag", row: 2, isHugeWave: true },
        { t: 164.5, type: "normal", row: 0 },
        { t: 166.0, type: "morde", row: 3 },
        { t: 167.5, type: "normal", row: 4 },
        { t: 169.5, type: "morde", row: 1 },
        { t: 171.5, type: "normal", row: 2 },
        { t: 173.5, type: "normal", row: 0 },
        { t: 175.5, type: "morde", row: 4 },
        { t: 177.5, type: "normal", row: 3 },
        { t: 179.5, type: "normal", row: 1 }
      ]
    },
    "1-4": {
      id: "1-4",
      nextId: "1-5",
      bgKey: "bg_day_full",
      activeRows: [0, 1, 2, 3, 4],
      startTrophies: 150,
      deck: ["uzi", "bin", "knight", "jkl"],
      daveLines: [
        "【第四章 · 歌神战塞恩】决战夜降临！大地剧烈震颤——胸口燃烧着猩红熔炉的 TheShy 塞恩扛着骷髅巨斧踏碎马路而来，哪怕倒下也要化作狂暴亡灵再战一回合！",
        "就在防线摇摇欲坠之际，一道舞台追光灯猛地打在草坪中央，TES 队服的哥哥 JackeyLove 缓缓举起麦克风，嘴角一扬：“打架哪有开演唱会带劲？今天给对面来首《Uptown Funk》！”",
        "全明星阵容终于齐聚前院！歌神开麦、钢背顶前、狂小狗爆经济、左手暗影收割——兄弟们，守住这最终之战，把奖杯永远留在家里！"
      ],
      waves: [
        // Early farming phase (0-66s): plenty of room to plant Uzis & save for 300-cost JackeyLove!
        { t: 16.0, type: "normal", row: 2 },
        { t: 35.0, type: "normal", row: 1 },
        { t: 51.0, type: "normal", row: 3 },
        { t: 65.0, type: "normal", row: 0 },
        // Mid-game ramp: Sion & Mordekaiser appear at measured pace
        { t: 79.0, type: "sion", row: 2 },
        { t: 93.0, type: "normal", row: 4 },
        { t: 103.0, type: "morde", row: 1 },
        { t: 113.0, type: "normal", row: 3 },
        { t: 121.0, type: "sion", row: 3 },
        { t: 130.0, type: "normal", row: 0 },
        { t: 138.0, type: "morde", row: 4 },
        { t: 146.0, type: "normal", row: 2 },
        { t: 153.0, type: "sion", row: 1 },
        // Grand Stage 1-4 Final Huge Wave!
        { t: 169.0, type: "flag", row: 2, isHugeWave: true },
        { t: 170.5, type: "sion", row: 2 },
        { t: 172.5, type: "morde", row: 0 },
        { t: 174.5, type: "normal", row: 3 },
        { t: 176.5, type: "sion", row: 4 },
        { t: 178.5, type: "normal", row: 1 },
        { t: 180.5, type: "morde", row: 3 },
        { t: 182.5, type: "normal", row: 0 },
        { t: 184.5, type: "normal", row: 4 }
      ]
    },
    "1-5": {
      id: "1-5",
      nextId: null,
      bgKey: "bg_day_full",
      activeRows: [0, 1, 2, 3, 4],
      startTrophies: 175,
      deck: ["uzi", "bin", "knight", "jkl", "creme"],
      daveLines: [
        "【第五章 · 封尘绝念斩】警报拉满！塞恩亡灵军团与铁男重装先锋在五条战线上同时总攻，猩红熔炉与冥界黑雾几乎吞没了整座前院！",
        "紧要关头，一缕悠扬的小提琴弦音划破夜空——身披 TES 战袍的小奶油 Creme 缓步踏入草坪，琴弓轻颤间化作猩红与寒钢双刃：“这把中路我来接管，等他们站成一排，直接 E+R 封尘绝念斩清场！”",
        "五虎全员集结！记住小奶油平时蓄锋不出手，看准哪一路压力最大直接点击他释放绝念斩，一刀清穿整路姜丝，拿下总决赛终极荣耀！"
      ],
      waves: [
        // Early farming phase (0-65s): calm opening so 5-hero economy can come online smoothly!
        { t: 16.0, type: "normal", row: 2 },
        { t: 34.0, type: "normal", row: 0 },
        { t: 50.0, type: "normal", row: 4 },
        { t: 64.0, type: "normal", row: 1 },
        // Mid-game progressive ramp (78s-165s): steady escalating pressure, never early-rush
        { t: 78.0, type: "morde", row: 3 },
        { t: 92.0, type: "sion", row: 2 },
        { t: 104.0, type: "normal", row: 0 },
        { t: 112.0, type: "morde", row: 2 },
        { t: 122.0, type: "sion", row: 4 },
        { t: 131.0, type: "normal", row: 1 },
        { t: 138.0, type: "morde", row: 0 },
        { t: 146.0, type: "sion", row: 1 },
        { t: 153.0, type: "normal", row: 3 },
        { t: 159.0, type: "morde", row: 4 },
        { t: 165.0, type: "sion", row: 3 },
        { t: 171.0, type: "normal", row: 2 },
        // Grand Stage 1-5 Ultimate Final Huge Wave! (Sharp, exciting climax contrast!)
        { t: 187.0, type: "flag", row: 2, isHugeWave: true },
        { t: 188.5, type: "sion", row: 2 },
        { t: 190.0, type: "morde", row: 2 },
        { t: 191.5, type: "sion", row: 0 },
        { t: 193.0, type: "normal", row: 1 },
        { t: 194.5, type: "morde", row: 3 },
        { t: 196.0, type: "sion", row: 4 },
        { t: 197.5, type: "morde", row: 1 },
        { t: 199.0, type: "normal", row: 0 },
        { t: 200.5, type: "sion", row: 3 },
        { t: 202.0, type: "normal", row: 4 }
      ]
    }
  };

  function lawnEdgesAtY(y) {
    const t = Math.max(0, Math.min(1, (y - 171) / (660 - 171)));
    return {
      left: 253 + t * (233 - 253),
      right: 962 + t * (982 - 962)
    };
  }

  function getCellRect(row, col) {
    const y1 = ROW_Y[row];
    const y2 = ROW_Y[row + 1];
    const ym = (y1 + y2) * 0.5;
    const { left, right } = lawnEdgesAtY(ym);
    const cw = (right - left) / COLS;
    return {
      x: left + col * cw,
      y: y1,
      w: cw,
      h: y2 - y1,
      cx: left + (col + 0.5) * cw,
      cy: ym,
      footY: y2 - 11
    };
  }

  function screenToCell(x, y) {
    if (y < ROW_Y[0] || y >= ROW_Y[ROWS]) return null;
    let row = -1;
    for (let r = 0; r < ROWS; r++) {
      if (y >= ROW_Y[r] && y < ROW_Y[r + 1]) {
        row = r;
        break;
      }
    }
    if (row < 0) return null;
    const { left, right } = lawnEdgesAtY(y);
    if (x < left || x >= right) return null;
    const col = Math.floor(((x - left) / (right - left)) * COLS);
    if (col < 0 || col >= COLS) return null;
    return { row, col };
  }

  // Load bundled assets
  const ASSETS = window.GAME_ASSETS || {};
  const images = {};
  Object.keys(ASSETS).forEach((k) => {
    if (k === "sion_ult" || k === "morde_e" || k === "bgm") return;
    const im = new Image();
    im.src = ASSETS[k];
    images[k] = im;
  });

  if (ASSETS.krystal) daveImg.src = ASSETS.krystal;
  if (ASSETS.worlds_crest) {
    document.querySelectorAll(".worlds-crest-img").forEach((el) => {
      el.src = ASSETS.worlds_crest;
    });
  }
  if (ASSETS.worlds_mark) {
    document.querySelectorAll(".pause-mark-img, .dialog-mark").forEach((el) => {
      el.src = ASSETS.worlds_mark;
    });
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = ASSETS.worlds_mark;
    document.head.appendChild(link);
  }

  if (location.protocol.startsWith("http") && location.hostname === "127.0.0.1") {
    setInterval(() => {
      fetch("/ping", { method: "POST", keepalive: true }).catch(() => {});
    }, 3000);
    window.addEventListener("pagehide", () => {
      if (navigator.sendBeacon) navigator.sendBeacon("/quit", "1");
    });
  }

  // ==================== 双通道音量控制系统 (BGM + SFX + 本地持久化) ====================
  const AUDIO_STORAGE_KEY = "lol_pvz_audio_v1";
  const audioCfg = {
    allMuted: false,
    bgmVol: 65,     // 0..100
    bgmMuted: false,
    sfxVol: 80,     // 0..100
    sfxMuted: false
  };
  try {
    const savedAudio = JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) || "null");
    if (savedAudio && typeof savedAudio === "object") {
      if (typeof savedAudio.allMuted === "boolean") audioCfg.allMuted = savedAudio.allMuted;
      if (typeof savedAudio.bgmVol === "number") audioCfg.bgmVol = Math.max(0, Math.min(100, Math.round(savedAudio.bgmVol)));
      if (typeof savedAudio.bgmMuted === "boolean") audioCfg.bgmMuted = savedAudio.bgmMuted;
      if (typeof savedAudio.sfxVol === "number") audioCfg.sfxVol = Math.max(0, Math.min(100, Math.round(savedAudio.sfxVol)));
      if (typeof savedAudio.sfxMuted === "boolean") audioCfg.sfxMuted = savedAudio.sfxMuted;
    }
  } catch (_) {}

  function saveAudioCfg() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(audioCfg));
    } catch (_) {}
  }

  function effectiveBgmVolume() {
    if (audioCfg.allMuted || audioCfg.bgmMuted || audioCfg.bgmVol <= 0) return 0;
    // Map 0..100% smoothly to 0..0.75 HTMLAudio gain so 100% is rich and crisp without clipping
    return Math.min(1, (audioCfg.bgmVol / 100) * 0.75);
  }

  function effectiveSfxMultiplier() {
    if (audioCfg.allMuted || audioCfg.sfxMuted || audioCfg.sfxVol <= 0) return 0;
    // 80% = 1.0x baseline SFX loudness; 100% = 1.25x boosted
    return audioCfg.sfxVol / 80;
  }

  // ==================== Studio-Grade WebAudio SFX Engine (v0.4.8) ====================
  // Architecture: Per-voice Panning + Pre-baked Pink/Brown/White Noise + 2-Op FM Synth
  // + Soft-Clipper Saturation + Procedural Stereo Studio Reverb + Warmth EQ + Dynamics Limiter
  let audioCtx = null;
  let sfxMasterGain = null;
  let sfxDryBus = null;
  let sfxReverbBus = null;
  let sfxEQ = null;
  let sfxComp = null;
  let noiseBuffers = null;
  let driveCurves = {};
  const sfxCooldowns = Object.create(null);
  let trophyComboCount = 0;
  let trophyComboLastMs = 0;
  const activeSfxEls = new Set();

  function buildNoiseBuffers(ctx) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.0);
    const white = ctx.createBuffer(1, len, sr);
    const pink = ctx.createBuffer(1, len, sr);
    const brown = ctx.createBuffer(1, len, sr);
    const w = white.getChannelData(0);
    const p = pink.getChannelData(0);
    const b = brown.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lastBrown = 0;
    for (let i = 0; i < len; i++) {
      const rnd = Math.random() * 2 - 1;
      w[i] = rnd;
      // Paul Kellet's refined pink noise filter
      b0 = 0.99886 * b0 + rnd * 0.0555179;
      b1 = 0.99332 * b1 + rnd * 0.0750759;
      b2 = 0.96900 * b2 + rnd * 0.1538520;
      b3 = 0.86650 * b3 + rnd * 0.3104856;
      b4 = 0.55000 * b4 + rnd * 0.5329522;
      b5 = -0.7616 * b5 - rnd * 0.0168980;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + rnd * 0.5362) * 0.11;
      b6 = rnd * 0.115926;
      // Warm brown noise for sub-rumble & earth impacts
      lastBrown = (lastBrown + 0.028 * rnd) / 1.028;
      b[i] = Math.max(-1, Math.min(1, lastBrown * 3.6));
    }
    return { white, pink, brown };
  }

  function buildStudioReverbIR(ctx, duration = 1.35, decay = 3.2) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Soft pre-delay & early reflection envelope + smooth exponential tail
        const env = (i < sr * 0.014 ? (i / (sr * 0.014)) * 0.65 : 1.0) * Math.pow(1 - t, decay);
        const raw = (Math.random() * 2 - 1) * env;
        // One-pole lowpass damping for silky concert-hall warmth
        lp = lp * 0.72 + raw * 0.28;
        data[i] = lp;
      }
      // Subtle stereo early reflection taps
      const taps = ch === 0 ? [0.018, 0.034, 0.059] : [0.023, 0.041, 0.068];
      taps.forEach((sec, idx) => {
        const pos = Math.floor(sec * sr);
        if (pos < len) data[pos] += (0.28 - idx * 0.07) * (ch === 0 ? 1 : -1);
      });
    }
    return ir;
  }

  function getDriveCurve(amount) {
    const key = Math.round(amount * 10);
    if (driveCurves[key]) return driveCurves[key];
    const n = 512;
    const curve = new Float32Array(n);
    const k = Math.max(1, amount);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((Math.PI + k) * x) / (Math.PI + k * Math.abs(x));
    }
    driveCurves[key] = curve;
    return curve;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        noiseBuffers = buildNoiseBuffers(audioCtx);

        // Master Warmth EQ (tames harsh digital 3.2kHz edge, adds crisp presence)
        const lowShelf = audioCtx.createBiquadFilter();
        lowShelf.type = "lowshelf";
        lowShelf.frequency.value = 115;
        lowShelf.gain.value = 2.0;

        const harshTamer = audioCtx.createBiquadFilter();
        harshTamer.type = "peaking";
        harshTamer.frequency.value = 3150;
        harshTamer.Q.value = 1.1;
        harshTamer.gain.value = -2.4;

        // Studio Dynamics Compressor / Soft Limiter (prevents multi-hit clipping!)
        sfxComp = audioCtx.createDynamicsCompressor();
        sfxComp.threshold.value = -13;
        sfxComp.knee.value = 16;
        sfxComp.ratio.value = 5.5;
        sfxComp.attack.value = 0.003;
        sfxComp.release.value = 0.13;

        sfxMasterGain = audioCtx.createGain();
        sfxMasterGain.gain.value = effectiveSfxMultiplier();

        // Dry Bus
        sfxDryBus = audioCtx.createGain();
        sfxDryBus.gain.value = 1.0;
        sfxDryBus.connect(lowShelf);

        // Stereo Hall Reverb Send Bus
        sfxReverbBus = audioCtx.createGain();
        sfxReverbBus.gain.value = 0.42;
        const conv = audioCtx.createConvolver();
        conv.buffer = buildStudioReverbIR(audioCtx, 1.35, 3.3);
        const revLp = audioCtx.createBiquadFilter();
        revLp.type = "lowpass";
        revLp.frequency.value = 3600;
        sfxReverbBus.connect(conv);
        conv.connect(revLp);
        revLp.connect(lowShelf);

        lowShelf.connect(harshTamer);
        harshTamer.connect(sfxComp);
        sfxComp.connect(sfxMasterGain);
        sfxMasterGain.connect(audioCtx.destination);
        sfxEQ = lowShelf;
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playBundledAudio(key, baseVolume = 0.88) {
    ensureAudio();
    const mult = effectiveSfxMultiplier();
    if (mult <= 0.001) return;
    if (ASSETS[key]) {
      try {
        const a = new Audio(ASSETS[key]);
        a._baseVol = baseVolume;
        a.volume = Math.max(0, Math.min(1, baseVolume * mult));
        activeSfxEls.add(a);
        const cleanup = () => activeSfxEls.delete(a);
        a.addEventListener("ended", cleanup, { once: true });
        a.addEventListener("error", cleanup, { once: true });
        a.play().catch(cleanup);
      } catch (_) {}
    }
  }

  // ==================== 背景音乐 BGM（S1~S16 世界赛全主题曲特征融合 · PvZ 俏皮交响无缝循环版） ====================
  let bgmEl = null;
  let bgmFadeTimer = null;

  function getBgm() {
    if (!bgmEl && ASSETS.bgm) {
      bgmEl = new Audio(ASSETS.bgm);
      bgmEl.loop = true;
      bgmEl.volume = effectiveBgmVolume();
    }
    return bgmEl;
  }

  function fadeBgmTo(target, ms, pauseAtEnd = false) {
    const el = getBgm();
    if (!el) return;
    if (bgmFadeTimer) clearInterval(bgmFadeTimer);
    const start = el.volume;
    const steps = Math.max(1, Math.round(ms / 30));
    let i = 0;
    bgmFadeTimer = setInterval(() => {
      i++;
      el.volume = Math.max(0, Math.min(1, start + (target - start) * (i / steps)));
      if (i >= steps) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
        if (pauseAtEnd) el.pause();
      }
    }, 30);
  }

  function playBgm(restart = false) {
    const el = getBgm();
    if (!el) return;
    if (restart) el.currentTime = 0;
    const target = effectiveBgmVolume();
    if (target <= 0.001) {
      if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      }
      el.volume = 0;
      el.pause();
      return;
    }
    el.play().catch(() => {});
    fadeBgmTo(target, 360);
  }

  function pauseBgm() {
    if (bgmEl && !bgmEl.paused) fadeBgmTo(0, 280, true);
  }

  // ==================== 主页《Uptown Funk》背景视频联动与音量同步 ====================
  const titleBgVideo = document.getElementById("title-bg-video");
  function syncTitleVideoAudio() {
    if (!titleBgVideo) return;
    const vol = effectiveBgmVolume();
    titleBgVideo.volume = vol;
    titleBgVideo.muted = vol <= 0.001;
  }
  function startTitleVideo() {
    if (!titleBgVideo) return;
    syncTitleVideoAudio();
    const p = titleBgVideo.play();
    if (p && p.catch) {
      p.catch(() => {
        // Fallback if browser blocks unmuted autoplay before first gesture
        titleBgVideo.muted = true;
        titleBgVideo.play().catch(() => {});
      });
    }
  }
  function stopTitleVideo() {
    if (titleBgVideo && !titleBgVideo.paused) {
      titleBgVideo.pause();
    }
  }
  // Unmute title video automatically on first pointer interaction if browser initially muted it
  document.addEventListener("pointerdown", () => {
    if (state && state.phase === "title" && titleBgVideo) {
      syncTitleVideoAudio();
      if (titleBgVideo.paused) titleBgVideo.play().catch(() => {});
    }
  }, { once: true });

  function applyLiveAudioVolumes() {
    const sfxMult = effectiveSfxMultiplier();
    if (sfxMasterGain && audioCtx) {
      sfxMasterGain.gain.setValueAtTime(sfxMult, audioCtx.currentTime);
    }
    activeSfxEls.forEach((a) => {
      try {
        a.volume = Math.max(0, Math.min(1, (a._baseVol || 0.88) * sfxMult));
      } catch (_) {}
    });

    syncTitleVideoAudio();

    const bgmTarget = effectiveBgmVolume();
    const el = getBgm();
    if (el) {
      if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      }
      const inBgmSession =
        state &&
        (state.phase === "intro" ||
          state.phase === "readyset" ||
          state.phase === "playing" ||
          state.phase === "paused");
      if (bgmTarget <= 0.001) {
        el.volume = 0;
        if (!el.paused) el.pause();
      } else {
        el.volume = bgmTarget;
        if (inBgmSession && el.paused) {
          el.play().catch(() => {});
        }
      }
    }
  }

  function jitterPitch(base, pct = 0.06) {
    return base * (1 + (Math.random() * 2 - 1) * pct);
  }

  function worldPan(worldX) {
    if (typeof worldX !== "number" || !isFinite(worldX)) return 0;
    const width = (canvas && canvas.width) || 1376;
    return Math.max(-0.68, Math.min(0.68, ((worldX / width) * 2 - 1) * 0.72));
  }

  function canTriggerSfx(tag, minGapMs) {
    const now = performance.now();
    const prev = sfxCooldowns[tag] || 0;
    if (now - prev < minGapMs) return false;
    sfxCooldowns[tag] = now;
    return true;
  }

  function routeVoice(node, pan = 0, reverb = 0) {
    let out = node;
    if (pan !== 0 && audioCtx.createStereoPanner) {
      const p = audioCtx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      out.connect(p);
      out = p;
    }
    out.connect(sfxDryBus || sfxMasterGain || audioCtx.destination);
    if (reverb > 0.005 && sfxReverbBus) {
      const send = audioCtx.createGain();
      send.gain.value = reverb;
      out.connect(send);
      send.connect(sfxReverbBus);
    }
  }

  // Filtered, optionally saturated oscillator voice with smooth ADSR & filter sweep
  function synthTone(opts) {
    if (!audioCtx || effectiveSfxMultiplier() <= 0.001) return;
    try {
      const {
        freq = 440,
        endFreq = null,
        type = "sine",
        dur = 0.14,
        vol = 0.12,
        attack = 0.008,
        delay = 0,
        filterFreq = null,
        filterEnd = null,
        filterType = "lowpass",
        q = 1.0,
        pan = 0,
        reverb = 0,
        drive = 0,
        detune = 0
      } = opts;
      const t0 = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (detune) osc.detune.setValueAtTime(detune, t0);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(18, endFreq), t0 + dur);
      }

      let chain = osc;
      if (drive > 0) {
        const shaper = audioCtx.createWaveShaper();
        shaper.curve = getDriveCurve(drive);
        shaper.oversample = "2x";
        chain.connect(shaper);
        chain = shaper;
      }
      if (filterFreq !== null) {
        const flt = audioCtx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
        if (filterEnd !== null) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterEnd), t0 + dur);
        }
        flt.Q.value = q;
        chain.connect(flt);
        chain = flt;
      }

      const gain = audioCtx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      chain.connect(gain);
      routeVoice(gain, pan, reverb);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    } catch (_) {}
  }

  // True 2-Operator FM Synthesizer (bells, Rhodes/celesta, steel parries, katana shings)
  function synthFM(opts) {
    if (!audioCtx || effectiveSfxMultiplier() <= 0.001) return;
    try {
      const {
        carrier = 660,
        carrierEnd = null,
        ratio = 2.0,
        modIndex = 2.0,
        modDecay = null,
        dur = 0.25,
        vol = 0.11,
        attack = 0.005,
        delay = 0,
        filterFreq = null,
        pan = 0,
        reverb = 0.22
      } = opts;
      const t0 = audioCtx.currentTime + delay;
      const car = audioCtx.createOscillator();
      const mod = audioCtx.createOscillator();
      const modGain = audioCtx.createGain();
      const outGain = audioCtx.createGain();

      car.type = "sine";
      mod.type = "sine";
      car.frequency.setValueAtTime(Math.max(20, carrier), t0);
      if (carrierEnd !== null) {
        car.frequency.exponentialRampToValueAtTime(Math.max(20, carrierEnd), t0 + dur);
      }
      mod.frequency.setValueAtTime(Math.max(20, carrier * ratio), t0);

      const modDepth = carrier * modIndex;
      const mDec = modDecay !== null ? modDecay : dur * 0.55;
      modGain.gain.setValueAtTime(Math.max(0.1, modDepth), t0);
      modGain.gain.exponentialRampToValueAtTime(0.1, t0 + Math.max(0.015, mDec));

      const atk = Math.min(attack, dur * 0.4);
      outGain.gain.setValueAtTime(0.0001, t0);
      outGain.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      outGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      mod.connect(modGain);
      modGain.connect(car.frequency);

      let chain = car;
      if (filterFreq !== null) {
        const flt = audioCtx.createBiquadFilter();
        flt.type = "lowpass";
        flt.frequency.setValueAtTime(filterFreq, t0);
        chain.connect(flt);
        chain = flt;
      }
      chain.connect(outGain);
      routeVoice(outGain, pan, reverb);

      mod.start(t0);
      car.start(t0);
      mod.stop(t0 + dur + 0.03);
      car.stop(t0 + dur + 0.03);
    } catch (_) {}
  }

  // Pre-baked Pink / Brown / White Noise with sweeping filter & stereo reverb
  function synthNoise(opts) {
    if (!audioCtx || !noiseBuffers || effectiveSfxMultiplier() <= 0.001) return;
    try {
      const {
        color = "pink",
        dur = 0.12,
        vol = 0.12,
        attack = 0.005,
        delay = 0,
        filterFreq = 1200,
        filterEnd = null,
        filterType = "bandpass",
        q = 1.2,
        pan = 0,
        reverb = 0
      } = opts;
      const buf = noiseBuffers[color] || noiseBuffers.pink;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const flt = audioCtx.createBiquadFilter();
      flt.type = filterType;
      const t0 = audioCtx.currentTime + delay;
      flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
      if (filterEnd !== null) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterEnd), t0 + dur);
      }
      flt.Q.value = q;

      const gain = audioCtx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      src.connect(flt);
      flt.connect(gain);
      routeVoice(gain, pan, reverb);

      const offset = Math.random() * Math.max(0.1, buf.duration - dur - 0.05);
      src.start(t0, offset);
      src.stop(t0 + dur + 0.02);
    } catch (_) {}
  }

  // Waveshaped Sub-Bass Impact / Drop
  function synthSubDrop(startFreq, endFreq, dur, vol, delay = 0, drive = 4.5, pan = 0) {
    synthTone({
      freq: startFreq,
      endFreq,
      type: "sine",
      dur,
      vol,
      attack: 0.004,
      delay,
      filterFreq: 340,
      filterEnd: 95,
      drive,
      pan,
      reverb: 0.08
    });
  }

  // Musical chord progression for JackeyLove's concert singing (D Major 9 / Bm11)
  const JKL_CONCERT_NOTES = [
    587.33, // D5
    739.99, // F#5
    880.00, // A5
    987.77, // B5
    1108.73, // C#6
    880.00, // A5
    739.99, // F#5
    1318.51 // E6
  ];

  const SFX = {
    // 1. Riot Hextech UI Tactile Click (brass detent + glass micro-harmonic)
    hexClick() {
      ensureAudio();
      if (!canTriggerSfx("hexClick", 35)) return;
      synthNoise({ color: "pink", dur: 0.022, vol: 0.065, attack: 0.002, filterFreq: 3400, filterEnd: 1600, filterType: "bandpass", q: 1.8, reverb: 0.12 });
      synthFM({ carrier: jitterPitch(1180, 0.02), ratio: 2.0, modIndex: 1.1, modDecay: 0.025, dur: 0.068, vol: 0.065, attack: 0.002, reverb: 0.18 });
      synthTone({ freq: 260, endFreq: 145, type: "sine", dur: 0.042, vol: 0.07, attack: 0.002 });
    },

    // 2. 水晶哥 / 姿态 Expressive Vocal Formant Gibberish
    daveTalk() {
      ensureAudio();
      if (!canTriggerSfx("daveTalk", 120)) return;
      const syllables = [215, 278, 242, 315];
      syllables.forEach((base, i) => {
        const f = jitterPitch(base, 0.08);
        const d = i * 0.068;
        synthTone({
          freq: f,
          endFreq: f * (i % 2 === 0 ? 1.16 : 0.92),
          type: "sawtooth",
          dur: 0.072,
          vol: 0.072,
          attack: 0.012,
          delay: d,
          filterFreq: 680 + i * 160,
          filterEnd: 1250 - i * 90,
          filterType: "bandpass",
          q: 2.6,
          reverb: 0.14
        });
      });
    },

    // 3. Ready / Set / Plant! Orchestral Marimba & Worlds Brass Chime
    readyTick(high) {
      ensureAudio();
      if (!high) {
        synthFM({ carrier: 440, ratio: 3.0, modIndex: 1.3, modDecay: 0.06, dur: 0.22, vol: 0.13, attack: 0.004, reverb: 0.28 });
        synthTone({ freq: 220, endFreq: 196, type: "triangle", dur: 0.18, vol: 0.09, filterFreq: 720, reverb: 0.18 });
      } else {
        // Grand Worlds Launch Chord (D5 + F#5 + A5 + D6)
        [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
          synthFM({ carrier: f, ratio: 2.0, modIndex: 1.8, modDecay: 0.16, dur: 0.52, vol: 0.095 - i * 0.012, attack: 0.006, delay: i * 0.018, pan: (i - 1.5) * 0.24, reverb: 0.44 });
        });
        synthSubDrop(146.83, 73.42, 0.34, 0.16, 0, 2.5, 0);
      }
    },

    // 4. Golden Summoner's Cup Pickup (Combo-Pitch FM Crystal Bell + Hall Shimmer)
    collectTrophy(x = null) {
      ensureAudio();
      const now = performance.now();
      if (now - trophyComboLastMs < 1450) {
        trophyComboCount = Math.min(6, trophyComboCount + 1);
      } else {
        trophyComboCount = 0;
      }
      trophyComboLastMs = now;
      const semitoneBoost = Math.pow(2, trophyComboCount / 12);
      const base = 659.25 * semitoneBoost;
      const pan = worldPan(x);

      synthFM({ carrier: base, ratio: 2.756, modIndex: 1.6, modDecay: 0.12, dur: 0.28, vol: 0.115, attack: 0.003, pan, reverb: 0.38 });
      synthFM({ carrier: base * 1.498, ratio: 2.0, modIndex: 1.2, modDecay: 0.16, dur: 0.38, vol: 0.12, attack: 0.004, delay: 0.052, pan: pan * 0.8 + 0.12, reverb: 0.45 });
      synthTone({ freq: base * 2.0, type: "sine", dur: 0.26, vol: 0.045, attack: 0.01, delay: 0.085, pan: pan * 0.8 - 0.12, reverb: 0.5 });
    },

    // 5. Uzi Golden Trophy Spawn Bloom
    spawnSunCup(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      synthFM({ carrier: 587.33, carrierEnd: 659.25, ratio: 2.0, modIndex: 1.1, modDecay: 0.12, dur: 0.24, vol: 0.08, attack: 0.015, pan, reverb: 0.36 });
      synthFM({ carrier: 1174.66, ratio: 2.0, modIndex: 0.9, modDecay: 0.14, dur: 0.28, vol: 0.055, attack: 0.01, delay: 0.055, pan, reverb: 0.42 });
      synthNoise({ color: "pink", dur: 0.16, vol: 0.032, attack: 0.02, filterFreq: 2600, filterEnd: 5200, filterType: "bandpass", q: 2.2, pan, reverb: 0.35 });
    },

    // 6. Organic PopCap Soil Plant + Foliage Rustle
    plant(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Warm turf thump
      synthSubDrop(jitterPitch(158, 0.07), 46, 0.12, 0.22, 0, 3.2, pan);
      // Rich brown-noise dirt press
      synthNoise({ color: "brown", dur: 0.10, vol: 0.18, attack: 0.004, filterFreq: 540, filterEnd: 160, filterType: "lowpass", q: 1.0, pan, reverb: 0.08 });
      // Crisp 2-stage leaf rustle
      synthNoise({ color: "pink", dur: 0.085, vol: 0.075, attack: 0.01, delay: 0.018, filterFreq: 1300, filterEnd: 2900, filterType: "bandpass", q: 1.9, pan, reverb: 0.12 });
    },

    // 7. knight Baby Projectile Launch (Organic PopCap Hollow Tube-Pop)
    shootBaby(x = null) {
      ensureAudio();
      if (!canTriggerSfx("shootBaby", 45)) return;
      const pan = worldPan(x);
      const f = jitterPitch(340, 0.07);
      synthTone({ freq: f, endFreq: f * 1.62, type: "sine", dur: 0.068, vol: 0.11, attack: 0.003, filterFreq: 1800, pan, reverb: 0.10 });
      synthTone({ freq: f * 0.65, endFreq: f * 0.36, type: "triangle", dur: 0.052, vol: 0.065, attack: 0.002, filterFreq: 680, pan });
      synthNoise({ color: "pink", dur: 0.042, vol: 0.052, attack: 0.003, filterFreq: 1850, filterEnd: 950, filterType: "bandpass", q: 2.1, pan });
    },

    // 8. knight Akali Twilight Smoke Shroud
    smokeShroud(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      synthSubDrop(135, 52, 0.18, 0.13, 0, 1.8, pan);
      synthNoise({ color: "pink", dur: 0.34, vol: 0.13, attack: 0.015, filterFreq: 2400, filterEnd: 460, filterType: "bandpass", q: 0.95, pan, reverb: 0.30 });
      synthNoise({ color: "white", dur: 0.16, vol: 0.045, attack: 0.01, delay: 0.02, filterFreq: 4200, filterEnd: 1600, filterType: "highpass", q: 0.8, pan, reverb: 0.24 });
    },

    // 9. knight Akali Break-Stealth Katana Slash (Metallic FM Shing + Razor Wind)
    stealthSlash(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Fast wind slice sweep
      synthNoise({ color: "pink", dur: 0.16, vol: 0.16, attack: 0.004, filterFreq: 1200, filterEnd: 5600, filterType: "bandpass", q: 2.2, pan, reverb: 0.26 });
      // Razor steel FM ring
      synthFM({ carrier: jitterPitch(1560, 0.05), carrierEnd: 780, ratio: 2.41, modIndex: 3.6, modDecay: 0.09, dur: 0.22, vol: 0.105, attack: 0.002, pan, reverb: 0.34 });
      // Assassin impact accent
      synthSubDrop(190, 58, 0.11, 0.15, 0.01, 3.0, pan);
    },

    // 10. TheShy Mordekaiser Nightfall Iron Mace Smash
    mordeSmash(x = null) {
      ensureAudio();
      if (!canTriggerSfx("mordeSmash", 85)) return;
      const pan = worldPan(x);
      // Colossal sub impact
      synthSubDrop(118, 27, 0.32, 0.28, 0, 5.5, pan);
      // Crushing iron earth-rumble
      synthNoise({ color: "brown", dur: 0.24, vol: 0.24, attack: 0.003, filterFreq: 780, filterEnd: 110, filterType: "lowpass", q: 1.1, pan, reverb: 0.24 });
      // Forged iron mace FM clang
      synthFM({ carrier: jitterPitch(295, 0.05), carrierEnd: 240, ratio: 2.76, modIndex: 4.2, modDecay: 0.14, dur: 0.28, vol: 0.11, attack: 0.002, delay: 0.006, filterFreq: 2400, pan, reverb: 0.36 });
    },

    // 11. Bin Stance Switch (Boxer Ignition vs Steelback Armor Lock)
    stanceSwitch(toBoxer, x = null) {
      ensureAudio();
      const pan = worldPan(x);
      if (toBoxer) {
        // Fighting spirit ignition + crisp glove clap
        synthNoise({ color: "pink", dur: 0.09, vol: 0.11, attack: 0.004, filterFreq: 1100, filterEnd: 3200, filterType: "bandpass", q: 1.5, pan, reverb: 0.18 });
        synthFM({ carrier: 440, carrierEnd: 659.25, ratio: 2.0, modIndex: 1.5, modDecay: 0.09, dur: 0.16, vol: 0.105, attack: 0.004, pan, reverb: 0.24 });
        synthFM({ carrier: 880, ratio: 2.0, modIndex: 1.0, modDecay: 0.10, dur: 0.20, vol: 0.08, attack: 0.004, delay: 0.055, pan, reverb: 0.30 });
      } else {
        // Heavy mechanical steel shield lock-in
        synthSubDrop(185, 68, 0.16, 0.19, 0, 3.8, pan);
        synthFM({ carrier: 460, carrierEnd: 390, ratio: 2.76, modIndex: 3.4, modDecay: 0.11, dur: 0.24, vol: 0.105, attack: 0.002, delay: 0.025, filterFreq: 2800, pan, reverb: 0.30 });
        synthNoise({ color: "pink", dur: 0.05, vol: 0.075, attack: 0.002, delay: 0.02, filterFreq: 3200, filterType: "highpass", pan });
      }
    },

    // 12. Steelback Bin Tempered Steel Shield Parry Clang
    armorClang(x = null) {
      ensureAudio();
      if (!canTriggerSfx("armorClang", 75)) return;
      const pan = worldPan(x);
      const base = jitterPitch(860, 0.06);
      // True FM metallic bell/shield parry (inharmonic ratio 2.756)
      synthFM({ carrier: base, carrierEnd: base * 0.96, ratio: 2.756, modIndex: 3.8, modDecay: 0.10, dur: 0.24, vol: 0.105, attack: 0.002, filterFreq: 4200, pan, reverb: 0.32 });
      synthFM({ carrier: base * 1.48, ratio: 1.82, modIndex: 1.9, modDecay: 0.06, dur: 0.14, vol: 0.055, attack: 0.002, delay: 0.004, pan, reverb: 0.28 });
      // Crisp spark transient
      synthNoise({ color: "white", dur: 0.032, vol: 0.07, attack: 0.001, filterFreq: 4200, filterEnd: 2200, filterType: "highpass", pan });
    },

    // 13. Boxer Bin 3-Hit Combo (Meaty Leather Glove Snap + KO Haymaker)
    boxPunch(heavy, x = null) {
      ensureAudio();
      if (!heavy && !canTriggerSfx("boxPunch", 55)) return;
      const pan = worldPan(x);
      if (!heavy) {
        // Snappy jab: quick air-whoosh + tight chest thump + leather crack
        synthSubDrop(jitterPitch(175, 0.07), 56, 0.105, 0.19, 0, 3.6, pan);
        synthNoise({ color: "pink", dur: 0.068, vol: 0.145, attack: 0.003, filterFreq: jitterPitch(2150, 0.10), filterEnd: 780, filterType: "bandpass", q: 1.35, pan, reverb: 0.12 });
        synthTone({ freq: jitterPitch(310, 0.08), endFreq: 110, type: "triangle", dur: 0.06, vol: 0.09, attack: 0.002, filterFreq: 950, pan });
      } else {
        // 3rd-hit KO Haymaker: massive waveshaped bass boom + whip crack + shockwave tail
        synthSubDrop(142, 32, 0.26, 0.30, 0, 6.2, pan);
        synthNoise({ color: "pink", dur: 0.15, vol: 0.22, attack: 0.002, filterFreq: 1650, filterEnd: 320, filterType: "bandpass", q: 1.0, pan, reverb: 0.26 });
        synthNoise({ color: "white", dur: 0.055, vol: 0.11, attack: 0.001, delay: 0.005, filterFreq: 3600, filterEnd: 1800, filterType: "highpass", pan, reverb: 0.22 });
        synthFM({ carrier: 240, carrierEnd: 92, ratio: 1.5, modIndex: 2.2, modDecay: 0.08, dur: 0.16, vol: 0.11, attack: 0.002, pan, reverb: 0.18 });
      }
    },

    // 14. JackeyLove Concert Singing Note (Lush FM Rhodes / Celesta + Stereo Hall Reverb)
    singNote(step, x = null) {
      ensureAudio();
      if (!canTriggerSfx("singNote", 68)) return;
      const pan = worldPan(x);
      const f = JKL_CONCERT_NOTES[Math.abs(step || 0) % JKL_CONCERT_NOTES.length];
      // Warm concert electric-piano / celesta body (FM bell attack decaying into lush sine)
      synthFM({ carrier: f, ratio: 2.0, modIndex: 1.45, modDecay: 0.09, dur: 0.34, vol: 0.095, attack: 0.005, filterFreq: 4400, pan, reverb: 0.42 });
      // Subtle stereo chorus shimmer voice (+5 cents)
      synthTone({ freq: f * 2.0, type: "sine", dur: 0.22, vol: 0.026, attack: 0.012, delay: 0.01, detune: 5, pan: pan * 0.7 + 0.14, reverb: 0.48 });
      // Soft breathy concert vocal air
      synthNoise({ color: "pink", dur: 0.045, vol: 0.022, attack: 0.006, filterFreq: f * 3.2, filterType: "bandpass", q: 3.0, pan, reverb: 0.35 });
    },

    // 15. JackeyLove 0.5% Hypno-Charm Conversion (Celestial Stereo Harp Glissando!)
    charmConvert(x = null) {
      ensureAudio();
      const notes = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1479.98, 1760.0];
      const basePan = worldPan(x) * 0.4;
      notes.forEach((f, i) => {
        const p = Math.max(-0.75, Math.min(0.75, basePan + (i - 3) * 0.16));
        synthFM({
          carrier: f,
          ratio: 2.0,
          modIndex: 1.35,
          modDecay: 0.11,
          dur: 0.48,
          vol: 0.088,
          attack: 0.004,
          delay: i * 0.036,
          pan: p,
          reverb: 0.54
        });
      });
      synthNoise({ color: "pink", dur: 0.32, vol: 0.045, attack: 0.04, filterFreq: 2200, filterEnd: 6200, filterType: "bandpass", q: 1.8, pan: basePan, reverb: 0.52 });
    },

    // 16. TheShy Sion Phase 1 Colossal Battleaxe Ground Cleave
    sionAxe(x = null) {
      ensureAudio();
      if (!canTriggerSfx("sionAxe", 95)) return;
      const pan = worldPan(x);
      // Seismic sub-drop
      synthSubDrop(94, 24, 0.38, 0.32, 0, 6.0, pan);
      // Deep ground-shatter brown noise
      synthNoise({ color: "brown", dur: 0.30, vol: 0.26, attack: 0.004, filterFreq: 560, filterEnd: 82, filterType: "lowpass", q: 1.0, pan, reverb: 0.28 });
      // Heavy iron axe blade ring
      synthFM({ carrier: jitterPitch(210, 0.05), carrierEnd: 155, ratio: 2.68, modIndex: 4.5, modDecay: 0.15, dur: 0.30, vol: 0.10, attack: 0.002, delay: 0.008, filterFreq: 2200, pan, reverb: 0.36 });
      // Crisp stone/gravel debris spray
      synthNoise({ color: "pink", dur: 0.12, vol: 0.10, attack: 0.005, delay: 0.015, filterFreq: 2400, filterEnd: 900, filterType: "bandpass", q: 1.6, pan, reverb: 0.22 });
    },

    // 17. Sion 1.0s Necrotic Resurrection Riser (Cinematic Tension!)
    sionReviveStart(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Twin detuned dark furnace brass/sub swell rising over 0.92s
      synthTone({ freq: 62, endFreq: 138, type: "sawtooth", dur: 0.92, vol: 0.14, attack: 0.18, filterFreq: 180, filterEnd: 920, filterType: "lowpass", q: 2.2, drive: 3.5, detune: -7, pan, reverb: 0.36 });
      synthTone({ freq: 62, endFreq: 138, type: "sawtooth", dur: 0.92, vol: 0.14, attack: 0.18, filterFreq: 180, filterEnd: 920, filterType: "lowpass", q: 2.2, drive: 3.5, detune: 7, pan, reverb: 0.36 });
      // Sweeping necrotic fire breath
      synthNoise({ color: "pink", dur: 0.88, vol: 0.13, attack: 0.16, filterFreq: 260, filterEnd: 2100, filterType: "bandpass", q: 1.4, pan, reverb: 0.40 });
    },

    // 18. Sion Phase 2 Berserk Crimson Shockwave Burst
    sionReviveBurst(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Massive shockwave sub-detonation
      synthSubDrop(108, 25, 0.46, 0.34, 0, 6.8, pan);
      // Dark brassy war-roar chord
      [110, 164.81, 220].forEach((f, i) => {
        synthTone({ freq: f, endFreq: f * 0.82, type: "sawtooth", dur: 0.42, vol: 0.10 - i * 0.015, attack: 0.01, filterFreq: 1450, filterEnd: 260, filterType: "lowpass", q: 1.6, drive: 4.0, detune: (i - 1) * 9, pan, reverb: 0.44 });
      });
      // Crimson ember crackle tail
      synthNoise({ color: "pink", dur: 0.34, vol: 0.22, attack: 0.005, filterFreq: 1400, filterEnd: 280, filterType: "bandpass", q: 0.9, pan, reverb: 0.38 });
    },

    // 19. Juicy Organic PopCap Impact Splat (Throttled & Fatigue-Free)
    splat(heavy, x = null) {
      ensureAudio();
      if (!canTriggerSfx("splat", heavy ? 35 : 48)) return;
      const pan = worldPan(x);
      const f = jitterPitch(heavy ? 185 : 152, 0.09);
      synthTone({ freq: f, endFreq: f * 0.42, type: "sine", dur: heavy ? 0.105 : 0.072, vol: heavy ? 0.165 : 0.105, attack: 0.003, filterFreq: 900, drive: heavy ? 2.5 : 1.2, pan, reverb: 0.06 });
      synthNoise({ color: "pink", dur: heavy ? 0.095 : 0.055, vol: heavy ? 0.15 : 0.092, attack: 0.003, filterFreq: jitterPitch(heavy ? 1550 : 1120, 0.12), filterEnd: 420, filterType: "bandpass", q: 1.4, pan, reverb: 0.08 });
    },

    // 20. Zombie Limb Pop
    limbPop(x = null) {
      ensureAudio();
      if (!canTriggerSfx("limbPop", 65)) return;
      const pan = worldPan(x);
      synthTone({ freq: jitterPitch(245, 0.08), endFreq: 92, type: "sine", dur: 0.085, vol: 0.13, attack: 0.003, pan, reverb: 0.10 });
      synthNoise({ color: "pink", dur: 0.055, vol: 0.075, attack: 0.003, filterFreq: 1400, filterEnd: 520, filterType: "bandpass", q: 1.6, pan });
    },

    // 21. Warm Organic Zombie Munch (Low-Fatigue Rhythmic Chomp)
    chomp(x = null) {
      ensureAudio();
      if (!canTriggerSfx("chomp", 95)) return;
      const pan = worldPan(x);
      synthNoise({ color: "brown", dur: 0.075, vol: 0.125, attack: 0.006, filterFreq: jitterPitch(660, 0.12), filterEnd: 310, filterType: "bandpass", q: 1.5, pan });
      synthTone({ freq: jitterPitch(132, 0.10), endFreq: 68, type: "triangle", dur: 0.06, vol: 0.075, attack: 0.004, filterFreq: 420, pan });
    },

    // 22. Huge Wave Cinematic Worlds Brass War Horn + Timpani
    hugeWave() {
      ensureAudio();
      const notes = [
        { f: 146.83, d: 0.00, dur: 0.58 },
        { f: 138.59, d: 0.48, dur: 0.52 },
        { f: 110.00, d: 0.94, dur: 0.95 }
      ];
      notes.forEach((n) => {
        // Warm stereo detuned French horn / brass section
        [-8, 8].forEach((det, idx) => {
          synthTone({
            freq: n.f,
            endFreq: n.f * 0.985,
            type: "sawtooth",
            dur: n.dur,
            vol: 0.095,
            attack: 0.07,
            delay: n.d,
            filterFreq: 320,
            filterEnd: 1150,
            filterType: "lowpass",
            q: 1.4,
            drive: 2.2,
            detune: det,
            pan: idx === 0 ? -0.32 : 0.32,
            reverb: 0.48
          });
        });
        // Fifth harmonic brass reinforcement
        synthTone({ freq: n.f * 1.498, type: "triangle", dur: n.dur, vol: 0.065, attack: 0.08, delay: n.d, filterFreq: 950, reverb: 0.48 });
      });
      // Deep orchestral timpani hits
      synthSubDrop(110, 55, 0.34, 0.24, 0.0, 2.5, -0.2);
      synthSubDrop(98, 49, 0.44, 0.26, 0.94, 3.0, 0.2);
    },

    // 23. Worlds Championship Victory Fanfare (Orchestral Brass + Celestial Harp)
    win() {
      ensureAudio();
      const triad = [523.25, 659.25, 783.99, 1046.5];
      triad.forEach((f, i) => {
        const d = i * 0.105;
        synthFM({ carrier: f, ratio: 2.0, modIndex: 1.4, modDecay: 0.16, dur: 0.65, vol: 0.11, attack: 0.008, delay: d, pan: (i - 1.5) * 0.22, reverb: 0.50 });
        synthTone({ freq: f * 0.5, type: "sawtooth", dur: 0.58, vol: 0.06, attack: 0.04, delay: d, filterFreq: 1200, filterEnd: 520, drive: 1.8, reverb: 0.46 });
      });
      // Final shimmering C6 + G6 sparkle
      synthFM({ carrier: 1318.51, ratio: 2.0, modIndex: 1.1, modDecay: 0.2, dur: 0.78, vol: 0.075, attack: 0.01, delay: 0.42, pan: 0.25, reverb: 0.56 });
      synthFM({ carrier: 1567.98, ratio: 2.0, modIndex: 1.0, modDecay: 0.2, dur: 0.85, vol: 0.07, attack: 0.01, delay: 0.48, pan: -0.25, reverb: 0.56 });
    },

    // 24. Cinematic Defeat Brass Descent
    lose() {
      ensureAudio();
      [293.66, 277.18, 261.63, 220.0].forEach((f, i) => {
        const d = i * 0.27;
        const dur = i === 3 ? 0.95 : 0.38;
        synthTone({ freq: f, endFreq: f * 0.95, type: "sawtooth", dur, vol: 0.09, attack: 0.04, delay: d, filterFreq: 760, filterEnd: 240, filterType: "lowpass", drive: 2.0, detune: -6, pan: -0.25, reverb: 0.48 });
        synthTone({ freq: f * 0.5, endFreq: f * 0.475, type: "triangle", dur, vol: 0.11, attack: 0.05, delay: d, filterFreq: 420, pan: 0.25, reverb: 0.45 });
      });
    },

    // 25. Creme (小奶油) Yone E+R Phase 1: Soul Unbound & Fate Sealed Blade Draw
    cremeCast(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Violin harmonic eerie draw -> steel blade unsheathe
      synthFM({ carrier: 1318.5, carrierEnd: 2093.0, ratio: 2.42, modIndex: 3.2, modDecay: 0.22, dur: 0.36, vol: 0.11, attack: 0.02, filterFreq: 5200, pan, reverb: 0.46 });
      // Dark spiritual wind suction
      synthNoise({ color: "pink", dur: 0.36, vol: 0.15, attack: 0.06, filterFreq: 420, filterEnd: 3400, filterType: "bandpass", q: 1.8, pan, reverb: 0.42 });
      // Deep spirit-realm sub swell
      synthTone({ freq: 68, endFreq: 118, type: "sawtooth", dur: 0.36, vol: 0.13, attack: 0.08, filterFreq: 220, filterEnd: 680, filterType: "lowpass", drive: 3.0, pan, reverb: 0.32 });
    },

    // 26. Creme (小奶油) Yone R Phase 2: Twin-Blade Lightning Blink-Slash Across the Lane!
    cremeSlash() {
      ensureAudio();
      // Left-to-right stereo sweeping dual-blade tear!
      synthFM({ carrier: 1860, carrierEnd: 520, ratio: 2.76, modIndex: 4.6, modDecay: 0.14, dur: 0.28, vol: 0.135, attack: 0.002, pan: -0.45, reverb: 0.48 });
      synthFM({ carrier: 1240, carrierEnd: 380, ratio: 2.15, modIndex: 3.8, modDecay: 0.16, dur: 0.32, vol: 0.125, attack: 0.004, delay: 0.045, pan: 0.45, reverb: 0.50 });
      // Razor crimson wind rip
      synthNoise({ color: "pink", dur: 0.26, vol: 0.22, attack: 0.003, filterFreq: 4800, filterEnd: 780, filterType: "bandpass", q: 1.5, pan: 0.15, reverb: 0.38 });
      // Heavy anime dash sub-impact
      synthSubDrop(145, 32, 0.30, 0.28, 0, 5.5, 0);
    },

    // 27. Creme (小奶油) Yone E Snapback + Azakana Execution Mark Detonation!
    cremeDetonate(x = null) {
      ensureAudio();
      const pan = worldPan(x);
      // Crisp spirit snapback whip
      synthNoise({ color: "pink", dur: 0.12, vol: 0.14, attack: 0.003, filterFreq: 3200, filterEnd: 880, filterType: "bandpass", q: 1.6, pan, reverb: 0.35 });
      // Colossal execution sub-detonation
      synthSubDrop(122, 24, 0.52, 0.34, 0.02, 7.0, 0);
      // Shattering crimson-gold Azakana seal chime chord (stereo!)
      [587.33, 880.0, 1174.66, 1760.0].forEach((f, i) => {
        synthFM({
          carrier: f,
          carrierEnd: f * 0.94,
          ratio: 2.756,
          modIndex: 4.0,
          modDecay: 0.18,
          dur: 0.54,
          vol: 0.088 - i * 0.01,
          attack: 0.002,
          delay: 0.02 + i * 0.015,
          pan: (i - 1.5) * 0.34,
          reverb: 0.56
        });
      });
      // Crimson glass-shatter crackle tail
      synthNoise({ color: "white", dur: 0.24, vol: 0.12, attack: 0.002, delay: 0.02, filterFreq: 5200, filterEnd: 1400, filterType: "highpass", reverb: 0.45 });
    }
  };

  // Hextech HUD Hitboxes
  function getSeedSlotRect(slotIndex) {
    return { x: 138 + slotIndex * 83, y: 17, w: 76, h: 98 };
  }
  const UI_SHOVEL = { x: 576, y: 18, w: 78, h: 82 };
  const UI_MENU_BTN = { x: 1228, y: 14, w: 128, h: 42 };
  const TROPHY_WELL_CENTER = { x: 76, y: 54 };

  let state = {
    levelId: "1-5", // Default to new Level 1-5 selected!
    phase: "title", // title | intro | readyset | playing | paused | won | lost
    introIdx: 0,
    readyTimer: 0,
    readyStep: 0,
    time: 0,
    trophies: 175,
    selectedTool: null, // 'uzi' | 'bin' | 'knight' | 'jkl' | 'creme' | 'shovel' | null
    cardTipHero: null,
    cardTipTimer: 0,
    cardCooldowns: { uzi: 0, bin: 0, knight: 0, jkl: 0, creme: 0 },
    skyDropTimer: 3.5,
    hoverCell: null,
    mouseX: 0,
    mouseY: 0,
    shakeTime: 0,
    shakeMag: 0,

    plants: [],
    zombies: [],
    projectiles: [],
    punchWaves: [],   // Visual boxing fist shockwaves for Bin!
    cremeSkills: [],  // Yone E+R Spirit Unbound + Fate Sealed active sequences for Creme!
    fallingTrophies: [],
    mowers: [],
    eClawEffects: [],
    gibLimbs: [],
    particles: [],
    victoryCup: null,

    waveElapsed: 0,
    spawnedIndex: 0,
    firstZombieSpawned: false,
    hugeWaveBannerTimer: 0
  };

  function currentLevel() {
    return LEVELS[state.levelId] || LEVELS["1-2"];
  }

  // Level Selector Pills on Start Screen
  document.querySelectorAll(".lvl-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      SFX.hexClick();
      const lid = btn.getAttribute("data-level");
      if (LEVELS[lid]) {
        state.levelId = lid;
        document.querySelectorAll(".lvl-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      }
    });
  });

  function syncLevelPills() {
    document.querySelectorAll(".lvl-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-level") === state.levelId);
    });
  }

  function triggerDaveWobble() {
    daveActor.classList.remove("animate-once");
    void daveActor.offsetWidth;
    daveActor.classList.add("animate-once");
    SFX.daveTalk();
  }

  function initLevelState() {
    const lvl = currentLevel();
    state.time = 0;
    state.trophies = lvl.startTrophies;
    state.selectedTool = null;
    state.cardCooldowns = { uzi: 0, bin: 0, knight: 0, jkl: 0, creme: 0 };
    state.skyDropTimer = 3.2;
    state.shakeTime = 0;
    state.plants = [];
    state.zombies = [];
    state.projectiles = [];
    state.punchWaves = [];
    state.cremeSkills = [];
    state.fallingTrophies = [];
    state.eClawEffects = [];
    state.gibLimbs = [];
    state.particles = [];
    state.victoryCup = null;
    state.waveElapsed = 0;
    state.spawnedIndex = 0;
    state.firstZombieSpawned = false;
    state.hugeWaveBannerTimer = 0;

    state.mowers = lvl.activeRows.map((row) => {
      const cell0 = getCellRect(row, 0);
      return {
        row,
        x: cell0.x - 32,
        footY: cell0.footY + 3,
        state: "idle",
        vx: 0,
        animTime: 0,
        smokeTimer: Math.random() * 0.4
      };
    });
  }

  function startIntro() {
    SFX.hexClick();
    stopTitleVideo();
    const lvl = currentLevel();
    startOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    menuOverlay.classList.remove("active");
    initLevelState();
    playBgm(true);
    state.phase = "intro";
    state.introIdx = 0;
    dialogStageTag.textContent = `STAGE ${lvl.id}`;
    daveLayer.classList.remove("hidden");
    daveText.textContent = lvl.daveLines[0];
    triggerDaveWobble();
  }

  function beginReadySetPlant() {
    daveLayer.classList.add("hidden");
    playBgm(false);
    state.phase = "readyset";
    state.readyTimer = 0;
    state.readyStep = 0;
    SFX.readyTick(false);
  }

  function returnToTitle() {
    SFX.hexClick();
    pauseBgm();
    menuOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    daveLayer.classList.add("hidden");
    syncLevelPills();
    state.phase = "title";
    startOverlay.classList.add("active");
    startTitleVideo();
  }
  startTitleVideo();

  // ==================== 电竞全图鉴数据库（特邀史官 · 姿态 Zz1tai 深度解说） ====================
  const ALMANAC_DATA = {
    heroes: [
      {
        id: "knight",
        name: "knight（黄金左手）",
        sub: "100 奖杯 · 隐身暴击",
        stage: "STAGE 1-1 解锁",
        role: "远程爆发 / 暗影刺客",
        imgKey: "knight_card",
        stats: ["经费：100 奖杯", "冷却：5.0 秒", "生命：300", "攻速：1.45 秒/次", "伤害：20 / 破隐 100(5倍)"],
        mechanics: [
          "【胎藏遍野（普攻）】每 1.45 秒发射 1 枚幽绿灵体婴儿，造成 20 点伤害（等效 1 颗原版豌豆）。",
          "【大赛隐身】每发射满 3 次普攻后自动释放烟雾进入 100% 完全透明隐身状态，隐身期间免疫姜丝啃咬，也无法被 TheShy 铁男的 E 技能选中拉取。",
          "【破隐五倍手里剑】隐身后的下一次出手会显形为阿卡丽暗影忍者形态，甩出强化手里剑造成 5 倍普攻伤害（100 点）并回归常态循环。"
        ],
        quotes: [
          "“我是真的很想赢，拿冠军的感觉真的太爽了。”",
          "“这把打团我先隐个身，等对面交完关键技能再一刀收割！”"
        ],
        career: "卓定（ID: knight），LPL 顶级国产中单代表，因左手握鼠的独特习惯被誉为“黄金左手”。早年以惊人操作登顶韩服第一，职业生涯先后效力 SN、TES、JDG、BLG，多次斩获 LPL 联赛冠军与 2023 年 MSI 季中冠军赛冠军及 FMVP，以深厚的英雄池与极致团战拉扯闻名赛场。",
        zz1taiLine: "兄弟们看好了啊！左手这英雄一到关键团直接进雾里玩失踪，对面铁男 E 技能都钩不到空气，等他阿卡丽显形那发 5 倍伤害 100 血手里剑甩下来，对面姜丝当场就得回泉水看黑白电视！"
      },
      {
        id: "uzi",
        name: "Uzi（简自豪 · 狂小狗）",
        sub: "50 奖杯 · 经济核心",
        stage: "STAGE 1-2 解锁",
        role: "经济核心 / 奖杯生产",
        imgKey: "uzi_card",
        stats: ["经费：50 奖杯", "冷却：5.0 秒", "生命：300", "产出：+25 奖杯 / 15.4 秒", "产杯量：再 +25%"],
        mechanics: [
          "【世界赛奖杯经济】种下约 4.2~5.4 秒产出首座召唤师奖杯，此后每 15.4 秒稳定产出 1 座 +25 经费的世界赛奖杯（单位时间产杯量再次提升 25%）。",
          "【捧杯欢呼预告】距离出杯还剩 2.6 秒时，Uzi 会触发双层骨骼专属动作：先深蹲蓄力聚起金光，随后连续三次狂喜蹦跳高举奖杯，最后从奖杯顶端爆金弹出新奖杯！",
          "【前排保护建议】本身无攻击能力且血量为标准 300，建议部署在后排并配合钢背兽 Bin 保护。"
        ],
        quotes: [
          "“我们是冠军！！”（2018 MSI 巴黎夺冠高举奖杯）",
          "“再给我两件套，这波团我一个人把对面全点了！”"
        ],
        career: "简自豪（ID: Uzi），英雄联盟名人堂成员、LPL 006 号传奇 ADC。2013 与 2014 年连续两年率队杀入全球总决赛决赛，以极致走A薇恩名场面封神；2018 年率领 RNG 斩获 LPL 春夏双冠、MSI 季中冠军赛冠军及雅加达亚运会表演赛金牌，是无数玩家心中的 LPL 青春图腾。",
        zz1taiLine: "哎哟喂！狗哥这产杯效率加了 25% 之后简直跟当年下路吃三路线一样离谱！你看他每次要出奖杯前那三连蹦跳举杯的架势，隔着五条草坪都能感受到巴黎那晚的含金量！"
      },
      {
        id: "bin",
        name: "钢背兽 Bin（陈泽彬）",
        sub: "100 奖杯 · 双形态前排",
        stage: "STAGE 1-3 解锁",
        role: "点击切形态 / 坦克 & 近战",
        imgKey: "bin_card",
        stats: ["经费：100 奖杯", "冷却：15.0 秒（3倍）", "基础血量：300", "钢背减伤：92%（坚果级）", "健身减伤：66.7%（3倍防）"],
        mechanics: [
          "【左键点击随时转身切形态】不手持卡牌/铲子时，鼠标左键直接点击场上的 Bin 即可瞬间 180° 转身切换「钢背形态」与「健身形态」。",
          "【形态一 · 钢背形态（默认）】背对敌军亮出 BIN 战袍，血量上限不变但享有 92% 超高额减伤（等效约 3750 坚果级耐久），受击迸发金属火花与打铁音效，专抗铁男巨锤与塞恩重斧。",
          "【形态二 · 健身形态】转身摆出 BLG 拳击抱架，享有普通植物 3 倍防御（66.7% 减伤，等效 900 耐久）；前方 1 格出现敌人时打出高速「左刺拳(16) → 右直拳(16) → 重摆拳(26)」三连击，打完三拳后抱架缓冲 1.05 秒。"
        ],
        quotes: [
          "“我觉得我就是世界第一上单。”",
          "“敬请期待我的剑姬、青钢影和武器大师，上路这把交给我！”"
        ],
        career: "陈泽彬（ID: Bin），LPL 新生代顶尖国产上单。2020 年随 SN 杀入 S10 全球总决赛决赛并在决赛舞台斩获历史首个总决赛五杀（无双剑姬）；2022 年随 RNG 拿下 MSI 冠军，此后成为 BLG 全华班绝对核心，多次斩获 LPL 冠军，以极致对线压制力与“钢背”自信气质著称。",
        zz1taiLine: "我跟你们讲，Bin 哥这角色玩的就是一个博弈！对面塞恩大斧头举起来的时候赶紧点他切回钢背听打铁声，等铁男 E 技能交完直接转身健身三连拳教他做人，这上单单杀味太冲了！"
      },
      {
        id: "jkl",
        name: "哥哥 JackeyLove（喻文波）",
        sub: "300 奖杯 · 三路音符魅惑",
        stage: "STAGE 1-4 解锁",
        role: "三路齐发 / 概率魅惑核心",
        imgKey: "jkl_card",
        stats: ["经费：300 奖杯", "冷却：10.0 秒", "生命：300", "单发伤害：15（-25%）", "攻速：0.48 秒（3倍）", "魅惑率：每次命中 0.5%"],
        mechanics: [
          "【上中下三路同时进攻】独立侦测自身所在行及上、下相邻共 3 路前方敌军（放置悬停时高亮三路范围）；只要两路或三路同时来怪，即同步向多路齐发丝滑贝塞尔弧线音符！",
          "【3 倍攻速与五线谱流光】攻速高达普通选手的 3 倍（每 0.48 秒开唱一拍，单发 15 伤害），每枚音符附带丰川祥子风格钴蓝五线谱丝带与十字真音斩受击爆闪。",
          "【0.5% 概率「魅惑」策反】每次音符命中敌方僵尸时有 0.5% 概率触发魅惑，直接将其策反投靠植物阵营，转身向右反杀其他姜丝（连铁男与塞恩都能被唱到叛变！）。"
        ],
        quotes: [
          "“接 Q 辣舞？那叫卖破绽开团，懂不懂什么叫顶级 AD 的胆识啊！”",
          "“别急，等我把《Uptown Funk》唱完，对面直接自己内讧！”"
        ],
        career: "喻文波（ID: JackeyLove），LPL 首位出道即巅峰的冠军 ADC。2018 年以 17 岁之龄随 iG 夺得 LPL 历史首座 S 赛全球总决赛冠军，S8 八强赛对阵 KT 的卡莎“赌上职业生涯的闪现”名垂青史；随后加盟 TES 斩获 MSC 季中杯与多次 LPL 冠军，以大心脏与超高话题度被称为“哥哥”。",
        zz1taiLine: "哇这波哥哥拿麦站在中路一开唱，上中下三路同时飙五线谱，简直比咱们主页《Uptown Funk》还上头！别看魅惑只有 0.5%，架不住他一秒唱两轮还三路齐发，欧皇附体的时候照样能把对面塞恩唱到反水帮咱们推塔！"
      },
      {
        id: "creme",
        name: "小奶油 Creme（林坚）",
        sub: "225 奖杯 · 永恩 E+R 主动清路",
        stage: "STAGE 1-5 解锁",
        role: "主动大招 / 整路秒杀斩杀",
        imgKey: "creme_card",
        stats: ["经费：225 奖杯", "卡牌冷却：15.0 秒", "生命：300（标准）", "普攻：无（纯主动技能）", "技能冷却：15.0 秒", "伤害：1800 斩杀线"],
        mechanics: [
          "【无普攻 · 点击主动释放 E+R】小奶油平时不进行普通攻击；当脚下黑红永恩灵印就绪闪烁时，鼠标左键直接点击场上的小奶油，即可手动发动「破障之锋 E × 封尘绝念斩 R」组合技！",
          "【永恩 E+R 灵体斩杀演出】原地锚定黑红灵体虚影，拉出双股缠绕黑红灵链并沿整条战线瞬闪双刃斩穿，为沿途所有敌军打上猩红亚扎卡纳处决印记；灵体归位瞬间所有印记同时爆裂！",
          "【1800 点斩杀秒杀机制】印记引爆时对整路敌军造成高达 1800 点终结伤害——普通姜丝、旗手、铁男与一阶段塞恩全部瞬间清场，但面对未来血量突破 1800 的超厚终极 BOSS 时将保留残血不会被无条件秒杀。",
          "【15 秒快节奏战术冷却】每次释放后进入 15 秒充能冷却（脚下金红圆环实时显示充能进度），且本体血量仅为普通植物 300，务必保护好这门关键清场核武！"
        ],
        quotes: [
          "“中路英雄海？阿卡丽、塞拉斯、永恩，拿上来直接冲就完了！”",
          "“别急着交小车，等他们塞恩铁男站成一排，看我一个 E+R 全收！”"
        ],
        career: "林坚（ID: Creme），LPL 新生代极具进攻天赋的国产中单，因打法凶悍操作华丽被粉丝亲切称为“小奶油”。早年效力 OMG 以一手天秀阿卡丽、塞拉斯斩获五杀惊艳联赛，加盟 TES 后迅速成长为队伍中路大腿，擅长永恩、小炮等极致操作型英雄，关键局屡次凭借果断进场改写团战走势。",
        zz1taiLine: "兄弟们这小奶油也太帅了吧！平时提着小提琴站草坪上深藏不露，等你点他那一下直接黑红灵链一扯，永恩 E+R 封尘绝念斩一刀贯穿整条草坪，归位瞬间满屏猩红印记啪地全炸开！15 秒一发冷却拉满节奏，清双塞恩那叫一个解压！"
      }
    ],
    zombies: [
      {
        id: "normal",
        name: "普通姜丝",
        sub: "200 HP · 基础先锋",
        stage: "STAGE 1-1 登场",
        role: "常规步兵",
        imgKey: "zombie_head",
        stats: ["生命：200（10 发普攻）", "啃咬：30 / 0.56 秒", "移速：标准", "特效：半血断臂 / 阵亡掉头"],
        mechanics: [
          "【60 帧原版骨骼步态】12 关节正向运动学实时解算，脚底步幅与移速防滑耦合，还原原版一瘸一拐的经典节奏。",
          "【物理受击反馈】血量跌破 50% 时左臂物理脱落弹地；血量归零时头部弹出弹跳，无头躯干踉跄半秒倒地。"
        ],
        quotes: [
          "“前面的奖杯别跑，晒哥马上就到！”"
        ],
        career: "活跃于各大电竞评论区与弹幕海洋的神秘先锋军团，单兵作战能力平平，但成群结队涌上五路草坪时依然能给后排制造巨大防线压力。",
        zz1taiLine: "这就是最经典的先锋小兵了，单个看着挺好欺负，结果到了五路后期一大波压过来，没放 Bin 哥和哥哥清场的话照样把你草坪啃得干干净净！"
      },
      {
        id: "flag",
        name: "IG 旗手姜丝",
        sub: "220 HP · 大波领军",
        stage: "STAGE 1-1 登场",
        role: "大波冲锋旗手",
        imgKey: "ig_part_flag_arm",
        stats: ["生命：220", "啃咬：30 / 0.56 秒", "移速：较快（1.3x）", "出场：最终大波领头"],
        mechanics: [
          "【大波冲锋信号】每当屏幕中央响起警报“一大波姜丝即将来袭”时，由他高举 IG 经典白旗领头冲锋。",
          "【五彩光效左手】移速显著快于普通姜丝，需要优先集火拦截，防止他率先撞破前排防线。"
        ],
        quotes: [
          "“仁川的旗帜已经插到前院了，全体姜丝给我冲锋！”"
        ],
        career: "致敬 2018 年仁川捧杯夜漫天飘扬的黑白队旗，如今化作最终决战波次的冲锋号角，只要白旗出现在马路尽头，就意味着整关最猛烈的总攻正式打响。",
        zz1taiLine: "看到这面 IG 白旗摇起来兄弟们就得打起十二分精神了！这哥们跑得比普通姜丝快一截，后面紧跟着的全是铁男和塞恩大哥！"
      },
      {
        id: "morde",
        name: "TheShy（铁男 · 莫德凯撒）",
        sub: "600 HP · E 技能无伤拉人",
        stage: "STAGE 1-2 登场",
        role: "精英重装 / 位移克星",
        imgKey: "mk_helmet_head",
        stats: ["生命：600（普通 3 倍）", "武器伤害：60 / 锤（2 倍）", "E 技能：无伤强拉（CD 8.5s）", "拉取范围：同排前方 420px"],
        mechanics: [
          "【E 技能 · 断魂一扼（无伤位移）】发现同排较远处的可见选手时，播放原版鬼爪音效并在地面伸出幽冥巨爪，将目标无伤强制拖拽到自己面前的空格上（对隐身中的 knight 无效！）。",
          "【夜陨巨锤猛砸】贴近选手后双手高举巨锤砸落地面，每次攻击造成 60 点伤害（普通姜丝的 2 倍）并伴随震屏冲击波。",
          "【克制技巧】用钢背形态的 Bin 顶在最前排挡住铁男，或利用 knight 的隐身规避鬼爪拉取。"
        ],
        quotes: [
          "“喜欢发育吗？过来跟我单挑！”",
          "“对线嘛，就是要一直压制，拉过来打一套很正常。”"
        ],
        career: "姜承録（ID: TheShy），S8 全球总决赛冠军上单，LPL 史上最具压迫感与观赏性的上单巨星之一。“天神下凡”剑魔一砍四震撼世界，此后无论铁男、杰斯还是长手上单，都以极致进攻美学在 LPL 留下无数名场面。",
        zz1taiLine: "最折磨后排的来了！你辛辛苦苦在后排种的 Uzi 和哥哥，铁男一抬手一个 E 直接无伤拽到脸前举大锤一顿砸！记住一定要拿钢背 Bin 站最前面替后排挡爪子！"
      },
      {
        id: "sion",
        name: "TheShy（塞恩 · 亡灵战神）",
        sub: "1000+200 HP · 1秒浴血复活",
        stage: "STAGE 1-4 登场",
        role: "终极重装 BOSS / 二阶段狂暴",
        imgKey: "sn_head_gib",
        stats: ["一阶段：1000 HP（5倍）", "一阶段：1/3 攻速 · 80% 移速", "复活演出：1.0 秒（期间无敌）", "二阶段：200 HP · 4倍移速 · 2倍攻速"],
        mechanics: [
          "【一阶段 · 重装战神】拥有恐怖的 1000 点血量（普通姜丝 5 倍），以 80% 移速沉稳推进，挥舞骷髅巨斧缓慢重劈（攻速为普通姜丝 1/3，每 1.68 秒一记 60 伤地裂重斧）。",
          "【被动 · 死亡荣耀（1 秒急速复活）】一阶段血量归零后不会直接死亡，而是触发 1.0 秒猩红熔炉法阵复活演出（期间无敌）。",
          "【二阶段 · 猩红狂暴】复活后甩掉巨斧，拥有与普通姜丝相同的 200 HP，徒手重拳攻速暴涨至普通姜丝的 2 倍，移速更飙升至恐怖的 4 倍极速狂冲！必须留足火力或靠钢背 Bin 顶住这波泥头车反扑！"
        ],
        quotes: [
          "“死一次而已，看我起尸四倍极速把你们全送走！”",
          "“大不了就是一换一，亡灵战神绝不回头！”"
        ],
        career: "TheShy 职业生涯中极具节目效果的招牌重装英雄之一——送死流塞恩拆塔与正面泥头车开团名场面频出，哪怕血条见底也要凭被动“死亡荣耀”起身狂追半张地图，将“永不后退的进攻哲学”演绎到极致。",
        zz1taiLine: "第四关终极 BOSS 来了兄弟们！一阶段 1000 血肉得像堵墙，好不容易打死了，人家 1 秒直接猩红起尸，200 血带着 4 倍泥头车移速和双倍攻速冲过来疯狂王八拳！要是能让哥哥 0.5% 魅惑把这尊大佛策反了，那画面我都不敢想！"
      }
    ]
  };

  const almanacOverlay = document.getElementById("almanac-overlay");
  const almanacRoster = document.getElementById("almanac-roster");
  const zz1taiImg = document.getElementById("zz1tai-img");
  const zz1taiAvatarWrap = document.getElementById("zz1tai-avatar-wrap");
  const zz1taiText = document.getElementById("zz1tai-text");
  if (zz1taiImg && ASSETS.zz1tai) zz1taiImg.src = ASSETS.zz1tai;

  let almanacTab = "heroes";
  let almanacSelectedId = "knight";

  function renderAlmanacDetail(item) {
    if (!item) return;
    const portEl = document.getElementById("alm-portrait");
    if (portEl && ASSETS[item.imgKey]) portEl.src = ASSETS[item.imgKey];
    document.getElementById("alm-stage-badge").textContent = item.stage;
    document.getElementById("alm-role-badge").textContent = item.role;
    document.getElementById("alm-name").textContent = item.name;

    const statsEl = document.getElementById("alm-stats");
    statsEl.innerHTML = item.stats.map((s) => `<span class="stat-chip">${s}</span>`).join("");

    const mechEl = document.getElementById("alm-mechanics");
    mechEl.innerHTML = item.mechanics.map((m) => `<li>${m}</li>`).join("");

    const quotesEl = document.getElementById("alm-quotes");
    quotesEl.innerHTML = item.quotes.map((q) => `<div class="quote-item">${q}</div>`).join("");

    document.getElementById("alm-career").textContent = item.career;

    if (zz1taiText) zz1taiText.textContent = item.zz1taiLine;
    if (zz1taiAvatarWrap) {
      zz1taiAvatarWrap.classList.remove("pop");
      void zz1taiAvatarWrap.offsetWidth;
      zz1taiAvatarWrap.classList.add("pop");
    }
  }

  function renderAlmanacRoster() {
    const list = ALMANAC_DATA[almanacTab] || [];
    if (!list.some((x) => x.id === almanacSelectedId) && list.length > 0) {
      almanacSelectedId = list[0].id;
    }
    almanacRoster.innerHTML = "";
    list.forEach((item) => {
      const btn = document.createElement("button");
      btn.className = "roster-card" + (item.id === almanacSelectedId ? " active" : "");
      btn.innerHTML = `
        <img src="${ASSETS[item.imgKey] || ""}" alt="${item.name}" />
        <span class="roster-card-name">${item.name.split("（")[0]}</span>
        <span class="roster-card-sub">${item.sub}</span>
      `;
      btn.addEventListener("click", () => {
        SFX.hexClick();
        almanacSelectedId = item.id;
        renderAlmanacRoster();
        renderAlmanacDetail(item);
      });
      almanacRoster.appendChild(btn);
    });
    const cur = list.find((x) => x.id === almanacSelectedId) || list[0];
    renderAlmanacDetail(cur);
  }

  const btnOpenAlmanac = document.getElementById("btn-open-almanac");
  const btnCloseAlmanac = document.getElementById("btn-close-almanac");
  if (btnOpenAlmanac && almanacOverlay) {
    btnOpenAlmanac.addEventListener("click", () => {
      SFX.hexClick();
      renderAlmanacRoster();
      almanacOverlay.classList.add("active");
    });
  }
  if (btnCloseAlmanac && almanacOverlay) {
    btnCloseAlmanac.addEventListener("click", () => {
      SFX.hexClick();
      almanacOverlay.classList.remove("active");
    });
  }
  document.querySelectorAll(".almanac-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      SFX.hexClick();
      almanacTab = tabBtn.getAttribute("data-tab") || "heroes";
      document.querySelectorAll(".almanac-tab").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      renderAlmanacRoster();
    });
  });

  daveLayer.addEventListener("click", () => {
    if (state.phase !== "intro") return;
    const lines = currentLevel().daveLines;
    state.introIdx++;
    if (state.introIdx < lines.length) {
      daveText.textContent = lines[state.introIdx];
      triggerDaveWobble();
    } else {
      SFX.daveTalk();
      beginReadySetPlant();
    }
  });

  // ==================== 页面海克斯混音器 & 暂停菜单音量条绑定 ====================
  const hudAudioWidget = document.getElementById("hud-audio-widget");
  const btnQuickMute = document.getElementById("btn-quick-mute");
  const btnAudioExpand = document.getElementById("btn-audio-expand");
  const btnMuteAllText = document.getElementById("btn-mute-all-text");
  const hudVolReadout = document.getElementById("hud-vol-readout");

  const sliderBgmHud = document.getElementById("slider-bgm-hud");
  const sliderSfxHud = document.getElementById("slider-sfx-hud");
  const sliderBgmPause = document.getElementById("slider-bgm-pause");
  const sliderSfxPause = document.getElementById("slider-sfx-pause");

  const valBgmHud = document.getElementById("val-bgm-hud");
  const valSfxHud = document.getElementById("val-sfx-hud");
  const valBgmPause = document.getElementById("val-bgm-pause");
  const valSfxPause = document.getElementById("val-sfx-pause");

  const btnBgmMute = document.getElementById("btn-bgm-mute");
  const btnSfxMute = document.getElementById("btn-sfx-mute");
  const btnBgmMutePause = document.getElementById("btn-bgm-mute-pause");
  const btnSfxMutePause = document.getElementById("btn-sfx-mute-pause");

  function syncAudioUI() {
    const bgmIsOff = audioCfg.allMuted || audioCfg.bgmMuted || audioCfg.bgmVol <= 0;
    const sfxIsOff = audioCfg.allMuted || audioCfg.sfxMuted || audioCfg.sfxVol <= 0;
    const totallySilent = bgmIsOff && sfxIsOff;

    const dispBgm = bgmIsOff ? 0 : audioCfg.bgmVol;
    const dispSfx = sfxIsOff ? 0 : audioCfg.sfxVol;

    [sliderBgmHud, sliderBgmPause].forEach((el) => {
      if (!el) return;
      el.value = String(audioCfg.bgmVol);
      el.style.setProperty("--fill", `${dispBgm}%`);
    });
    [sliderSfxHud, sliderSfxPause].forEach((el) => {
      if (!el) return;
      el.value = String(audioCfg.sfxVol);
      el.style.setProperty("--fill", `${dispSfx}%`);
    });

    [valBgmHud, valBgmPause].forEach((el) => {
      if (!el) return;
      el.textContent = bgmIsOff ? "静音" : `${audioCfg.bgmVol}%`;
      el.classList.toggle("muted", bgmIsOff);
    });
    [valSfxHud, valSfxPause].forEach((el) => {
      if (!el) return;
      el.textContent = sfxIsOff ? "静音" : `${audioCfg.sfxVol}%`;
      el.classList.toggle("muted", sfxIsOff);
    });

    [btnBgmMute, btnBgmMutePause].forEach((el) => {
      if (el) el.classList.toggle("channel-muted", bgmIsOff);
    });
    [btnSfxMute, btnSfxMutePause].forEach((el) => {
      if (el) el.classList.toggle("channel-muted", sfxIsOff);
    });

    if (hudAudioWidget) {
      hudAudioWidget.classList.toggle("is-muted", totallySilent);
      const avgVol = Math.round((dispBgm + dispSfx) * 0.5);
      hudAudioWidget.classList.toggle("low-vol", !totallySilent && avgVol < 45);
      if (hudVolReadout) {
        hudVolReadout.textContent = totallySilent ? "静音" : `${avgVol}%`;
      }
    }
    if (btnMuteAllText) {
      btnMuteAllText.textContent = totallySilent ? "恢复声音" : "全部静音";
      btnMuteAllText.classList.toggle("active", totallySilent);
    }
  }

  function toggleAllMute() {
    ensureAudio();
    const currentlySilent =
      audioCfg.allMuted ||
      ((audioCfg.bgmMuted || audioCfg.bgmVol <= 0) && (audioCfg.sfxMuted || audioCfg.sfxVol <= 0));
    if (currentlySilent) {
      audioCfg.allMuted = false;
      if (audioCfg.bgmMuted && audioCfg.sfxMuted) {
        audioCfg.bgmMuted = false;
        audioCfg.sfxMuted = false;
      }
      if (audioCfg.bgmVol <= 0 && audioCfg.sfxVol <= 0) {
        audioCfg.bgmVol = 65;
        audioCfg.sfxVol = 80;
      }
    } else {
      audioCfg.allMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    if (!audioCfg.allMuted) SFX.hexClick();
  }

  function handleBgmSliderInput(rawVal) {
    ensureAudio();
    audioCfg.bgmVol = Math.max(0, Math.min(100, Number(rawVal) || 0));
    if (audioCfg.bgmVol > 0) {
      audioCfg.bgmMuted = false;
      audioCfg.allMuted = false;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
  }

  function handleSfxSliderInput(rawVal) {
    ensureAudio();
    audioCfg.sfxVol = Math.max(0, Math.min(100, Number(rawVal) || 0));
    if (audioCfg.sfxVol > 0) {
      audioCfg.sfxMuted = false;
      audioCfg.allMuted = false;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
  }

  function toggleBgmChannelMute() {
    ensureAudio();
    if (audioCfg.allMuted) {
      audioCfg.allMuted = false;
      audioCfg.bgmMuted = false;
      if (audioCfg.bgmVol <= 0) audioCfg.bgmVol = 65;
    } else if (audioCfg.bgmMuted || audioCfg.bgmVol <= 0) {
      audioCfg.bgmMuted = false;
      if (audioCfg.bgmVol <= 0) audioCfg.bgmVol = 65;
    } else {
      audioCfg.bgmMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    SFX.hexClick();
  }

  function toggleSfxChannelMute() {
    ensureAudio();
    if (audioCfg.allMuted) {
      audioCfg.allMuted = false;
      audioCfg.sfxMuted = false;
      if (audioCfg.sfxVol <= 0) audioCfg.sfxVol = 80;
    } else if (audioCfg.sfxMuted || audioCfg.sfxVol <= 0) {
      audioCfg.sfxMuted = false;
      if (audioCfg.sfxVol <= 0) audioCfg.sfxVol = 80;
    } else {
      audioCfg.sfxMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    if (!audioCfg.sfxMuted) SFX.hexClick();
  }

  if (hudAudioWidget) {
    let audioPinned = false;
    let hoverCloseTimer = null;

    ["mousedown", "click", "dblclick"].forEach((evName) => {
      hudAudioWidget.addEventListener(evName, (e) => e.stopPropagation());
    });

    hudAudioWidget.addEventListener("mouseenter", () => {
      if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
      hudAudioWidget.classList.add("open");
    });

    hudAudioWidget.addEventListener("mouseleave", () => {
      if (audioPinned) return;
      hoverCloseTimer = setTimeout(() => {
        if (!audioPinned) hudAudioWidget.classList.remove("open");
      }, 240);
    });

    if (btnAudioExpand) {
      btnAudioExpand.addEventListener("click", () => {
        SFX.hexClick();
        const isOpen = hudAudioWidget.classList.contains("open");
        if (isOpen && audioPinned) {
          audioPinned = false;
          hudAudioWidget.classList.remove("open");
        } else {
          audioPinned = true;
          hudAudioWidget.classList.add("open");
        }
      });
    }

    document.addEventListener("mousedown", (e) => {
      if (hudAudioWidget && !hudAudioWidget.contains(e.target)) {
        audioPinned = false;
        hudAudioWidget.classList.remove("open");
      }
    });

    // 鼠标滚轮悬停快速调节音量（悬停在具体滑块行时单调该通道，悬停在顶部按钮时同步微调）
    hudAudioWidget.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const step = e.deltaY < 0 ? 5 : -5;
        if (sliderBgmHud && (e.target === sliderBgmHud || (btnBgmMute && btnBgmMute.parentElement.parentElement.contains(e.target)))) {
          handleBgmSliderInput(audioCfg.bgmVol + step);
        } else if (sliderSfxHud && (e.target === sliderSfxHud || (btnSfxMute && btnSfxMute.parentElement.parentElement.contains(e.target)))) {
          handleSfxSliderInput(audioCfg.sfxVol + step);
        } else {
          audioCfg.allMuted = false;
          handleBgmSliderInput(audioCfg.bgmVol + step);
          handleSfxSliderInput(audioCfg.sfxVol + step);
        }
      },
      { passive: false }
    );
  }

  if (btnQuickMute) btnQuickMute.addEventListener("click", toggleAllMute);
  if (btnMuteAllText) btnMuteAllText.addEventListener("click", toggleAllMute);
  if (btnBgmMute) btnBgmMute.addEventListener("click", toggleBgmChannelMute);
  if (btnBgmMutePause) btnBgmMutePause.addEventListener("click", toggleBgmChannelMute);
  if (btnSfxMute) btnSfxMute.addEventListener("click", toggleSfxChannelMute);
  if (btnSfxMutePause) btnSfxMutePause.addEventListener("click", toggleSfxChannelMute);

  [sliderBgmHud, sliderBgmPause].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => handleBgmSliderInput(el.value));
  });
  [sliderSfxHud, sliderSfxPause].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => handleSfxSliderInput(el.value));
    el.addEventListener("change", () => SFX.hexClick());
  });

  syncAudioUI();

  document.getElementById("btn-start-game").addEventListener("click", startIntro);
  document.getElementById("btn-resume").addEventListener("click", () => {
    SFX.hexClick();
    if (state.phase === "paused") {
      menuOverlay.classList.remove("active");
      state.phase = "playing";
      applyLiveAudioVolumes();
    }
  });
  const btnFs = document.getElementById("btn-fullscreen");
  if (btnFs) {
    btnFs.addEventListener("click", () => {
      SFX.hexClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }
  document.getElementById("btn-restart").addEventListener("click", () => {
    SFX.hexClick();
    menuOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    initLevelState();
    beginReadySetPlant();
  });
  document.getElementById("btn-back-title").addEventListener("click", returnToTitle);
  document.getElementById("btn-end-title").addEventListener("click", returnToTitle);
  document.getElementById("btn-play-again").addEventListener("click", () => {
    SFX.hexClick();
    endOverlay.classList.remove("active");
    initLevelState();
    beginReadySetPlant();
  });
  btnNextLevel.addEventListener("click", () => {
    const nxt = currentLevel().nextId;
    if (nxt && LEVELS[nxt]) {
      state.levelId = nxt;
      syncLevelPills();
      startIntro();
    }
  });

  // Particle & Gib Spawners
  function spawnSmokeCloud(x, y, count = 14, tintColor = null) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      state.particles.push({
        kind: "smoke",
        x: x + (Math.random() * 28 - 14),
        y: y + (Math.random() * 24 - 12),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        r: 14 + Math.random() * 16,
        color: tintColor && i % 2 === 0 ? tintColor : "rgba(225, 234, 238, 0.82)",
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
  }

  function spawnSplat(x, y, color, count = 8, size = 4.5) {
    // Artisan hand-crafted impact: directional tapered sparks + inked hit pop + organic droplets!
    const sparkCount = Math.max(3, Math.round(count * 0.65));
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      const spd = 125 + Math.random() * 195;
      state.particles.push({
        kind: "spark",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        drag: 0.89,
        gravity: 240,
        r: Math.max(2.2, size * 0.62),
        len: 10 + Math.random() * 12,
        color,
        life: 0.19 + Math.random() * 0.11,
        maxLife: 0.30
      });
    }
    for (let i = 0; i < Math.max(2, Math.floor(count * 0.45)); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 95;
      state.particles.push({
        kind: "droplet",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 42,
        gravity: 440,
        r: size * (0.55 + Math.random() * 0.5),
        color,
        life: 0.26 + Math.random() * 0.14,
        maxLife: 0.40
      });
    }
    // Crisp inked comic hit-pop flash at impact origin!
    state.particles.push({
      kind: "hit_pop",
      x,
      y,
      vx: 0,
      vy: 0,
      r: size * 3.1,
      rot: Math.random() * Math.PI,
      color,
      life: 0.14,
      maxLife: 0.14
    });
  }

  function spawnShockwaveRing(x, y, color = "rgba(16, 235, 160, 0.85)") {
    state.particles.push({
      kind: "ring",
      x,
      y,
      vx: 0,
      vy: 0,
      r: 10,
      maxR: 62,
      color,
      life: 0.32,
      maxLife: 0.32
    });
  }

  function spawnGib(imgKey, x, y, groundY, isHead, customScale = 0.6) {
    SFX.limbPop();
    state.gibLimbs.push({
      imgKey,
      x,
      y,
      groundY,
      gibScale: customScale,
      vx: (isHead ? 42 : -30) + (Math.random() * 24 - 12),
      vy: isHead ? -185 : -115,
      rot: 0,
      vrot: (isHead ? 6.2 : -5.2) + (Math.random() * 2 - 1),
      bounces: 0,
      maxBounces: isHead ? 2 : 1,
      life: 1.5,
      maxLife: 1.5
    });
  }

  function spawnSkyTrophy() {
    const rows = currentLevel().activeRows;
    const r = rows[Math.floor(Math.random() * rows.length)];
    const col = 1 + Math.floor(Math.random() * 7);
    const cell = getCellRect(r, col);
    state.fallingTrophies.push({
      x: cell.cx + (Math.random() * 36 - 18),
      y: 120,
      targetY: cell.footY - 10,
      vx: 0,
      vy: 64,
      gravity: 0,
      value: 25,
      collected: false,
      life: 12.0,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Spawn trophy produced by Uzi (launched right from his hoisted Championship Cup!)
  function spawnUziTrophy(plant) {
    SFX.spawnSunCup();
    spawnSplat(plant.x, plant.footY - 96, "#ffd54f", 10, 3.6);
    spawnShockwaveRing(plant.x, plant.footY - 94, "rgba(255, 215, 64, 0.92)");
    const offsetSide = (Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 12);
    state.fallingTrophies.push({
      x: plant.x,
      y: plant.footY - 94,
      targetY: plant.footY + 2,
      vx: offsetSide * 2.1,
      vy: -155,
      gravity: 540,
      value: 25,
      collected: false,
      life: 13.0,
      phase: Math.random() * Math.PI * 2
    });
  }

  function spawnZombie(type, row) {
    const cellEnd = getCellRect(row, COLS - 1);
    const isFlag = type === "flag";
    const isMorde = type === "morde";
    const isSion = type === "sion";
    state.firstZombieSpawned = true;
    const rateJitter = 0.93 + Math.random() * 0.14;

    // Stats: Normal = 200 HP, IG Flag = 220 HP, TheShy Mordekaiser = 600 HP (3x), TheShy Sion = 1000 HP (5x!)
    const hp = isSion ? 1000 : isMorde ? 600 : isFlag ? 220 : 200;

    state.zombies.push({
      type,
      row,
      x: cellEnd.x + cellEnd.w + 145 + Math.random() * 45,
      footY: cellEnd.footY + (Math.random() * 6 - 3),
      hp,
      maxHp: hp,
      // Phase 1 Sion moves at 80% of Normal Zombie speed (1.50 * 0.80 = 1.20)
      cycleRate: (isSion ? 1.20 : isMorde ? 1.48 : isFlag ? 1.62 : 1.50) * rateJitter,
      strideScale: isSion ? 0.59 : isMorde ? 0.63 : isFlag ? 0.47 : 0.37,
      leanBias: (Math.random() - 0.5) * 2.5,
      uPhase: Math.random() * Math.PI * 2,
      walkPhase: 0,
      biteBlend: 0,
      chompPhase: 0,
      biteTimer: isMorde ? 0.38 : 0.25,
      smashCycle: 0,
      smashDealtInCycle: false,
      isBiting: false,

      // TheShy Sion Passive Resurrection ("死亡荣耀": 3.0s revive -> 100 HP (5 hits), 2x speed, 2x atk speed!)
      reviveState: "alive", // 'alive' | 'reviving' | 'revived'
      reviveTimer: 0,
      axeCycle: 0,
      axeDealtInCycle: false,

      // JackeyLove Charm Status (Hypno-shroom conversion -> fights for plant faction!)
      charmed: false,

      // Mordekaiser E Skill ("断魂一扼" Non-Damaging Pull!)
      eCooldown: 0,
      eState: "none", // 'none' | 'windup' | 'pull'
      eTimer: 0,
      eTargetPlant: null,
      ePullStartX: 0,
      ePullDestX: 0,

      hitFlash: 0,
      hitRecoil: 0,
      lostArm: false,
      headless: false,
      headlessTimer: 0,
      knockedOut: false,
      vx: 0,
      vy: 0,
      rot: 0
    });
  }

  function triggerSionMower(mower) {
    if (mower.state !== "idle") return;
    mower.state = "charging";
    mower.vx = 520;
    mower.animTime = 0;
    playBundledAudio("sion_ult", 0.9);
    state.shakeMag = 7;
    state.shakeTime = 0.45;
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function toggleBinStance(p) {
    if (p.kind !== "bin" || p.flipTimer > 0) return;
    const nextStance = p.stance === "armor" ? "boxer" : "armor";
    p.pendingStance = nextStance;
    p.flipTimer = 0.22;
    p.flipTotal = 0.22;
    p.punchStep = 0;
    p.punchAnim = 0;
    p.comboRestTimer = 0.15;
    SFX.stanceSwitch(nextStance === "boxer", p.x);
    spawnShockwaveRing(
      p.x,
      p.footY - 4,
      nextStance === "armor" ? "rgba(255, 213, 79, 0.9)" : "rgba(10, 200, 185, 0.9)"
    );
  }

  // ==================== 小奶油 Creme Active Skill: Yone E+R (破障之锋 × 封尘绝念斩) ====================
  const CREME_EXECUTE_CAP = 1800; // Classic PvZ Cob-Cannon / Cherry Bomb execution cap (one-shots up to 1800 HP; future mega-bosses >1800 HP survive!)

  function triggerCremeER(p) {
    if (!p || p.kind !== "creme" || p.cremeCasting || p.beingPulled) return;
    if (p.cremeCd > 0) {
      SFX.hexClick();
      return;
    }
    const cellEnd = getCellRect(p.row, COLS - 1);
    const laneEndX = Math.max(p.x + 260, cellEnd.x + cellEnd.w + 160);
    p.cremeCasting = true;
    p.cremeCd = p.cremeCdMax || 15.0;

    SFX.cremeCast(p.x);
    spawnShockwaveRing(p.x, p.footY - 6, "rgba(255, 48, 72, 0.92)");

    state.cremeSkills.push({
      plant: p,
      row: p.row,
      originX: p.x,
      footY: p.footY,
      endX: laneEndX,
      spiritX: p.x,
      elapsed: 0,
      // 5 Cinema Phases matching reference Yone E+R video:
      // 0.00 -> 0.36s: E Spirit Anchor + R Dual-Rail Corridor Channel
      // 0.36 -> 0.58s: R Lightning Blink-Dash + Twin-Blade X-Cross Slash + Mark & Stun
      // 0.58 -> 0.96s: Crossed-Blade Spirit Hold + Braided Black-Red Tether Tension
      // 0.96 -> 1.18s: E Supersonic Spirit Snapback Along Tether
      // 1.18 -> 1.62s: Simultaneous Azakana Mark Shatter + 1800 DMG Execution Pillars!
      tDashStart: 0.36,
      tDashEnd: 0.58,
      tSnapStart: 0.96,
      tDetonate: 1.18,
      totalDur: 1.62,
      slashed: false,
      detonated: false,
      markedZombies: [],
      afterimages: [],
      detonatePoints: []
    });
  }

  canvas.addEventListener("mousemove", (e) => {
    const { x, y } = getCanvasPos(e);
    state.mouseX = x;
    state.mouseY = y;
    state.hoverCell = screenToCell(x, y);

    // Interactive pointer cursor when hovering a clickable trophy, planted Bin, or ready Creme
    let pointer = false;
    if (state.phase === "playing") {
      if (
        state.fallingTrophies.some((tr) => !tr.collected && Math.hypot(x - tr.x, y - (tr.y - 24)) < 52)
      ) {
        pointer = true;
      } else if (!state.selectedTool && state.hoverCell) {
        const hp = state.plants.find(
          (p) =>
            p.row === state.hoverCell.row &&
            p.col === state.hoverCell.col &&
            (p.kind === "bin" || (p.kind === "creme" && p.cremeCd <= 0 && !p.cremeCasting))
        );
        if (hp) pointer = true;
      }
    }
    canvas.style.cursor = pointer ? "pointer" : "default";
  });

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    state.selectedTool = null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 2) {
      state.selectedTool = null;
      return;
    }
    ensureAudio();
    const { x, y } = getCanvasPos(e);

    if (inRect(x, y, UI_MENU_BTN) && (state.phase === "playing" || state.phase === "readyset")) {
      SFX.hexClick();
      state.phase = "paused";
      menuOverlay.classList.add("active");
      return;
    }

    if (state.phase !== "playing") return;

    // 1. Victory Trophy pickup
    if (state.victoryCup && !state.victoryCup.claimed) {
      if (Math.hypot(x - state.victoryCup.x, y - (state.victoryCup.y - 28)) < 56) {
        state.victoryCup.claimed = true;
        pauseBgm();
        SFX.win();
        const lvl = currentLevel();
        setTimeout(() => {
          state.phase = "won";
          endModal.classList.remove("defeat");
          endEyebrow.textContent = `VICTORY · STAGE ${lvl.id} CLEAR`;
          endTitle.textContent = `关卡 ${lvl.id} 完成`;
          endDesc.textContent = lvl.nextId === "1-2"
            ? "成功击退姜丝先锋！下一关将开放三路草坪，Uzi 与 TheShy 铁男即将登场！"
            : lvl.nextId === "1-3"
              ? "三路防线大捷！下一关将五路草坪全开，双形态【钢背兽 Bin】即将参战！"
              : lvl.nextId === "1-4"
                ? "五路防线固若金汤！下一关【哥哥 JackeyLove】拿麦登台，迎战会复活的【TheShy 塞恩】！"
                : lvl.nextId === "1-5"
                  ? "歌神唱退塞恩大军！最终关【小奶油 Creme】携永恩 E+R 封尘绝念斩降临前院！"
                  : "五虎全明星完美配合，一记封尘绝念斩横扫千军，成功将全球总决赛奖杯永远留在了家里！";
          if (lvl.nextId) {
            btnNextLevel.classList.remove("hidden");
            btnNextLevel.querySelector(".btn-text").textContent = `前往下一关 (${lvl.nextId})`;
          } else {
            btnNextLevel.classList.add("hidden");
          }
          endOverlay.classList.add("active");
        }, 700);
        return;
      }
    }

    // 2. Collect falling/Uzi-produced Summoner's Cup (generous halo hitbox!)
    for (let i = state.fallingTrophies.length - 1; i >= 0; i--) {
      const tr = state.fallingTrophies[i];
      if (!tr.collected && Math.hypot(x - tr.x, y - (tr.y - 24)) < 54) {
        tr.collected = true;
        SFX.collectTrophy();
        return;
      }
    }

    // 3. Seed Deck Cards (clicking any card also displays its concise mechanic tooltip!)
    const deck = currentLevel().deck;
    for (let s = 0; s < deck.length; s++) {
      const heroId = deck[s];
      const def = HERO_DEFS[heroId];
      const rect = getSeedSlotRect(s);
      if (inRect(x, y, rect)) {
        state.cardTipHero = heroId;
        state.cardTipTimer = 3.2;
        if ((state.cardCooldowns[heroId] || 0) <= 0 && state.trophies >= def.cost) {
          state.selectedTool = state.selectedTool === heroId ? null : heroId;
          if (!state.selectedTool) state.cardTipTimer = 0;
          SFX.hexClick();
        } else {
          SFX.hexClick();
        }
        return;
      }
    }

    // 4. Shovel Holder
    if (inRect(x, y, UI_SHOVEL)) {
      state.selectedTool = state.selectedTool === "shovel" ? null : "shovel";
      SFX.hexClick();
      return;
    }

    // 5. Lawn Grid Placement / Shovel
    const cellPos = screenToCell(x, y);
    if (cellPos) {
      const { row, col } = cellPos;
      const lvl = currentLevel();
      if (!lvl.activeRows.includes(row)) return;

      const existingIdx = state.plants.findIndex((p) => p.row === row && p.col === col);

      if (state.selectedTool === "shovel") {
        if (existingIdx !== -1) {
          const p = state.plants[existingIdx];
          state.plants.splice(existingIdx, 1);
          spawnSplat(p.x, p.footY - 20, "#8bc34a", 10, 4);
          SFX.plant();
        }
        state.selectedTool = null;
        return;
      }

      if (!state.selectedTool && existingIdx !== -1) {
        const clickedPlant = state.plants[existingIdx];
        if (clickedPlant.kind === "bin") {
          toggleBinStance(clickedPlant);
          return;
        }
        if (clickedPlant.kind === "creme") {
          triggerCremeER(clickedPlant);
          return;
        }
      }

      const heroDef = HERO_DEFS[state.selectedTool];
      if (
        heroDef &&
        existingIdx === -1 &&
        state.trophies >= heroDef.cost &&
        (state.cardCooldowns[heroDef.id] || 0) <= 0
      ) {
        const cell = getCellRect(row, col);
        state.plants.push({
          kind: heroDef.id,
          row,
          col,
          x: cell.cx,
          footY: cell.footY,
          hp: 300,
          maxHp: 300,
          // knight combat fields
          shootTimer: 0.7,
          shootInterval: 1.45,
          shotsInCycle: 0,
          stealthed: false,
          attackAnim: 0,
          stealthStrikeAnim: 0,
          // Uzi Sunflower fields (+25% trophy output again: 19.2s / 1.25 = 15.4s!)
          sunTimer: 4.2 + Math.random() * 1.2,
          sunInterval: 15.4,
          sunProducePop: 0,
          // Bin (钢背兽) Dual-Stance fields: starts in 钢背形态 ('armor'), click to toggle 'boxer'!
          stance: "armor",
          pendingStance: null,
          flipTimer: 0,
          flipTotal: 0.22,
          armorBlockFlash: 0,
          punchStep: 0,       // 0=idle/buffer, 1=Jab, 2=Cross, 3=Heavy Haymaker
          punchStepTimer: 0,
          punchStepDur: 0.15,
          comboRestTimer: 0,  // ~0.85s buffer after 3 punches!
          // Pull status & elastic pop-in planting spring!
          jklShots: 0,
          jklSingGlow: 0,
          jklTargetRow: row,
          // Creme (小奶油) Yone E+R Active Skill fields (15s cooldown, ready on plant, NO basic attack!)
          cremeCd: 0,
          cremeCdMax: 15.0,
          cremeCasting: false,
          beingPulled: false,
          spawnPop: 0.38,
          swayPhase: Math.random() * Math.PI * 2
        });
        state.trophies -= heroDef.cost;
        state.cardCooldowns[heroDef.id] = heroDef.cdMax;
        state.selectedTool = null;
        state.cardTipTimer = 0;
        SFX.plant();
        // Hand-crafted PopCap planting soil clods + grass blades!
        spawnSplat(cell.cx, cell.footY - 4, "#6d4c2f", 7, 4.4);
        spawnSplat(cell.cx, cell.footY - 8, "#7cb342", 8, 3.6);
      }
    } else {
      state.selectedTool = null;
    }
  });

  // Shared zombie damage & limb/head gib handler (used by projectiles, Bin punches, AND charmed zombies!)
  function damageZombie(hitZ, dmg, hitX, hitY, isHeavy, colorSplat, knockbackPx = 0) {
    if (hitZ.type === "sion" && hitZ.reviveState === "reviving") return;
    const wasAboveHalf = hitZ.hp > hitZ.maxHp * 0.5;
    hitZ.hp -= dmg;
    hitZ.hitFlash = 0.095;
    hitZ.hitRecoil = Math.min(1.0, (hitZ.hitRecoil || 0) + (isHeavy ? 0.95 : 0.55));
    if (knockbackPx > 0 && !hitZ.charmed) {
      hitZ.x = Math.min(1335, hitZ.x + knockbackPx);
    }

    spawnSplat(hitX, hitY, colorSplat, isHeavy ? 14 : 7, isHeavy ? 5.5 : 4);

    if (wasAboveHalf && hitZ.hp <= hitZ.maxHp * 0.5 && hitZ.hp > 0 && !hitZ.lostArm && hitZ.type !== "morde" && hitZ.type !== "sion") {
      hitZ.lostArm = true;
      const isFl = hitZ.type === "flag";
      spawnGib(
        isFl ? "ig_part_glow_arm" : "zb_arm_front",
        hitZ.x - 5,
        hitZ.footY - 48,
        hitZ.footY,
        false,
        isFl ? 0.47 : 0.37
      );
    }

    // TheShy Sion Phase 1 -> 1.0s Fast Explosive Resurrection ("死亡荣耀")!
    if (hitZ.type === "sion" && hitZ.reviveState === "alive" && hitZ.hp <= 0) {
      hitZ.hp = 1;
      hitZ.reviveState = "reviving";
      hitZ.reviveTimer = 1.0;
      hitZ.isBiting = false;
      hitZ.biteBlend = 0;
      SFX.sionReviveStart();
      spawnShockwaveRing(hitZ.x, hitZ.footY - 5, "rgba(255, 58, 58, 0.92)");
      spawnSmokeCloud(hitZ.x, hitZ.footY - 44, 14, "rgba(210, 28, 28, 0.72)");
      return;
    }

    if (hitZ.hp <= 0 && !hitZ.headless) {
      if (hitZ.eTargetPlant) {
        hitZ.eTargetPlant.beingPulled = false;
        hitZ.eTargetPlant = null;
      }
      hitZ.eState = "none";
      hitZ.headless = true;
      hitZ.headlessTimer = 0.74;
      const gibKey = hitZ.type === "sion" ? "sn_head_gib" : hitZ.type === "morde" ? "mk_helmet_head" : "zombie_head";
      spawnGib(
        gibKey,
        hitZ.x - 8,
        hitZ.footY - (hitZ.type === "morde" || hitZ.type === "sion" ? 96 : 74),
        hitZ.footY,
        true,
        hitZ.type === "sion" ? 0.72 : hitZ.type === "morde" ? 0.70 : 0.60
      );
      if (hitZ.type === "morde") {
        spawnSmokeCloud(hitZ.x, hitZ.footY - 70, 14, "rgba(24, 230, 155, 0.65)");
      } else if (hitZ.type === "sion") {
        spawnSmokeCloud(hitZ.x, hitZ.footY - 70, 16, "rgba(255, 65, 65, 0.72)");
      }
      if (!hitZ.charmed) maybeSpawnVictoryCup(hitZ.x, hitZ.footY);
    }
  }

  // Shared plant damage handler:
  // - Bin 钢背形态 ('armor'): Wall-nut-tier defense (92% reduction -> ~3750 effective HP, maxHp stays 300)
  // - Bin 健身形态 ('boxer'): 2x normal plant defense (50% reduction -> 600 effective HP, maxHp stays 300)
  // - Normal plants: 1x standard defense (300 HP)
  function applyDamageToPlant(plant, rawDamage, isMordeSmash = false) {
    if (plant.kind === "bin" && plant.stance === "armor") {
      // Max HP remains 300 unchanged; damage taken reduced by 92% (~3750 effective Wall-nut durability!)
      plant.hp -= rawDamage * 0.08;
      plant.armorBlockFlash = 0.22;
      SFX.armorClang();
      spawnSplat(plant.x + 14, plant.footY - 66, "#ffe082", isMordeSmash ? 10 : 5, 3.6);
      if (isMordeSmash) {
        spawnShockwaveRing(plant.x + 6, plant.footY - 4, "rgba(255, 213, 79, 0.88)");
      }
    } else if (plant.kind === "bin" && plant.stance === "boxer") {
      // 健身形态: 3x normal plant defense (~66.7% damage reduction, maxHp remains 300 -> 900 effective HP)
      plant.hp -= rawDamage / 3;
      if (isMordeSmash) {
        SFX.mordeSmash();
        state.shakeMag = Math.max(state.shakeMag, 3.2);
        state.shakeTime = Math.max(state.shakeTime, 0.13);
        spawnSplat(plant.x + 6, plant.footY - 38, "#1de9b6", 10, 4.4);
        spawnShockwaveRing(plant.x + 4, plant.footY - 2);
      } else {
        SFX.chomp();
        spawnSplat(plant.x + 12, plant.footY - 44, "#80deea", 4, 3);
      }
    } else {
      plant.hp -= rawDamage;
      if (isMordeSmash) {
        SFX.mordeSmash();
        state.shakeMag = Math.max(state.shakeMag, 3.5);
        state.shakeTime = Math.max(state.shakeTime, 0.14);
        spawnSplat(plant.x + 6, plant.footY - 34, "#1de9b6", 12, 4.8);
        spawnShockwaveRing(plant.x + 4, plant.footY - 2);
      } else {
        SFX.chomp();
        spawnSplat(plant.x + 12, plant.footY - 40, "#9ccc65", 4, 3);
      }
    }
  }

  // ==================== UPDATE ====================
  function update(dt) {
    state.time += dt;
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);

    if (state.phase === "readyset") {
      const prevStep = state.readyStep;
      state.readyTimer += dt;
      if (state.readyTimer < 0.55) state.readyStep = 0;
      else if (state.readyTimer < 1.1) state.readyStep = 1;
      else if (state.readyTimer < 1.7) state.readyStep = 2;
      else {
        state.phase = "playing";
        return;
      }
      if (state.readyStep !== prevStep) {
        SFX.readyTick(state.readyStep === 2);
      }
      return;
    }

    if (state.phase !== "playing") return;

    const lvl = currentLevel();
    const waves = lvl.waves;

    Object.keys(state.cardCooldowns).forEach((k) => {
      if (state.cardCooldowns[k] > 0) {
        state.cardCooldowns[k] = Math.max(0, state.cardCooldowns[k] - dt);
      }
    });
    if (state.hugeWaveBannerTimer > 0) {
      state.hugeWaveBannerTimer = Math.max(0, state.hugeWaveBannerTimer - dt);
    }
    if (state.cardTipTimer > 0) {
      state.cardTipTimer = Math.max(0, state.cardTipTimer - dt);
    }

    // Sky Summoner's Cup drops (authentic PvZ daytime sky sun interval)
    state.skyDropTimer -= dt;
    if (state.skyDropTimer <= 0) {
      spawnSkyTrophy();
      state.skyDropTimer = (lvl.id === "1-1" ? 5.8 : 8.2) + Math.random() * 2.2;
    }

    // Trophies (falling from sky or popped out by Uzi!)
    for (let i = state.fallingTrophies.length - 1; i >= 0; i--) {
      const tr = state.fallingTrophies[i];
      tr.phase += dt * 3.2;
      if (tr.collected) {
        if (tr.collectT === undefined) {
          tr.collectT = 0;
          tr.startX = tr.x;
          tr.startY = tr.y;
          tr.ctrlX = (tr.x + TROPHY_WELL_CENTER.x) * 0.5 + (tr.x > 500 ? -60 : 40);
          tr.ctrlY = Math.min(tr.y, TROPHY_WELL_CENTER.y) - 95;
        }
        tr.collectT += dt / 0.42;
        if (tr.collectT >= 1) {
          state.trophies += tr.value;
          spawnSplat(TROPHY_WELL_CENTER.x, TROPHY_WELL_CENTER.y, "#ffe082", 6, 3.0);
          state.fallingTrophies.splice(i, 1);
          continue;
        }
        const u = 1 - Math.pow(1 - tr.collectT, 2.4);
        const inv = 1 - u;
        tr.x = inv * inv * tr.startX + 2 * inv * u * tr.ctrlX + u * u * TROPHY_WELL_CENTER.x;
        tr.y = inv * inv * tr.startY + 2 * inv * u * tr.ctrlY + u * u * TROPHY_WELL_CENTER.y;
        if (Math.random() < 0.45) {
          state.particles.push({
            kind: "dot",
            x: tr.x + (Math.random() * 10 - 5),
            y: tr.y - 12 + (Math.random() * 10 - 5),
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 20,
            r: 2.6,
            color: "#ffe082",
            life: 0.22,
            maxLife: 0.22
          });
        }
      } else {
        if (tr.gravity) {
          tr.x += tr.vx * dt;
          tr.vy += tr.gravity * dt;
          tr.y += tr.vy * dt;
          if (tr.y >= tr.targetY) {
            tr.y = tr.targetY;
            tr.vx = 0;
            tr.vy = 0;
            tr.gravity = 0;
          }
        } else if (tr.y < tr.targetY) {
          tr.y = Math.min(tr.targetY, tr.y + tr.vy * dt);
        } else {
          tr.life -= dt;
          if (tr.life <= 0) state.fallingTrophies.splice(i, 1);
        }
      }
    }

    // Wave Progression (preserve early-game economy farming window instead of instant wave rushing!)
    state.waveElapsed += dt;
    if (
      state.spawnedIndex > 0 &&
      state.spawnedIndex < waves.length &&
      state.zombies.length === 0
    ) {
      const nextW = waves[state.spawnedIndex];
      const nextT = nextW.t;
      // During the first 4 early farming waves, keep at least 6.5s of breathing room even if cleared fast;
      // Mid/late game uses 3.8s (4.5s breather before Huge Wave) so pacing builds cleanly into the finale!
      const minBreather = state.spawnedIndex <= 4 ? 6.5 : nextW.isHugeWave ? 4.5 : 3.8;
      if (nextT - state.waveElapsed > minBreather) {
        state.waveElapsed = nextT - minBreather;
      }
    }

    while (
      state.spawnedIndex < waves.length &&
      state.waveElapsed >= waves[state.spawnedIndex].t
    ) {
      const w = waves[state.spawnedIndex];
      state.spawnedIndex++;
      if (w.isHugeWave) {
        state.hugeWaveBannerTimer = 2.8;
        SFX.hugeWave();
      }
      spawnZombie(w.type, w.row);
    }

    // Update Plants (Uzi, Bin 钢背兽, & knight)
    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.swayPhase += dt * (p.kind === "uzi" ? 4.0 : p.kind === "bin" ? 5.6 : 3.4);
      if (p.attackAnim > 0) p.attackAnim = Math.max(0, p.attackAnim - dt);
      if (p.stealthStrikeAnim > 0) p.stealthStrikeAnim = Math.max(0, p.stealthStrikeAnim - dt);
      if (p.sunProducePop > 0) p.sunProducePop = Math.max(0, p.sunProducePop - dt);
      if (p.armorBlockFlash > 0) p.armorBlockFlash = Math.max(0, p.armorBlockFlash - dt);
      if (p.spawnPop > 0) p.spawnPop = Math.max(0, p.spawnPop - dt);

      // Smooth 180-degree spin-flip transition when clicking Bin to switch stances!
      if (p.flipTimer > 0) {
        const prevHalf = p.flipTimer > p.flipTotal * 0.5;
        p.flipTimer = Math.max(0, p.flipTimer - dt);
        const nowHalf = p.flipTimer > p.flipTotal * 0.5;
        if (prevHalf && !nowHalf && p.pendingStance) {
          p.stance = p.pendingStance;
          p.pendingStance = null;
        }
      }

      if (p.hp <= 0) {
        spawnSplat(p.x, p.footY - 30, "#66bb6a", 12, 5);
        state.plants.splice(i, 1);
        continue;
      }

      if (p.kind === "uzi") {
        p.sunTimer -= dt;
        // Rising golden energy sparkles during the 2.6s pre-trophy hoist sequence!
        if (p.sunTimer > 0 && p.sunTimer <= 2.6 && Math.random() < dt * (p.sunTimer < 1.75 ? 14 : 7)) {
          state.particles.push({
            kind: "dot",
            x: p.x + (Math.random() * 54 - 27),
            y: p.footY - 16 - Math.random() * 48,
            vx: (Math.random() - 0.5) * 24,
            vy: -65 - Math.random() * 55,
            gravity: -15,
            r: 2.2 + Math.random() * 2.4,
            color: Math.random() < 0.55 ? "#ffe082" : "#ffd54f",
            life: 0.42 + Math.random() * 0.22,
            maxLife: 0.64
          });
        }
        if (p.sunTimer <= 0) {
          p.sunTimer = p.sunInterval;
          p.sunProducePop = 0.58;
          spawnUziTrophy(p);
        }
        continue;
      }

      if (p.kind === "bin") {
        // 钢背兽 Bin: Only attacks in 健身形态 ('boxer')! Rapid 3-punch combo -> 1.05s rest buffer!
        if (p.stance !== "boxer" || p.beingPulled || p.flipTimer > 0) {
          p.punchStep = 0;
          continue;
        }

        if (p.comboRestTimer > 0) {
          p.comboRestTimer = Math.max(0, p.comboRestTimer - dt);
          continue;
        }

        // Find closest enemy zombie ahead in Bonk-Choy 1-tile melee boxing range (~92px on PopCap HD grid)
        let boxTarget = null;
        for (const z of state.zombies) {
          if (z.row === p.row && !z.charmed && !z.headless && !z.knockedOut && z.reviveState !== "reviving" && z.x >= p.x - 18 && z.x - p.x <= 92) {
            if (!boxTarget || z.x < boxTarget.x) boxTarget = z;
          }
        }

        if (p.punchStep === 0) {
          if (boxTarget) {
            // Launch Punch 1: Fast Lead Jab!
            p.punchStep = 1;
            p.punchStepDur = 0.15;
            p.punchStepTimer = p.punchStepDur;
            SFX.boxPunch(false, p.x);
            damageZombie(boxTarget, 16, Math.min(boxTarget.x, p.x + 56), p.footY - 50, false, "#4dd0e1", 1);
            state.punchWaves.push({
              x: p.x + 42,
              y: p.footY - 52,
              vx: 225,
              heavy: false,
              color: "#26c6da",
              life: 0.14,
              maxLife: 0.14
            });
          }
        } else {
          p.punchStepTimer -= dt;
          if (p.punchStepTimer <= 0) {
            if (p.punchStep === 1) {
              // Launch Punch 2: Straight Cross!
              p.punchStep = 2;
              p.punchStepDur = 0.16;
              p.punchStepTimer = p.punchStepDur;
              if (boxTarget) {
                SFX.boxPunch(false, p.x);
                damageZombie(boxTarget, 16, Math.min(boxTarget.x, p.x + 62), p.footY - 48, false, "#f48fb1", 1.5);
              }
              state.punchWaves.push({
                x: p.x + 47,
                y: p.footY - 48,
                vx: 245,
                heavy: false,
                color: "#f06292",
                life: 0.15,
                maxLife: 0.15
              });
            } else if (p.punchStep === 2) {
              // Launch Punch 3: Heavy Haymaker Finisher!
              p.punchStep = 3;
              p.punchStepDur = 0.23;
              p.punchStepTimer = p.punchStepDur;
              if (boxTarget) {
                SFX.boxPunch(true, p.x);
                state.shakeMag = Math.max(state.shakeMag, 2.4);
                state.shakeTime = Math.max(state.shakeTime, 0.10);
                damageZombie(boxTarget, 26, Math.min(boxTarget.x, p.x + 68), p.footY - 50, true, "#ffe082", 4);
              }
              state.punchWaves.push({
                x: p.x + 52,
                y: p.footY - 50,
                vx: 280,
                heavy: true,
                color: "#ffd54f",
                life: 0.20,
                maxLife: 0.20
              });
            } else {
              // Finished 3-Punch Flurry -> Enter 1.05s Guard Breather Buffer!
              p.punchStep = 0;
              p.comboRestTimer = 1.05;
            }
          }
        }
        continue;
      }

      // ==================== 小奶油 CREME (PURE ACTIVE YONE E+R — NO BASIC ATTACK!) ====================
      if (p.kind === "creme") {
        if (!p.cremeCasting && p.cremeCd > 0) {
          p.cremeCd = Math.max(0, p.cremeCd - dt);
          if (p.cremeCd === 0) {
            // Subtle crisp blade-ready ring when 35s charge finishes!
            spawnShockwaveRing(p.x, p.footY - 6, "rgba(255, 82, 98, 0.72)");
          }
        }
        continue;
      }

      // ==================== 哥哥 JACKEYLOVE (SAKIKO 3-LANE SIMULTANEOUS SYMPHONY + 0.5% CHARM!) ====================
      if (p.kind === "jkl") {
        if (p.jklSingGlow > 0) p.jklSingGlow = Math.max(0, p.jklSingGlow - dt);
        if (p.beingPulled) continue;

        // Scan ALL 3 rows (row - 1, row, row + 1) independently so if 2 or 3 lanes have zombies, he attacks ALL of them simultaneously!
        const laneTargets = [];
        for (let r = Math.max(0, p.row - 1); r <= Math.min(ROWS - 1, p.row + 1); r++) {
          let bestZ = null;
          for (const z of state.zombies) {
            if (
              z.row === r &&
              !z.charmed &&
              !z.headless &&
              !z.knockedOut &&
              z.reviveState !== "reviving" &&
              z.x >= p.x - 24 &&
              z.x < 1105
            ) {
              if (!bestZ || z.x < bestZ.x) bestZ = z;
            }
          }
          if (bestZ) laneTargets.push(bestZ);
        }

        p.shootTimer -= dt;
        if (laneTargets.length > 0 && p.shootTimer <= 0) {
          // 3x normal plant attack speed (0.48s per musical beat!)
          p.shootTimer = 0.48;
          p.attackAnim = 0.28;
          p.jklSingGlow = 0.36;
          p.jklShots = ((p.jklShots || 0) + 1) % 8;
          p.jklTargetRow = laneTargets[0].row;
          SFX.singNote(p.jklShots, p.x);

          const startX = p.x + 17;
          const startY = p.footY - 63;

          // Launch simultaneous silky Bezier musical streams to EVERY occupied lane (1, 2, or 3 lanes at once!)
          laneTargets.forEach((tz, idx) => {
            const endX = tz.x;
            const endY = tz.footY - 44;
            const dist = Math.hypot(endX - startX, endY - startY);
            const dur = Math.max(0.24, Math.min(0.68, dist / 620));
            const laneDiff = tz.row - p.row;
            // Graceful Sakiko musical arc: upper lane sweeps high, lower lane sweeps low, mid alternates smoothly!
            const arcBias =
              laneDiff < 0
                ? -54
                : laneDiff > 0
                  ? 48
                  : (p.jklShots % 2 === 0 ? -36 : 30);

            state.projectiles.push({
              kind: "note",
              row: tz.row,
              targetZ: tz,
              x: startX,
              y: startY,
              startX,
              startY,
              endX,
              endY,
              arcBias,
              bezT: 0,
              bezDur: dur,
              damage: PEA_DAMAGE * 0.75, // 15 DMG per note (-25% balance adjustment!)
              phase: Math.random() * Math.PI * 2 + idx * 1.4,
              glyph: (p.jklShots + idx) % 2 === 0 ? "♫" : "♪",
              trail: [{ x: startX, y: startY }]
            });
          });

          // Sparkling mini cobalt-white note rising from the microphone!
          state.particles.push({
            kind: "note_glyph",
            glyph: p.jklShots % 2 === 0 ? "♫" : "♪",
            x: startX + 2,
            y: startY - 6,
            vx: 36 + Math.random() * 24,
            vy: -42 - Math.random() * 22,
            r: 13,
            color: "#b8dcff",
            life: 0.44,
            maxLife: 0.44
          });
        }
        continue;
      }

      // knight combat logic
      if (p.beingPulled) continue;

      const hasTarget = state.zombies.some(
        (z) => z.row === p.row && !z.charmed && !z.headless && !z.knockedOut && z.reviveState !== "reviving" && z.x > p.x - 10 && z.x < 1105
      );

      p.shootTimer -= dt;
      if (hasTarget && p.shootTimer <= 0 && p.stealthStrikeAnim <= 0) {
        if (p.stealthed) {
          p.stealthed = false;
          p.shotsInCycle = 0;
          p.stealthStrikeAnim = 0.68;
          p.shootTimer = p.shootInterval + 0.35;
          SFX.stealthSlash(p.x);
          spawnSmokeCloud(p.x, p.footY - 45, 14, "rgba(132, 255, 255, 0.75)");

          state.projectiles.push({
            kind: "akali_blade",
            row: p.row,
            x: p.x + 36,
            y: p.footY - 45,
            vx: 500,
            damage: PEA_DAMAGE * 5, // 5x normal damage (100 DMG) on stealth shuriken!
            rot: 0
          });
        } else {
          p.attackAnim = 0.34;
          p.shootTimer = p.shootInterval;
          p.shotsInCycle++;
          SFX.shootBaby(p.x);

          state.projectiles.push({
            kind: "baby",
            row: p.row,
            x: p.x + 32,
            y: p.footY - 48,
            vx: 310,
            damage: PEA_DAMAGE,
            phase: Math.random() * Math.PI * 2
          });

          if (p.shotsInCycle >= 3) {
            setTimeout(() => {
              if (p.hp > 0 && state.plants.includes(p)) {
                p.stealthed = true;
                SFX.smokeShroud(p.x);
                spawnSmokeCloud(p.x, p.footY - 48, 16, null);
              }
            }, 240);
          }
        }
      }
    }

    // Update Mordekaiser Spectral E-Claw Visual Effects
    for (let i = state.eClawEffects.length - 1; i >= 0; i--) {
      const ef = state.eClawEffects[i];
      ef.elapsed += dt;
      if (ef.elapsed >= ef.totalDur) {
        state.eClawEffects.splice(i, 1);
      }
    }

    // Update Boxing Punch Shockwaves
    for (let i = state.punchWaves.length - 1; i >= 0; i--) {
      const pw = state.punchWaves[i];
      pw.x += pw.vx * dt;
      pw.life -= dt;
      if (pw.life <= 0) state.punchWaves.splice(i, 1);
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      const isNote = pr.kind === "note" || pr.kind === "charm_note";

      if (isNote) {
        // Silky-smooth Sakiko Parametric Quadratic Bezier Flight!
        if (pr.targetZ && !pr.targetZ.headless && !pr.targetZ.knockedOut && !pr.targetZ.charmed && pr.targetZ.reviveState !== "reviving") {
          pr.endX = pr.targetZ.x;
          pr.endY = pr.targetZ.footY - 44;
          pr.row = pr.targetZ.row;
        }
        const prevT = pr.bezT || 0;
        pr.bezT = Math.min(1.02, prevT + dt / (pr.bezDur || 0.42));
        pr.phase += dt * 11;

        const ctrlX = pr.startX + (pr.endX - pr.startX) * 0.44;
        const ctrlY = (pr.startY + pr.endY) * 0.5 + (pr.arcBias || 0);

        const sampleBez = (rawT) => {
          const tc = Math.max(0, Math.min(1, rawT));
          // Smooth silky acceleration curve (zero jerk, effortless glide!)
          const u = tc * tc * (2.0 - tc);
          const inv = 1 - u;
          return {
            x: inv * inv * pr.startX + 2 * inv * u * ctrlX + u * u * pr.endX,
            y: inv * inv * pr.startY + 2 * inv * u * ctrlY + u * u * pr.endY
          };
        };

        // Populate dense sub-step trail points so the 5-line musical staff ribbon is 100% buttery-smooth!
        if (!pr.trail) pr.trail = [];
        const midPt = sampleBez((prevT + pr.bezT) * 0.5);
        const curPt = sampleBez(pr.bezT);
        pr.trail.push(midPt, curPt);
        while (pr.trail.length > 26) pr.trail.shift();
        pr.x = curPt.x;
        pr.y = curPt.y;

        // Delicate Sakiko cobalt-white crystal sparkle dust along ribbon
        if (Math.random() < 0.42) {
          state.particles.push({
            kind: "dot",
            x: pr.x + (Math.random() * 10 - 5),
            y: pr.y + (Math.random() * 14 - 7),
            vx: -28 + Math.random() * 14,
            vy: (Math.random() - 0.5) * 22,
            r: 2.1,
            color: Math.random() < 0.5 ? "#d8ecff" : "#7597ff",
            life: 0.24,
            maxLife: 0.24
          });
        }
      } else {
        pr.x += pr.vx * dt;
        if (pr.kind === "baby") pr.phase += dt * 9;
        else pr.rot += dt * 18;
      }

      let hitZ = null;
      if (isNote) {
        // Hit when Bezier reaches target (bezT >= 0.96) OR passes directly through an enemy zombie on its row
        if (pr.bezT >= 0.96 && pr.targetZ && !pr.targetZ.charmed && !pr.targetZ.headless && !pr.targetZ.knockedOut && pr.targetZ.reviveState !== "reviving") {
          hitZ = pr.targetZ;
        } else if (pr.bezT >= 0.35) {
          for (const z of state.zombies) {
            if (z.charmed || z.headless || z.knockedOut || z.reviveState === "reviving") continue;
            const hitRad = z.type === "morde" || z.type === "sion" ? 48 : 38;
            if (z.row === pr.row && Math.abs(pr.x - z.x) < hitRad && Math.abs(pr.y - (z.footY - 54)) < 48) {
              hitZ = z;
              break;
            }
          }
        }
      } else {
        for (const z of state.zombies) {
          if (z.charmed || z.headless || z.knockedOut || z.reviveState === "reviving") continue;
          const hitRad = z.type === "morde" || z.type === "sion" ? 39 : 32;
          if (z.row === pr.row && Math.abs(pr.x - z.x) < hitRad) {
            if (!hitZ || z.x < hitZ.x) hitZ = z;
          }
        }
      }

      if (hitZ) {
        const isHeavy = pr.kind === "akali_blade";
        if (isNote) {
          // 0.5% chance on each note hit to trigger 魅惑 (Hypno-Charm)!
          const procCharm =
            !hitZ.charmed &&
            !hitZ.headless &&
            !hitZ.knockedOut &&
            hitZ.reviveState !== "reviving" &&
            Math.random() < 0.005;

          // Authentic Arknights Sakiko X-cross diamond sonic slash burst (真音斩)!
          state.particles.push({
            kind: "star_flash",
            x: pr.x,
            y: pr.y,
            vx: 0,
            vy: 0,
            r: procCharm ? 48 : 36,
            color: procCharm ? "#ff6ec7" : "#5c85ff",
            life: 0.26,
            maxLife: 0.26
          });
          // Expanding blue-white sonic ripple ring
          state.particles.push({
            kind: "ring",
            x: pr.x,
            y: pr.y,
            vx: 0,
            vy: 0,
            r: 8,
            maxR: procCharm ? 52 : 34,
            color: procCharm ? "rgba(255, 110, 199, 0.92)" : "rgba(138, 184, 255, 0.85)",
            life: 0.24,
            maxLife: 0.24
          });
          // Tiny Sakiko dark-cobalt & ice-white crystal shards + delicate floating ♪/♫ notes
          for (let n = 0; n < (procCharm ? 5 : 2); n++) {
            state.particles.push({
              kind: "note_glyph",
              glyph: procCharm ? (n % 2 === 0 ? "♥" : "♪") : n % 2 === 0 ? "♪" : "♫",
              x: pr.x + (Math.random() * 20 - 10),
              y: pr.y + (Math.random() * 14 - 7),
              vx: (Math.random() - 0.5) * 90,
              vy: -52 - Math.random() * 44,
              r: procCharm ? 16 : 13,
              color: procCharm ? "#ff85d0" : "#e3f2ff",
              life: 0.52,
              maxLife: 0.52
            });
          }

          damageZombie(
            hitZ,
            pr.damage,
            pr.x,
            pr.y,
            procCharm,
            procCharm ? "#ff80d5" : "#6c8eff",
            0
          );

          // 1% Charm Proc: Convert zombie to Plant Faction!
          if (procCharm && !hitZ.headless && !hitZ.knockedOut && hitZ.reviveState !== "reviving" && !hitZ.charmed) {
            hitZ.charmed = true;
            if (hitZ.eTargetPlant) {
              hitZ.eTargetPlant.beingPulled = false;
              hitZ.eTargetPlant = null;
            }
            hitZ.eState = "none";
            SFX.charmConvert(hitZ.x);
            spawnShockwaveRing(hitZ.x, hitZ.footY - 38, "rgba(255, 105, 198, 0.95)");
            maybeSpawnVictoryCup(hitZ.x, hitZ.footY);
          }
        } else {
          SFX.splat(isHeavy, hitZ.x);
          damageZombie(
            hitZ,
            pr.damage,
            pr.x,
            pr.y,
            isHeavy,
            isHeavy ? "#26c6da" : "#69f0ae",
            0
          );
        }
        state.projectiles.splice(i, 1);
        continue;
      }

      if ((isNote && pr.bezT >= 1.0) || pr.x > 1420 || pr.y < -40 || pr.y > 780) {
        state.projectiles.splice(i, 1);
      }
    }

    // Sion Lawnmowers
    for (let i = state.mowers.length - 1; i >= 0; i--) {
      const m = state.mowers[i];
      m.animTime += dt;

      if (m.state === "idle") {
        m.smokeTimer -= dt;
        if (m.smokeTimer <= 0) {
          m.smokeTimer = 0.48 + Math.random() * 0.28;
          state.particles.push({
            kind: "smoke",
            x: m.x - 36,
            y: m.footY - 94,
            vx: -12 + Math.random() * 8,
            vy: -26 - Math.random() * 14,
            r: 5 + Math.random() * 5,
            color: "rgba(210, 215, 220, 0.46)",
            life: 0.55,
            maxLife: 0.55
          });
        }
      } else if (m.state === "charging") {
        m.vx = Math.min(920, m.vx + 480 * dt);
        m.x += m.vx * dt;

        state.particles.push({
          kind: "smoke",
          x: m.x - 52,
          y: m.footY - 34 + (Math.random() * 26 - 13),
          vx: -110,
          vy: (Math.random() - 0.5) * 35,
          r: 12 + Math.random() * 10,
          color: Math.random() < 0.55 ? "rgba(255, 109, 0, 0.72)" : "rgba(255, 214, 0, 0.68)",
          life: 0.26,
          maxLife: 0.26
        });

        for (const z of state.zombies) {
          if (z.row === m.row && !z.knockedOut && !z.headless && Math.abs(z.x - m.x) < 68) {
            if (z.eTargetPlant) {
              z.eTargetPlant.beingPulled = false;
              z.eTargetPlant = null;
            }
            z.knockedOut = true;
            z.hp = 0;
            z.vx = 460 + Math.random() * 180;
            z.vy = -420 - Math.random() * 120;
            SFX.splat(true);
            maybeSpawnVictoryCup(z.x, z.footY);
          }
        }

        if (m.x > 1480) state.mowers.splice(i, 1);
      }
    }

    // Update Zombies (Normal, IG Flag, TheShy Mordekaiser, and TheShy Sion!)
    // First update 小奶油 Creme's Yone E+R active skill sequences!
    for (let i = state.cremeSkills.length - 1; i >= 0; i--) {
      const sk = state.cremeSkills[i];
      sk.elapsed += dt;

      // Phase 1: E+R Channeling wind sparks along lane
      if (sk.elapsed < sk.tDashStart) {
        sk.spiritX = sk.originX;
        if (Math.random() < dt * 36) {
          const rx = sk.originX + Math.random() * (sk.endX - sk.originX);
          state.particles.push({
            kind: "spark",
            x: rx,
            y: sk.footY - 20 + (Math.random() * 68 - 34),
            vx: -140 - Math.random() * 120,
            vy: (Math.random() - 0.5) * 40,
            drag: 0.92,
            r: 2.2,
            len: 15,
            color: Math.random() < 0.65 ? "#ff2a48" : "#d8f3ff",
            life: 0.22,
            maxLife: 0.22
          });
        }
      } else if (sk.elapsed < sk.tDashEnd) {
        // Phase 2: Lightning Blink-Dash straight down the entire lane!
        const u = Math.min(1, (sk.elapsed - sk.tDashStart) / (sk.tDashEnd - sk.tDashStart));
        const ease = 1 - Math.pow(1 - u, 3);
        sk.spiritX = sk.originX + (sk.endX - sk.originX) * ease;
        if (sk.afterimages.length < 7 && Math.random() < 0.85) {
          sk.afterimages.push({ x: sk.spiritX, life: 0.34, maxLife: 0.34 });
        }
        if (!sk.slashed && u >= 0.32) {
          sk.slashed = true;
          SFX.cremeSlash();
          state.shakeMag = Math.max(state.shakeMag, 6.2);
          state.shakeTime = Math.max(state.shakeTime, 0.22);

          // Mark & momentarily suspend EVERY enemy zombie in that lane!
          for (const z of state.zombies) {
            if (
              z.row === sk.row &&
              !z.charmed &&
              !z.headless &&
              !z.knockedOut &&
              z.reviveState !== "reviving" &&
              z.x >= sk.originX - 46 &&
              z.x <= 1355
            ) {
              z.cremeStun = 0.68;
              z.hitFlash = 0.22;
              z.hitRecoil = 1.0;
              z.x = Math.min(1320, z.x + 18); // Classic Yone R slight pull-bunch!
              if (z.eTargetPlant) {
                z.eTargetPlant.beingPulled = false;
                z.eTargetPlant = null;
                z.eState = "none";
              }
              sk.markedZombies.push(z);
              spawnSplat(z.x, z.footY - 58, "#ff2a48", 9, 4.6);
              spawnSplat(z.x, z.footY - 54, "#dff6ff", 6, 3.6);
            }
          }
        }
      } else if (sk.elapsed < sk.tSnapStart) {
        // Phase 3: Iconic Crossed-Blade Spirit Finisher Hold at far right!
        sk.spiritX = sk.endX;
        if (Math.random() < dt * 22) {
          const tx = sk.originX + Math.random() * (sk.endX - sk.originX);
          state.particles.push({
            kind: "spark",
            x: tx,
            y: sk.footY - 46 + (Math.random() * 18 - 9),
            vx: (Math.random() - 0.5) * 45,
            vy: -45 - Math.random() * 55,
            drag: 0.94,
            r: 2.0,
            len: 9,
            color: Math.random() < 0.7 ? "#ff1f42" : "#ffcf66",
            life: 0.26,
            maxLife: 0.26
          });
        }
      } else if (sk.elapsed < sk.tDetonate) {
        // Phase 4: E Supersonic Spirit Snapback Along Tether!
        const u = Math.min(1, (sk.elapsed - sk.tSnapStart) / (sk.tDetonate - sk.tSnapStart));
        const ease = u * u * u;
        sk.spiritX = sk.endX + (sk.originX - sk.endX) * ease;
        if (Math.random() < 0.85) {
          sk.afterimages.push({ x: sk.spiritX, life: 0.22, maxLife: 0.22 });
        }
      } else {
        // Phase 5: Spirit Reunited -> SIMULTANEOUS AZAKANA MARK DETONATION (1800 DMG Execution Cap!)
        sk.spiritX = sk.originX;
        if (!sk.detonated) {
          sk.detonated = true;
          if (sk.plant) sk.plant.cremeCasting = false;
          SFX.cremeDetonate(sk.originX);
          state.shakeMag = Math.max(state.shakeMag, 8.5);
          state.shakeTime = Math.max(state.shakeTime, 0.30);
          spawnShockwaveRing(sk.originX, sk.footY - 12, "rgba(255, 58, 78, 0.95)");

          // Also catch any enemy zombie that wandered into the lane before detonation
          const targets = new Set(sk.markedZombies);
          for (const z of state.zombies) {
            if (
              z.row === sk.row &&
              !z.charmed &&
              !z.headless &&
              !z.knockedOut &&
              z.x >= sk.originX - 46 &&
              z.x <= 1355
            ) {
              targets.add(z);
            }
          }

          targets.forEach((z) => {
            if (!state.zombies.includes(z) || z.headless || z.knockedOut) return;
            sk.detonatePoints.push({ x: z.x, footY: z.footY });
            z.cremeStun = 0;
            // Execute up to CREME_EXECUTE_CAP (1800 DMG): wipes Normal, Flag, Morde, Sion P1/P2;
            // future >1800 HP mega-bosses survive with remaining HP!
            damageZombie(z, CREME_EXECUTE_CAP, z.x, z.footY - 58, true, "#ff2a48", 6);
            spawnShockwaveRing(z.x, z.footY - 12, "rgba(255, 42, 72, 0.96)");
            spawnSplat(z.x, z.footY - 60, "#ff2a48", 12, 5.4);
            spawnSplat(z.x, z.footY - 56, "#ffe49e", 8, 4.2);
          });
        }
      }

      // Tick afterimages
      for (let a = sk.afterimages.length - 1; a >= 0; a--) {
        sk.afterimages[a].life -= dt;
        if (sk.afterimages[a].life <= 0) sk.afterimages.splice(a, 1);
      }

      if (sk.elapsed >= sk.totalDur) {
        if (sk.plant) sk.plant.cremeCasting = false;
        state.cremeSkills.splice(i, 1);
      }
    }

    for (let i = state.zombies.length - 1; i >= 0; i--) {
      const z = state.zombies[i];
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.hitRecoil > 0) z.hitRecoil = Math.max(0, z.hitRecoil - dt * 5.8);
      if (z.eCooldown > 0) z.eCooldown = Math.max(0, z.eCooldown - dt);
      if (z.cremeStun > 0) {
        z.cremeStun = Math.max(0, z.cremeStun - dt);
        continue;
      }

      if (z.knockedOut) {
        z.x += z.vx * dt;
        z.footY += z.vy * dt;
        z.vy += 980 * dt;
        z.rot += dt * 10;
        if (z.footY > 900 || z.x > 1550) state.zombies.splice(i, 1);
        continue;
      }

      if (z.headless) {
        z.headlessTimer -= dt;
        z.uPhase += dt * 1.1;
        z.walkPhase = z.uPhase + 0.2 * Math.sin(z.uPhase);
        z.biteBlend = Math.max(0, z.biteBlend - dt * 6);
        z.x += (z.charmed ? 5 : -5) * dt;
        if (z.headlessTimer <= 0) state.zombies.splice(i, 1);
        continue;
      }

      // ==================== THESHY SION 1.0s FAST RESURRECTION ("死亡荣耀") ====================
      if (z.type === "sion" && z.reviveState === "reviving") {
        z.reviveTimer -= dt;
        z.biteBlend = 0;
        if (Math.random() < dt * 34) {
          state.particles.push({
            kind: "spark",
            x: z.x + (Math.random() * 58 - 29),
            y: z.footY - 8 - Math.random() * 44,
            vx: (Math.random() - 0.5) * 44,
            vy: -120 - Math.random() * 110,
            drag: 0.94,
            r: 2.8,
            len: 12,
            color: Math.random() < 0.6 ? "#ff3b30" : "#ff9500",
            life: 0.34,
            maxLife: 0.34
          });
        }
        if (z.reviveTimer <= 0) {
          // Resurrect into Phase 2: 200 HP (same as Normal Zombie!), 4x move speed (2x faster!), 2x attack speed!
          z.reviveState = "revived";
          z.hp = 200;
          z.maxHp = 200;
          z.cycleRate = 6.00 * (0.94 + Math.random() * 0.12); // 4x Normal Zombie sprint speed!
          z.biteTimer = 0.14;
          SFX.sionReviveBurst(z.x);
          state.shakeMag = Math.max(state.shakeMag, 5.5);
          state.shakeTime = Math.max(state.shakeTime, 0.24);
          spawnShockwaveRing(z.x, z.footY - 8, "rgba(255, 52, 52, 0.96)");
          spawnSmokeCloud(z.x, z.footY - 62, 18, "rgba(255, 58, 48, 0.78)");
        }
        continue;
      }

      // ==================== CHARMED ZOMBIE ALLY AI (投靠植物阵营 -> 向右反杀僵尸!) ====================
      if (z.charmed) {
        if (Math.random() < dt * 2.4) {
          state.particles.push({
            kind: "note_glyph",
            glyph: "♥",
            x: z.x + (Math.random() * 28 - 14),
            y: z.footY - 92,
            vx: (Math.random() - 0.5) * 18,
            vy: -32 - Math.random() * 18,
            r: 12,
            color: "#ff77c8",
            life: 0.65,
            maxLife: 0.65
          });
        }
        const allyRange = z.type === "morde" || z.type === "sion" ? 50 : 36;
        const enemyTarget = state.zombies.find(
          (ez) =>
            ez !== z &&
            !ez.charmed &&
            !ez.headless &&
            !ez.knockedOut &&
            ez.reviveState !== "reviving" &&
            ez.row === z.row &&
            ez.x >= z.x - 16 &&
            ez.x - z.x <= allyRange
        );
        z.biteBlend += ((enemyTarget ? 1 : 0) - z.biteBlend) * Math.min(1, dt * 11.0);

        if (enemyTarget) {
          z.isBiting = true;
          if (z.type === "morde") {
            const prevCyc = z.smashCycle;
            z.smashCycle += dt * 1.18;
            if (z.smashCycle >= 1.0) { z.smashCycle -= 1.0; z.smashDealtInCycle = false; }
            if (!z.smashDealtInCycle && z.smashCycle >= 0.56 && prevCyc < 0.56) {
              z.smashDealtInCycle = true;
              SFX.mordeSmash();
              damageZombie(enemyTarget, NORMAL_ZOMBIE_BITE * 2, enemyTarget.x, enemyTarget.footY - 48, true, "#ff80d5", 0);
            }
          } else if (z.type === "sion" && z.reviveState === "alive") {
            const prevAx = z.axeCycle;
            z.axeCycle += dt / 1.68;
            if (z.axeCycle >= 1.0) { z.axeCycle -= 1.0; z.axeDealtInCycle = false; }
            if (!z.axeDealtInCycle && z.axeCycle >= 0.58 && prevAx < 0.58) {
              z.axeDealtInCycle = true;
              SFX.sionAxe();
              damageZombie(enemyTarget, NORMAL_ZOMBIE_BITE * 2, enemyTarget.x, enemyTarget.footY - 52, true, "#ff80d5", 0);
            }
          } else {
            const atkInterval = z.type === "sion" && z.reviveState === "revived" ? 0.28 : 0.56;
            z.chompPhase += dt * (z.type === "sion" ? 20.0 : 11.2);
            z.biteTimer -= dt;
            if (z.biteTimer <= 0) {
              z.biteTimer = atkInterval;
              SFX.chomp();
              damageZombie(enemyTarget, NORMAL_ZOMBIE_BITE, enemyTarget.x, enemyTarget.footY - 48, false, "#ff80d5", 0);
            }
          }
        } else {
          z.isBiting = false;
          const prevP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
          z.uPhase += dt * z.cycleRate * (1 - z.biteBlend * 0.85);
          const nextP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
          z.walkPhase = nextP;
          const dp = Math.max(0, nextP - prevP);
          const stanceSweep = 0.16 + 0.84 * Math.abs(Math.sin(nextP));
          const stepCoeff = z.type === "sion" ? 13.3 : z.type === "morde" ? 13.5 : 36.75 * z.strideScale;
          z.x += stepCoeff * stanceSweep * dp;
        }
        if (z.x > 1370) state.zombies.splice(i, 1);
        continue;
      }

      // ==================== THESHY MORDEKAISER E SKILL ("断魂一扼" NON-DAMAGING PULL) ====================
      if (z.type === "morde" && z.eState !== "none") {
        z.eTimer += dt;
        const tp = z.eTargetPlant;

        // Abort cleanly if target plant died or vanished
        if (!tp || tp.hp <= 0 || !state.plants.includes(tp)) {
          if (tp) tp.beingPulled = false;
          z.eTargetPlant = null;
          z.eState = "none";
          continue;
        }

        if (z.eState === "windup") {
          // 0.46s spectral emerald telegraph before claw clenches!
          z.biteBlend = Math.max(0, z.biteBlend - dt * 6);
          if (z.eTimer >= 0.46) {
            z.eState = "pull";
            z.eTimer = 0;
            tp.beingPulled = true;
            z.ePullStartX = tp.x;

            // Find rightmost unoccupied column directly in front of TheShy Mordekaiser!
            let bestCol = tp.col;
            for (let c = COLS - 1; c > tp.col; c--) {
              const cRect = getCellRect(z.row, c);
              if (cRect.cx <= z.x - 36) {
                const occupied = state.plants.some((op) => op !== tp && op.row === z.row && op.col === c);
                if (!occupied) {
                  bestCol = c;
                  break;
                }
              }
            }
            tp.col = bestCol;
            const destCell = getCellRect(z.row, bestCol);
            // Pull plant right in front of Mordekaiser's Nightfall mace (zero damage!)
            z.ePullDestX = Math.max(tp.x, Math.min(destCell.cx, z.x - 42));
            spawnSmokeCloud(tp.x, tp.footY - 24, 8, "rgba(24, 240, 165, 0.72)");
          }
          continue;
        } else if (z.eState === "pull") {
          // 0.32s yank across the grass!
          const prog = Math.min(1, z.eTimer / 0.32);
          const ease = 1 - Math.pow(1 - prog, 3);
          tp.x = z.ePullStartX + (z.ePullDestX - z.ePullStartX) * ease;

          if (Math.random() < 0.65) {
            spawnSplat(tp.x - 16, tp.footY - 12, "rgba(24, 235, 160, 0.75)", 1, 3.5);
          }

          if (prog >= 1) {
            tp.x = z.ePullDestX;
            tp.beingPulled = false;
            z.eTargetPlant = null;
            z.eState = "none";
            z.smashCycle = 0.05; // Immediately start raising Nightfall mace to smash!
            z.smashDealtInCycle = false;
            spawnShockwaveRing(tp.x, tp.footY - 4, "rgba(24, 235, 160, 0.75)");
          }
          continue;
        }
      }

      const meleeRange = z.type === "morde" || z.type === "sion" ? 50 : 34;
      const charmedTarget = state.zombies.find(
        (cz) => cz.charmed && !cz.headless && !cz.knockedOut && cz.row === z.row && cz.x <= z.x + 12 && z.x - cz.x <= meleeRange
      );
      const plantTarget = charmedTarget
        ? null
        : state.plants.find(
            (p) => p.row === z.row && !p.stealthed && p.x <= z.x + 10 && (z.x - p.x) <= meleeRange
          );

      // Check if Mordekaiser should cast E ("断魂一扼") to pull a distant visible plant!
      if (z.type === "morde" && !plantTarget && !charmedTarget && z.eCooldown <= 0 && z.x <= 995) {
        let pullCandidate = null;
        for (const p of state.plants) {
          const dist = z.x - p.x;
          if (p.row === z.row && !p.stealthed && !p.beingPulled && dist > meleeRange + 12 && dist <= 330) {
            if (!pullCandidate || p.x > pullCandidate.x) {
              pullCandidate = p;
            }
          }
        }

        if (pullCandidate) {
          z.eState = "windup";
          z.eTimer = 0;
          z.eCooldown = 8.5;
          z.eTargetPlant = pullCandidate;
          playBundledAudio("morde_e", 0.88);

          state.eClawEffects.push({
            row: z.row,
            footY: z.footY,
            startX: pullCandidate.x - 32,
            endX: z.x - 32,
            elapsed: 0,
            windupDur: 0.46,
            totalDur: 0.80
          });
          continue;
        }
      }

      const hasMeleeTarget = Boolean(plantTarget || charmedTarget);
      const targetBlend = hasMeleeTarget ? 1 : 0;
      z.biteBlend += (targetBlend - z.biteBlend) * Math.min(1, dt * 11.0);

      if (hasMeleeTarget) {
        z.isBiting = true;
        const dealHit = (dmg, isHeavySmash, isAxe = false) => {
          if (charmedTarget) {
            if (isAxe) SFX.sionAxe();
            else if (isHeavySmash) SFX.mordeSmash();
            else SFX.chomp();
            damageZombie(charmedTarget, dmg, charmedTarget.x, charmedTarget.footY - 48, isHeavySmash || isAxe, "#ff6ec7", 0);
          } else if (plantTarget) {
            if (isAxe) {
              SFX.sionAxe();
              state.shakeMag = Math.max(state.shakeMag, 3.8);
              state.shakeTime = Math.max(state.shakeTime, 0.14);
            }
            applyDamageToPlant(plantTarget, dmg, isHeavySmash || isAxe);
          }
        };

        if (z.type === "morde") {
          // Mordekaiser Overhead Nightfall Mace Smash: 2x Normal Zombie Damage (60 DMG per smash!)
          const prevCyc = z.smashCycle;
          z.smashCycle += dt * 1.18;
          if (z.smashCycle >= 1.0) {
            z.smashCycle -= 1.0;
            z.smashDealtInCycle = false;
          }
          if (!z.smashDealtInCycle && z.smashCycle >= 0.56 && prevCyc < 0.56) {
            z.smashDealtInCycle = true;
            dealHit(NORMAL_ZOMBIE_BITE * 2, true, false);
          }
        } else if (z.type === "sion" && z.reviveState === "alive") {
          // Phase 1 TheShy Sion: Very slow colossal axe cleave = 1/3 Normal Zombie attack speed (1.68s per swing!)
          const prevAx = z.axeCycle;
          z.axeCycle += dt / 1.68;
          if (z.axeCycle >= 1.0) {
            z.axeCycle -= 1.0;
            z.axeDealtInCycle = false;
          }
          if (!z.axeDealtInCycle && z.axeCycle >= 0.58 && prevAx < 0.58) {
            z.axeDealtInCycle = true;
            dealHit(NORMAL_ZOMBIE_BITE * 2, false, true);
          }
        } else if (z.type === "sion" && z.reviveState === "revived") {
          // Phase 2 Revived TheShy Sion: Furious 2x Normal Zombie bare-fist attack speed (0.28s per slam!)
          z.chompPhase += dt * 21.0;
          z.biteTimer -= dt;
          if (z.biteTimer <= 0) {
            z.biteTimer = 0.28;
            dealHit(NORMAL_ZOMBIE_BITE, false, false);
          }
        } else {
          z.chompPhase += dt * 11.2;
          z.biteTimer -= dt;
          if (z.biteTimer <= 0) {
            z.biteTimer = 0.56;
            dealHit(NORMAL_ZOMBIE_BITE, false, false);
          }
        }
      } else {
        z.isBiting = false;
        const prevP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
        z.uPhase += dt * z.cycleRate * (1 - z.biteBlend * 0.85);
        const nextP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
        z.walkPhase = nextP;

        const dp = Math.max(0, nextP - prevP);
        const stanceSweep = 0.16 + 0.84 * Math.abs(Math.sin(nextP));
        const stepCoeff = z.type === "sion" ? 13.3 : z.type === "morde" ? 13.5 : 36.75 * z.strideScale;
        z.x -= stepCoeff * stanceSweep * dp;
      }

      const rowLeftEdge = lawnEdgesAtY(z.footY).left;
      if (z.x <= rowLeftEdge - 10) {
        const mower = state.mowers.find((m) => m.row === z.row && m.state === "idle");
        if (mower) {
          triggerSionMower(mower);
        } else if (z.x <= 95) {
          state.phase = "lost";
          pauseBgm();
          SFX.lose();
          btnNextLevel.classList.add("hidden");
          endModal.classList.add("defeat");
          endEyebrow.textContent = "DEFEAT · DEFENSE BREACHED";
          endTitle.textContent = "防线失守";
          endDesc.textContent = "姜丝突破防线闯进了屋子，全球总决赛奖杯被夺走了！";
          endOverlay.classList.add("active");
          return;
        }
      }
    }

    // Detached Limbs
    for (let i = state.gibLimbs.length - 1; i >= 0; i--) {
      const g = state.gibLimbs[i];
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.vy += 760 * dt;
      g.rot += g.vrot * dt;

      if (g.y >= g.groundY - 10) {
        g.y = g.groundY - 10;
        if (g.bounces < g.maxBounces) {
          g.bounces++;
          g.vy = -g.vy * 0.42;
          g.vx *= 0.65;
          g.vrot *= 0.6;
        } else {
          g.vy = 0;
          g.vx = 0;
          g.vrot = 0;
        }
      }

      g.life -= dt;
      if (g.life <= 0) state.gibLimbs.splice(i, 1);
    }

    if (
      state.spawnedIndex >= waves.length &&
      state.zombies.every((z) => z.charmed) &&
      !state.victoryCup
    ) {
      const c = getCellRect(2, 5);
      spawnVictoryCupAt(c.cx, c.footY);
    }

    if (state.victoryCup && !state.victoryCup.claimed) {
      state.victoryCup.vy += 680 * dt;
      state.victoryCup.y += state.victoryCup.vy * dt;
      if (state.victoryCup.y >= state.victoryCup.groundY) {
        state.victoryCup.y = state.victoryCup.groundY;
        state.victoryCup.vy = -Math.abs(state.victoryCup.vy) * 0.32;
        if (Math.abs(state.victoryCup.vy) < 25) state.victoryCup.vy = 0;
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      if (pt.kind === "ring") {
        pt.r += (pt.maxR - pt.r) * Math.min(1, dt * 14);
      } else {
        if (pt.drag) {
          const d = Math.pow(pt.drag, dt * 60);
          pt.vx *= d;
          pt.vy *= d;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.gravity) pt.vy += pt.gravity * dt;
        if (pt.kind === "smoke") pt.r += 14 * dt;
      }
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function maybeSpawnVictoryCup(zx, zFootY) {
    const waves = currentLevel().waves;
    const aliveRemaining = state.zombies.filter((z) => !z.charmed && !z.headless && !z.knockedOut && z.hp > 0);
    if (state.spawnedIndex >= waves.length && aliveRemaining.length === 0 && !state.victoryCup) {
      spawnVictoryCupAt(Math.max(320, Math.min(1080, zx)), zFootY);
    }
  }

  function spawnVictoryCupAt(x, groundY) {
    state.victoryCup = {
      x,
      y: groundY - 65,
      groundY,
      vy: -220,
      claimed: false
    };
  }

  // ==================== RENDER ====================
  function drawStageBackground() {
    const lvl = currentLevel();
    const bgImg = images[lvl.bgKey] || images.bg_day_1_2 || images.bg_day_1_1;
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    }

    if (state.phase === "playing" && state.hoverCell) {
      const { row, col } = state.hoverCell;
      if (lvl.activeRows.includes(row)) {
        const cell = getCellRect(row, col);
        const existing = state.plants.find((p) => p.row === row && p.col === col);
        const heroDef = HERO_DEFS[state.selectedTool];

        if (heroDef && !existing && images[heroDef.spriteKey]) {
          ctx.save();
          // Show Sakiko-style 3-lane (上中下三格) musical range preview when placing JackeyLove!
          if (heroDef.id === "jkl") {
            for (let r = Math.max(0, row - 1); r <= Math.min(ROWS - 1, row + 1); r++) {
              if (!lvl.activeRows.includes(r)) continue;
              for (let c = col; c < COLS; c++) {
                const rc = getCellRect(r, c);
                ctx.fillStyle = r === row ? "rgba(124, 156, 255, 0.22)" : "rgba(155, 114, 255, 0.16)";
                ctx.fillRect(rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4);
              }
            }
          } else if (heroDef.id === "creme") {
            // Show Yone Fate Sealed full-lane execution corridor when placing Creme!
            for (let c = col; c < COLS; c++) {
              const rc = getCellRect(row, c);
              ctx.fillStyle = "rgba(220, 32, 56, 0.18)";
              ctx.fillRect(rc.x + 2, rc.y + 8, rc.w - 4, rc.h - 16);
            }
            const endCell = getCellRect(row, COLS - 1);
            ctx.strokeStyle = "rgba(255, 72, 92, 0.65)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cell.cx, cell.y + 12);
            ctx.lineTo(endCell.x + endCell.w + 130, cell.y + 12);
            ctx.moveTo(cell.cx, cell.y + cell.h - 12);
            ctx.lineTo(endCell.x + endCell.w + 130, cell.y + cell.h - 12);
            ctx.stroke();
          }
          ctx.strokeStyle =
            heroDef.id === "jkl"
              ? "rgba(140, 178, 255, 0.85)"
              : heroDef.id === "creme"
                ? "rgba(255, 78, 96, 0.90)"
                : "rgba(10, 200, 185, 0.55)";
          ctx.lineWidth = 2;
          ctx.strokeRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.globalAlpha = 0.56;
          const spr = heroDef.id === "bin" && images.bin_back ? images.bin_back : images[heroDef.spriteKey];
          const rowScale = 0.74 + row * 0.01;
          const w = (heroDef.id === "uzi" ? 98 : heroDef.id === "bin" ? 108 : heroDef.id === "jkl" ? 104 : heroDef.id === "creme" ? 112 : 116) * rowScale;
          const h = (heroDef.id === "uzi" ? 140 : heroDef.id === "bin" ? 135 : heroDef.id === "jkl" ? 142 : heroDef.id === "creme" ? 149 : 118) * rowScale;
          ctx.drawImage(spr, cell.cx - w * 0.5, cell.footY - h + 6, w, h);
          ctx.restore();
        } else if (state.selectedTool === "shovel" && existing) {
          ctx.save();
          ctx.fillStyle = "rgba(232, 64, 70, 0.22)";
          ctx.strokeStyle = "rgba(240, 230, 210, 0.65)";
          ctx.lineWidth = 2;
          ctx.fillRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.strokeRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.restore();
        } else if (!state.selectedTool && existing && existing.kind === "bin") {
          // Subtle Hextech interactive hover border around clickable Bin!
          ctx.save();
          const isArmor = existing.stance === "armor";
          ctx.strokeStyle = isArmor ? "rgba(255, 213, 79, 0.72)" : "rgba(10, 200, 185, 0.78)";
          ctx.lineWidth = 2;
          chamferPath(ctx, cell.x + 5, cell.y + 5, cell.w - 10, cell.h - 10, 8);
          ctx.stroke();
          ctx.restore();
        } else if (!state.selectedTool && existing && existing.kind === "creme" && existing.cremeCd <= 0 && !existing.cremeCasting) {
          // Sleek Crimson-Obsidian Yone E+R Targeting Corridor when hovering a READY Creme!
          ctx.save();
          const endCell = getCellRect(row, COLS - 1);
          const x0 = cell.cx;
          const x1 = endCell.x + endCell.w + 130;
          const pulse = 0.72 + Math.sin(state.time * 7.5) * 0.22;
          const g = ctx.createLinearGradient(x0, 0, x1, 0);
          g.addColorStop(0, `rgba(255, 36, 64, ${0.26 * pulse})`);
          g.addColorStop(0.55, `rgba(18, 8, 16, ${0.24 * pulse})`);
          g.addColorStop(1, `rgba(255, 36, 64, ${0.06 * pulse})`);
          ctx.fillStyle = g;
          ctx.fillRect(x0, cell.y + 10, x1 - x0, cell.h - 20);

          // Twin converging crimson blade rails
          ctx.strokeStyle = `rgba(255, 68, 92, ${0.82 * pulse})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x0, cell.y + 11);
          ctx.lineTo(x1, cell.y + 11);
          ctx.moveTo(x0, cell.y + cell.h - 11);
          ctx.lineTo(x1, cell.y + cell.h - 11);
          ctx.stroke();

          // Central silver steel sightline
          ctx.strokeStyle = `rgba(220, 244, 255, ${0.42 * pulse})`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([12, 10]);
          ctx.lineDashOffset = -state.time * 65;
          ctx.beginPath();
          ctx.moveTo(x0 + 10, cell.cy);
          ctx.lineTo(x1, cell.cy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Active Hextech chamfered click border around Creme
          ctx.strokeStyle = "rgba(255, 212, 128, 0.92)";
          ctx.lineWidth = 2.2;
          chamferPath(ctx, cell.x + 5, cell.y + 5, cell.w - 10, cell.h - 10, 8);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // Authentic LoL Mordekaiser E ("断魂一扼" Spectral Emerald Claw & Ground Track)
  function drawMordekaiserEClaws() {
    for (const ef of state.eClawEffects) {
      ctx.save();
      const isPulling = ef.elapsed >= ef.windupDur;
      const windProg = Math.min(1, ef.elapsed / ef.windupDur);
      const pullProg = isPulling
        ? Math.min(1, (ef.elapsed - ef.windupDur) / (ef.totalDur - ef.windupDur))
        : 0;

      const trackLeft = ef.startX;
      const trackRight = ef.endX;
      const trackW = Math.max(36, trackRight - trackLeft);
      const cy = ef.footY - 10;

      // 1. Spectral Shadow Isles Emerald Ground Corridor
      const alpha = isPulling ? (1 - pullProg) * 0.85 : windProg * 0.78;
      const grad = ctx.createLinearGradient(trackLeft, 0, trackRight, 0);
      grad.addColorStop(0, `rgba(16, 245, 170, ${alpha * 0.55})`);
      grad.addColorStop(0.5, `rgba(8, 150, 115, ${alpha * 0.36})`);
      grad.addColorStop(1, `rgba(6, 65, 52, ${alpha * 0.15})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(trackLeft, cy - 20, trackW, 40, 10)
        : ctx.rect(trackLeft, cy - 20, trackW, 40);
      ctx.fill();

      ctx.strokeStyle = `rgba(56, 255, 190, ${alpha * 0.9})`;
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // 2. Giant Ghostly Emerald Skeletal Claw (erupts behind plant, clenches, and rakes rightward!)
      const clawX = isPulling
        ? trackLeft + (trackRight - 28 - trackLeft) * (1 - Math.pow(1 - pullProg, 3))
        : trackLeft + 10 * (1 - windProg);
      const clench = isPulling ? 1.0 : windProg * 0.35;

      ctx.translate(clawX, cy - 8);
      ctx.scale(0.76, 0.76);
      ctx.globalAlpha = isPulling ? Math.max(0, 1 - pullProg * 0.55) : Math.min(1, windProg * 1.4);

      // Eerie emerald aura glow
      const cg = ctx.createRadialGradient(14, -8, 4, 14, -8, 56);
      cg.addColorStop(0, "rgba(110, 255, 210, 0.75)");
      cg.addColorStop(0.55, "rgba(12, 195, 135, 0.35)");
      cg.addColorStop(1, "rgba(0, 90, 65, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(14, -8, 56, 0, Math.PI * 2);
      ctx.fill();

      // 4 Curved Spectral Armored Claw Talons closing rightward!
      const talonOffsets = [-22, -8, 7, 21];
      talonOffsets.forEach((oy, idx) => {
        ctx.save();
        ctx.translate(0, oy);
        const curl = clench * 0.38;
        ctx.rotate(curl);
        ctx.fillStyle = idx % 2 === 0 ? "#26ffba" : "#00bfa5";
        ctx.strokeStyle = "#04382c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(2, -16 + clench * 6, 36 - clench * 8, -4 + clench * 10);
        ctx.quadraticCurveTo(10, -3, -10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      ctx.restore();
    }
  }

  function drawPlants() {
    const sortedPlants = [...state.plants].sort((a, b) => a.row - b.row || a.col - b.col);

    for (const p of sortedPlants) {
      if (p.kind === "knight" && p.stealthed) continue;

      ctx.save();
      ctx.translate(p.x, p.footY);
      // Unified PopCap 2.8K HD cell proportion with gentle row perspective (0.74 top -> 0.78 bottom)
      const plantScale = 0.74 + p.row * 0.01;
      ctx.scale(plantScale, plantScale);

      ctx.fillStyle = "rgba(22, 46, 10, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 39, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Elastic PopCap spring pop-in when newly planted!
      if (p.spawnPop > 0) {
        const sp = 1 - p.spawnPop / 0.38; // 0 -> 1
        const env = Math.pow(1 - sp, 1.8);
        const osc = Math.cos(sp * Math.PI * 2.5);
        const popSX = 1 + 0.24 * env * osc;
        const popSY = 1 - 0.32 * env * osc;
        ctx.scale(popSX, Math.max(0.55, popSY));
      }

      // Subtle emerald drag aura while being pulled by TheShy Mordekaiser E!
      if (p.beingPulled) {
        ctx.strokeStyle = "rgba(40, 255, 185, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -38, 44, 52, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (p.kind === "bin") {
        // ==================== 钢背兽 BIN DUAL-STANCE RENDERING ====================
        const isArmor = p.stance === "armor";
        const isHovered =
          state.phase === "playing" &&
          !state.selectedTool &&
          state.hoverCell &&
          state.hoverCell.row === p.row &&
          state.hoverCell.col === p.col;

        // Ground Hextech Stance Ring (Gold Shield for 钢背形态 | Cyan-Pink Combat for 健身形态)
        ctx.save();
        ctx.strokeStyle = isArmor ? "rgba(255, 213, 79, 0.65)" : "rgba(10, 200, 185, 0.68)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -1, 42, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 180-degree spin-flip scaleX when player clicks to toggle stance!
        let flipScaleX = 1;
        if (p.flipTimer > 0) {
          const prog = 1 - p.flipTimer / p.flipTotal;
          flipScaleX = Math.max(0.08, Math.abs(Math.cos(prog * Math.PI)));
        }

        ctx.save();
        ctx.scale(flipScaleX, 1);

        if (isArmor) {
          // STANCE 1: 钢背形态 (BIN Back-Turned Iron Wall!)
          const breathe = Math.sin(p.swayPhase * 0.7) * 0.018;
          ctx.scale(1 + breathe, 1 - breathe);

          if (p.armorBlockFlash > 0) {
            ctx.filter = "brightness(1.28) drop-shadow(0 0 10px rgba(255, 213, 79, 0.85))";
          }

          if (images.bin_back) {
            const w = 108;
            const h = 135;
            ctx.drawImage(images.bin_back, -w * 0.5, -h + 8, w, h);
          }

          // Hexagonal Golden Shield Ripple on back when absorbing hits!
          if (p.armorBlockFlash > 0) {
            const fa = p.armorBlockFlash / 0.22;
            ctx.filter = "none";
            ctx.strokeStyle = `rgba(255, 224, 102, ${fa * 0.9})`;
            ctx.fillStyle = `rgba(255, 213, 79, ${fa * 0.22})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 - Math.PI / 6;
              const hx = Math.cos(ang) * 34;
              const hy = -64 + Math.sin(ang) * 38;
              if (k === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // STANCE 2: 健身形态 (Shared-Canvas 168x192 Aligned Boxing Rig — Zero Seams & Zero Detachment!)
          const weaveX = p.punchStep === 0 ? Math.sin(p.swayPhase * 1.3) * 3.0 : 0;
          const weaveY = p.punchStep === 0 ? -Math.abs(Math.cos(p.swayPhase * 1.3)) * 2.8 : 0;

          let lungeX = 0;
          let bodyTiltDeg = 0;
          let leadDx = 0, leadAng = Math.sin(p.swayPhase * 1.3) * 4;
          let rearDx = 0, rearAng = -Math.sin(p.swayPhase * 1.3) * 4;

          if (p.punchStep > 0) {
            const u = 1 - p.punchStepTimer / p.punchStepDur;
            const thrust = Math.sin(u * Math.PI);
            if (p.punchStep === 1) {
              // Punch 1: Fast Lead Jab
              lungeX = thrust * 7;
              bodyTiltDeg = thrust * 4;
              leadDx = thrust * 10;
              leadAng = thrust * 24;
              rearAng = -thrust * 6;
            } else if (p.punchStep === 2) {
              // Punch 2: Straight Cross
              lungeX = thrust * 11;
              bodyTiltDeg = thrust * 6;
              leadAng = -thrust * 8;
              rearDx = thrust * 16;
              rearAng = thrust * 20;
            } else if (p.punchStep === 3) {
              // Punch 3: Heavy Haymaker Finisher!
              const coil = u < 0.25 ? -(u / 0.25) * 5 : Math.sin(((u - 0.25) / 0.75) * Math.PI) * 16;
              const pThrust = u < 0.25 ? 0 : Math.sin(((u - 0.25) / 0.75) * Math.PI);
              lungeX = coil;
              bodyTiltDeg = pThrust * 9;
              leadDx = pThrust * 6;
              leadAng = pThrust * 16;
              rearDx = pThrust * 20;
              rearAng = pThrust * 26;
            }
          }

          ctx.translate(weaveX + lungeX, weaveY);
          ctx.rotate((bodyTiltDeg * Math.PI) / 180);

          const w = 122;
          const h = 140;
          const ox = -w * 0.5;
          const oy = -h + 10;
          const sxB = w / 168;
          const syB = h / 192;

          if (images.bin_box_body && images.bin_arm_lead && images.bin_arm_rear) {
            // 1. Lead Arm (front-right shoulder pivot: 115.1, 88.2)
            ctx.save();
            ctx.translate(ox + 115.1 * sxB + leadDx, oy + 88.2 * syB);
            ctx.rotate((leadAng * Math.PI) / 180);
            ctx.drawImage(images.bin_arm_lead, -115.1 * sxB, -88.2 * syB, w, h);
            ctx.restore();

            // 2. Boxer Body + Leaf Base
            ctx.drawImage(images.bin_box_body, ox, oy, w, h);

            // 3. Rear Power Cross Arm (left shoulder pivot: 36.9, 88.9)
            ctx.save();
            ctx.translate(ox + 36.9 * sxB + rearDx, oy + 88.9 * syB);
            ctx.rotate((rearAng * Math.PI) / 180);
            ctx.drawImage(images.bin_arm_rear, -36.9 * sxB, -88.9 * syB, w, h);
            ctx.restore();
          } else if (images.bin_box_full) {
            ctx.drawImage(images.bin_box_full, ox, oy, w, h);
          }
        }

        ctx.restore();

        // Sleek Hextech Stance-Switch Interactive Pill on Mouse Hover!
        if (isHovered) {
          ctx.save();
          const bw = 114, bh = 22;
          ctx.fillStyle = "rgba(7, 15, 28, 0.92)";
          chamferPath(ctx, -bw * 0.5, -146, bw, bh, 5);
          ctx.fill();
          ctx.strokeStyle = isArmor ? "#ffd54f" : "#0ac8b9";
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = "#f0e6d2";
          ctx.font = '700 11px "Microsoft YaHei", sans-serif';
          ctx.textAlign = "center";
          ctx.fillText(isArmor ? "点击切：健身出拳" : "点击切：钢背抗伤", 0, -131);
          ctx.restore();
        }

        ctx.restore();
        continue;
      }

      if (p.kind === "uzi") {
        // ==================== UZI ARTICULATED TROPHY-PRODUCE ACTION ====================
        // Stage 0 (sunTimer > 2.6s): Calm idle sway, arms & cup relaxed (+4.2px)
        // Stage 1 (1.75s < sunTimer <= 2.6s): Deep squat charge-up + trembling golden energy ring
        // Stage 2 (0s < sunTimer <= 1.75s): 3 joyous jumping trophy-hoist pumps overhead (-13px lift + sunburst!)
        // Stage 3 (sunProducePop > 0): Climax upward pop & smooth landing back into sunflower leaves
        let swayRot = Math.sin(p.swayPhase) * 0.044;
        let sx = 1 + Math.sin(p.swayPhase * 2) * 0.02;
        let sy = 1 - Math.sin(p.swayPhase * 2) * 0.02;
        let bodyJumpY = 0;
        let tremorX = 0;
        let armLiftPx = 4.2 + Math.sin(p.swayPhase * 2) * 0.7;
        let armTilt = 0;
        let glowIntensity = 0;

        if (p.sunProducePop > 0) {
          const popProg = 1 - p.sunProducePop / 0.58; // 0 -> 1
          const settle = Math.pow(1 - popProg, 2.1);
          bodyJumpY = -12.5 * settle;
          sx = 1 - 0.07 * settle + Math.sin(popProg * Math.PI) * 0.05;
          sy = 1 + 0.11 * settle;
          armLiftPx = 4.2 - 17.5 * settle;
          glowIntensity = settle;
        } else if (p.sunTimer <= 2.6 && p.sunTimer > 1.75) {
          // Stage 1: Squat & Charge-Up ("蹲身蓄力聚金光")
          const u = (2.6 - p.sunTimer) / 0.85; // 0 -> 1
          const crouch = Math.sin(u * Math.PI * 0.5);
          sx = 1 + 0.13 * crouch;
          sy = 1 - 0.14 * crouch;
          bodyJumpY = 5.5 * crouch;
          tremorX = Math.sin(state.time * 48) * (1.8 * crouch);
          armLiftPx = 4.2 + 3.8 * crouch;
          swayRot = Math.sin(state.time * 28) * 0.03 * crouch;
          glowIntensity = 0.25 + 0.35 * crouch;

          // Expanding golden charge ring around sunflower leaf base
          ctx.save();
          ctx.strokeStyle = `rgba(255, 215, 64, ${0.25 + 0.55 * crouch})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, -2, 34 + 14 * (1 - u), 10 + 4 * (1 - u), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (p.sunTimer <= 1.75) {
          // Stage 2: 3 Celebratory Jumping Trophy-Hoist Pumps ("狂喜三连蹦跳举杯！")
          const u = Math.max(0, Math.min(1, (1.75 - p.sunTimer) / 1.75)); // 0 -> 1
          const hop = Math.abs(Math.sin(u * 3 * Math.PI)); // 3 distinct upward pumps!
          const uncrouch = Math.min(1, u * 5.0);
          const amp = 0.72 + 0.28 * u;

          bodyJumpY = 5.5 * (1 - uncrouch) - hop * 12.5 * amp;
          sx = 1 + 0.07 * (1 - hop) - 0.06 * hop;
          sy = 1 - 0.07 * (1 - hop) + 0.10 * hop;
          swayRot = Math.sin(u * Math.PI * 3) * 0.105;
          armLiftPx = 4.2 - (4.5 + 12.5 * hop * amp) * uncrouch;
          armTilt = Math.sin(u * Math.PI * 6) * 0.055;
          glowIntensity = 0.55 + 0.45 * Math.max(u, hop);

          // Ground golden pulse ring synced with each jump!
          ctx.save();
          ctx.strokeStyle = `rgba(255, 224, 102, ${(1 - hop * 0.5) * 0.72})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, -1, 38 + hop * 10, 11 + hop * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Redraw responsive shadow squeeze when Uzi jumps into the air
        if (bodyJumpY < -1) {
          ctx.save();
          ctx.fillStyle = "rgba(255, 215, 64, 0.18)";
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.max(22, 38 + bodyJumpY * 0.7), Math.max(6, 11 + bodyJumpY * 0.2), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.translate(tremorX, bodyJumpY);
        ctx.rotate(swayRot);
        ctx.scale(sx, sy);

        // Golden Championship Sunburst & Halo behind hoisted Summoner's Cup!
        if (glowIntensity > 0.02) {
          const cupCenterY = -104 + armLiftPx;
          ctx.save();
          ctx.translate(0, cupCenterY);

          const haloR = 46 + 22 * glowIntensity;
          const halo = ctx.createRadialGradient(0, 0, 5, 0, 0, haloR);
          halo.addColorStop(0, `rgba(255, 248, 185, ${0.82 * glowIntensity})`);
          halo.addColorStop(0.5, `rgba(255, 202, 40, ${0.46 * glowIntensity})`);
          halo.addColorStop(1, "rgba(255, 160, 0, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, Math.PI * 2);
          ctx.fill();

          // Rotating 8-point Worlds golden rays when hoisting!
          if (glowIntensity > 0.42) {
            const rayAlpha = Math.min(1, (glowIntensity - 0.42) / 0.58) * 0.65;
            ctx.rotate(state.time * 2.6);
            ctx.fillStyle = `rgba(255, 236, 140, ${rayAlpha})`;
            for (let r = 0; r < 8; r++) {
              ctx.rotate(Math.PI / 4);
              ctx.beginPath();
              ctx.moveTo(-4, 0);
              ctx.lineTo(0, -(36 + 18 * glowIntensity));
              ctx.lineTo(4, 0);
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
        }

        if (images.uzi_body && images.uzi_arms_cup) {
          const w = 118;
          const h = 164;
          // 1. Articulated Raised Arms + World Championship Trophy (slides smoothly out of RNG sleeves!)
          ctx.save();
          ctx.translate(0, armLiftPx);
          ctx.rotate(armTilt);
          if (glowIntensity > 0.05) {
            ctx.filter = `brightness(${1 + 0.32 * glowIntensity}) saturate(${1 + 0.18 * glowIntensity})`;
          }
          ctx.drawImage(images.uzi_arms_cup, -w * 0.5, -h + 9, w, h);
          ctx.restore();

          // 2. Uzi Head + RNG Black-Gold Jersey Cuffs + Sunflower Petals & Leaf Collar
          ctx.save();
          if (glowIntensity > 0.15) {
            ctx.filter = `brightness(${1 + 0.14 * glowIntensity})`;
          }
          ctx.drawImage(images.uzi_body, -w * 0.5, -h + 9, w, h);
          ctx.restore();
        } else if (images.uzi_normal) {
          const w = 98;
          const h = 140;
          ctx.drawImage(images.uzi_normal, -w * 0.5, -h + 8, w, h);
        }
      } else if (p.kind === "jkl") {
        // ==================== 哥哥 JACKEYLOVE 3-PART ARTICULATED SINGING ANIMATION ====================
        const singPulse = p.jklSingGlow > 0 ? p.jklSingGlow / 0.36 : 0;
        const singBeat = p.attackAnim > 0 ? Math.sin((1 - p.attackAnim / 0.28) * Math.PI) : 0;
        const isSinging = singPulse > 0.02;
        const rowDir = (p.jklTargetRow || p.row) - p.row; // -1 (up), 0 (mid), +1 (down)

        // Concert floor ring under JackeyLove
        ctx.save();
        ctx.strokeStyle = isSinging
          ? `rgba(130, 185, 255, ${0.58 + 0.32 * singPulse})`
          : "rgba(120, 168, 255, 0.42)";
        ctx.lineWidth = isSinging ? 2.4 : 1.7;
        ctx.beginPath();
        ctx.ellipse(0, -1, 41 + singBeat * 4, 12.5 + singBeat * 1.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Rhythmic concert body groove (subtle bounce & torso sway)
        const bodyBounceY = isSinging ? -singBeat * 4.5 : -Math.abs(Math.sin(p.swayPhase)) * 1.5;
        const bodyTilt = Math.sin(p.swayPhase * (isSinging ? 2.2 : 1.0)) * (isSinging ? 0.055 : 0.032);
        const sx = 1 + singBeat * 0.045;
        const sy = 1 - singBeat * 0.035;

        ctx.translate(0, bodyBounceY);
        ctx.rotate(bodyTilt);
        ctx.scale(sx, sy);

        if (images.jkl_body && images.jkl_head && images.jkl_mic_arm) {
          const w = 116;
          const h = 150;
          const ox = -w * 0.5;
          const oy = -h + 10;
          const scaleX = w / 164;
          const scaleY = h / 212;

          // 1. TES Jersey Torso + 4-Leaf Base
          ctx.drawImage(images.jkl_body, ox, oy, w, h);

          // 2. Articulated Head (passionate singing nod & high-note tilt around neck pivot!)
          const neckX = ox + 79.4 * scaleX;
          const neckY = oy + 80.5 * scaleY;
          const headNodRad = isSinging
            ? (-0.11 * singBeat + Math.sin(p.swayPhase * 3.2) * 0.07 + rowDir * 0.06 * singPulse)
            : Math.sin(p.swayPhase * 1.2) * 0.045;
          ctx.save();
          ctx.translate(neckX, neckY);
          ctx.rotate(headNodRad);
          ctx.drawImage(images.jkl_head, -79.4 * scaleX, -80.5 * scaleY, w, h);
          ctx.restore();

          // 3. Articulated Microphone Arm (lifts mic up to mouth & pumps rhythmically on every note!)
          const elbowX = ox + 36.7 * scaleX;
          const elbowY = oy + 148.9 * scaleY;
          const micLiftY = isSinging ? -(4.5 + singBeat * 5.0) : 2.0 + Math.sin(p.swayPhase * 1.6) * 1.2;
          const micForwardX = isSinging ? 2.5 + singBeat * 3.0 : 0;
          const micRotRad = isSinging
            ? (-0.10 - singBeat * 0.09 + rowDir * 0.07 * singPulse)
            : 0.04 + Math.sin(p.swayPhase * 1.6) * 0.03;
          ctx.save();
          ctx.translate(elbowX + micForwardX, elbowY + micLiftY);
          ctx.rotate(micRotRad);
          if (singPulse > 0.1) {
            ctx.filter = `brightness(${1 + 0.14 * singPulse}) drop-shadow(0 0 6px rgba(120, 178, 255, 0.65))`;
          }
          ctx.drawImage(images.jkl_mic_arm, -36.7 * scaleX, -148.9 * scaleY, w, h);
          ctx.restore();

          // 4. Glowing Sonic Equalizer Arcs pouring directly from the raised microphone grille!
          if (singPulse > 0.02) {
            ctx.save();
            ctx.translate(10 + micForwardX, -76 + micLiftY);
            for (let wIdx = 0; wIdx < 2; wIdx++) {
              const rad = 13 + (1 - singPulse) * 34 + wIdx * 11;
              ctx.strokeStyle = `rgba(140, 195, 255, ${singPulse * (0.82 - wIdx * 0.28)})`;
              ctx.lineWidth = 2.4 - wIdx * 0.6;
              ctx.beginPath();
              ctx.arc(0, 0, rad, -0.78, 0.78);
              ctx.stroke();
            }
            ctx.restore();
          }
        } else if (images.jkl_normal) {
          const w = 104;
          const h = 142;
          ctx.drawImage(images.jkl_normal, -w * 0.5, -h + 9, w, h);
        }
      } else if (p.kind === "creme") {
        // ==================== 小奶油 CREME (YONE E+R ACTIVE ULTIMATE HERO) ====================
        const isReady = p.cremeCd <= 0 && !p.cremeCasting;
        const w = 112;
        const h = 149;

        if (p.cremeCasting) {
          // Anchored E Spirit Husk + Rotating Scarlet Azakana Floor Seal!
          ctx.save();
          ctx.scale(1, 0.34);
          ctx.rotate(state.time * 2.8);
          ctx.strokeStyle = "rgba(255, 36, 62, 0.92)";
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255, 214, 140, 0.85)";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, 32, 0, Math.PI * 2);
          ctx.stroke();
          // Azakana 4-point seal blades
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
            ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
            ctx.stroke();
          }
          ctx.restore();

          // Ethereal anchored Spirit Husk silhouette
          if (images.creme_spirit) {
            ctx.save();
            ctx.globalAlpha = 0.72 + Math.sin(state.time * 16) * 0.14;
            ctx.translate(0, -3 + Math.sin(state.time * 7) * 2.5);
            ctx.drawImage(images.creme_spirit, -w * 0.5, -h + 12, w, h);
            ctx.restore();
          }
        } else {
          // Poised idle breathing
          const sway = Math.sin(p.swayPhase * 1.1) * 0.025;
          const bob = Math.sin(p.swayPhase * 2.2) * 1.5;

          // Floor Pedestal Readiness / Radial Cooldown Indicator (sleek, integrated, zero clutter!)
          if (isReady) {
            const pulse = 0.65 + Math.sin(state.time * 5.2) * 0.35;
            // Subtle radiant scarlet-gold ready ring under stage pedestal
            ctx.save();
            ctx.scale(1, 0.32);
            ctx.strokeStyle = `rgba(255, 58, 82, ${0.72 * pulse})`;
            ctx.lineWidth = 4.0;
            ctx.shadowColor = "rgba(255, 36, 64, 0.9)";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(0, 0, 44 + (1 - pulse) * 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            // Sleek radial charge progress arc on the ground ring (0% -> 100%)
            const prog = Math.max(0, Math.min(1, 1 - p.cremeCd / (p.cremeCdMax || 15)));
            ctx.save();
            ctx.scale(1, 0.33);
            ctx.strokeStyle = "rgba(20, 24, 34, 0.75)";
            ctx.lineWidth = 6.0;
            ctx.beginPath();
            ctx.arc(0, 0, 43, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "rgba(235, 92, 98, 0.92)";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.arc(0, 0, 43, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(0, bob);
          ctx.rotate(sway);
          if (images.creme_normal) {
            if (!isReady) {
              ctx.filter = "brightness(0.84) saturate(0.82)";
            } else {
              ctx.filter = "drop-shadow(0 0 8px rgba(255, 62, 84, 0.38))";
            }
            ctx.drawImage(images.creme_normal, -w * 0.5, -h + 12, w, h);
          }
          ctx.restore();

          // Orbiting Dual-Blade Spirit Sparks (Crimson Azakana + Cold Steel) when READY!
          if (isReady) {
            for (let orb = 0; orb < 2; orb++) {
              const ang = state.time * 3.1 + orb * Math.PI;
              const ox = Math.cos(ang) * 38;
              const oy = -42 + Math.sin(ang) * 14;
              ctx.save();
              ctx.fillStyle = orb === 0 ? "#ff2e4d" : "#d8f5ff";
              ctx.shadowColor = orb === 0 ? "#ff1f42" : "#7ee6ff";
              ctx.shadowBlur = 10;
              drawDiamond(ctx, ox, oy, 4.2, 6.5, orb === 0 ? "#ff405e" : "#e6faff");
              ctx.restore();
            }
            // Crisp compact ready emblem at pedestal front lip
            ctx.save();
            ctx.fillStyle = "rgba(26, 8, 14, 0.90)";
            ctx.strokeStyle = "#f2c879";
            ctx.lineWidth = 1.2;
            chamferPath(ctx, -22, 4, 44, 16, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffe5a3";
            ctx.font = '800 9.5px "Microsoft YaHei", sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("E+R 就绪", 0, 12.2);
            ctx.restore();
          } else {
            // Compact cooldown timer badge right on pedestal front lip
            ctx.save();
            ctx.fillStyle = "rgba(12, 16, 26, 0.88)";
            ctx.strokeStyle = "rgba(200, 170, 110, 0.65)";
            ctx.lineWidth = 1.1;
            chamferPath(ctx, -18, 4, 36, 15, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#d9c6a3";
            ctx.font = '700 10px "Segoe UI", sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`${Math.ceil(p.cremeCd)}s`, 0, 11.8);
            ctx.restore();
          }
        }
      } else if (p.stealthStrikeAnim > 0) {
        const t = 1 - p.stealthStrikeAnim / 0.68;
        const lungeX = Math.sin(Math.min(1, t * 2.1) * Math.PI) * 28;

        ctx.strokeStyle = "rgba(80, 240, 255, 0.8)";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(lungeX + 28, -56, 48, -0.85, 0.85);
        ctx.stroke();

        if (images.knight_stealth) {
          const w = 172;
          const h = 128;
          ctx.drawImage(images.knight_stealth, -w * 0.46 + lungeX, -h + 8, w, h);
        }
      } else if (images.knight_normal) {
        let swayRot = Math.sin(p.swayPhase) * 0.038;
        let sx = 1 + Math.sin(p.swayPhase * 2) * 0.018;
        let sy = 1 - Math.sin(p.swayPhase * 2) * 0.018;

        // Subtle Peashooter puff-up anticipation right before firing!
        if (p.shootTimer > 0 && p.shootTimer < 0.22 && p.attackAnim <= 0) {
          const ant = 1 - p.shootTimer / 0.22;
          swayRot -= ant * 0.055;
          sx += ant * 0.075;
          sy -= ant * 0.055;
        } else if (p.attackAnim > 0) {
          const a = 1 - p.attackAnim / 0.34;
          const snap = Math.sin(a * Math.PI);
          swayRot += snap * 0.11;
          sx = 1 + snap * 0.11;
          sy = 1 - snap * 0.07;
        }

        ctx.rotate(swayRot);
        ctx.scale(sx, sy);
        const w = 116;
        const h = 118;
        ctx.drawImage(images.knight_normal, -w * 0.5, -h + 8, w, h);
      }

      ctx.restore();
    }
  }

  const BONE_PIVOTS = {
    zb_arm_front: [22.5, 12.0],
    zb_arm_back: [22.5, 12.0],
    zb_head_upper: [83.72, 120.12],
    zb_jaw: [50.44, 5.72],
    zb_shoe_front: [63.44, 12.48],
    zb_shoe_back: [63.44, 12.48],
    zb_pelvis: [44.2, 11.96],
    zb_back_thigh: [37.96, 9.88],
    zb_back_calf: [30.16, 10.4],
    zb_front_thigh: [21.84, 9.88],
    zb_front_shin: [12.48, 6.76],
    zb_torso: [81.12, 122.2],
    ig_part_flag_arm: [38, 189],
    ig_part_glow_arm: [2, 95],
    ig_part_body: [47, 109],
    // TheShy Mordekaiser Skeletal Pivots
    mk_mace_arm: [129.08, 72.52],
    mk_claw_arm: [26.32, 8.4],
    mk_thigh_back: [20.16, 7.0],
    mk_thigh_front: [20.16, 7.0],
    mk_boot_back: [23.24, 6.72],
    mk_boot_front: [23.24, 6.72],
    mk_torso: [59.64, 132.16],
    // Bin 健身形态 Boxing Pivots
    bin_box_body: [61.2, 153.68],
    bin_arm_lead: [18.7, 38.42],
    bin_arm_rear: [16.66, 15.98],
    // TheShy Sion Skeletal Pivots
    sn_torso: [54.72, 128.52],
    sn_axe_arm: [104.06, 22.88],
    sn_fist_arm: [15.98, 13.72],
    sn_leg_front: [40.8, 12.18],
    sn_leg_back: [40.12, 12.46]
  };

  function fkPoint(origin, dx, dy, deg) {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [origin[0] + dx * c - dy * s, origin[1] + dx * s + dy * c];
  }

  function drawBone(ctx, key, pos, deg, scaleX = 1, scaleY = 1) {
    const spr = images[key];
    const piv = BONE_PIVOTS[key];
    if (!spr || !piv) return;
    ctx.save();
    ctx.translate(pos[0], pos[1]);
    ctx.rotate((deg * Math.PI) / 180);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    ctx.drawImage(spr, -piv[0], -piv[1]);
    ctx.restore();
  }

  function computeLegPose(p, strideDamp, buckleDeg) {
    const thigh = (23.0 * Math.cos(p) + 2.0) * strideDamp;
    const swing = Math.max(0, -Math.sin(p)) * strideDamp;
    const stance = Math.max(0, Math.sin(p)) * strideDamp;
    const knee = -Math.pow(swing, 0.85) * 42.0 - stance * 5.0 - buckleDeg;
    const shoeWorld = (15.0 * mathCos(p) - 6.0 * swing) * strideDamp;
    return { thigh, knee, shoeWorld };
  }

  function mathCos(x) {
    return Math.cos(x);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawMordekaiserSkeleton(ctx, z, collapseEase) {
    const p = z.walkPhase;
    const bb = z.biteBlend;
    const inECast = z.eState !== "none";
    const strideDamp = inECast ? 0.12 : (1 - bb * 0.85) * (1 - collapseEase * 0.5);
    const buckle = collapseEase * 34;

    const bThigh = (19.0 * Math.cos(p) + 2.0) * strideDamp;
    const bKnee = -Math.pow(Math.max(0, -Math.sin(p)) * strideDamp, 0.85) * 32.0 - buckle;
    const fThigh = (19.0 * Math.cos(p + Math.PI) + 2.0) * strideDamp;
    const fKnee = -Math.pow(Math.max(0, -Math.sin(p + Math.PI)) * strideDamp, 0.85) * 32.0 - buckle;

    // Ground-locked iron sabaton sole calculation
    const bkRel = fkPoint([-10, 4], -8, 35.6, bThigh);
    const fkRel = fkPoint([10, 4], -8, 35.6, fThigh);
    const bSoleY = bkRel[1] + Math.cos(((bThigh + bKnee) * Math.PI) / 180) * 69;
    const fSoleY = fkRel[1] + Math.cos(((fThigh + fKnee) * Math.PI) / 180) * 69;
    const soleReach = Math.max(bSoleY, fSoleY);

    const hip = [4, -soleReach + bb * 3 + collapseEase * 22];

    // Torso & Nightfall Mace Angles
    let torsoAng = -3.0 + Math.sin(p * 2 - 0.5) * 3.0 * strideDamp;
    let clawAng = 10 - Math.cos(p - 0.3) * 14 * strideDamp;
    let maceAng = -6 + Math.cos(p - 0.3) * 11 * strideDamp;

    if (inECast) {
      // E Skill ("断魂一扼"): Left claw thrusts forward glowing emerald, then yanks back!
      const isPull = z.eState === "pull";
      const pullT = isPull ? Math.min(1, z.eTimer / 0.32) : 0;
      torsoAng = isPull ? -2 + pullT * 8 : -7;
      clawAng = isPull ? 62 - pullT * 48 : 62;
      maceAng = 14;
    } else if (bb > 0.02) {
      // Nightfall Overhead Mace Smash cycle (0..1):
      // 0..0.46: raise mace high back/overhead (+28 deg)
      // 0.46..0.58: violent downward SLAM (-64 deg) onto plant!
      // 0.58..1.0: heave heavy mace back to neutral (-6 deg)
      const sc = z.smashCycle;
      let targetMace = -6;
      let targetTorso = -4;
      if (sc < 0.46) {
        const u = sc / 0.46;
        const ease = Math.sin(u * Math.PI * 0.5);
        targetMace = lerp(-6, 28, ease);
        targetTorso = lerp(-4, 5, ease); // lean back slightly for massive wind-up!
      } else if (sc < 0.58) {
        const u = (sc - 0.46) / 0.12;
        const ease = u * u;
        targetMace = lerp(28, -64, ease);
        targetTorso = lerp(5, -12, ease); // slam forward!
      } else {
        const u = (sc - 0.58) / 0.42;
        const ease = 1 - Math.pow(1 - u, 2);
        targetMace = lerp(-64, -6, ease);
        targetTorso = lerp(-12, -4, ease);
      }
      maceAng = lerp(maceAng, targetMace, bb);
      torsoAng = lerp(torsoAng, targetTorso, bb);
      clawAng = lerp(clawAng, 22, bb);
    }

    torsoAng += collapseEase * 42;
    const torOrigin = [hip[0], hip[1] + 4];

    // 1. Back Claw Arm (with emerald soul glow during E cast!)
    const clawShoulder = fkPoint(torOrigin, -32, -48, torsoAng);
    drawBone(ctx, "mk_claw_arm", clawShoulder, torsoAng + clawAng);
    if (inECast) {
      const palmPos = fkPoint(clawShoulder, -20, 44, torsoAng + clawAng);
      const g = ctx.createRadialGradient(palmPos[0], palmPos[1], 2, palmPos[0], palmPos[1], 26);
      g.addColorStop(0, "rgba(120, 255, 215, 0.9)");
      g.addColorStop(1, "rgba(16, 200, 140, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(palmPos[0], palmPos[1], 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Back Iron Leg
    const bHip = [hip[0] - 10, hip[1] + 4];
    const bKneePos = fkPoint(bHip, -8, 35.6, bThigh);
    drawBone(ctx, "mk_thigh_back", bHip, bThigh);
    drawBone(ctx, "mk_boot_back", bKneePos, bThigh + bKnee);

    // 3. Front Iron Leg
    const fHip = [hip[0] + 10, hip[1] + 4];
    const fKneePos = fkPoint(fHip, -8, 35.6, fThigh);
    drawBone(ctx, "mk_thigh_front", fHip, fThigh);
    drawBone(ctx, "mk_boot_front", fKneePos, fThigh + fKnee);

    // 4. Armored Torso + TheShy Horned Helmet
    drawBone(ctx, "mk_torso", torOrigin, torsoAng);

    // 5. Foreground Nightfall Colossal Mace Arm!
    const maceShoulder = fkPoint(torOrigin, 22, -52, torsoAng);
    drawBone(ctx, "mk_mace_arm", maceShoulder, torsoAng + maceAng);
  }

  // Full 60 FPS Articulated Skeletal Renderer for TheShy Sion (Phase 1 Axe + 3s Revive + Phase 2 Crimson Berserk!)
  function drawSionSkeleton(ctx, z, collapseEase) {
    const p = z.walkPhase;
    const bb = z.biteBlend;
    const isReviving = z.reviveState === "reviving";
    const isRevived = z.reviveState === "revived";

    if (isReviving) {
      // 1.0s Fast Explosive Resurrection Choreography: kneel drop -> crimson surge -> roar rise!
      const prog = Math.max(0, Math.min(1, 1 - z.reviveTimer / 1.0)); // 0 -> 1
      let kneelDrop = 0;
      let torsoTilt = 0;
      let tremor = 0;
      if (prog < 0.25) {
        const u = prog / 0.25;
        kneelDrop = u * 36;
        torsoTilt = -u * 26;
      } else if (prog < 0.80) {
        const u = (prog - 0.25) / 0.55;
        kneelDrop = 36 - u * 8;
        torsoTilt = -26 + u * 8;
        tremor = Math.sin(state.time * 48) * (2.5 + u * 5.0);
      } else {
        const u = (prog - 0.80) / 0.20;
        kneelDrop = 28 * (1 - u);
        torsoTilt = -18 * (1 - u) + u * 12;
        tremor = Math.sin(state.time * 55) * 4.0 * (1 - u);
      }

      // Crimson Soul Furnace Necrotic Ritual Circle on grass!
      ctx.save();
      const pulse = 0.65 + 0.35 * Math.sin(state.time * 14);
      const rRad = 52 + prog * 34;
      const g = ctx.createRadialGradient(0, -10, 6, 0, -10, rRad);
      g.addColorStop(0, `rgba(255, 68, 52, ${0.55 * pulse})`);
      g.addColorStop(0.65, `rgba(180, 16, 24, ${0.32 * pulse})`);
      g.addColorStop(1, "rgba(120, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -4, rRad, rRad * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 86, 68, ${0.85 * pulse})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, -4, rRad * 0.85, rRad * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising crimson soul pillar behind Sion
      const pGrad = ctx.createLinearGradient(0, 0, 0, -210);
      pGrad.addColorStop(0, `rgba(255, 52, 42, ${0.42 * prog})`);
      pGrad.addColorStop(1, "rgba(255, 52, 42, 0)");
      ctx.fillStyle = pGrad;
      ctx.fillRect(-38, -210, 76, 206);
      ctx.restore();

      ctx.save();
      ctx.translate(tremor, kneelDrop);
      ctx.filter = `sepia(${0.45 * prog}) saturate(${1.4 + 2.2 * prog}) hue-rotate(${-35 * prog}deg) brightness(${1 + 0.35 * prog})`;
      const hip = [0, -82];
      drawBone(ctx, "sn_fist_arm", [hip[0] - 34, hip[1] - 64], torsoTilt + 38 - prog * 68);
      drawBone(ctx, "sn_leg_back", [hip[0] - 12, hip[1] - 2], 18);
      drawBone(ctx, "sn_leg_front", [hip[0] + 14, hip[1] - 2], -20);
      drawBone(ctx, "sn_torso", hip, torsoTilt);
      drawBone(ctx, "sn_fist_arm", [hip[0] + 34, hip[1] - 60], torsoTilt - 28 - prog * 55);
      ctx.restore();
      return;
    }

    const strideDamp = (1 - bb * 0.80) * (1 - collapseEase * 0.45);
    const legSwing = Math.sin(p) * (isRevived ? 28 : 19) * strideDamp;
    const bounce = Math.abs(Math.sin(p)) * (isRevived ? 8.5 : 4.5) * strideDamp;
    const hip = [2, -84 - bounce + collapseEase * 24];

    const walkTorso = (isRevived ? -12 : -5) + Math.sin(p * 2) * (isRevived ? 4.5 : 2.8);
    let torsoAng = lerp(walkTorso, isRevived ? -16 : -10, bb) + collapseEase * 44;

    // Arm animations: Phase 1 slow colossal axe cleave vs Phase 2 furious rapid bare-fist pummel!
    let frontArmAng = 6 + Math.sin(p) * 14;
    let backArmAng = 14 - Math.sin(p) * 16;

    if (!isRevived && bb > 0.1) {
      // Phase 1 Slow Overhead Battleaxe Cleave (1.68s per swing!)
      const sc = z.axeCycle || 0;
      let axeSwing = 0;
      if (sc < 0.44) {
        const u = sc / 0.44;
        axeSwing = -u * u * 78; // Heavy windup lifting colossal skull axe high overhead!
        torsoAng += u * 16;
      } else if (sc < 0.62) {
        const u = (sc - 0.44) / 0.18;
        axeSwing = -78 + u * u * 126; // Crushing downward cleave!
        torsoAng += 16 - u * 34;
      } else {
        const u = (sc - 0.62) / 0.38;
        axeSwing = 48 * (1 - u);
        torsoAng += -18 * (1 - u);
      }
      frontArmAng = lerp(frontArmAng, axeSwing, bb);
      backArmAng = lerp(backArmAng, 22 + Math.sin(sc * Math.PI * 2) * 14, bb);
    } else if (isRevived) {
      if (bb > 0.1) {
        // Phase 2 Furious 2x Speed Alternating Iron-Gauntlet Fists!
        frontArmAng = lerp(frontArmAng, 48 + Math.sin(z.chompPhase) * 42, bb);
        backArmAng = lerp(backArmAng, 48 - Math.sin(z.chompPhase) * 42, bb);
        torsoAng += Math.sin(z.chompPhase) * 6 * bb;
      } else {
        frontArmAng = -24 + Math.sin(p) * 34;
        backArmAng = 28 - Math.sin(p) * 34;
      }
    }

    ctx.save();
    if (isRevived && !z.charmed) {
      // Blazing Crimson Glory-in-Death Berserk Aura!
      ctx.filter = "sepia(0.55) saturate(3.2) hue-rotate(-36deg) brightness(1.12) drop-shadow(0 0 10px rgba(255, 42, 32, 0.85))";
    }

    const torOrigin = [hip[0], hip[1] + 2];
    const backShoulder = fkPoint(torOrigin, -36, -64, torsoAng);
    const frontShoulder = fkPoint(torOrigin, 34, -62, torsoAng);

    // 1. Back Arm (iron gauntlet fist)
    drawBone(ctx, "sn_fist_arm", backShoulder, torsoAng + backArmAng);
    // 2. Armored Warboot Legs
    drawBone(ctx, "sn_leg_back", [hip[0] - 12, hip[1] - 4], legSwing + collapseEase * 18);
    drawBone(ctx, "sn_leg_front", [hip[0] + 14, hip[1] - 2], -legSwing + collapseEase * 12);
    // 3. Hulking Torso + TheShy Grinning Head & Red Ribbon + Glowing Belly Furnace
    drawBone(ctx, "sn_torso", torOrigin, torsoAng);
    // 4. Foreground Weapon Arm (Phase 1 Colossal Skull Battleaxe | Phase 2 Enraged Bare Fist!)
    if (!isRevived) {
      drawBone(ctx, "sn_axe_arm", frontShoulder, torsoAng + frontArmAng);
    } else {
      drawBone(ctx, "sn_fist_arm", frontShoulder, torsoAng + frontArmAng);
    }
    ctx.restore();
  }

  function drawZombies() {
    const sorted = [...state.zombies].sort((a, b) => a.row - b.row || b.x - a.x);

    for (const z of sorted) {
      ctx.save();
      ctx.translate(z.x, z.footY);

      if (!z.knockedOut) {
        const sw = z.type === "morde" || z.type === "sion" ? 29 : 19;
        const sh = z.type === "morde" || z.type === "sion" ? 8.5 : 5.5;
        ctx.fillStyle = z.charmed ? "rgba(255, 80, 185, 0.34)" : "rgba(15, 32, 8, 0.36)";
        ctx.beginPath();
        ctx.ellipse(0, 0, sw, sh, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (z.knockedOut) {
        ctx.translate(0, -56);
        ctx.rotate(z.rot);
        ctx.translate(0, 56);
      }

      let collapseEase = 0;
      if (z.headless) {
        const c = Math.max(0, Math.min(1, 1 - z.headlessTimer / 0.74));
        collapseEase = c * c;
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, (c - 0.55) / 0.45));
      }

      // Charmed Ally Zombies flip horizontally to march RIGHT & glow rosy-magenta!
      if (z.charmed) {
        ctx.scale(-1, 1);
      }

      if (z.hitFlash > 0) {
        ctx.filter = "brightness(1.48) saturate(1.1)";
      } else if (z.charmed) {
        ctx.filter = "hue-rotate(-32deg) saturate(1.42) drop-shadow(0 0 8px rgba(255, 105, 198, 0.82))";
      }

      // Physical damped hit-recoil kickback on projectile/punch impact!
      if (z.hitRecoil > 0 && !z.knockedOut) {
        const rk = Math.sin(z.hitRecoil * Math.PI * 0.85) * z.hitRecoil;
        ctx.translate(rk * 5.5, 0);
        ctx.rotate(rk * 0.085);
      }

      ctx.scale(z.strideScale, z.strideScale);

      if (z.type === "sion") {
        drawSionSkeleton(ctx, z, collapseEase);
        ctx.restore();
        continue;
      }

      if (z.type === "morde") {
        drawMordekaiserSkeleton(ctx, z, collapseEase);
        ctx.restore();
        continue;
      }

      const p = z.walkPhase;
      const bb = z.biteBlend;
      const strideDamp = (1 - bb * 0.82) * (1 - collapseEase * 0.45);
      const buckle = collapseEase * 38;

      const backLeg = computeLegPose(p, strideDamp, buckle);
      const frontLeg = computeLegPose(p + Math.PI, strideDamp, buckle);

      const bkRel = fkPoint([-8, 4], -20, 52, backLeg.thigh);
      const baRel = fkPoint(bkRel, -8, 48, backLeg.thigh + backLeg.knee);
      const fkRel = fkPoint([8, 4], 1, 35, frontLeg.thigh);
      const faRel = fkPoint(fkRel, 30, 60, frontLeg.thigh + frontLeg.knee);
      const soleReachY = Math.max(baRel[1] + 23, faRel[1] + 23);

      const crouchDrop = bb * 3.5 + collapseEase * 18;
      const hip = [6, -soleReachY + crouchDrop];

      const walkTorso = -4.5 + z.leanBias + Math.sin(p * 2 - 0.55) * 4.2;
      const eatTorso = -10.5 + Math.sin(z.chompPhase) * 3.8;
      const torsoAng = lerp(walkTorso, eatTorso, bb) + collapseEase * 46;

      const bHip = [hip[0] - 8, hip[1] + 4];
      const bKnee = fkPoint(bHip, -20, 52, backLeg.thigh);
      const bAnk = fkPoint(bKnee, -8, 48, backLeg.thigh + backLeg.knee);

      const fHip = [hip[0] + 8, hip[1] + 4];
      const fKnee = fkPoint(fHip, 1, 35, frontLeg.thigh);
      const fAnk = fkPoint(fKnee, 30, 60, frontLeg.thigh + frontLeg.knee);

      if (z.type === "flag") {
        drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
        drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
        drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);

        drawBone(ctx, "zb_pelvis", [hip[0] + 2, hip[1] + 2], torsoAng * 0.4, 0.72, 0.92);

        drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
        drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
        drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);

        const bodyOrigin = [hip[0] + 2, hip[1] + 8];
        const glowShoulder = fkPoint(bodyOrigin, 28, -24, torsoAng);
        const flagShoulder = fkPoint(bodyOrigin, -36, -28, torsoAng);

        if (!z.lostArm) {
          const walkGlowAng = torsoAng - Math.cos(p) * 15;
          const eatGlowAng = torsoAng + 24 + Math.sin(z.chompPhase) * 18;
          drawBone(ctx, "ig_part_glow_arm", glowShoulder, lerp(walkGlowAng, eatGlowAng, bb));
        }

        drawBone(ctx, "ig_part_body", bodyOrigin, torsoAng);

        const walkFlagAng = torsoAng + Math.sin(p + 0.45) * 7.5;
        const eatFlagAng = torsoAng + 14 - Math.sin(z.chompPhase) * 14;
        drawBone(ctx, "ig_part_flag_arm", flagShoulder, lerp(walkFlagAng, eatFlagAng, bb));
      } else {
        const torOrigin = [hip[0] + 3, hip[1] + 6];

        const walkBackArm = torsoAng + 28 - Math.cos(p - 0.35) * 16;
        const eatBackArm = torsoAng + 56 - Math.sin(z.chompPhase) * 18;
        const backArmAng = lerp(walkBackArm, eatBackArm, bb) - collapseEase * 25;

        const walkFrontArm = torsoAng + 22 + Math.cos(p - 0.35) * 18;
        const eatFrontArm = torsoAng + 50 + Math.sin(z.chompPhase) * 20;
        const frontArmAng = lerp(walkFrontArm, eatFrontArm, bb) - collapseEase * 22;

        const backShoulder = fkPoint(torOrigin, -46, -80, torsoAng);
        drawBone(ctx, "zb_arm_back", backShoulder, backArmAng);

        drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
        drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
        drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);

        drawBone(ctx, "zb_pelvis", [hip[0], hip[1] + 2], torsoAng * 0.4);

        drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
        drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
        drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);

        drawBone(ctx, "zb_torso", torOrigin, torsoAng);

        if (!z.headless) {
          const walkHead = torsoAng * 0.65 + Math.sin(p * 2 - 1.15) * 5.2;
          const eatHead = torsoAng * 0.8 - 4 + Math.sin(z.chompPhase) * 6.5;
          const headAng = lerp(walkHead, eatHead, bb);

          const walkJaw = 3.0 + (0.5 + 0.5 * Math.sin(p - 0.4)) * 5.5;
          const eatJaw = 2.0 + Math.pow(0.5 + 0.5 * Math.sin(z.chompPhase), 1.3) * 16.5;
          const jawOpen = lerp(walkJaw, eatJaw, bb);

          const neckPos = fkPoint(torOrigin, -38, -88, torsoAng);
          const jawPos = fkPoint(neckPos, -5, -18, headAng);
          drawBone(ctx, "zb_jaw", jawPos, headAng - jawOpen);
          drawBone(ctx, "zb_head_upper", neckPos, headAng);
        }

        if (!z.lostArm) {
          const frontShoulder = fkPoint(torOrigin, -14, -90, torsoAng);
          drawBone(ctx, "zb_arm_front", frontShoulder, frontArmAng);
        }
      }

      ctx.restore();
    }

    for (const g of state.gibLimbs) {
      const spr = images[g.imgKey];
      if (!spr) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, g.life / 0.45);
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      const scale = g.gibScale || 0.55;
      ctx.drawImage(
        spr,
        (-spr.width * scale) * 0.5,
        (-spr.height * scale) * 0.5,
        spr.width * scale,
        spr.height * scale
      );
      ctx.restore();
    }
  }

  function drawMowers() {
    for (const m of state.mowers) {
      ctx.save();
      ctx.translate(m.x, m.footY);

      ctx.fillStyle = "rgba(0, 0, 0, 0.30)";
      ctx.beginPath();
      ctx.ellipse(5, -2, 29, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const chugY = m.state === "charging"
        ? Math.sin(m.animTime * 38) * 1.8
        : Math.sin(state.time * 10 + m.row) * 0.75;
      ctx.translate(0, chugY);

      if (images.sion_mower) {
        const w = 84;
        const h = 61;
        ctx.drawImage(images.sion_mower, -w * 0.5, -h + 4, w, h);
      }

      if (m.state === "charging") {
        const fIdx = Math.floor(m.animTime * 15) % 4;
        const fb = images[`sion_fireball_${fIdx}`] || images.sion_fireball_0;
        if (fb) {
          ctx.globalAlpha = 0.88;
          ctx.drawImage(fb, -62, -58, 128, 64);
        }
      }

      ctx.restore();
    }
  }

  function drawProjectiles() {
    // Draw Bin's Boxing Fist Wind Shockwaves!
    for (const pw of state.punchWaves) {
      ctx.save();
      const t = pw.life / pw.maxLife;
      ctx.globalAlpha = Math.min(1, t * 1.35);
      ctx.translate(pw.x, pw.y);
      const rad = pw.heavy ? 27 : 19;

      // Glowing crescent fist-wind arc + fist core!
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad * 1.25);
      g.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      g.addColorStop(0.5, pw.color);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.15, -1.1, 1.1);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = pw.heavy ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(4, 0, rad * 0.85, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    for (const pr of state.projectiles) {
      // ==================== 哥哥 JACKEYLOVE AUTHENTIC ARKNIGHTS SAKIKO MUSICAL STAFF & ORB VFX ====================
      if (pr.kind === "note" || pr.kind === "charm_note") {
        // 1. Silky Cobalt-Indigo-White 5-Line Musical Staff Ribbon + Embedded Mini Notes (丰川祥子五线谱流光!)
        if (pr.trail && pr.trail.length >= 3) {
          ctx.save();
          const tail = pr.trail[0];
          const head = pr.trail[pr.trail.length - 1];

          // Luminous outer cobalt-violet ribbon aura
          const glowGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          glowGrad.addColorStop(0, "rgba(74, 109, 255, 0)");
          glowGrad.addColorStop(0.5, "rgba(92, 133, 255, 0.24)");
          glowGrad.addColorStop(1, "rgba(184, 224, 255, 0.52)");
          ctx.strokeStyle = glowGrad;
          ctx.lineWidth = 17;
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let k = 0; k < pr.trail.length; k++) {
            const pt = pr.trail[k];
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          // Crisp glowing 5-line musical staff strands
          const staffGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          staffGrad.addColorStop(0, "rgba(92, 133, 255, 0)");
          staffGrad.addColorStop(0.45, "rgba(145, 192, 255, 0.58)");
          staffGrad.addColorStop(1, "rgba(240, 248, 255, 0.96)");
          ctx.strokeStyle = staffGrad;
          for (let lineIdx = -2; lineIdx <= 2; lineIdx++) {
            ctx.lineWidth = lineIdx === 0 ? 1.5 : 0.9;
            ctx.beginPath();
            for (let k = 0; k < pr.trail.length; k++) {
              const pt = pr.trail[k];
              const taper = k / (pr.trail.length - 1);
              const wave = Math.sin(pr.phase - k * 0.28) * 1.3 * taper;
              const py = pt.y + lineIdx * 3.3 * (0.55 + 0.45 * taper) + wave;
              if (k === 0) ctx.moveTo(pt.x, py);
              else ctx.lineTo(pt.x, py);
            }
            ctx.stroke();
          }

          // Delicate white mini musical notes riding along the glowing staff!
          if (pr.trail.length >= 10) {
            const midNode = pr.trail[Math.floor(pr.trail.length * 0.52)];
            ctx.fillStyle = "rgba(235, 246, 255, 0.86)";
            ctx.shadowColor = "#5c85ff";
            ctx.shadowBlur = 6;
            ctx.font = '800 10.5px "Segoe UI Symbol", sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("♪", midNode.x, midNode.y - 5);
          }
          ctx.restore();
        }

        // 2. Crystalline Sakiko Sapphire-Indigo-White Musical Note Orb!
        ctx.save();
        ctx.translate(pr.x, pr.y);
        const orbR = 13.5;
        const grad = ctx.createRadialGradient(0, 0, 1.5, 0, 0, orbR * 1.65);
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(0.32, "rgba(176, 218, 255, 0.94)");
        grad.addColorStop(0.62, "rgba(86, 114, 255, 0.68)");
        grad.addColorStop(1, "rgba(62, 54, 198, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, orbR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing crystalline orb rim
        ctx.strokeStyle = "rgba(224, 242, 255, 0.96)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, orbR * 0.78, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp white musical note emblem inside the glowing sphere
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#4263eb";
        ctx.shadowBlur = 8;
        ctx.font = '900 14px "Segoe UI Symbol", "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pr.glyph || "♪", 0, 1);
        ctx.restore();
        continue;
      }

      ctx.save();
      ctx.translate(pr.x, pr.y);

      if (pr.kind === "baby") {
        ctx.translate(0, Math.sin(pr.phase) * 2.5);
        if (images.baby_proj) {
          ctx.drawImage(images.baby_proj, -43, -21, 74, 42);
        }
      } else {
        const grad = ctx.createRadialGradient(0, 0, 2.5, 0, 0, 22);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        grad.addColorStop(0.5, "rgba(0, 229, 255, 0.65)");
        grad.addColorStop(1, "rgba(0, 184, 212, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(pr.rot);
        ctx.fillStyle = "#e0f7fa";
        ctx.strokeStyle = "#00838f";
        ctx.lineWidth = 1.8;
        for (let b = 0; b < 3; b++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, -3.2);
          ctx.lineTo(20, 0);
          ctx.lineTo(0, 3.2);
          ctx.lineTo(-5.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawTrophies() {
    for (const tr of state.fallingTrophies) {
      ctx.save();
      ctx.translate(tr.x, tr.y);
      const pulse = 0.5 + 0.5 * Math.sin(tr.phase * 1.6);
      const s = (1 + Math.sin(tr.phase) * 0.05) * 0.78;
      ctx.scale(s, s);

      // 1. High-contrast warm golden ground/backdrop spotlight disk
      const g = ctx.createRadialGradient(0, -28, 6, 0, -28, 52);
      g.addColorStop(0, "rgba(255, 248, 185, 0.95)");
      g.addColorStop(0.45, "rgba(255, 196, 24, 0.58)");
      g.addColorStop(0.78, "rgba(255, 160, 0, 0.24)");
      g.addColorStop(1, "rgba(255, 160, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -28, 52, 0, Math.PI * 2);
      ctx.fill();

      // 2. Rotating golden sunburst rays inside the halo
      ctx.save();
      ctx.translate(0, -28);
      ctx.rotate(state.time * 1.1 + tr.phase * 0.2);
      ctx.fillStyle = `rgba(255, 238, 130, ${0.26 + 0.14 * pulse})`;
      for (let r = 0; r < 8; r++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-5, -44);
        ctx.lineTo(5, -44);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Eye-catching Pulsing Double Golden Halo Ring (清晰醒目的双层高亮鎏金光圈!)
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 82, ${0.82 + 0.18 * pulse})`;
      ctx.lineWidth = 3.0;
      ctx.shadowColor = "#ffb300";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, -28, 36 + pulse * 3.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 250, 215, ${0.65 - 0.25 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -28, 42 + pulse * 5.0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4. Summoner's Cup with crisp golden rim glow
      if (images.trophy) {
        ctx.save();
        ctx.shadowColor = "#ffd54f";
        ctx.shadowBlur = 14;
        ctx.drawImage(images.trophy, -26, -69, 52, 82);
        ctx.restore();
      }
      ctx.restore();
    }

    if (state.victoryCup && !state.victoryCup.claimed) {
      const vc = state.victoryCup;
      ctx.save();
      ctx.translate(vc.x, vc.y);

      ctx.save();
      ctx.translate(0, -38);
      ctx.rotate(state.time * 0.8);
      ctx.fillStyle = "rgba(240, 230, 210, 0.32)";
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -70);
        ctx.lineTo(10, -70);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (images.trophy) {
        ctx.drawImage(images.trophy, -32, -88, 64, 102);
      }
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.kind === "ring") {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.r, pt.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha *= 0.45;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.r * 0.72, pt.r * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === "spark") {
        // Artisan velocity-aligned tapered impact spark (bright core + colored rim!)
        const ang = Math.atan2(pt.vy, pt.vx);
        const speedScale = Math.min(1.4, Math.hypot(pt.vx, pt.vy) / 140);
        const halfLen = (pt.len || 12) * (0.45 + 0.55 * speedScale);
        const halfW = Math.max(1.2, (pt.r || 2.5) * (pt.life / pt.maxLife));
        ctx.translate(pt.x, pt.y);
        ctx.rotate(ang);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(halfLen, 0);
        ctx.lineTo(0, halfW);
        ctx.lineTo(-halfLen * 0.9, 0);
        ctx.lineTo(0, -halfW);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(halfLen * 0.65, 0);
        ctx.lineTo(0, halfW * 0.45);
        ctx.lineTo(-halfLen * 0.45, 0);
        ctx.lineTo(0, -halfW * 0.45);
        ctx.closePath();
        ctx.fill();
      } else if (pt.kind === "droplet") {
        // Hand-inked PopCap cartoon teardrop splash!
        const ang = Math.atan2(pt.vy, pt.vx);
        const rad = Math.max(1.4, pt.r * (0.5 + 0.5 * (pt.life / pt.maxLife)));
        ctx.translate(pt.x, pt.y);
        ctx.rotate(ang);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = "rgba(24, 18, 12, 0.55)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(rad * 1.45, 0);
        ctx.quadraticCurveTo(0, rad * 1.05, -rad * 1.1, 0);
        ctx.quadraticCurveTo(0, -rad * 1.05, rad * 1.45, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pt.kind === "hit_pop") {
        // Hand-inked crisp comic impact star flash!
        const prog = 1 - pt.life / pt.maxLife;
        const rad = pt.r * (0.65 + prog * 0.65);
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot || 0);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const spikes = 6;
        for (let s = 0; s < spikes * 2; s++) {
          const r = s % 2 === 0 ? rad : rad * 0.36;
          const a = (s / (spikes * 2)) * Math.PI * 2;
          if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pt.kind === "star_flash") {
        // Authentic Arknights Sakiko X-cross diamond sonic burst (真音斩)!
        const p = pt.life / pt.maxLife;
        const rad = pt.r * (1.35 - p * 0.45);
        ctx.translate(pt.x, pt.y);
        // Outer indigo-violet bloom
        const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, rad * 0.85);
        bg.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        bg.addColorStop(0.45, pt.color);
        bg.addColorStop(1, "rgba(62, 54, 198, 0)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Razor-sharp glowing X-cross blades
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 16;
        for (let k = 0; k < 2; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -rad * 1.15);
          ctx.lineTo(rad * 0.14, 0);
          ctx.lineTo(0, rad * 1.15);
          ctx.lineTo(-rad * 0.14, 0);
          ctx.closePath();
          ctx.fill();
        }
      } else if (pt.kind === "note_glyph") {
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.font = `900 ${Math.round(pt.r || 14)}px "Segoe UI Symbol", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pt.glyph || "♪", pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ==================== HEXTECH BLACK-GOLD PRESTIGE HUD ====================
  function chamferPath(ctx, x, y, w, h, c) {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  function drawDiamond(ctx, cx, cy, rx, ry, fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  }

  function drawHextechHUD() {
    if (state.phase === "title" || state.phase === "intro") return;

    const lvl = currentLevel();
    const deck = lvl.deck;

    ctx.save();

    // 1. Top-Left Worlds Champion Deck Chassis
    const dx = 20, dy = 10, dw = 544, dh = 112;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const chassisGrad = ctx.createLinearGradient(0, dy, 0, dy + dh);
    chassisGrad.addColorStop(0, "rgba(9, 19, 36, 0.94)");
    chassisGrad.addColorStop(1, "rgba(5, 10, 20, 0.96)");
    ctx.fillStyle = chassisGrad;
    chamferPath(ctx, dx, dy, dw, dh, 11);
    ctx.fill();
    ctx.restore();

    const goldStroke = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    goldStroke.addColorStop(0, "#f0e6d2");
    goldStroke.addColorStop(0.45, "#c8aa6e");
    goldStroke.addColorStop(1, "#785a28");
    ctx.strokeStyle = goldStroke;
    ctx.lineWidth = 2.2;
    chamferPath(ctx, dx, dy, dw, dh, 11);
    ctx.stroke();

    ctx.strokeStyle = "rgba(200, 170, 110, 0.24)";
    ctx.lineWidth = 1;
    chamferPath(ctx, dx + 5, dy + 5, dw - 10, dh - 10, 8);
    ctx.stroke();

    drawDiamond(ctx, dx + dw * 0.5, dy, 6, 4, "#f0e6d2");
    drawDiamond(ctx, dx + dw * 0.5, dy + dh, 6, 4, "#c8aa6e");

    // Left Summoner's Cup Vault
    const vx = 30, vy = 17, vw = 94, vh = 98;
    const vaultGrad = ctx.createRadialGradient(vx + vw * 0.5, vy + 38, 4, vx + vw * 0.5, vy + 38, 52);
    vaultGrad.addColorStop(0, "rgba(18, 92, 182, 0.42)");
    vaultGrad.addColorStop(1, "rgba(4, 8, 16, 0.92)");
    ctx.fillStyle = vaultGrad;
    chamferPath(ctx, vx, vy, vw, vh, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(200, 170, 110, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (images.trophy) {
      ctx.drawImage(images.trophy, vx + 26, vy + 5, 42, 62);
    }

    ctx.strokeStyle = "rgba(200, 170, 110, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vx + 8, vy + 71);
    ctx.lineTo(vx + vw - 8, vy + 71);
    ctx.stroke();

    ctx.fillStyle = "#f0e6d2";
    ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(String(state.trophies), vx + vw * 0.5, vy + 91);

    ctx.strokeStyle = "rgba(200, 170, 110, 0.35)";
    ctx.beginPath();
    ctx.moveTo(131, dy + 14);
    ctx.lineTo(131, dy + dh - 14);
    ctx.stroke();

    // 5 Champion Deck Slots
    for (let s = 0; s < 5; s++) {
      const slotRect = getSeedSlotRect(s);
      ctx.fillStyle = "rgba(4, 8, 16, 0.88)";
      chamferPath(ctx, slotRect.x, slotRect.y, slotRect.w, slotRect.h, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 90, 40, 0.48)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const heroId = deck[s];
      if (!heroId) {
        if (images.worlds_mark) {
          ctx.save();
          ctx.globalAlpha = 0.13;
          ctx.drawImage(images.worlds_mark, slotRect.x + 18, slotRect.y + 27, 40, 42);
          ctx.restore();
        }
        continue;
      }

      const def = HERO_DEFS[heroId];
      const cardImg = images[def.cardKey];
      const cdLeft = state.cardCooldowns[heroId] || 0;
      const canUse = state.trophies >= def.cost && cdLeft <= 0;

      if (cardImg) {
        ctx.save();
        if (!canUse) ctx.filter = "brightness(0.58) saturate(0.55)";
        ctx.drawImage(cardImg, slotRect.x, slotRect.y, slotRect.w, slotRect.h);
        ctx.restore();
      }

      ctx.fillStyle = state.trophies >= def.cost ? "#f0e6d2" : "#e84057";
      ctx.font = '800 13.5px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(String(def.cost), slotRect.x + 34, slotRect.y + 90);

      if (cdLeft > 0) {
        const r = cdLeft / def.cdMax;
        const ch = slotRect.h * r;
        ctx.fillStyle = "rgba(4, 10, 22, 0.72)";
        ctx.fillRect(slotRect.x + 2, slotRect.y + 2, slotRect.w - 4, ch);
        ctx.strokeStyle = "#0ac8b9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(slotRect.x + 3, slotRect.y + ch);
        ctx.lineTo(slotRect.x + slotRect.w - 3, slotRect.y + ch);
        ctx.stroke();
      }

      if (state.selectedTool === heroId) {
        ctx.save();
        ctx.shadowColor = "#0ac8b9";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#0ac8b9";
        ctx.lineWidth = 2.4;
        chamferPath(ctx, slotRect.x, slotRect.y, slotRect.w, slotRect.h, 6);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 1b. Concise In-Game Card Click Tooltip Strip (appears cleanly right under the seed deck!)
    const tipHeroId = HERO_DEFS[state.selectedTool]
      ? state.selectedTool
      : state.cardTipTimer > 0 && HERO_DEFS[state.cardTipHero]
        ? state.cardTipHero
        : null;
    if (tipHeroId) {
      const tDef = HERO_DEFS[tipHeroId];
      const titleStr = `【${tDef.shortName}】`;
      const descStr = tDef.briefTip;
      ctx.save();
      ctx.font = '800 13px "Microsoft YaHei", sans-serif';
      const tw1 = ctx.measureText(titleStr).width;
      ctx.font = '600 12.5px "Microsoft YaHei", sans-serif';
      const tw2 = ctx.measureText(descStr).width;
      const boxX = 136;
      const boxY = 124;
      const boxW = Math.max(240, tw1 + tw2 + 30);
      const boxH = 30;
      ctx.fillStyle = "rgba(7, 14, 28, 0.90)";
      chamferPath(ctx, boxX, boxY, boxW, boxH, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 170, 110, 0.78)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe29a";
      ctx.font = '800 13px "Microsoft YaHei", sans-serif';
      ctx.fillText(titleStr, boxX + 12, boxY + boxH * 0.5);
      ctx.fillStyle = "#f0e6d2";
      ctx.font = '600 12.5px "Microsoft YaHei", sans-serif';
      ctx.fillText(descStr, boxX + 14 + tw1, boxY + boxH * 0.5);
      ctx.restore();
    }

    // 2. Hextech Shovel Module
    const shHover = inRect(state.mouseX, state.mouseY, UI_SHOVEL);
    const shActive = state.selectedTool === "shovel";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = shActive
      ? "rgba(12, 42, 54, 0.95)"
      : shHover
        ? "rgba(14, 26, 46, 0.95)"
        : "rgba(8, 16, 30, 0.93)";
    chamferPath(ctx, UI_SHOVEL.x, UI_SHOVEL.y, UI_SHOVEL.w, UI_SHOVEL.h, 9);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = shActive ? "#0ac8b9" : "#c8aa6e";
    ctx.lineWidth = shActive ? 2.4 : 1.8;
    chamferPath(ctx, UI_SHOVEL.x, UI_SHOVEL.y, UI_SHOVEL.w, UI_SHOVEL.h, 9);
    ctx.stroke();

    if (!shActive) {
      drawHextechSpade(ctx, UI_SHOVEL.x + UI_SHOVEL.w * 0.5, UI_SHOVEL.y + UI_SHOVEL.h * 0.5, 1.0);
    }

    // 3. Top-Right Worlds Menu Button
    const menuHover = inRect(state.mouseX, state.mouseY, UI_MENU_BTN);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = menuHover ? "rgba(16, 30, 52, 0.96)" : "rgba(8, 16, 30, 0.92)";
    chamferPath(ctx, UI_MENU_BTN.x, UI_MENU_BTN.y, UI_MENU_BTN.w, UI_MENU_BTN.h, 9);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = menuHover ? "#f0e6d2" : "#c8aa6e";
    ctx.lineWidth = 1.8;
    chamferPath(ctx, UI_MENU_BTN.x, UI_MENU_BTN.y, UI_MENU_BTN.w, UI_MENU_BTN.h, 9);
    ctx.stroke();

    if (images.worlds_mark) {
      ctx.drawImage(images.worlds_mark, UI_MENU_BTN.x + 18, UI_MENU_BTN.y + 9, 22, 24);
    }
    ctx.fillStyle = "#f0e6d2";
    ctx.font = '800 15px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("战术菜单", UI_MENU_BTN.x + 47, UI_MENU_BTN.y + 27);

    // 4. Bottom-Right Worlds Wave Progress Gauge
    if (state.firstZombieSpawned) {
      const prog = Math.min(1, state.spawnedIndex / lvl.waves.length);
      const px = 1015, py = 678, pw = 338, ph = 36;

      ctx.save();
      ctx.fillStyle = "rgba(6, 12, 24, 0.9)";
      chamferPath(ctx, px, py, pw, ph, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 170, 110, 0.75)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (images.worlds_mark) {
        ctx.drawImage(images.worlds_mark, px + 11, py + 7, 20, 22);
      }
      ctx.fillStyle = "#c8aa6e";
      ctx.font = '800 12.5px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(`STAGE ${lvl.id}`, px + 36, py + 23);

      const barX = px + 118, barY = py + 12, barW = 204, barH = 12;
      ctx.fillStyle = "#040811";
      chamferPath(ctx, barX, barY, barW, barH, 3);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 170, 110, 0.42)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const fw = Math.max(0, (barW - 4) * prog);
      if (fw > 0) {
        const barGrad = ctx.createLinearGradient(barX + barW - fw, 0, barX + barW, 0);
        barGrad.addColorStop(0, "#0ac8b9");
        barGrad.addColorStop(1, "#1258a8");
        ctx.fillStyle = barGrad;
        ctx.fillRect(barX + barW - 2 - fw, barY + 2, fw, barH - 4);
      }

      const flagLift = prog >= 0.6 ? 5 : 0;
      ctx.strokeStyle = "#f0e6d2";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(barX + 12, barY + 10);
      ctx.lineTo(barX + 12, barY - 12 - flagLift);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(barX + 13, barY - 12 - flagLift, 17, 11);
      ctx.fillStyle = "#09101d";
      ctx.font = "900 8px Arial";
      ctx.textAlign = "center";
      ctx.fillText("IG", barX + 21.5, barY - 3.5 - flagLift);

      if (images.zombie_head) {
        const hx = barX + barW - 2 - fw;
        ctx.drawImage(images.zombie_head, hx - 12, barY - 7, 24, 24);
      }
      ctx.restore();
    }

    // 5. Center Broadcast Banners
    if (state.phase === "readyset") {
      const labels = ["防线就绪", "部署选手", "全军出击"];
      const sub = ["PREPARE DEFENSES", "DEPLOY CHAMPIONS", "DEFEND THE CUP"];
      drawHextechBanner(
        ctx,
        labels[state.readyStep] || "",
        sub[state.readyStep] || "",
        state.readyStep === 2 ? "#0ac8b9" : "#c8aa6e"
      );
    } else if (state.hugeWaveBannerTimer > 0) {
      drawHextechBanner(
        ctx,
        "一大波姜丝即将来袭",
        "FINAL WAVE APPROACHING · IG FLAGSHIP & MORDEKAISER",
        "#e84057"
      );
    }

    // 6. Cursor Follower
    if (state.phase === "playing" && state.selectedTool) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      const heroDef = HERO_DEFS[state.selectedTool];
      if (heroDef && images[heroDef.spriteKey]) {
        const w = heroDef.id === "uzi" ? 68 : heroDef.id === "bin" ? 74 : heroDef.id === "jkl" ? 72 : heroDef.id === "creme" ? 76 : 76;
        const h = heroDef.id === "uzi" ? 96 : heroDef.id === "bin" ? 92 : heroDef.id === "jkl" ? 96 : heroDef.id === "creme" ? 100 : 78;
        ctx.drawImage(images[heroDef.spriteKey], state.mouseX - w * 0.5, state.mouseY - h * 0.58, w, h);
      } else if (state.selectedTool === "shovel") {
        drawHextechSpade(ctx, state.mouseX, state.mouseY, 1.05);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawHextechBanner(ctx, mainText, subText, accentColor) {
    ctx.save();
    const cy = canvas.height * 0.48;
    const bw = 760, bh = 96;
    const bx = (canvas.width - bw) * 0.5;
    const by = cy - bh * 0.5;

    const ribGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    ribGrad.addColorStop(0, "rgba(6, 12, 24, 0)");
    ribGrad.addColorStop(0.18, "rgba(6, 12, 24, 0.92)");
    ribGrad.addColorStop(0.5, "rgba(10, 20, 38, 0.96)");
    ribGrad.addColorStop(0.82, "rgba(6, 12, 24, 0.92)");
    ribGrad.addColorStop(1, "rgba(6, 12, 24, 0)");
    ctx.fillStyle = ribGrad;
    ctx.fillRect(bx, by, bw, bh);

    const lineGrad = ctx.createLinearGradient(bx + 40, 0, bx + bw - 40, 0);
    lineGrad.addColorStop(0, "rgba(200, 170, 110, 0)");
    lineGrad.addColorStop(0.5, accentColor);
    lineGrad.addColorStop(1, "rgba(200, 170, 110, 0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 40, by);
    ctx.lineTo(bx + bw - 40, by);
    ctx.moveTo(bx + 40, by + bh);
    ctx.lineTo(bx + bw - 40, by + bh);
    ctx.stroke();

    drawDiamond(ctx, canvas.width * 0.5, by, 7, 4, "#f0e6d2");
    drawDiamond(ctx, canvas.width * 0.5, by + bh, 7, 4, accentColor);

    if (images.worlds_mark) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.drawImage(images.worlds_mark, canvas.width * 0.5 - 38, cy - 40, 76, 80);
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = accentColor;
    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.fillText(subText, canvas.width * 0.5, by + 25);

    ctx.fillStyle = "#f0e6d2";
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 10;
    ctx.font = '900 38px "Microsoft YaHei", sans-serif';
    ctx.fillText(mainText, canvas.width * 0.5, by + 70);

    ctx.restore();
  }

  function drawHextechSpade(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(-0.55);

    ctx.strokeStyle = "#c8aa6e";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 6);
    ctx.moveTo(-6, -20);
    ctx.lineTo(6, -20);
    ctx.stroke();

    const bladeGrad = ctx.createLinearGradient(-10, 4, 10, 24);
    bladeGrad.addColorStop(0, "#f0e6d2");
    bladeGrad.addColorStop(0.5, "#94a9b8");
    bladeGrad.addColorStop(1, "#455a64");
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = "#c8aa6e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.lineTo(10, 4);
    ctx.lineTo(8, 17);
    ctx.lineTo(0, 24);
    ctx.lineTo(-8, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawDiamond(ctx, 0, 9, 3.5, 4.5, "#0ac8b9");
    ctx.restore();
  }

  // ==================== 活体手绘氛围（飘云、暖阳斜光、蒲公英微尘、主界面实景群像） ====================
  const AMBIENT_MOTES = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 83 + 40) % 1376,
    y: 120 + ((i * 137) % 560),
    r: 1.4 + (i % 3) * 0.7,
    speedX: 10 + (i % 5) * 4.5,
    phase: i * 1.13
  }));

  function drawPaintedAtmosphere() {
    const t = state.time;
    ctx.save();

    // 1. Soft hand-painted sunlit clouds drifting across the top sky behind the fence
    const clouds = [
      { base: 140, y: 38, s: 1.0, spd: 8.5 },
      { base: 620, y: 26, s: 0.82, spd: 6.2 },
      { base: 1080, y: 44, s: 1.12, spd: 9.8 }
    ];
    for (const c of clouds) {
      const cx = ((c.base + t * c.spd) % 1560) - 90;
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.scale(c.s, c.s);
      ctx.fillStyle = "rgba(255, 250, 234, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, 4, 44, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(-22, 7, 26, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(24, 6, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Gentle warm afternoon sunbeams angling across the front yard
    const beamAlpha = 0.042 + 0.014 * Math.sin(t * 0.75);
    const beamGrad = ctx.createLinearGradient(120, 0, 880, 620);
    beamGrad.addColorStop(0, `rgba(255, 244, 198, ${beamAlpha * 1.35})`);
    beamGrad.addColorStop(0.55, `rgba(255, 232, 165, ${beamAlpha * 0.65})`);
    beamGrad.addColorStop(1, "rgba(255, 224, 140, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(160, 0);
    ctx.lineTo(490, 0);
    ctx.lineTo(940, 726);
    ctx.lineTo(540, 726);
    ctx.closePath();
    ctx.fill();

    // 3. Drifting sunlit dandelion seeds / warm pollen motes
    for (const m of AMBIENT_MOTES) {
      const mx = (m.x + t * m.speedX) % 1396 - 10;
      const my = m.y + Math.sin(t * 1.15 + m.phase) * 18;
      const ma = 0.24 + 0.22 * Math.sin(t * 2.1 + m.phase);
      ctx.fillStyle = `rgba(255, 250, 212, ${ma})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSunlitOverlay() {
    // Ultra-subtle warm storybook edge vignette that binds sprites & painted yard together
    ctx.save();
    const vig = ctx.createRadialGradient(
      canvas.width * 0.5, canvas.height * 0.48, canvas.width * 0.34,
      canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.66
    );
    vig.addColorStop(0, "rgba(255, 240, 190, 0)");
    vig.addColorStop(1, "rgba(28, 19, 8, 0.20)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function drawTitleDiorama() {
    const t = state.time;
    const lvl = currentLevel();

    // Showcase Defenders on left lawn (Rows 1, 2, 3)
    const heroShowcase = [];
    if (lvl.deck.includes("uzi")) heroShowcase.push({ kind: "uzi", row: 1, col: 1 });
    if (lvl.deck.includes("jkl")) heroShowcase.push({ kind: "jkl", row: 2, col: 1 });
    else heroShowcase.push({ kind: "knight", row: 2, col: 1 });
    if (lvl.deck.includes("bin")) heroShowcase.push({ kind: "bin", row: 3, col: 2 });

    for (const h of heroShowcase) {
      const cell = getCellRect(h.row, h.col);
      ctx.save();
      ctx.translate(cell.cx, cell.footY);
      ctx.fillStyle = "rgba(22, 46, 10, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 39, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const sway = Math.sin(t * 3.4 + h.row) * 0.045;
      const sx = 1 + Math.sin(t * 6.8 + h.row) * 0.02;
      const sy = 1 - Math.sin(t * 6.8 + h.row) * 0.02;

      if (h.kind === "uzi" && images.uzi_body && images.uzi_arms_cup) {
        const hoistPulse = Math.max(0, Math.sin(t * 1.4) - 0.35) / 0.65;
        const armLift = 4 - hoistPulse * 14;
        ctx.rotate(sway);
        ctx.scale(sx, sy);
        if (hoistPulse > 0.1) {
          const halo = ctx.createRadialGradient(0, -104 + armLift, 6, 0, -104 + armLift, 52);
          halo.addColorStop(0, `rgba(255, 242, 168, ${0.65 * hoistPulse})`);
          halo.addColorStop(1, "rgba(255, 195, 24, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, -104 + armLift, 52, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.drawImage(images.uzi_arms_cup, -59, -155 + armLift, 118, 164);
        ctx.drawImage(images.uzi_body, -59, -155, 118, 164);
      } else if (h.kind === "jkl" && images.jkl_normal) {
        ctx.rotate(sway);
        ctx.scale(sx, sy);
        ctx.drawImage(images.jkl_normal, -52, -133, 104, 142);
      } else if (h.kind === "bin" && images.bin_box_full) {
        const bounceY = -Math.abs(Math.sin(t * 4.2)) * 3.2;
        ctx.translate(Math.sin(t * 2.1) * 2.5, bounceY);
        ctx.scale(sx, sy);
        ctx.drawImage(images.bin_box_full, -52, -121, 104, 129);
      } else if (h.kind === "knight" && images.knight_normal) {
        ctx.rotate(sway);
        ctx.scale(sx, sy);
        ctx.drawImage(images.knight_normal, -58, -110, 116, 118);
      }
      ctx.restore();
    }

    // Showcase Animated Skeletal Zombies eyeing the yard on the right!
    const zActors = [
      { type: "normal", row: 1, x: 1125 + Math.sin(t * 0.7) * 14, scale: 0.48 },
      { type: "flag", row: 2, x: 1205 + Math.sin(t * 0.8 + 1.2) * 12, scale: 0.60 }
    ];
    if (lvl.id === "1-4") {
      zActors.push({ type: "sion", row: 3, x: 1135 + Math.sin(t * 0.65 + 2.2) * 10, scale: 0.78 });
    } else if (lvl.id !== "1-1") {
      zActors.push({ type: "morde", row: 3, x: 1140 + Math.sin(t * 0.65 + 2.2) * 10, scale: 0.84 });
    }
    for (const za of zActors) {
      const cell = getCellRect(za.row, 8);
      const mockZ = {
        type: za.type,
        walkPhase: t * (za.type === "sion" ? 1.25 : za.type === "morde" ? 1.55 : 1.75) + za.row,
        biteBlend: 0,
        chompPhase: 0,
        leanBias: 0,
        lostArm: false,
        headless: false,
        reviveState: "alive",
        reviveTimer: 0,
        axeCycle: 0,
        charmed: false,
        eState: "none",
        eTimer: 0,
        smashCycle: 0
      };
      ctx.save();
      ctx.translate(za.x, cell.footY);
      ctx.fillStyle = "rgba(18, 36, 8, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, 0, za.type === "morde" || za.type === "sion" ? 38 : 24, za.type === "morde" || za.type === "sion" ? 11 : 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.scale(za.scale, za.scale);

      if (za.type === "sion") {
        drawSionSkeleton(ctx, mockZ, 0);
      } else if (za.type === "morde") {
        drawMordekaiserSkeleton(ctx, mockZ, 0);
      } else {
        const p = mockZ.walkPhase;
        const backLeg = computeLegPose(p, 0.45, 0);
        const frontLeg = computeLegPose(p + Math.PI, 0.45, 0);
        const bkRel = fkPoint([-8, 4], -20, 52, backLeg.thigh);
        const baRel = fkPoint(bkRel, -8, 48, backLeg.thigh + backLeg.knee);
        const fkRel = fkPoint([8, 4], 1, 35, frontLeg.thigh);
        const faRel = fkPoint(fkRel, 30, 60, frontLeg.thigh + frontLeg.knee);
        const soleReachY = Math.max(baRel[1] + 23, faRel[1] + 23);
        const hip = [6, -soleReachY];
        const torsoAng = -4.5 + Math.sin(p * 2 - 0.55) * 4.0;
        const bHip = [hip[0] - 8, hip[1] + 4];
        const bKnee = fkPoint(bHip, -20, 52, backLeg.thigh);
        const bAnk = fkPoint(bKnee, -8, 48, backLeg.thigh + backLeg.knee);
        const fHip = [hip[0] + 8, hip[1] + 4];
        const fKnee = fkPoint(fHip, 1, 35, frontLeg.thigh);
        const fAnk = fkPoint(fKnee, 30, 60, frontLeg.thigh + frontLeg.knee);

        if (za.type === "flag") {
          drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
          drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
          drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);
          drawBone(ctx, "zb_pelvis", [hip[0] + 2, hip[1] + 2], torsoAng * 0.4, 0.72, 0.92);
          drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
          drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
          drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);
          const bodyOrigin = [hip[0] + 2, hip[1] + 8];
          drawBone(ctx, "ig_part_glow_arm", fkPoint(bodyOrigin, 28, -24, torsoAng), torsoAng - Math.cos(p) * 14);
          drawBone(ctx, "ig_part_body", bodyOrigin, torsoAng);
          drawBone(ctx, "ig_part_flag_arm", fkPoint(bodyOrigin, -36, -28, torsoAng), torsoAng + Math.sin(p + 0.45) * 7.5);
        } else {
          const torOrigin = [hip[0] + 3, hip[1] + 6];
          drawBone(ctx, "zb_arm_back", fkPoint(torOrigin, -46, -68, torsoAng), torsoAng + 16 - Math.cos(p - 0.35) * 16);
          drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
          drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
          drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);
          drawBone(ctx, "zb_pelvis", [hip[0], hip[1] + 2], torsoAng * 0.4);
          drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
          drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
          drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);
          drawBone(ctx, "zb_torso", torOrigin, torsoAng);
          const headAng = torsoAng * 0.65 + Math.sin(p * 2 - 1.15) * 5.0;
          const neckPos = fkPoint(torOrigin, -38, -88, torsoAng);
          drawBone(ctx, "zb_jaw", fkPoint(neckPos, -5, -18, headAng), headAng - 5);
          drawBone(ctx, "zb_head_upper", neckPos, headAng);
          drawBone(ctx, "zb_arm_front", fkPoint(torOrigin, -18, -68, torsoAng), torsoAng + 13 + Math.cos(p - 0.35) * 18);
        }
      }
      ctx.restore();
    }
  }

  // ==================== 小奶油 CREME: YONE E+R CINEMATIC VFX RENDERER ====================
  function drawYoneCrossedBlades(ctx, x, y, scale, alpha, crossed = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    // Blade 1: Cold Steel Katana (Silver-Cyan)
    ctx.save();
    ctx.rotate(crossed ? -0.58 : -0.22);
    const gSteel = ctx.createLinearGradient(-56, 0, 56, 0);
    gSteel.addColorStop(0, "rgba(150, 210, 245, 0.0)");
    gSteel.addColorStop(0.25, "#b8e9ff");
    gSteel.addColorStop(0.75, "#ffffff");
    gSteel.addColorStop(1, "rgba(210, 245, 255, 0.0)");
    ctx.fillStyle = gSteel;
    ctx.shadowColor = "#7fe0ff";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.quadraticCurveTo(0, -6.5, 62, 0);
    ctx.quadraticCurveTo(0, 3.2, -58, 0);
    ctx.fill();
    ctx.restore();

    // Blade 2: Azakana Demon Katana (Molten Crimson-Obsidian)
    ctx.save();
    ctx.rotate(crossed ? 0.58 : 0.22);
    const gRed = ctx.createLinearGradient(-58, 0, 58, 0);
    gRed.addColorStop(0, "rgba(180, 12, 34, 0.0)");
    gRed.addColorStop(0.25, "#ff1e42");
    gRed.addColorStop(0.72, "#ff99a8");
    gRed.addColorStop(1, "rgba(255, 42, 72, 0.0)");
    ctx.fillStyle = gRed;
    ctx.shadowColor = "#ff1439";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.quadraticCurveTo(0, -7.2, 66, 0);
    ctx.quadraticCurveTo(0, 3.5, -60, 0);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawAzakanaMark(ctx, x, y, pulse, tighten = 0) {
    ctx.save();
    ctx.translate(x, y);
    const sc = (1.05 - tighten * 0.26) * (0.95 + Math.sin(pulse * 12) * 0.08);
    ctx.scale(sc, sc);

    // Dark obsidian aura behind mark
    const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    rg.addColorStop(0, "rgba(255, 26, 56, 0.78)");
    rg.addColorStop(0.55, "rgba(140, 8, 28, 0.45)");
    rg.addColorStop(1, "rgba(20, 0, 8, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Horned Azakana Demon Mask Diamond Crest (Signature Yone E Mark!)
    ctx.shadowColor = "#ff1f42";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "#ff2b4d";
    ctx.fillStyle = "#1a050c";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(13, -4);
    ctx.lineTo(0, 18);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin sweeping crimson demon horns
    ctx.strokeStyle = "#ff5c77";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.quadraticCurveTo(-22, -16, -15, -26);
    ctx.moveTo(10, -8);
    ctx.quadraticCurveTo(22, -16, 15, -26);
    ctx.stroke();

    // Glowing golden-white vertical slit eye in center
    ctx.fillStyle = "#fff1c2";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(3.5, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-3.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCremeSkills() {
    for (const sk of state.cremeSkills) {
      const cy = sk.footY - 37;
      const laneW = sk.endX - sk.originX;

      // 1. Fate Sealed Dual-Rail Ink Corridor (Phase 1 -> Phase 3)
      if (sk.elapsed < sk.tSnapStart + 0.12) {
        ctx.save();
        let corrAlpha = 1.0;
        if (sk.elapsed < sk.tDashStart) {
          corrAlpha = Math.min(1, sk.elapsed / 0.18);
        } else if (sk.elapsed > sk.tDashEnd) {
          corrAlpha = Math.max(0, 1 - (sk.elapsed - sk.tDashEnd) / 0.44);
        }
        const halfH = sk.elapsed < sk.tDashStart
          ? 34 - (sk.elapsed / sk.tDashStart) * 8
          : 27;

        // Deep obsidian ink shadow strip
        const gLane = ctx.createLinearGradient(sk.originX, 0, sk.endX, 0);
        gLane.addColorStop(0, `rgba(14, 4, 12, ${corrAlpha * 0.68})`);
        gLane.addColorStop(0.5, `rgba(92, 6, 22, ${corrAlpha * 0.56})`);
        gLane.addColorStop(1, `rgba(255, 28, 56, ${corrAlpha * 0.16})`);
        ctx.fillStyle = gLane;
        ctx.fillRect(sk.originX - 18, cy - halfH, laneW + 36, halfH * 2);

        // Twin razor crimson outer rails
        ctx.strokeStyle = `rgba(255, 38, 66, ${corrAlpha * 0.94})`;
        ctx.shadowColor = "#ff1838";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sk.originX - 14, cy - halfH);
        ctx.lineTo(sk.endX + 18, cy - halfH);
        ctx.moveTo(sk.originX - 14, cy + halfH);
        ctx.lineTo(sk.endX + 18, cy + halfH);
        ctx.stroke();

        // Central silver-steel blade guideline + Ionian chevron ticks
        ctx.strokeStyle = `rgba(225, 246, 255, ${corrAlpha * 0.85})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(sk.originX, cy);
        ctx.lineTo(sk.endX, cy);
        ctx.stroke();

        const chevCount = Math.max(4, Math.floor(laneW / 120));
        for (let k = 0; k < chevCount; k++) {
          const cx = sk.originX + ((k + 0.5) / chevCount) * laneW + ((sk.elapsed * 260) % 120) - 60;
          if (cx < sk.originX || cx > sk.endX) continue;
          ctx.strokeStyle = `rgba(255, 110, 128, ${corrAlpha * 0.55})`;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(cx - 12, cy - halfH * 0.62);
          ctx.lineTo(cx + 12, cy);
          ctx.lineTo(cx - 12, cy + halfH * 0.62);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Twin Colossal Steel + Crimson Diagonal X-Cross Slash Wave (Phase 2 -> Phase 3)
      if (sk.elapsed >= sk.tDashStart && sk.elapsed <= sk.tSnapStart) {
        const dashProg = Math.min(1, (sk.elapsed - sk.tDashStart) / (sk.tDashEnd - sk.tDashStart));
        const fade = sk.elapsed <= sk.tDashEnd ? 1.0 : Math.max(0, 1 - (sk.elapsed - sk.tDashEnd) / 0.34);
        if (fade > 0.02) {
          ctx.save();
          const tipX = sk.originX + laneW * dashProg;
          // Crimson Azakana Slash Ribbon
          ctx.shadowColor = "#ff183c";
          ctx.shadowBlur = 22;
          ctx.strokeStyle = `rgba(255, 32, 62, ${fade * 0.96})`;
          ctx.lineWidth = 18 * fade;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(sk.originX - 10, cy + 20);
          ctx.quadraticCurveTo((sk.originX + tipX) * 0.5, cy - 38, tipX + 24, cy - 16);
          ctx.stroke();

          // Cold Steel Silver Counter-Slash Ribbon
          ctx.shadowColor = "#92ecff";
          ctx.shadowBlur = 18;
          ctx.strokeStyle = `rgba(232, 250, 255, ${fade * 0.94})`;
          ctx.lineWidth = 11 * fade;
          ctx.beginPath();
          ctx.moveTo(sk.originX - 10, cy - 18);
          ctx.quadraticCurveTo((sk.originX + tipX) * 0.5, cy + 32, tipX + 24, cy + 14);
          ctx.stroke();

          // Hot white razor core
          ctx.strokeStyle = `rgba(255, 255, 255, ${fade * 0.92})`;
          ctx.lineWidth = 3.5 * fade;
          ctx.beginPath();
          ctx.moveTo(sk.originX, cy);
          ctx.lineTo(tipX + 20, cy);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 3. Signature Braided Black-Red Spirit Tether (黑红灵链) from Anchored Husk -> Spirit Form!
      if (sk.elapsed >= sk.tDashStart && sk.elapsed < sk.tDetonate && Math.abs(sk.spiritX - sk.originX) > 12) {
        ctx.save();
        const x0 = sk.originX;
        const x1 = sk.spiritX;
        const dist = x1 - x0;
        const segs = 38;
        const tWave = sk.elapsed * 14;

        // Outer dark obsidian ink braid
        ctx.strokeStyle = "rgba(12, 2, 10, 0.88)";
        ctx.lineWidth = 9.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const env = Math.sin(u * Math.PI);
          const px = x0 + dist * u;
          const py = cy + 4 + Math.sin(u * 14 - tWave) * 11 * env;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Strand A: Vibrant neon crimson ribbon
        ctx.shadowColor = "#ff183a";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "rgba(255, 28, 62, 0.96)";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const env = Math.sin(u * Math.PI);
          const px = x0 + dist * u;
          const py = cy + 4 + Math.sin(u * 14 - tWave) * 11 * env;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Strand B: Counter-phased dark crimson-gold energy thread
        ctx.strokeStyle = "rgba(255, 130, 148, 0.82)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const env = Math.sin(u * Math.PI);
          const px = x0 + dist * u;
          const py = cy + 4 - Math.sin(u * 14 - tWave + 0.9) * 8.5 * env;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 4. Spirit Afterimages & Dashing Yone Spirit Form (Phase 2 -> Phase 4)
      if (images.creme_spirit) {
        const sw = 85, sh = 113;
        for (const af of sk.afterimages) {
          const a = Math.max(0, af.life / af.maxLife);
          ctx.save();
          ctx.globalAlpha = a * 0.45;
          ctx.translate(af.x, sk.footY);
          ctx.drawImage(images.creme_spirit, -sw * 0.5, -sh + 9, sw, sh);
          ctx.restore();
        }
        if (sk.elapsed >= sk.tDashStart && sk.elapsed < sk.tDetonate) {
          ctx.save();
          ctx.translate(sk.spiritX, sk.footY);
          const isHolding = sk.elapsed >= sk.tDashEnd && sk.elapsed < sk.tSnapStart;
          const lean = sk.elapsed < sk.tDashEnd ? 0.24 : sk.elapsed >= sk.tSnapStart ? -0.26 : 0.08;
          ctx.rotate(lean);
          ctx.drawImage(images.creme_spirit, -sw * 0.5, -sh + 9, sw, sh);
          // Iconic Crossed Steel + Crimson Dual Katanas in Spirit Form!
          drawYoneCrossedBlades(ctx, 8, -48, isHolding ? 0.90 : 0.74, 0.95, isHolding);
          ctx.restore();
        }
      }

      // 5. Floating Azakana Execution Marks Over Every Struck Zombie (Before Detonation!)
      if (sk.slashed && !sk.detonated) {
        const tighten = sk.elapsed >= sk.tSnapStart
          ? (sk.elapsed - sk.tSnapStart) / (sk.tDetonate - sk.tSnapStart)
          : 0;
        for (const z of sk.markedZombies) {
          if (!state.zombies.includes(z) || z.headless || z.knockedOut) continue;
          drawAzakanaMark(ctx, z.x, z.footY - 76, sk.elapsed, tighten);
        }
      }

      // 6. Phase 5: SIMULTANEOUS AZAKANA MARK DETONATION PILLARS & GIANT X-SLASHES!
      if (sk.detonated) {
        const detProg = Math.min(1, (sk.elapsed - sk.tDetonate) / (sk.totalDur - sk.tDetonate));
        const fade = Math.max(0, 1 - detProg);
        for (const dp of sk.detonatePoints) {
          ctx.save();
          // Towering Crimson-Gold Vertical Soul Pillar
          const pilW = (22 + detProg * 19) * fade;
          const pilH = 172 * (0.65 + detProg * 0.45);
          const pg = ctx.createLinearGradient(dp.x, dp.footY, dp.x, dp.footY - pilH);
          pg.addColorStop(0, `rgba(255, 224, 148, ${fade * 0.95})`);
          pg.addColorStop(0.35, `rgba(255, 32, 62, ${fade * 0.90})`);
          pg.addColorStop(1, "rgba(180, 10, 38, 0)");
          ctx.fillStyle = pg;
          ctx.shadowColor = "#ff183c";
          ctx.shadowBlur = 16;
          ctx.fillRect(dp.x - pilW * 0.5, dp.footY - pilH, pilW, pilH);

          // Giant Sharp X-Cross Execution Slash Burst
          drawYoneCrossedBlades(ctx, dp.x, dp.footY - 48, 1.0 + detProg * 0.42, fade, true);
          ctx.restore();
        }
      }
    }
  }

  function render() {
    ctx.save();
    if (state.shakeTime > 0) {
      ctx.translate(
        (Math.random() - 0.5) * 2 * state.shakeMag,
        (Math.random() - 0.5) * 2 * state.shakeMag
      );
    }

    drawStageBackground();
    drawPaintedAtmosphere();
    if (state.phase === "title") {
      drawTitleDiorama();
      drawSunlitOverlay();
      ctx.restore();
      return;
    }

    drawMordekaiserEClaws();
    drawMowers();
    drawPlants();
    drawZombies();
    drawCremeSkills();
    drawProjectiles();
    drawParticles();
    drawTrophies();
    drawSunlitOverlay();
    drawHextechHUD();

    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
