/**
 * Caro Rapfi AI - Frontend Application
 * Fully responsive, local-first, Web Audio SFX, QR LAN connection
 */

// ============================================================================
// AUDIO SYNTHESIZER (Web Audio API - 100% Offline Procedural Sound Effects)
// ============================================================================
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggle(enabled) {
    this.enabled = enabled;
  }

  // Tiếng đặt quân cờ va chạm gỗ / đá sắc nét tự nhiên
  playStone() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      // White noise click impulse
      const bufferSize = this.ctx.sampleRate * 0.035;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      // Slight pitch variation
      filter.frequency.setValueAtTime(1400 + Math.random() * 400, t);
      filter.Q.setValueAtTime(3.5, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(t);

      // Body resonance thud
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(260 + Math.random() * 60, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.07);

      oscGain.gain.setValueAtTime(0.4, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {
      console.warn("Sound error:", e);
    }
  }

  // Tiếng lùi nước
  playUndo() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.12);

      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    } catch (e) {}
  }

  // Tiếng chuông gợi ý
  playHint() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      [880, 1320].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t + idx * 0.06);

        gain.gain.setValueAtTime(0.2, t + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.26);
      });
    } catch (e) {}
  }

  // Tiếng nhạc chúc mừng chiến thắng hoành tráng (Triumphant Victory Fanfare & Sparkle Chimes)
  playWin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // 1. Kèn đồng Fanfare (Brass Horns) với hợp âm Đô trưởng bay bổng
      // Giai điệu: G4 -> C5 -> E5 -> G5 -> E5 -> C6 ngân dài
      const melody = [
        { freq: 392.00, start: 0.00, dur: 0.16 }, // G4
        { freq: 523.25, start: 0.14, dur: 0.16 }, // C5
        { freq: 659.25, start: 0.28, dur: 0.16 }, // E5
        { freq: 783.99, start: 0.44, dur: 0.22 }, // G5
        { freq: 659.25, start: 0.68, dur: 0.16 }, // E5
        { freq: 1046.50, start: 0.84, dur: 0.95 }  // C6 (ngân vang vinh quang)
      ];

      melody.forEach(({ freq, start, dur }) => {
        const osc1 = this.ctx.createOscillator();
        osc1.type = "sawtooth";
        osc1.frequency.setValueAtTime(freq, t + start);

        const osc2 = this.ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 1.003, t + start);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2400, t + start);
        filter.frequency.exponentialRampToValueAtTime(1100, t + start + dur);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, t + start);
        gain.gain.linearRampToValueAtTime(0.35, t + start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + start + dur);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(t + start);
        osc2.start(t + start);
        osc1.stop(t + start + dur + 0.05);
        osc2.stop(t + start + dur + 0.05);
      });

      // 2. Hợp âm đệm vinh quang (C Major chord) ngân dài ở đoạn kết
      [261.63, 329.63, 392.00, 523.25].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t + 0.84);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, t + 0.84);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.88);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.85);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + 0.84);
        osc.stop(t + 1.9);
      });

      // 3. Chuỗi chuông kim tuyến lấp lánh (Sparkling Victory Chimes)
      const chimes = [1318.51, 1567.98, 2093.00, 2637.02, 3135.96];
      chimes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        const delay = 0.88 + idx * 0.08;
        osc.frequency.setValueAtTime(freq, t + delay);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, t + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + delay);
        osc.stop(t + delay + 0.46);
      });
    } catch (e) {
      console.warn("Audio Win error:", e);
    }
  }

  // Tiếng kết thúc ván khi AI thắng (êm dịu, khích lệ)
  playLoss() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const notes = [
        { freq: 440.00, dur: 0.18 },
        { freq: 392.00, dur: 0.18 },
        { freq: 349.23, dur: 0.22 },
        { freq: 293.66, dur: 0.6 }
      ];

      notes.forEach(({ freq, dur }, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        const start = idx * 0.15;
        osc.frequency.setValueAtTime(freq, t + start);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, t + start);
        gain.gain.exponentialRampToValueAtTime(0.001, t + start + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + start);
        osc.stop(t + start + dur + 0.05);
      });
    } catch (e) {}
  }
}

// ============================================================================
// CELEBRATION CONFETTI FIREWORKS (Pure Canvas 60fps - Lightweight & Zero Dependency)
// ============================================================================
class ConfettiManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.particles = [];
    this.animId = null;
    this.colors = ["#f59e0b", "#fbbf24", "#ef4444", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4"];

    if (this.canvas) {
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire() {
    if (!this.canvas || !this.ctx) return;
    this.resize();
    this.particles = [];

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height * 0.45;

    for (let i = 0; i < 110; i++) {
      const angle = (Math.PI * 2 * i) / 110 + (Math.random() - 0.5) * 0.5;
      const speed = Math.random() * 12 + 5;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 6 - 3,
        size: Math.random() * 8 + 5,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        wobble: Math.random() * 10,
        wobbleSpeed: Math.random() * 0.1 + 0.05,
        gravity: 0.28,
        drag: 0.98,
        opacity: 1,
        decay: Math.random() * 0.007 + 0.006
      });
    }

    if (this.animId) cancelAnimationFrame(this.animId);
    this.render();
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.wobble += p.wobbleSpeed;
      p.opacity -= p.decay;

      if (p.opacity <= 0 || p.y > this.canvas.height + 50) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.scale(Math.sin(p.wobble), 1);
      this.ctx.globalAlpha = Math.max(0, p.opacity);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.animId = requestAnimationFrame(() => this.render());
    } else {
      this.stop();
    }
  }

  stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.particles = [];
  }
}

// ============================================================================
// CARO APP CONTROLLER
// ============================================================================
class CaroApp {
  constructor() {
    // Config & Settings
    this.boardSize = parseInt(localStorage.getItem("caro_board_size") || "15", 10);
    this.rule = parseInt(localStorage.getItem("caro_rule") || "2", 10); // Default: Caro VN
    this.playerColor = parseInt(localStorage.getItem("caro_player_color") || "1", 10); // 1: Black, 2: White
    this.showMoveNumbers = localStorage.getItem("caro_show_numbers") === "true";
    this.symbolMode = localStorage.getItem("caro_symbol_mode") || "xo"; // 'xo', 'classic', or 'color'
    this.placementMode = localStorage.getItem("caro_placement_mode") || "square"; // 'square' or 'intersection'
    this.soundEnabled = localStorage.getItem("caro_sound") !== "false";
    this.boardTheme = localStorage.getItem("caro_theme") || "theme-wood";

    // AI Difficulty Presets
    this.currentLevel = localStorage.getItem("caro_ai_level") || "medium";
    this.levelConfigs = {
      beginner:    { name: "Tập sự",     strength: 10, maxDepth: 2,  timeoutTurn: 150,  icon: "🐣", desc: "Mắc sai sót, dễ thắng" },
      easy:        { name: "Dễ",         strength: 30, maxDepth: 4,  timeoutTurn: 250,  icon: "🌱", desc: "Tấn công phòng thủ cơ bản" },
      medium:      { name: "Trung bình", strength: 55, maxDepth: 6,  timeoutTurn: 450,  icon: "⚔️", desc: "Phong trào, tính 4-6 nước" },
      hard:        { name: "Kiện tướng", strength: 80, maxDepth: 10, timeoutTurn: 800,  icon: "🥋", desc: "Bẫy hiểm, ít sơ hở" },
      master:      { name: "Bậc thầy",   strength: 92, maxDepth: 14, timeoutTurn: 1500, icon: "👑", desc: "Khai cuộc chuẩn, công thủ cao" },
      grandmaster: { name: "Vô địch",    strength: 100,maxDepth: 20, timeoutTurn: 2500, icon: "⚡", desc: "Rapfi NNUE tối đa, cực mạnh" },
      custom:      { name: "Tùy chỉnh",  strength: 60, maxDepth: 8,  timeoutTurn: 500,  icon: "⚙️", desc: "Tùy biến theo ý muốn" }
    };

    // Load custom values if saved
    if (localStorage.getItem("caro_custom_strength")) {
      this.levelConfigs.custom.strength = parseInt(localStorage.getItem("caro_custom_strength"), 10);
      this.levelConfigs.custom.maxDepth = parseInt(localStorage.getItem("caro_custom_depth"), 10);
      this.levelConfigs.custom.timeoutTurn = parseInt(localStorage.getItem("caro_custom_timeout"), 10);
    }

    // Stats
    this.stats = {
      wins: parseInt(localStorage.getItem("caro_stat_wins") || "0", 10),
      draws: parseInt(localStorage.getItem("caro_stat_draws") || "0", 10),
      losses: parseInt(localStorage.getItem("caro_stat_losses") || "0", 10)
    };

    // Game runtime state
    this.boardState = []; // 2D grid: 0 empty, 1 Black, 2 White
    this.moveHistory = []; // [{x, y, color, moveNum}]
    this.currentTurn = 1; // 1 = Black, 2 = White
    this.gameOver = false;
    this.winner = 0; // 0 none, 1 Black, 2 White, 3 Draw
    this.isAiThinking = false;
    this.lastMove = null;
    this.winningLine = null; // [{x, y}, ...]

    // Sound
    this.sound = new SoundEffects();
    this.sound.toggle(this.soundEnabled);

    // DOM Elements Cache
    this.dom = {
      app: document.getElementById("app"),
      engineStatusBadge: document.getElementById("engineStatusBadge"),
      turnBanner: document.getElementById("turnBanner"),
      turnIcon: document.getElementById("turnIcon"),
      turnLabel: document.getElementById("turnLabel"),
      turnSub: document.getElementById("turnSub"),
      btnSoundToggle: document.getElementById("btnSoundToggle"),
      soundIcon: document.getElementById("soundIcon"),
      btnOpenQR: document.getElementById("btnOpenQR"),
      btnOpenSettings: document.getElementById("btnOpenSettings"),

      // Left Panel
      evalScoreBadge: document.getElementById("evalScoreBadge"),
      evalBarPlayer: document.getElementById("evalBarPlayer"),
      evalBarAi: document.getElementById("evalBarAi"),
      evalPlayerText: document.getElementById("evalPlayerText"),
      evalAiText: document.getElementById("evalAiText"),
      currentLevelPill: document.getElementById("currentLevelPill"),
      levelGrid: document.getElementById("levelGrid"),
      customSliders: document.getElementById("customSliders"),
      sliderStrength: document.getElementById("sliderStrength"),
      sliderDepth: document.getElementById("sliderDepth"),
      sliderTimeout: document.getElementById("sliderTimeout"),
      valStrength: document.getElementById("valStrength"),
      valDepth: document.getElementById("valDepth"),
      valTimeout: document.getElementById("valTimeout"),

      // Game Action Buttons
      btnNewGame: document.getElementById("btnNewGame"),
      btnUndo: document.getElementById("btnUndo"),
      btnHint: document.getElementById("btnHint"),
      btnSwap: document.getElementById("btnSwap"),
      toggleMoveNumbers: document.getElementById("toggleMoveNumbers"),
      toggleSymbolMode: document.getElementById("toggleSymbolMode"),
      symbolModeLabel: document.getElementById("symbolModeLabel"),

      // Stats
      statWins: document.getElementById("statWins"),
      statDraws: document.getElementById("statDraws"),
      statLosses: document.getElementById("statLosses"),
      statTotalMoves: document.getElementById("statTotalMoves"),

      // Center Board
      boardRuleTag: document.getElementById("boardRuleTag"),
      boardSizeTag: document.getElementById("boardSizeTag"),
      playerSideTag: document.getElementById("playerSideTag"),
      boardWrapper: document.getElementById("boardWrapper"),
      boardSurface: document.getElementById("boardSurface"),
      boardSvg: document.getElementById("boardSvg"),
      boardGrid: document.getElementById("boardGrid"),
      lastMoveMarker: document.getElementById("lastMoveMarker"),
      hintMarker: document.getElementById("hintMarker"),
      touchPreview: document.getElementById("touchPreview"),

      // Mobile action buttons
      mBtnNew: document.getElementById("mBtnNew"),
      mBtnUndo: document.getElementById("mBtnUndo"),
      mBtnHint: document.getElementById("mBtnHint"),
      mBtnSwap: document.getElementById("mBtnSwap"),
      mBtnHistory: document.getElementById("mBtnHistory"),

      // Right Panel
      moveCountBadge: document.getElementById("moveCountBadge"),
      historyTableBody: document.getElementById("historyTableBody"),
      engineSpeedBadge: document.getElementById("engineSpeedBadge"),
      metaDepth: document.getElementById("metaDepth"),
      metaPv: document.getElementById("metaPv"),
      metaStrength: document.getElementById("metaStrength"),
      thPlayer1: document.getElementById("thPlayer1"),
      thPlayer2: document.getElementById("thPlayer2"),

      // Modals
      modalQR: document.getElementById("modalQR"),
      btnCloseQR: document.getElementById("btnCloseQR"),
      qrcodeCanvas: document.getElementById("qrcodeCanvas"),
      lanUrlText: document.getElementById("lanUrlText"),
      btnCopyLanUrl: document.getElementById("btnCopyLanUrl"),
      otherIpsList: document.getElementById("otherIpsList"),

      modalSettings: document.getElementById("modalSettings"),
      btnCloseSettings: document.getElementById("btnCloseSettings"),
      selectRule: document.getElementById("selectRule"),
      ruleHelpText: document.getElementById("ruleHelpText"),
      btnApplySettings: document.getElementById("btnApplySettings"),

      modalGameOver: document.getElementById("modalGameOver"),
      gameoverBox: document.getElementById("gameoverBox"),
      gameoverBadge: document.getElementById("gameoverBadge"),
      gameoverIcon: document.getElementById("gameoverIcon"),
      gameoverTitle: document.getElementById("gameoverTitle"),
      gameoverDesc: document.getElementById("gameoverDesc"),
      btnCloseGameOver: document.getElementById("btnCloseGameOver"),
      btnRematch: document.getElementById("btnRematch"),
      btnReviewBoard: document.getElementById("btnReviewBoard"),
      btnQuickSettings: document.getElementById("btnQuickSettings"),
      goMoves: document.getElementById("goMoves"),
      goLevel: document.getElementById("goLevel"),
      goRecord: document.getElementById("goRecord"),

      // Mod Trợ Thủ (Copy Mod / Cheat) elements
      tabModePlay: document.getElementById("tabModePlay"),
      tabModeHelper: document.getElementById("tabModeHelper"),
      helperPanel: document.getElementById("helperPanel"),
      helperStatusBadge: document.getElementById("helperStatusBadge"),
      helperStatusText: document.getElementById("helperStatusText"),
      helperDot: document.getElementById("helperDot"),
      btnHelperSideX: document.getElementById("btnHelperSideX"),
      btnHelperSideO: document.getElementById("btnHelperSideO"),
      helperRecBanner: document.getElementById("helperRecBanner"),
      helperRecCoord: document.getElementById("helperRecCoord"),
      helperRecWinRate: document.getElementById("helperRecWinRate"),
      helperRecPv: document.getElementById("helperRecPv"),
      btnHelperConfirmMove: document.getElementById("btnHelperConfirmMove"),
      btnToggleSetup: document.getElementById("btnToggleSetup"),
      btnSetupIcon: document.getElementById("btnSetupIcon"),
      btnSetupLabel: document.getElementById("btnSetupLabel"),
      btnHelperUndo: document.getElementById("btnHelperUndo"),
      btnHelperNewMatch: document.getElementById("btnHelperNewMatch"),
      setupPalette: document.getElementById("setupPalette"),
      brushX: document.getElementById("brushX"),
      brushO: document.getElementById("brushO"),
      brushClear: document.getElementById("brushClear"),
      setupTurnSelect: document.getElementById("setupTurnSelect"),
      btnFinishSetup: document.getElementById("btnFinishSetup"),
      helperMarker: document.getElementById("helperMarker"),
      helperMarkerLabel: document.getElementById("helperMarkerLabel"),

      toastContainer: document.getElementById("toastContainer")
    };

    // Game Mode: 'play' (AI match) or 'helper' (Mod Trợ Thủ / Cheat)
    this.gameMode = localStorage.getItem("caro_game_mode") || "play";
    this.helperMyColor = parseInt(localStorage.getItem("caro_helper_side") || "1", 10); // 1 = Black/X, 2 = White/O
    this.isSetupMode = false;
    this.setupBrush = 1; // 1 for X, 2 for O, 0 for erase
    this.helperNextMove = null; // { x, y, eval, winRate, pv }

    this.qrCodeInstance = null;
    this.lanInfo = null;
    this.confetti = new ConfettiManager("confettiCanvas");

    this.init();
  }

  init() {
    this.applyTheme(this.boardTheme);
    this.applySymbolMode(this.symbolMode);
    this.applyPlacementMode(this.placementMode, false);
    this.renderDifficultyButtons();
    this.updateStatsDisplay();
    this.bindEvents();
    this.fetchSystemInfo();

    // Sync Helper UI state if saved
    if (this.gameMode === "helper") {
      if (this.dom.tabModePlay) this.dom.tabModePlay.classList.remove("active");
      if (this.dom.tabModeHelper) this.dom.tabModeHelper.classList.add("active");
      if (this.dom.helperPanel) this.dom.helperPanel.classList.remove("hidden");
      if (this.dom.btnHelperSideX) this.dom.btnHelperSideX.classList.toggle("active", this.helperMyColor === 1);
      if (this.dom.btnHelperSideO) this.dom.btnHelperSideO.classList.toggle("active", this.helperMyColor === 2);
    }

    // Start initial game
    this.startNewGame(false);
  }

  // ==========================================================================
  // EVENT BINDINGS
  // ==========================================================================
  bindEvents() {
    // Buttons
    this.dom.btnNewGame.addEventListener("click", () => this.startNewGame(true));
    this.dom.mBtnNew.addEventListener("click", () => this.startNewGame(true));

    this.dom.btnUndo.addEventListener("click", () => this.undoMove());
    this.dom.mBtnUndo.addEventListener("click", () => this.undoMove());

    this.dom.btnHint.addEventListener("click", () => this.requestHint());
    this.dom.mBtnHint.addEventListener("click", () => this.requestHint());

    this.dom.btnSwap.addEventListener("click", () => this.swapPlayerColor());
    this.dom.mBtnSwap.addEventListener("click", () => this.swapPlayerColor());

    this.dom.mBtnHistory.addEventListener("click", () => {
      document.getElementById("rightPanel").scrollIntoView({ behavior: "smooth" });
    });

    // Sound toggle
    this.dom.btnSoundToggle.addEventListener("click", () => {
      this.soundEnabled = !this.soundEnabled;
      localStorage.setItem("caro_sound", this.soundEnabled);
      this.sound.toggle(this.soundEnabled);
      this.dom.soundIcon.textContent = this.soundEnabled ? "🔊" : "🔇";
      this.showToast(this.soundEnabled ? "Đã bật âm thanh" : "Đã tắt âm thanh");
    });
    this.dom.soundIcon.textContent = this.soundEnabled ? "🔊" : "🔇";

    // Toggle Move numbers
    this.dom.toggleMoveNumbers.checked = this.showMoveNumbers;
    this.dom.toggleMoveNumbers.addEventListener("change", (e) => {
      this.showMoveNumbers = e.target.checked;
      localStorage.setItem("caro_show_numbers", this.showMoveNumbers);
      this.refreshBoardStones();
    });

    // Toggle Symbol Mode (Classic vs XO)
    if (this.dom.toggleSymbolMode) {
      this.dom.toggleSymbolMode.checked = (this.symbolMode === "xo");
      this.dom.toggleSymbolMode.addEventListener("change", (e) => {
        const newMode = e.target.checked ? "xo" : "classic";
        this.applySymbolMode(newMode);
      });
    }

    // Placement Mode Picker buttons on board bar
    document.querySelectorAll(".placement-mode-picker .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.placementMode === btn.dataset.placement) return;
        this.applyPlacementMode(btn.dataset.placement, true, true);
      });
    });

    // Piece Style Picker buttons on board bar
    document.querySelectorAll(".piece-style-picker .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".piece-style-picker .pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.applySymbolMode(btn.dataset.piece);
      });
    });

    // Board Theme picker buttons
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".theme-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.applyTheme(btn.dataset.theme);
      });
    });

    // QR Modal
    this.dom.btnOpenQR.addEventListener("click", () => this.openQRModal());
    this.dom.btnCloseQR.addEventListener("click", () => this.dom.modalQR.classList.add("hidden"));
    this.dom.modalQR.addEventListener("click", (e) => {
      if (e.target === this.dom.modalQR) this.dom.modalQR.classList.add("hidden");
    });

    this.dom.btnCopyLanUrl.addEventListener("click", () => {
      const url = this.dom.lanUrlText.textContent;
      navigator.clipboard.writeText(url).then(() => {
        this.showToast("Đã sao chép link mạng nội bộ: " + url);
      });
    });

    // Settings Modal
    this.dom.btnOpenSettings.addEventListener("click", () => this.openSettingsModal());
    this.dom.btnCloseSettings.addEventListener("click", () => this.dom.modalSettings.classList.add("hidden"));
    this.dom.modalSettings.addEventListener("click", (e) => {
      if (e.target === this.dom.modalSettings) this.dom.modalSettings.classList.add("hidden");
    });

    this.dom.selectRule.addEventListener("change", (e) => {
      const helpTexts = {
        "0": "Gomoku Tự Do: Tạo được 5 quân cờ liên tiếp trở lên (không phân biệt chặn 2 đầu) là giành chiến thắng.",
        "1": "Gomoku Tiêu Chuẩn: Phải đúng chính xác 5 quân liên tiếp thì thắng. Hàng 6 quân trở lên (Overline) không tính thắng.",
        "2": "Luật Caro Việt Nam quen thuộc: 5 quân liên tiếp mà KHÔNG bị đối phương chặn cả 2 đầu thì giành chiến thắng.",
        "4": "Luật Renju quốc tế: Quân Đen (đi trước) bị cấm các nước bẫy 3-3, 4-4 và nước dài overline."
      };
      this.dom.ruleHelpText.textContent = helpTexts[e.target.value] || "";
    });

    this.dom.btnApplySettings.addEventListener("click", () => this.applySettingsFromModal());

    // Settings Radio pills
    document.querySelectorAll(".radio-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const group = pill.parentElement;
        group.querySelectorAll(".radio-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const radio = pill.querySelector("input[type='radio']");
        if (radio) radio.checked = true;
      });
    });

    // Game Over Actions
    this.dom.btnRematch.addEventListener("click", () => {
      this.dom.modalGameOver.classList.add("hidden");
      this.confetti.stop();
      this.startNewGame(true);
    });

    this.dom.btnReviewBoard.addEventListener("click", () => {
      this.dom.modalGameOver.classList.add("hidden");
      this.confetti.stop();
    });

    if (this.dom.btnCloseGameOver) {
      this.dom.btnCloseGameOver.addEventListener("click", () => {
        this.dom.modalGameOver.classList.add("hidden");
        this.confetti.stop();
      });
    }

    if (this.dom.btnQuickSettings) {
      this.dom.btnQuickSettings.addEventListener("click", () => {
        this.dom.modalGameOver.classList.add("hidden");
        this.confetti.stop();
        this.dom.modalSettings.classList.remove("hidden");
      });
    }

    this.dom.modalGameOver.addEventListener("click", (e) => {
      if (e.target === this.dom.modalGameOver) {
        this.dom.modalGameOver.classList.add("hidden");
        this.confetti.stop();
      }
    });

    // Phím tắt bàn phím: Enter hoặc Space để chơi lại ngay khi popup hiện
    window.addEventListener("keydown", (e) => {
      if (!this.dom.modalGameOver.classList.contains("hidden")) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          this.dom.btnRematch.click();
        } else if (e.key === "Escape") {
          this.dom.modalGameOver.classList.add("hidden");
          this.confetti.stop();
        }
      }
    });

    // Custom Sliders
    this.dom.sliderStrength.addEventListener("input", (e) => {
      this.dom.valStrength.textContent = e.target.value;
      this.levelConfigs.custom.strength = parseInt(e.target.value, 10);
      this.saveCustomConfig();
    });
    this.dom.sliderDepth.addEventListener("input", (e) => {
      this.dom.valDepth.textContent = e.target.value;
      this.levelConfigs.custom.maxDepth = parseInt(e.target.value, 10);
      this.saveCustomConfig();
    });
    this.dom.sliderTimeout.addEventListener("input", (e) => {
      this.dom.valTimeout.textContent = e.target.value + " ms";
      this.levelConfigs.custom.timeoutTurn = parseInt(e.target.value, 10);
      this.saveCustomConfig();
    });

    // Game Mode Switcher
    if (this.dom.tabModePlay) {
      this.dom.tabModePlay.addEventListener("click", () => this.switchGameMode("play"));
    }
    if (this.dom.tabModeHelper) {
      this.dom.tabModeHelper.addEventListener("click", () => this.switchGameMode("helper"));
    }

    // Helper Side Selector
    if (this.dom.btnHelperSideX) {
      this.dom.btnHelperSideX.addEventListener("click", () => this.setHelperMySide(1));
    }
    if (this.dom.btnHelperSideO) {
      this.dom.btnHelperSideO.addEventListener("click", () => this.setHelperMySide(2));
    }

    // Helper Action Buttons
    if (this.dom.btnHelperConfirmMove) {
      this.dom.btnHelperConfirmMove.addEventListener("click", () => this.acceptHelperMove());
    }
    if (this.dom.btnToggleSetup) {
      this.dom.btnToggleSetup.addEventListener("click", () => this.toggleSetupMode());
    }
    if (this.dom.btnFinishSetup) {
      this.dom.btnFinishSetup.addEventListener("click", () => this.finishSetupMode());
    }
    if (this.dom.btnHelperUndo) {
      this.dom.btnHelperUndo.addEventListener("click", () => this.undoMove());
    }
    if (this.dom.btnHelperNewMatch) {
      this.dom.btnHelperNewMatch.addEventListener("click", () => this.startNewGame(true));
    }

    // Brush Selection in Setup Palette
    if (this.dom.brushX) {
      this.dom.brushX.addEventListener("click", () => this.setSetupBrush(1));
    }
    if (this.dom.brushO) {
      this.dom.brushO.addEventListener("click", () => this.setSetupBrush(2));
    }
    if (this.dom.brushClear) {
      this.dom.brushClear.addEventListener("click", () => this.setSetupBrush(0));
    }

    // Resize observer to re-center svg grid and markers
    window.addEventListener("resize", () => {
      this.drawSvgGrid();
      this.updateMarkers();
    });
  }

  saveCustomConfig() {
    localStorage.setItem("caro_custom_strength", this.levelConfigs.custom.strength);
    localStorage.setItem("caro_custom_depth", this.levelConfigs.custom.maxDepth);
    localStorage.setItem("caro_custom_timeout", this.levelConfigs.custom.timeoutTurn);
  }

  applyTheme(theme) {
    this.boardTheme = theme;
    localStorage.setItem("caro_theme", theme);
    document.body.classList.remove("theme-wood", "theme-dark", "theme-paper");
    document.body.classList.add(theme);
    this.drawSvgGrid();
  }

  applySymbolMode(mode) {
    this.symbolMode = mode;
    localStorage.setItem("caro_symbol_mode", this.symbolMode);
    document.body.classList.remove("symbol-classic", "symbol-xo", "symbol-color");
    document.body.classList.add(`symbol-${mode}`);

    // Update active pill button
    document.querySelectorAll(".piece-style-picker .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.piece === mode);
    });

    const labels = {
      "xo": "Quân X / O",
      "classic": "Quân Đen / Trắng",
      "color": "Quân Đỏ / Xanh"
    };
    if (this.dom.symbolModeLabel) {
      this.dom.symbolModeLabel.textContent = labels[mode] || "Quân X / O";
    }

    this.refreshBoardStones();
    this.updateTurnDisplay();
  }

  applyPlacementMode(mode, redraw = true, notify = false) {
    this.placementMode = (mode === "intersection") ? "intersection" : "square";
    localStorage.setItem("caro_placement_mode", this.placementMode);
    document.body.classList.remove("placement-square", "placement-intersection");
    document.body.classList.add(`placement-${this.placementMode}`);

    document.querySelectorAll(".placement-mode-picker .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.placement === this.placementMode);
    });

    if (redraw) {
      this.drawSvgGrid();
    }

    if (notify) {
      this.showToast(
        this.placementMode === "intersection"
          ? "Đã chuyển kiểu đặt quân: Điểm giao 2 đường thẳng"
          : "Đã chuyển kiểu đặt quân: Giữa ô vuông"
      );
    }
  }

  // ==========================================================================
  // DIFFICULTY SELECTOR
  // ==========================================================================
  renderDifficultyButtons() {
    this.dom.levelGrid.innerHTML = "";
    Object.keys(this.levelConfigs).forEach((key) => {
      const cfg = this.levelConfigs[key];
      const btn = document.createElement("button");
      btn.className = `level-btn ${key === this.currentLevel ? "active" : ""}`;
      btn.dataset.level = key;
      btn.innerHTML = `
        <div class="level-btn-top">
          <span>${cfg.icon}</span>
          <span>${cfg.name}</span>
        </div>
        <div class="level-btn-desc">${cfg.desc}</div>
      `;
      btn.addEventListener("click", () => this.selectDifficulty(key));
      this.dom.levelGrid.appendChild(btn);
    });

    this.updateDifficultyDisplay();
  }

  selectDifficulty(key) {
    this.currentLevel = key;
    localStorage.setItem("caro_ai_level", key);
    document.querySelectorAll(".level-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.level === key);
    });

    const isCustom = (key === "custom");
    this.dom.customSliders.classList.toggle("hidden", !isCustom);
    if (isCustom) {
      this.dom.sliderStrength.value = this.levelConfigs.custom.strength;
      this.dom.valStrength.textContent = this.levelConfigs.custom.strength;
      this.dom.sliderDepth.value = this.levelConfigs.custom.maxDepth;
      this.dom.valDepth.textContent = this.levelConfigs.custom.maxDepth;
      this.dom.sliderTimeout.value = this.levelConfigs.custom.timeoutTurn;
      this.dom.valTimeout.textContent = this.levelConfigs.custom.timeoutTurn + " ms";
    }

    this.updateDifficultyDisplay();
    this.showToast(`Đã chuyển AI: ${this.levelConfigs[key].name}`);
  }

  updateDifficultyDisplay() {
    const cfg = this.levelConfigs[this.currentLevel];
    this.dom.currentLevelPill.textContent = `${cfg.icon} ${cfg.name}`;
    this.dom.metaStrength.textContent = `${cfg.name} (${cfg.strength}%)`;
  }

  // ==========================================================================
  // SYSTEM & LAN INFO
  // ==========================================================================
  async fetchSystemInfo() {
    try {
      const resp = await fetch("/api/system-info");
      if (resp.ok) {
        this.lanInfo = await resp.json();
        this.dom.lanUrlText.textContent = this.lanInfo.primary_url;
        
        // Render other available IP buttons
        this.dom.otherIpsList.innerHTML = "";
        this.lanInfo.all_urls.forEach((url) => {
          const tag = document.createElement("span");
          tag.className = "ip-tag";
          tag.textContent = url;
          tag.addEventListener("click", () => {
            this.dom.lanUrlText.textContent = url;
            this.renderQRCode(url);
          });
          this.dom.otherIpsList.appendChild(tag);
        });

        this.renderQRCode(this.lanInfo.primary_url);
      }
    } catch (e) {
      console.warn("Không thể lấy system info:", e);
    }
  }

  renderQRCode(url) {
    if (!this.dom.qrcodeCanvas) return;
    this.dom.qrcodeCanvas.innerHTML = "";
    if (typeof QRCode !== "undefined") {
      this.qrCodeInstance = new QRCode(this.dom.qrcodeCanvas, {
        text: url,
        width: 170,
        height: 170,
        colorDark: "#0b0f17",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  }

  openQRModal() {
    this.dom.modalQR.classList.remove("hidden");
    if (this.lanInfo) {
      this.renderQRCode(this.dom.lanUrlText.textContent);
    }
  }

  // ==========================================================================
  // SETTINGS MODAL
  // ==========================================================================
  openSettingsModal() {
    // Select board size radio
    document.querySelectorAll("input[name='boardSize']").forEach((radio) => {
      radio.checked = (parseInt(radio.value, 10) === this.boardSize);
      radio.closest(".radio-pill").classList.toggle("active", radio.checked);
    });

    // Select rule
    this.dom.selectRule.value = this.rule.toString();

    // Select placement mode radio
    document.querySelectorAll("input[name='placementMode']").forEach((radio) => {
      radio.checked = (radio.value === this.placementMode);
      radio.closest(".radio-pill").classList.toggle("active", radio.checked);
    });

    // Select side radio
    document.querySelectorAll("input[name='playerColor']").forEach((radio) => {
      radio.checked = (parseInt(radio.value, 10) === this.playerColor);
      radio.closest(".radio-pill").classList.toggle("active", radio.checked);
    });

    this.dom.modalSettings.classList.remove("hidden");
  }

  applySettingsFromModal() {
    const sizeRadio = document.querySelector("input[name='boardSize']:checked");
    if (sizeRadio) this.boardSize = parseInt(sizeRadio.value, 10);

    this.rule = parseInt(this.dom.selectRule.value, 10);

    const placementRadio = document.querySelector("input[name='placementMode']:checked");
    if (placementRadio) {
      this.applyPlacementMode(placementRadio.value, false, false);
    }

    const sideRadio = document.querySelector("input[name='playerColor']:checked");
    if (sideRadio) this.playerColor = parseInt(sideRadio.value, 10);

    localStorage.setItem("caro_board_size", this.boardSize);
    localStorage.setItem("caro_rule", this.rule);
    localStorage.setItem("caro_player_color", this.playerColor);

    this.dom.modalSettings.classList.add("hidden");
    this.startNewGame(true);
  }

  swapPlayerColor() {
    this.playerColor = (this.playerColor === 1) ? 2 : 1;
    localStorage.setItem("caro_player_color", this.playerColor);
    this.startNewGame(true);
    this.showToast(`Bạn đổi sang cầm quân: ${this.playerColor === 1 ? 'Đen / X (Đi trước)' : 'Trắng / O (Đi sau)'}`);
  }

  // ==========================================================================
  // GAME LIFECYCLE & BOARD INITIALIZATION
  // ==========================================================================
  async startNewGame(notify = true) {
    this.gameOver = false;
    this.winner = 0;
    this.isAiThinking = false;
    this.lastMove = null;
    this.winningLine = null;
    this.moveHistory = [];
    this.currentTurn = 1; // Black always goes first

    // Reset board array
    this.boardState = Array(this.boardSize).fill(null).map(() => Array(this.boardSize).fill(0));

    // Reset markers
    this.dom.lastMoveMarker.classList.add("hidden");
    this.dom.hintMarker.classList.add("hidden");
    this.dom.touchPreview.classList.add("hidden");

    // Clear SVG winning line
    const existingLine = document.getElementById("winLineElement");
    if (existingLine) existingLine.remove();

    // Helper mode cleanup
    if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
    this.helperNextMove = null;
    this.isSetupMode = false;
    if (this.dom.setupPalette) this.dom.setupPalette.classList.add("hidden");
    if (this.dom.btnSetupLabel) this.dom.btnSetupLabel.textContent = "Xếp Thế Cờ Dở Dang";
    if (this.dom.btnSetupIcon) this.dom.btnSetupIcon.textContent = "🛠️";

    // Update tags
    const ruleNames = { 0: "Gomoku Tự Do", 1: "Gomoku Chuẩn", 2: "Caro Việt Nam", 4: "Renju" };
    this.dom.boardRuleTag.textContent = ruleNames[this.rule] || "Gomoku";
    this.dom.boardSizeTag.textContent = `${this.boardSize} × ${this.boardSize}`;
    
    if (this.gameMode === "helper") {
      this.dom.playerSideTag.textContent = `Thực tế: ${this.helperMyColor === 1 ? 'X (Đi trước)' : 'O (Đi sau)'}`;
      this.dom.thPlayer1.textContent = (this.helperMyColor === 1) ? "X (Bạn)" : "X (Đối thủ)";
      this.dom.thPlayer2.textContent = (this.helperMyColor === 2) ? "O (Bạn)" : "O (Đối thủ)";
    } else {
      this.dom.playerSideTag.textContent = `Bạn: ${this.playerColor === 1 ? 'Đen (Đi trước)' : 'Trắng (Đi sau)'}`;
      this.dom.thPlayer1.textContent = (this.playerColor === 1) ? "Đen (Bạn)" : "Đen (AI)";
      this.dom.thPlayer2.textContent = (this.playerColor === 2) ? "Trắng (Bạn)" : "Trắng (AI)";
    }

    // Reset Eval Bar
    this.updateEvalBar(0, 50.0);

    // Build DOM Grid & SVG lines
    this.buildBoardDOM();
    this.drawSvgGrid();
    this.renderMoveHistory();
    this.updateTurnDisplay();

    // Call Backend API to start new game in engine
    const cfg = this.levelConfigs[this.currentLevel];
    try {
      this.dom.engineStatusBadge.innerHTML = `<span class="pulse-dot"></span><span>Đang chuẩn bị...</span>`;
      const resp = await fetch("/api/new-game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board_size: this.boardSize,
          rule: this.rule,
          strength: cfg.strength,
          timeout_turn: cfg.timeoutTurn,
          max_depth: cfg.maxDepth,
          player_color: this.playerColor
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        this.dom.engineStatusBadge.innerHTML = `<span class="pulse-dot"></span><span>Rapfi Sẵn Sàng</span>`;

        // If in Play mode and player is White, AI goes first!
        if (this.gameMode === "play" && this.playerColor === 2 && data.ai_move) {
          const [aiX, aiY] = data.ai_move;
          this.executeMove(aiX, aiY, 1, false); // AI played Black
        }
      }
    } catch (e) {
      console.error("Lỗi new-game API:", e);
      this.dom.engineStatusBadge.innerHTML = `<span class="pulse-dot" style="background:#ef4444;box-shadow:none;"></span><span>Lỗi kết nối</span>`;
    }

    // Helper mode auto-trigger first move if user plays first
    if (this.gameMode === "helper") {
      if (this.helperMyColor === 1) {
        this.updateHelperStatus("Rapfi đang tính toán nước mở đầu...", "thinking");
        this.triggerHelperCalculation();
      } else {
        this.updateHelperStatus("Chờ đối thủ ngoài đời đi nước mở đầu...", "waiting");
        if (this.dom.helperRecBanner) this.dom.helperRecBanner.classList.add("hidden");
      }
    }

    if (notify) {
      this.showToast(this.gameMode === "helper" ? "Đã sẵn sàng Trợ Thủ cho ván mới!" : "Đã bắt đầu ván cờ mới!");
    }
  }

  // ==========================================================================
  // BOARD DOM & SVG RENDERING
  // ==========================================================================
  buildBoardDOM() {
    this.dom.boardGrid.innerHTML = "";
    this.dom.boardGrid.style.gridTemplateColumns = `repeat(${this.boardSize}, 1fr)`;
    this.dom.boardGrid.style.gridTemplateRows = `repeat(${this.boardSize}, 1fr)`;

    for (let y = 0; y < this.boardSize; y++) {
      for (let x = 0; x < this.boardSize; x++) {
        const cell = document.createElement("div");
        cell.className = "board-cell empty";
        cell.dataset.x = x;
        cell.dataset.y = y;

        // Border coordinate labels
        if (y === 0) {
          const labelTop = document.createElement("span");
          labelTop.className = "coord-label coord-top";
          labelTop.textContent = String.fromCharCode(65 + x); // A, B, C...
          labelTop.style.top = "2px";
          cell.appendChild(labelTop);
        }
        if (x === 0) {
          const labelLeft = document.createElement("span");
          labelLeft.className = "coord-label coord-left";
          labelLeft.textContent = (this.boardSize - y).toString(); // 15, 14, 13...
          labelLeft.style.left = "3px";
          cell.appendChild(labelLeft);
        }

        // Cell Click Handler
        cell.addEventListener("click", () => this.handleCellClick(x, y));

        this.dom.boardGrid.appendChild(cell);
      }
    }
  }

  drawSvgGrid() {
    const svg = this.dom.boardSvg;
    svg.innerHTML = "";

    const w = this.dom.boardSurface.clientWidth;
    const h = this.dom.boardSurface.clientHeight;
    if (w <= 0 || h <= 0) return;

    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

    const cellW = w / this.boardSize;
    const cellH = h / this.boardSize;

    const isDark = document.body.classList.contains("theme-dark");
    const isPaper = document.body.classList.contains("theme-paper");
    let lineColor = "rgba(68, 38, 12, 0.65)";
    let outerLineColor = "rgba(68, 38, 12, 0.85)";
    let starColor = "rgba(68, 38, 12, 0.85)";

    if (isDark) {
      lineColor = "rgba(94, 123, 175, 0.35)";
      outerLineColor = "rgba(94, 123, 175, 0.7)";
      starColor = "#38bdf8";
    } else if (isPaper) {
      lineColor = "rgba(43, 91, 169, 0.38)";
      outerLineColor = "rgba(43, 91, 169, 0.75)";
      starColor = "#1e3a8a";
    }

    if (this.placementMode === "intersection") {
      // Grid lines passing through cell centers (Intersections)
      const startX = (0.5 * cellW).toFixed(2);
      const endX = ((this.boardSize - 0.5) * cellW).toFixed(2);
      const startY = (0.5 * cellH).toFixed(2);
      const endY = ((this.boardSize - 0.5) * cellH).toFixed(2);

      for (let i = 0; i < this.boardSize; i++) {
        const posX = ((i + 0.5) * cellW).toFixed(2);
        const posY = ((i + 0.5) * cellH).toFixed(2);
        const isOuter = (i === 0 || i === this.boardSize - 1);
        const stroke = isOuter ? outerLineColor : lineColor;
        const strokeWidth = isOuter ? "2" : "1";

        const hLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        hLine.setAttribute("x1", startX);
        hLine.setAttribute("y1", posY);
        hLine.setAttribute("x2", endX);
        hLine.setAttribute("y2", posY);
        hLine.setAttribute("stroke", stroke);
        hLine.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(hLine);

        const vLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        vLine.setAttribute("x1", posX);
        vLine.setAttribute("y1", startY);
        vLine.setAttribute("x2", posX);
        vLine.setAttribute("y2", endY);
        vLine.setAttribute("stroke", stroke);
        vLine.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(vLine);
      }

      // Draw Hoshi (star points) at key intersections
      const starPoints = this.getStarPoints(this.boardSize);
      const starRadius = Math.max(2.5, Math.min(4.5, cellW * 0.11)).toFixed(2);
      starPoints.forEach(([sx, sy]) => {
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", ((sx + 0.5) * cellW).toFixed(2));
        dot.setAttribute("cy", ((sy + 0.5) * cellH).toFixed(2));
        dot.setAttribute("r", starRadius);
        dot.setAttribute("fill", starColor);
        svg.appendChild(dot);
      });
    } else {
      // Grid lines: Kẻ theo ranh giới viền của các ô vuông (Cell borders)
      // Để quân cờ X và O nằm trọn vẹn, vuông vắn ở CHÍNH GIỮA Ô VUÔNG (chuẩn cờ Caro Việt Nam / giấy kẻ ô ly)
      for (let i = 0; i <= this.boardSize; i++) {
        const posX = Math.round(i * cellW);
        const posY = Math.round(i * cellH);
        const isOuter = (i === 0 || i === this.boardSize);
        const stroke = isOuter ? outerLineColor : lineColor;
        const strokeWidth = isOuter ? "2" : "1";

        // Đường kẻ ngang (Horizontal border line)
        const hLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        hLine.setAttribute("x1", "0");
        hLine.setAttribute("y1", posY);
        hLine.setAttribute("x2", w);
        hLine.setAttribute("y2", posY);
        hLine.setAttribute("stroke", stroke);
        hLine.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(hLine);

        // Đường kẻ dọc (Vertical border line)
        const vLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        vLine.setAttribute("x1", posX);
        vLine.setAttribute("y1", "0");
        vLine.setAttribute("x2", posX);
        vLine.setAttribute("y2", h);
        vLine.setAttribute("stroke", stroke);
        vLine.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(vLine);
      }
    }

    // Re-draw winning line if game is over
    if (this.winningLine && this.winningLine.length >= 5) {
      this.drawWinningSvgLine(this.winningLine);
    }
  }

  getStarPoints(size) {
    if (size === 15) {
      return [
        [3, 3], [11, 3],
        [7, 7],
        [3, 11], [11, 11]
      ];
    } else if (size === 19) {
      return [
        [3, 3], [9, 3], [15, 3],
        [3, 9], [9, 9], [15, 9],
        [3, 15], [9, 15], [15, 15]
      ];
    } else if (size === 20) {
      return [
        [3, 3], [16, 3],
        [9, 9], [10, 10],
        [3, 16], [16, 16]
      ];
    }
    return [];
  }

  // ==========================================================================
  // MOVE EXECUTION & TURNS
  // ==========================================================================
  handleCellClick(x, y) {
    if (this.gameMode === "helper") {
      this.handleHelperCellClick(x, y);
      return;
    }

    if (this.gameOver) {
      this.showToast("Ván cờ đã kết thúc. Nhấp 'Ván Mới' để bắt đầu lại!");
      return;
    }
    if (this.isAiThinking) {
      this.showToast("AI đang suy nghĩ, vui lòng chờ...");
      return;
    }
    if (this.currentTurn !== this.playerColor) {
      this.showToast("Chưa đến lượt của bạn!");
      return;
    }
    if (this.boardState[y][x] !== 0) {
      return; // Cell already occupied
    }

    // Hide hint if active
    this.dom.hintMarker.classList.add("hidden");

    // Execute Player Move
    const win = this.executeMove(x, y, this.playerColor, true);

    // If player didn't win or draw, trigger AI turn
    if (!win && !this.gameOver) {
      this.triggerAiTurn();
    }
  }

  executeMove(x, y, color, isPlayer = false) {
    // 1. Update State
    this.boardState[y][x] = color;
    const moveNum = this.moveHistory.length + 1;
    const moveItem = { x, y, color, moveNum };
    this.moveHistory.push(moveItem);
    this.lastMove = { x, y };

    // 2. Play Audio
    this.sound.playStone();

    // 3. Render Stone in Cell
    const cell = this.getCellElement(x, y);
    if (cell) {
      cell.classList.remove("empty");
      const stone = document.createElement("div");
      stone.className = `stone ${color === 1 ? 'black' : 'white'}`;
      this.renderStoneContent(stone, color, moveNum);
      cell.appendChild(stone);
    }

    // 4. Update Last Move Marker
    this.positionMarker(this.dom.lastMoveMarker, x, y);
    this.dom.lastMoveMarker.classList.remove("hidden");

    // 5. Append to Move History Table
    this.appendHistoryTableRow(moveItem);

    // 6. Check Win Condition
    const winLine = this.checkWinCondition(x, y, color);
    if (winLine) {
      this.handleGameOver(color, winLine);
      return true;
    }

    // Check Draw (Board full)
    if (this.moveHistory.length >= this.boardSize * this.boardSize) {
      this.handleGameOver(3, null);
      return true;
    }

    // 7. Toggle Turn
    this.currentTurn = (this.currentTurn === 1) ? 2 : 1;
    this.updateTurnDisplay();

    return false;
  }

  async triggerAiTurn() {
    this.isAiThinking = true;
    this.updateTurnDisplay();

    const cfg = this.levelConfigs[this.currentLevel];
    const startTime = performance.now();

    try {
      const resp = await fetch("/api/play-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moves: this.moveHistory.map((m) => [m.x, m.y, m.color]),
          board_size: this.boardSize,
          rule: this.rule,
          strength: cfg.strength,
          timeout_turn: cfg.timeoutTurn,
          max_depth: cfg.maxDepth
        })
      });

      const elapsed = Math.round(performance.now() - startTime);

      if (resp.ok) {
        const data = await resp.json();
        const [aiX, aiY] = data.move;

        // Update AI stats display
        this.dom.engineSpeedBadge.textContent = `${data.time_ms || elapsed} ms`;
        this.dom.metaDepth.textContent = `Depth ${data.depth || '-'}`;
        this.dom.metaPv.textContent = data.pv || '-';

        // Update Eval Bar
        this.updateEvalBar(data.eval, data.win_rate);

        // Execute AI Move
        const aiColor = (this.playerColor === 1) ? 2 : 1;
        this.executeMove(aiX, aiY, aiColor, false);
      } else {
        this.showToast("Lỗi từ AI server. Vui lòng thử lại!");
      }
    } catch (e) {
      console.error("AI turn error:", e);
      this.showToast("Lỗi kết nối với AI engine!");
    } finally {
      this.isAiThinking = false;
      this.updateTurnDisplay();
    }
  }

  async requestHint() {
    if (this.gameOver) return;
    if (this.isAiThinking) return;

    this.showToast("AI Rapfi đang tính toán gợi ý...");
    const cfg = this.levelConfigs[this.currentLevel];

    try {
      const resp = await fetch("/api/get-hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moves: this.moveHistory.map((m) => [m.x, m.y, m.color]),
          board_size: this.boardSize,
          rule: this.rule,
          strength: Math.max(cfg.strength, 70), // hint uses strong evaluation
          timeout_turn: 600,
          max_depth: 10
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        const [hx, hy] = data.hint_move;
        this.sound.playHint();

        // Position hint marker
        this.positionMarker(this.dom.hintMarker, hx, hy);
        this.dom.hintMarker.classList.remove("hidden");

        const coordName = `${String.fromCharCode(65 + hx)}${this.boardSize - hy}`;
        this.showToast(`💡 Gợi ý Rapfi: Ô ${coordName} (Đánh giá: ${data.eval} cp)`);
      }
    } catch (e) {
      this.showToast("Không thể lấy gợi ý lúc này!");
    }
  }

  undoMove() {
    if (this.isAiThinking) return;
    if (this.moveHistory.length === 0) {
      this.showToast("Chưa có nước đi nào để lùi!");
      return;
    }

    // Hide hints, win line & helper indicators
    this.dom.hintMarker.classList.add("hidden");
    if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
    if (this.dom.helperRecBanner) this.dom.helperRecBanner.classList.add("hidden");
    this.helperNextMove = null;

    const existingLine = document.getElementById("winLineElement");
    if (existingLine) existingLine.remove();

    // If helper mode, undo 1 move at a time
    // If play mode and player's turn, undo both AI and Player moves (2 moves)
    let movesToUndo = 1;
    if (this.gameMode === "helper") {
      movesToUndo = 1;
    } else if (this.currentTurn === this.playerColor && this.moveHistory.length >= 2) {
      movesToUndo = 2;
    }

    for (let i = 0; i < movesToUndo; i++) {
      if (this.moveHistory.length === 0) break;
      const last = this.moveHistory.pop();
      this.boardState[last.y][last.x] = 0;

      const cell = this.getCellElement(last.x, last.y);
      if (cell) {
        cell.classList.add("empty");
        const stone = cell.querySelector(".stone");
        if (stone) stone.remove();
      }
    }

    this.sound.playUndo();
    this.gameOver = false;
    this.winner = 0;

    if (this.gameMode === "helper") {
      this.currentTurn = (this.moveHistory.length % 2 === 0) ? 1 : 2;
    } else {
      this.currentTurn = this.playerColor; // It's player's turn again
    }

    // Update last move marker
    if (this.moveHistory.length > 0) {
      const prev = this.moveHistory[this.moveHistory.length - 1];
      this.lastMove = { x: prev.x, y: prev.y };
      this.positionMarker(this.dom.lastMoveMarker, prev.x, prev.y);
      this.dom.lastMoveMarker.classList.remove("hidden");
    } else {
      this.lastMove = null;
      this.dom.lastMoveMarker.classList.add("hidden");
    }

    this.renderMoveHistory();
    this.updateTurnDisplay();
    this.showToast(`Đã lùi ${movesToUndo} nước đi!`);

    if (this.gameMode === "helper") {
      if (this.currentTurn === this.helperMyColor) {
        this.triggerHelperCalculation();
      } else {
        this.updateHelperStatus("Chờ đối thủ đánh trên bàn cờ thật...", "waiting");
      }
    }
  }

  // ==========================================================================
  // HELPER MODE (TRỢ THỦ THỰC CHIẾN / MOD COPY & CHEAT AI)
  // ==========================================================================
  switchGameMode(mode) {
    if (this.gameMode === mode) return;
    this.gameMode = mode;
    localStorage.setItem("caro_game_mode", mode);

    // Update tab UI
    if (this.dom.tabModePlay && this.dom.tabModeHelper) {
      this.dom.tabModePlay.classList.toggle("active", mode === "play");
      this.dom.tabModeHelper.classList.toggle("active", mode === "helper");
    }

    if (mode === "helper") {
      if (this.dom.helperPanel) this.dom.helperPanel.classList.remove("hidden");

      if (this.dom.playerSideTag) {
        this.dom.playerSideTag.textContent = `Thực tế: ${this.helperMyColor === 1 ? 'X (Đi trước)' : 'O (Đi sau)'}`;
      }
      if (this.dom.thPlayer1) this.dom.thPlayer1.textContent = (this.helperMyColor === 1) ? "X (Bạn)" : "X (Đối thủ)";
      if (this.dom.thPlayer2) this.dom.thPlayer2.textContent = (this.helperMyColor === 2) ? "O (Bạn)" : "O (Đối thủ)";

      this.showToast("Đã kích hoạt: 🕵️ Trợ Thủ Thực Chiến");

      // If it's currently user's turn and not game over and not in setup, compute move
      if (this.currentTurn === this.helperMyColor && !this.gameOver && !this.isSetupMode) {
        this.triggerHelperCalculation();
      } else if (!this.gameOver) {
        this.updateHelperStatus("Chờ đối thủ đánh trên bàn cờ thật...", "waiting");
      }
    } else {
      if (this.dom.helperPanel) this.dom.helperPanel.classList.add("hidden");
      if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
      this.helperNextMove = null;

      if (this.isSetupMode) {
        this.isSetupMode = false;
        if (this.dom.setupPalette) this.dom.setupPalette.classList.add("hidden");
        if (this.dom.btnSetupLabel) this.dom.btnSetupLabel.textContent = "Xếp Thế Cờ Dở Dang";
        if (this.dom.btnSetupIcon) this.dom.btnSetupIcon.textContent = "🛠️";
      }

      const pName = (this.playerColor === 1) ? "Đen (Đi trước)" : "Trắng (Đi sau)";
      if (this.dom.playerSideTag) {
        this.dom.playerSideTag.textContent = `Bạn: ${pName}`;
      }
      if (this.dom.thPlayer1) this.dom.thPlayer1.textContent = (this.playerColor === 1) ? "Đen (Bạn)" : "Đen (AI)";
      if (this.dom.thPlayer2) this.dom.thPlayer2.textContent = (this.playerColor === 2) ? "Trắng (Bạn)" : "Trắng (AI)";

      this.showToast("Đã chuyển về: 🎮 Luyện Tập AI");
      this.updateTurnDisplay();
    }
  }

  setHelperMySide(side) {
    if (this.helperMyColor === side) return;
    this.helperMyColor = side;
    localStorage.setItem("caro_helper_side", side);

    if (this.dom.btnHelperSideX && this.dom.btnHelperSideO) {
      this.dom.btnHelperSideX.classList.toggle("active", side === 1);
      this.dom.btnHelperSideO.classList.toggle("active", side === 2);
    }

    if (this.dom.playerSideTag) {
      this.dom.playerSideTag.textContent = `Thực tế: ${side === 1 ? 'X (Đi trước)' : 'O (Đi sau)'}`;
    }
    if (this.dom.thPlayer1) this.dom.thPlayer1.textContent = (side === 1) ? "X (Bạn)" : "X (Đối thủ)";
    if (this.dom.thPlayer2) this.dom.thPlayer2.textContent = (side === 2) ? "O (Bạn)" : "O (Đối thủ)";

    const sideName = (side === 1) ? "X (Đi trước)" : "O (Đi sau)";
    this.showToast(`Bạn chọn cầm bên: ${sideName}`);

    if (this.gameMode === "helper" && !this.gameOver && !this.isSetupMode) {
      if (this.currentTurn === this.helperMyColor) {
        this.triggerHelperCalculation();
      } else {
        if (this.dom.helperRecBanner) this.dom.helperRecBanner.classList.add("hidden");
        if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
        this.helperNextMove = null;
        this.updateHelperStatus("Chờ đối thủ đánh trên bàn cờ thật...", "waiting");
      }
    }
  }

  updateHelperStatus(text, statusType = "waiting") {
    if (this.dom.helperStatusText) {
      this.dom.helperStatusText.textContent = text;
    }
    if (this.dom.helperDot) {
      this.dom.helperDot.className = "";
      if (statusType === "thinking") {
        this.dom.helperDot.className = "pulse-dot-cyan";
      } else if (statusType === "ready") {
        this.dom.helperDot.className = "pulse-dot-green";
      } else if (statusType === "setup") {
        this.dom.helperDot.className = "pulse-dot-purple";
      } else {
        this.dom.helperDot.className = "pulse-dot-yellow";
      }
    }
  }

  async handleHelperCellClick(x, y) {
    if (this.isSetupMode) {
      this.handleSetupCellClick(x, y);
      return;
    }

    if (this.gameOver) {
      this.showToast("Ván cờ đã kết thúc. Nhấn 'Làm Ván Mới' để bắt đầu ván mới!");
      return;
    }

    if (this.boardState[y][x] !== 0) {
      return;
    }

    // Hide previous recommendation banner and marker
    if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
    if (this.dom.helperRecBanner) this.dom.helperRecBanner.classList.add("hidden");
    this.helperNextMove = null;

    const color = this.currentTurn;
    const isGameOver = this.executeMove(x, y, color, true);

    if (isGameOver) {
      this.updateHelperStatus(`Ván cờ kết thúc: ${color === 1 ? "X" : "O"} chiến thắng!`, "ready");
      return;
    }

    // After move is executed, turn is swapped in executeMove
    if (this.currentTurn === this.helperMyColor) {
      // It's user's turn in real life -> Ask Rapfi AI for optimal move
      await this.triggerHelperCalculation();
    } else {
      // It's opponent's turn in real life -> Wait for opponent
      this.updateHelperStatus("Chờ đối thủ đánh trên bàn cờ thật...", "waiting");
    }
  }

  async triggerHelperCalculation() {
    if (this.gameOver) return;
    this.updateHelperStatus("Rapfi đang tính toán nước đi mạnh nhất...", "thinking");

    try {
      const resp = await fetch("/api/play-move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moves: this.moveHistory.map((m) => [m.x, m.y, m.color]),
          board_size: this.boardSize,
          rule: this.rule,
          strength: 100, // Maximum Grandmaster calculation power
          timeout_turn: 2500,
          max_depth: 18
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        const [recX, recY] = data.move;
        this.helperNextMove = { x: recX, y: recY };

        // Format coordinate name (e.g., H8)
        const colLetter = String.fromCharCode(65 + recX);
        const rowNum = this.boardSize - recY;
        const coordName = `${colLetter}${rowNum}`;

        if (this.dom.helperRecCoord) {
          this.dom.helperRecCoord.textContent = coordName;
        }

        let winRateText = "";
        if (data.win_rate !== undefined) {
          winRateText = `Tỉ lệ thắng: ${data.win_rate}%`;
        } else if (data.eval !== undefined) {
          winRateText = `Đánh giá: ${data.eval > 0 ? "+" + data.eval : data.eval} cp`;
        }
        if (this.dom.helperRecWinRate) {
          this.dom.helperRecWinRate.textContent = winRateText;
        }

        if (this.dom.helperRecPv) {
          if (data.pv) {
            this.dom.helperRecPv.textContent = `PV: ${data.pv}`;
          } else {
            this.dom.helperRecPv.textContent = `Độ sâu tính toán: ${data.depth || 18} nước`;
          }
        }

        if (this.dom.helperRecBanner) {
          this.dom.helperRecBanner.classList.remove("hidden");
        }

        // Show marker on board
        if (this.dom.helperMarker) {
          this.positionMarker(this.dom.helperMarker, recX, recY);
          if (this.dom.helperMarkerLabel) {
            this.dom.helperMarkerLabel.textContent = `AI: ${coordName}`;
          }
          this.dom.helperMarker.classList.remove("hidden");
        }

        this.sound.playHint();
        this.updateHelperStatus(`Tối ưu: Đánh ô ${coordName} (Thắng: ${data.win_rate || 50}%)`, "ready");
      } else {
        this.updateHelperStatus("Không thể lấy nước đi từ Rapfi!", "waiting");
      }
    } catch (e) {
      console.error("Helper calculation error:", e);
      this.updateHelperStatus("Lỗi kết nối Rapfi AI!", "waiting");
    }
  }

  acceptHelperMove() {
    if (!this.helperNextMove) return;
    const { x, y } = this.helperNextMove;
    this.handleHelperCellClick(x, y);
  }

  toggleSetupMode() {
    if (!this.isSetupMode) {
      this.isSetupMode = true;
      if (this.dom.setupPalette) this.dom.setupPalette.classList.remove("hidden");
      if (this.dom.btnToggleSetup) this.dom.btnToggleSetup.classList.add("active");
      if (this.dom.btnSetupLabel) this.dom.btnSetupLabel.textContent = "Hủy / Đóng Xếp Cờ";
      if (this.dom.btnSetupIcon) this.dom.btnSetupIcon.textContent = "❌";
      if (this.dom.helperRecBanner) this.dom.helperRecBanner.classList.add("hidden");
      if (this.dom.helperMarker) this.dom.helperMarker.classList.add("hidden");
      this.helperNextMove = null;

      // Select default brush: 1 (X)
      this.setSetupBrush(1);
      this.updateHelperStatus("Đang chế độ xếp cờ: Chấm quân tự do lên bàn", "setup");
      this.showToast("Chế độ xếp cờ: Chấm quân X / O hoặc Tẩy quân");
    } else {
      this.finishSetupMode();
    }
  }

  setSetupBrush(brush) {
    this.setupBrush = String(brush);
    if (this.dom.brushX) this.dom.brushX.classList.toggle("active", this.setupBrush === "1");
    if (this.dom.brushO) this.dom.brushO.classList.toggle("active", this.setupBrush === "2");
    if (this.dom.brushClear) this.dom.brushClear.classList.toggle("active", this.setupBrush === "0");
  }

  handleSetupCellClick(x, y) {
    const cell = this.getCellElement(x, y);
    if (!cell) return;

    if (this.setupBrush === "0") {
      // Erase stone
      if (this.boardState[y][x] !== 0) {
        this.boardState[y][x] = 0;
        cell.classList.add("empty");
        const stone = cell.querySelector(".stone");
        if (stone) stone.remove();
        this.sound.playUndo();
      }
    } else {
      // Place stone of chosen brush
      const color = parseInt(this.setupBrush, 10);
      this.boardState[y][x] = color;
      cell.classList.remove("empty");
      let stone = cell.querySelector(".stone");
      if (!stone) {
        stone = document.createElement("div");
        cell.appendChild(stone);
      }
      stone.className = `stone ${color === 1 ? 'black' : 'white'}`;
      this.renderStoneContent(stone, color, "");
      this.sound.playStone();
    }
  }

  finishSetupMode() {
    this.isSetupMode = false;
    if (this.dom.setupPalette) this.dom.setupPalette.classList.add("hidden");
    if (this.dom.btnToggleSetup) this.dom.btnToggleSetup.classList.remove("active");
    if (this.dom.btnSetupLabel) this.dom.btnSetupLabel.textContent = "Xếp Thế Cờ Dở Dang";
    if (this.dom.btnSetupIcon) this.dom.btnSetupIcon.textContent = "🛠️";

    // Gather all stones on board
    const stones = [];
    for (let r = 0; r < this.boardSize; r++) {
      for (let c = 0; c < this.boardSize; c++) {
        if (this.boardState[r][c] !== 0) {
          stones.push({ x: c, y: r, color: this.boardState[r][c] });
        }
      }
    }

    // Determine chosen next turn
    const turnVal = this.dom.setupTurnSelect ? this.dom.setupTurnSelect.value : "my_turn";
    let nextTurn = (turnVal === "my_turn") ? this.helperMyColor : (this.helperMyColor === 1 ? 2 : 1);
    this.currentTurn = nextTurn;

    // Separate blacks (1) and whites (2)
    const blacks = stones.filter((s) => s.color === 1);
    const whites = stones.filter((s) => s.color === 2);

    // Reconstruct moveHistory in alternating order
    const reconstructed = [];
    const maxLen = Math.max(blacks.length, whites.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < blacks.length) reconstructed.push({ ...blacks[i], moveNum: reconstructed.length + 1 });
      if (i < whites.length) reconstructed.push({ ...whites[i], moveNum: reconstructed.length + 1 });
    }

    this.moveHistory = reconstructed;
    this.gameOver = false;
    this.winner = 0;

    // Refresh stones to show correct move numbers and symbols
    this.refreshBoardStones();

    // Update last move marker
    if (this.moveHistory.length > 0) {
      const last = this.moveHistory[this.moveHistory.length - 1];
      this.lastMove = { x: last.x, y: last.y };
      this.positionMarker(this.dom.lastMoveMarker, last.x, last.y);
      this.dom.lastMoveMarker.classList.remove("hidden");
    } else {
      this.lastMove = null;
      this.dom.lastMoveMarker.classList.add("hidden");
    }

    this.renderMoveHistory();
    this.updateTurnDisplay();

    const nextName = (nextTurn === this.helperMyColor) ? "TÔI" : "ĐỐI THỦ";
    this.showToast(`Đã xếp ${stones.length} quân cờ. Lượt kế tiếp: ${nextName}`);

    if (this.currentTurn === this.helperMyColor) {
      this.triggerHelperCalculation();
    } else {
      this.updateHelperStatus("Chờ đối thủ đánh trên bàn cờ thật...", "waiting");
    }
  }

  // ==========================================================================
  // WIN CONDITION EVALUATION
  // ==========================================================================
  checkWinCondition(lastX, lastY, color) {
    const directions = [
      [1, 0],  // Horizontal
      [0, 1],  // Vertical
      [1, 1],  // Diagonal down-right \
      [1, -1]  // Diagonal up-right /
    ];

    for (const [dx, dy] of directions) {
      const stones = [{ x: lastX, y: lastY }];

      // Search forward
      let fx = lastX + dx;
      let fy = lastY + dy;
      while (this.isInBoard(fx, fy) && this.boardState[fy][fx] === color) {
        stones.push({ x: fx, y: fy });
        fx += dx;
        fy += dy;
      }

      // Search backward
      let bx = lastX - dx;
      let by = lastY - dy;
      while (this.isInBoard(bx, by) && this.boardState[by][bx] === color) {
        stones.unshift({ x: bx, y: by });
        bx -= dx;
        by -= dy;
      }

      const count = stones.length;

      // RULE 0: Freestyle Gomoku (5+ in a row wins)
      if (this.rule === 0) {
        if (count >= 5) {
          return stones.slice(0, 5);
        }
      }
      // RULE 1: Standard Gomoku (exactly 5 in a row wins, 6+ overline does not win)
      else if (this.rule === 1) {
        if (count === 5) {
          return stones;
        }
      }
      // RULE 2: Caro Việt Nam (Chặn 2 đầu không tính thắng)
      else if (this.rule === 2) {
        if (count >= 5) {
          const opponentColor = (color === 1) ? 2 : 1;
          
          // Trong luật cờ Caro Việt Nam truyền thống: "Chặn 2 đầu" chỉ tính khi CẢ HAI ĐẦU ĐỀU BỊ QUÂN CỦA ĐỐI THỦ CHẶN.
          // Mép bàn cờ (hoặc ô trống) không phải là quân đối thủ chặn!
          const headBlockedByOpponent = this.isInBoard(bx, by) && (this.boardState[by][bx] === opponentColor);
          const tailBlockedByOpponent = this.isInBoard(fx, fy) && (this.boardState[fy][fx] === opponentColor);

          // Chỉ khi bị chặn bởi quân đối phương ở cả 2 đầu thì mới không tính thắng
          if (headBlockedByOpponent && tailBlockedByOpponent) {
            continue; // Bị đối thủ chặn 2 đầu, tiếp tục xét hướng khác
          }

          return stones.slice(0, 5);
        }
      }
      // RULE 4: Renju
      else if (this.rule === 4) {
        if (color === 2) {
          // White wins with 5 or more
          if (count >= 5) return stones.slice(0, 5);
        } else {
          // Black wins ONLY with exactly 5 (overline 6+ is foul for Black)
          if (count === 5) return stones;
        }
      }
    }

    return null;
  }

  isInBoard(x, y) {
    return x >= 0 && x < this.boardSize && y >= 0 && y < this.boardSize;
  }

  // ==========================================================================
  // GAME OVER HANDLING
  // ==========================================================================
  handleGameOver(winnerColor, winLine) {
    this.gameOver = true;
    this.winner = winnerColor;
    this.winningLine = winLine;

    // Highlight winning stones & draw SVG line
    if (winLine && winLine.length >= 5) {
      winLine.forEach(({ x, y }) => {
        const cell = this.getCellElement(x, y);
        if (cell) {
          const stone = cell.querySelector(".stone");
          if (stone) stone.classList.add("win-stone");
        }
      });
      this.drawWinningSvgLine(winLine);
    }

    // Determine result
    const isPlayerWin = (winnerColor === this.playerColor);
    const isDraw = (winnerColor === 3);

    // Reset gameoverBox result classes
    if (this.dom.gameoverBox) {
      this.dom.gameoverBox.classList.remove("result-win", "result-loss", "result-draw");
    }

    if (isDraw) {
      this.stats.draws++;
      this.sound.playHint();
      if (this.dom.gameoverBox) this.dom.gameoverBox.classList.add("result-draw");
      if (this.dom.gameoverBadge) {
        this.dom.gameoverBadge.className = "gameover-badge draw";
        this.dom.gameoverBadge.textContent = "TRẬN ĐẤU HÒA";
      }
      this.dom.gameoverIcon.textContent = "🤝";
      this.dom.gameoverTitle.textContent = "TRẬN ĐẤU HÒA!";
      this.dom.gameoverDesc.textContent = "Bàn cờ đã kín ô mà không bên nào tạo được hàng 5 quân chiến thắng.";
    } else if (isPlayerWin) {
      this.stats.wins++;
      this.sound.playWin(); // Tiếng nhạc chúc mừng chiến thắng vang dội!
      if (this.confetti) this.confetti.fire(); // Pháo hoa kim tuyến chúc mừng rực rỡ!
      if (this.dom.gameoverBox) this.dom.gameoverBox.classList.add("result-win");
      if (this.dom.gameoverBadge) {
        this.dom.gameoverBadge.className = "gameover-badge win";
        this.dom.gameoverBadge.textContent = "CHIẾN THẮNG";
      }
      this.dom.gameoverIcon.textContent = "🏆";
      this.dom.gameoverTitle.textContent = "CHÚC MỪNG CHIẾN THẮNG!";
      this.dom.gameoverDesc.textContent = `Tuyệt vời! Bạn đã xuất sắc đánh bại AI Rapfi (${this.levelConfigs[this.currentLevel].name})!`;
      this.updateEvalBar(9999, 99.0);
    } else {
      this.stats.losses++;
      this.sound.playLoss();
      if (this.dom.gameoverBox) this.dom.gameoverBox.classList.add("result-loss");
      if (this.dom.gameoverBadge) {
        this.dom.gameoverBadge.className = "gameover-badge loss";
        this.dom.gameoverBadge.textContent = "RAPFI THẮNG";
      }
      this.dom.gameoverIcon.textContent = "🤖";
      this.dom.gameoverTitle.textContent = "RAPFI AI CHIẾN THẮNG!";
      this.dom.gameoverDesc.textContent = `AI Rapfi (${this.levelConfigs[this.currentLevel].name}) đã hoàn thành hàng 5 quân. Bấm nút dưới để phục thù ngay!`;
      this.updateEvalBar(-9999, 1.0);
    }

    this.saveStats();
    this.updateStatsDisplay();

    // Populate Game Over modal
    this.dom.goMoves.textContent = this.moveHistory.length;
    this.dom.goLevel.textContent = this.levelConfigs[this.currentLevel].name;
    if (this.dom.goRecord) {
      this.dom.goRecord.textContent = `${this.stats.wins} - ${this.stats.losses}`;
    }

    // Hiển thị popup nhanh chóng sau 250ms
    setTimeout(() => {
      this.dom.modalGameOver.classList.remove("hidden");
    }, 250);
  }

  drawWinningSvgLine(stones) {
    const existing = document.getElementById("winLineElement");
    if (existing) existing.remove();

    const w = this.dom.boardSurface.clientWidth;
    const cellSize = w / this.boardSize;
    const halfCell = cellSize / 2;

    const start = stones[0];
    const end = stones[stones.length - 1];

    const x1 = halfCell + start.x * cellSize;
    const y1 = halfCell + start.y * cellSize;
    const x2 = halfCell + end.x * cellSize;
    const y2 = halfCell + end.y * cellSize;

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.id = "winLineElement";
    line.className = "win-line";
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);

    this.dom.boardSvg.appendChild(line);
  }

  // ==========================================================================
  // UI HELPERS & UPDATES
  // ==========================================================================
  updateTurnDisplay() {
    const isPlayerTurn = (this.currentTurn === this.playerColor);

    let p1Name = "X (Xanh)";
    let p2Name = "O (Đỏ)";
    let icon1 = "✕";
    let icon2 = "◯";

    if (this.symbolMode === "classic") {
      p1Name = "Đen";
      p2Name = "Trắng";
      icon1 = "●";
      icon2 = "○";
    } else if (this.symbolMode === "color") {
      p1Name = "Đỏ";
      p2Name = "Xanh";
      icon1 = "🔴";
      icon2 = "🔵";
    }

    const currentName = (this.currentTurn === 1) ? p1Name : p2Name;
    const currentIcon = (this.currentTurn === 1) ? icon1 : icon2;
    const myName = (this.playerColor === 1) ? p1Name : p2Name;

    if (this.dom.playerSideTag) {
      this.dom.playerSideTag.textContent = `Bạn: ${myName} (${this.playerColor === 1 ? 'Đi trước' : 'Đi sau'})`;
    }
    if (this.dom.thPlayer1) {
      this.dom.thPlayer1.textContent = (this.playerColor === 1) ? `${p1Name} (Bạn)` : `${p1Name} (AI)`;
    }
    if (this.dom.thPlayer2) {
      this.dom.thPlayer2.textContent = (this.playerColor === 2) ? `${p2Name} (Bạn)` : `${p2Name} (AI)`;
    }

    this.dom.turnBanner.classList.toggle("ai-turn", !isPlayerTurn);
    this.dom.turnIcon.textContent = currentIcon;

    if (this.gameOver) {
      this.dom.turnLabel.textContent = "Ván cờ kết thúc";
      this.dom.turnSub.textContent = (this.winner === this.playerColor) ? "Bạn thắng" : (this.winner === 3 ? "Hòa cờ" : "AI thắng");
    } else if (this.isAiThinking) {
      this.dom.turnLabel.textContent = "AI Rapfi đang tính toán...";
      this.dom.turnSub.textContent = `Cấp độ: ${this.levelConfigs[this.currentLevel].name}`;
    } else if (isPlayerTurn) {
      this.dom.turnLabel.textContent = "Lượt của bạn";
      this.dom.turnSub.textContent = `Cầm quân ${currentName} - Chạm ô để đánh`;
    } else {
      this.dom.turnLabel.textContent = "Lượt của AI";
      this.dom.turnSub.textContent = `Rapfi đang đánh quân ${currentName}`;
    }
  }

  updateEvalBar(evalScore, winRate) {
    // If winRate not given, compute from eval
    if (typeof winRate !== "number") {
      winRate = 1.0 / (1.0 + Math.exp(-evalScore / 300.0)) * 100.0;
    }

    // winRate is from player perspective
    // If player is Black, playerWinRate = winRate
    // If player is White, playerWinRate = 100 - winRate
    let playerWinRate = (this.playerColor === 1) ? winRate : (100.0 - winRate);
    playerWinRate = Math.max(2, Math.min(98, Math.round(playerWinRate * 10) / 10));
    const aiWinRate = Math.round((100.0 - playerWinRate) * 10) / 10;

    this.dom.evalBarPlayer.style.width = `${playerWinRate}%`;
    this.dom.evalBarAi.style.width = `${aiWinRate}%`;

    this.dom.evalPlayerText.textContent = `Bạn: ${playerWinRate}%`;
    this.dom.evalAiText.textContent = `AI: ${aiWinRate}%`;

    // Eval Score Formatted
    const sign = (evalScore > 0) ? "+" : "";
    const cpText = (Math.abs(evalScore) > 3000) ? "MATE" : `${sign}${(evalScore / 100).toFixed(1)}`;
    this.dom.evalScoreBadge.textContent = cpText;

    if (playerWinRate >= 65) {
      this.dom.evalScoreBadge.style.color = "#34d399";
    } else if (playerWinRate <= 35) {
      this.dom.evalScoreBadge.style.color = "#f87171";
    } else {
      this.dom.evalScoreBadge.style.color = "var(--text-main)";
    }
  }

  positionMarker(markerEl, x, y) {
    const w = this.dom.boardSurface.clientWidth;
    const cellSize = w / this.boardSize;

    markerEl.style.width = `${cellSize * 0.9}px`;
    markerEl.style.height = `${cellSize * 0.9}px`;
    markerEl.style.left = `${x * cellSize + cellSize * 0.05}px`;
    markerEl.style.top = `${y * cellSize + cellSize * 0.05}px`;
  }

  updateMarkers() {
    if (this.lastMove) {
      this.positionMarker(this.dom.lastMoveMarker, this.lastMove.x, this.lastMove.y);
    }
    if (this.helperNextMove && this.dom.helperMarker && !this.dom.helperMarker.classList.contains("hidden")) {
      this.positionMarker(this.dom.helperMarker, this.helperNextMove.x, this.helperNextMove.y);
    }
  }

  getCellElement(x, y) {
    return this.dom.boardGrid.querySelector(`.board-cell[data-x='${x}'][data-y='${y}']`);
  }

  renderStoneContent(stone, color, moveNum) {
    stone.innerHTML = "";
    if (this.symbolMode === "xo") {
      const isX = (color === 1);
      const symbolSpan = document.createElement("span");
      symbolSpan.className = "xo-symbol";
      symbolSpan.textContent = isX ? "✕" : "◯";
      stone.appendChild(symbolSpan);

      if (this.showMoveNumbers) {
        const numSpan = document.createElement("span");
        numSpan.className = "stone-number";
        numSpan.textContent = moveNum;
        stone.appendChild(numSpan);
      }
    } else if (this.symbolMode === "color") {
      if (this.showMoveNumbers) {
        stone.textContent = moveNum;
      } else {
        const symbolSpan = document.createElement("span");
        symbolSpan.className = "xo-symbol";
        symbolSpan.textContent = (color === 1) ? "✕" : "◯";
        stone.appendChild(symbolSpan);
      }
    } else {
      // Classic
      if (this.showMoveNumbers) {
        stone.textContent = moveNum;
      }
    }
  }

  refreshBoardStones() {
    this.moveHistory.forEach((m) => {
      const cell = this.getCellElement(m.x, m.y);
      if (cell) {
        const stone = cell.querySelector(".stone");
        if (stone) {
          this.renderStoneContent(stone, m.color, m.moveNum);
        }
      }
    });
  }

  // ==========================================================================
  // MOVE HISTORY TABLE
  // ==========================================================================
  appendHistoryTableRow(moveItem) {
    const tbody = this.dom.historyTableBody;
    const emptyRow = tbody.querySelector(".empty-state-row");
    if (emptyRow) emptyRow.remove();

    const ply = moveItem.moveNum;
    const isBlack = (moveItem.color === 1);
    const coordName = `${String.fromCharCode(65 + moveItem.x)}${this.boardSize - moveItem.y}`;

    if (isBlack) {
      // New row
      const roundNum = Math.ceil(ply / 2);
      const tr = document.createElement("tr");
      tr.id = `histRow-${roundNum}`;
      tr.innerHTML = `
        <td>${roundNum}</td>
        <td class="cell-m1">${coordName}</td>
        <td class="cell-m2">-</td>
      `;
      tbody.appendChild(tr);
    } else {
      // Update existing row
      const roundNum = Math.ceil(ply / 2);
      const tr = document.getElementById(`histRow-${roundNum}`);
      if (tr) {
        const td2 = tr.querySelector(".cell-m2");
        if (td2) td2.textContent = coordName;
      }
    }

    // Scroll ONLY the history table container, NEVER the window or page!
    const container = tbody.closest(".history-table-container");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }

    this.dom.moveCountBadge.textContent = `${ply} nước`;
    this.dom.statTotalMoves.textContent = ply;
  }

  renderMoveHistory() {
    const tbody = this.dom.historyTableBody;
    tbody.innerHTML = "";

    if (this.moveHistory.length === 0) {
      tbody.innerHTML = `
        <tr class="empty-state-row">
          <td colspan="3">Ván đấu chưa bắt đầu. Nhấp vào bàn cờ để đi nước đầu tiên!</td>
        </tr>
      `;
      this.dom.moveCountBadge.textContent = "0 nước";
      this.dom.statTotalMoves.textContent = "0";
      return;
    }

    for (let i = 0; i < this.moveHistory.length; i += 2) {
      const m1 = this.moveHistory[i];
      const m2 = this.moveHistory[i + 1];
      const roundNum = i / 2 + 1;

      const c1 = `${String.fromCharCode(65 + m1.x)}${this.boardSize - m1.y}`;
      const c2 = m2 ? `${String.fromCharCode(65 + m2.x)}${this.boardSize - m2.y}` : "-";

      const tr = document.createElement("tr");
      tr.id = `histRow-${roundNum}`;
      tr.innerHTML = `
        <td>${roundNum}</td>
        <td class="cell-m1">${c1}</td>
        <td class="cell-m2">${c2}</td>
      `;
      tbody.appendChild(tr);
    }

    this.dom.moveCountBadge.textContent = `${this.moveHistory.length} nước`;
    this.dom.statTotalMoves.textContent = this.moveHistory.length;
  }

  // ==========================================================================
  // STATS & NOTIFICATIONS
  // ==========================================================================
  saveStats() {
    localStorage.setItem("caro_stat_wins", this.stats.wins);
    localStorage.setItem("caro_stat_draws", this.stats.draws);
    localStorage.setItem("caro_stat_losses", this.stats.losses);
  }

  updateStatsDisplay() {
    this.dom.statWins.textContent = this.stats.wins;
    this.dom.statDraws.textContent = this.stats.draws;
    this.dom.statLosses.textContent = this.stats.losses;
  }

  showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>💬</span><span>${message}</span>`;
    this.dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }
}

// Start app on DOMContentLoaded
window.addEventListener("DOMContentLoaded", () => {
  window.caroApp = new CaroApp();
});
