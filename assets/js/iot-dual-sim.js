/**
 * HW Convergence Lab — 천재 정보 교과서(p.18~35) 사물 인터넷 2영역 시뮬레이터
 * micro:bit (MCU 근거리 실습) vs Raspberry Pi 4 (SBC 풀스택 네트워크 IoT)
 */
(function () {
  "use strict";

  /* ==================== 1. Web Audio (실제 미/솔 음계 재생) ==================== */
  let audioCtx = null;
  let soundMuted = false;

  function playTone(freq, durationMs) {
    if (soundMuted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durationMs / 1000);
    } catch (e) {
      /* Audio blocked before gesture */
    }
  }

  /* ==================== 2. 5x5 micro:bit LED Matrix Renderer ==================== */
  const LED_PATTERNS = {
    OFF: [
      "00000", "00000", "00000", "00000", "00000"
    ],
    FULL: [
      "11111", "11111", "11111", "11111", "11111"
    ],
    CHECK: [
      "00000", "00001", "00010", "10100", "01000"
    ],
    DANGER: [
      "10001", "01010", "00100", "01010", "10001"
    ],
    SAFE: [
      "01010", "00000", "10001", "01110", "00000"
    ],
    RED: [
      "11100", "10010", "11100", "10100", "10010"
    ],
    GREEN: [
      "01110", "10000", "10110", "10010", "01110"
    ],
    "1": ["00100", "01100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00110", "01000", "11111"],
    "3": ["11110", "00001", "01110", "00001", "11110"],
    "4": ["10010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "11110"],
    "6": ["01110", "10000", "11110", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "00100"],
    "8": ["01110", "10001", "01110", "10001", "01110"],
    "9": ["01110", "10001", "01111", "00001", "01110"],
    "10": ["10111", "10101", "10101", "10101", "10111"]
  };

  function renderMatrix(el, key) {
    if (!el) return;
    const rows = LED_PATTERNS[String(key)] || LED_PATTERNS.OFF;
    let html = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const on = rows[r][c] === "1";
        html += `<span class="mb-dot${on ? " on" : ""}"></span>`;
      }
    }
    el.innerHTML = html;
  }

  function nowTime() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }

  /* ==================== 3. 4-Lab Simulator State & Handlers ==================== */
  let activeSimTab = "sim1";
  let crosswalkTimer = null;
  let elderlyTimer = null;

  // --- Lab 1: Clap Light ---
  let l1Tag = 0;
  let l1Toggles = 0;
  let l1Locked = false;
  let l1Logs = [];

  function initLab1() {
    const slider = document.getElementById("l1-sound-slider");
    const valEl = document.getElementById("l1-sound-val");
    const clapBtn = document.getElementById("l1-clap-btn");
    const debounceChk = document.getElementById("l1-debounce");
    const mbMatrix = document.getElementById("l1-mb-matrix");
    const mbState = document.getElementById("l1-mb-state");
    const rpiOled = document.getElementById("l1-rpi-oled");
    const rpiRelay = document.getElementById("l1-rpi-relay");
    const rpiLog = document.getElementById("l1-rpi-log");

    function updateUI(soundVal) {
      if (valEl) valEl.textContent = soundVal;
      renderMatrix(mbMatrix, l1Tag === 1 ? "FULL" : "OFF");
      if (mbState) {
        mbState.innerHTML = `tag = <strong>${l1Tag}</strong> · 전등 <strong>${l1Tag === 1 ? "ON 💡" : "OFF"}</strong>${l1Locked ? " · ⏳ 0.5초 대기 중" : ""}`;
      }
      if (rpiOled) {
        rpiOled.innerHTML = `
          <div class="oled-hdr">LAB 1: CLAP LIGHT</div>
          <div class="oled-line">STATE : ${l1Tag === 1 ? "LIGHT ON" : "LIGHT OFF"}</div>
          <div class="oled-line">RELAY : ${l1Tag === 1 ? "CLOSED (220V)" : "OPEN"}</div>
          <div class="oled-line">TOGGLE: ${l1Toggles} times</div>
        `;
      }
      if (rpiRelay) {
        rpiRelay.classList.toggle("is-on", l1Tag === 1);
        rpiRelay.textContent = l1Tag === 1 ? "⚡ 릴레이 ON (전등 켜짐)" : "⭕ 릴레이 OFF (전등 꺼짐)";
      }
      if (rpiLog) {
        rpiLog.innerHTML = l1Logs.length
          ? l1Logs.slice(0, 4).map((x) => `<div>${x}</div>`).join("")
          : `<div style="opacity:.6">박수 버튼을 눌러 이벤트를 기록해 보세요.</div>`;
      }
    }

    function triggerClap(level) {
      if (level <= 100) return;
      const useDebounce = debounceChk ? debounceChk.checked : true;
      if (useDebounce && l1Locked) return;

      l1Tag = 1 - l1Tag;
      l1Toggles += 1;
      playTone(l1Tag === 1 ? 523.25 : 349.23, 120);
      l1Logs.unshift(`[${nowTime()}] 소리=${level} → tag=${l1Tag} (${l1Tag ? "ON" : "OFF"})`);

      if (useDebounce) {
        l1Locked = true;
        updateUI(level);
        setTimeout(() => {
          l1Locked = false;
          updateUI(Number(slider ? slider.value : 35));
        }, 500);
      } else {
        // Without 0.5s debounce, simulate bounce double-trigger!
        updateUI(level);
        setTimeout(() => {
          l1Tag = 1 - l1Tag;
          l1Toggles += 1;
          l1Logs.unshift(`[${nowTime()}] ⚠️ 잔향 오감지(0.5초 대기 없음!) → tag=${l1Tag}`);
          updateUI(level);
        }, 140);
      }
    }

    if (slider) {
      slider.addEventListener("input", () => {
        const v = Number(slider.value);
        if (valEl) valEl.textContent = v;
        if (v > 100) triggerClap(v);
      });
    }
    if (clapBtn) {
      clapBtn.addEventListener("click", () => {
        if (slider) slider.value = 185;
        triggerClap(185);
        setTimeout(() => {
          if (slider) slider.value = 35;
          if (valEl) valEl.textContent = "35";
        }, 320);
      });
    }
    updateUI(35);
  }

  // --- Lab 2: Restaurant Call Bell ---
  let l2Queue = [];
  let l2ClearTimer = null;

  function initLab2() {
    const mbTx = document.getElementById("l2-mb-tx");
    const mbRx = document.getElementById("l2-mb-rx");
    const mbInfo = document.getElementById("l2-mb-info");
    const rpiOled = document.getElementById("l2-rpi-oled");
    const rpiQueueEl = document.getElementById("l2-rpi-queue");
    const clearBtn = document.getElementById("l2-clear-btn");

    function updateRpi(latestText) {
      if (rpiOled) {
        const waitStr = l2Queue.slice(-4).map((x) => "#" + x.table).join(",") || "NONE";
        rpiOled.innerHTML = `
          <div class="oled-hdr">COUNTER CALL BOARD</div>
          <div class="oled-line">${latestText}</div>
          <div class="oled-line">WAIT: ${waitStr}</div>
          <div class="oled-line">CSV : ${l2Queue.length} logged</div>
        `;
      }
      if (rpiQueueEl) {
        rpiQueueEl.innerHTML = l2Queue.length
          ? l2Queue.slice().reverse().slice(0, 5).map((c) =>
              `<div class="queue-pill">🔔 <strong>${c.table}번 테이블</strong> <span>${c.time} · HTTP /call?table=${c.table}</span></div>`
            ).join("")
          : `<div style="font-size:12px;color:var(--text-muted)">현재 대기 중인 호출이 없습니다.</div>`;
      }
    }

    document.querySelectorAll("[data-call-table]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tbl = Number(btn.getAttribute("data-call-table"));
        renderMatrix(mbTx, "CHECK");
        renderMatrix(mbRx, String(tbl));
        if (mbInfo) {
          mbInfo.innerHTML = `📡 라디오 그룹 1 → <strong>${tbl}번 수신!</strong> (솔→미 딩동 · 1초 후 소멸)`;
        }
        // Sol (392Hz) -> Mi (329.6Hz) ding-dong!
        playTone(392.0, 260);
        setTimeout(() => playTone(329.63, 320), 270);

        l2Queue.push({ table: tbl, time: nowTime() });
        updateRpi(`TABLE #${tbl} CALL!`);

        if (l2ClearTimer) clearTimeout(l2ClearTimer);
        l2ClearTimer = setTimeout(() => {
          renderMatrix(mbTx, "OFF");
          renderMatrix(mbRx, "OFF");
        }, 1200);
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        l2Queue = [];
        updateRpi("ALL SERVED OK");
      });
    }

    renderMatrix(mbTx, "OFF");
    renderMatrix(mbRx, "OFF");
    updateRpi("READY (PORT 8080)");
  }

  // --- Lab 3: Pedestrian Crosswalk Notifier ---
  // Cycle: 0..19 = GREEN (0..9 safe, 10..19 countdown 10..1), 20..39 = RED
  let l3Sec = 8; // Start close to countdown so students see it quickly!
  let l3Running = false;

  function initLab3() {
    const startBtn = document.getElementById("l3-toggle-btn");
    const jumpBtn = document.getElementById("l3-jump-btn");
    const mbLight = document.getElementById("l3-mb-light");
    const mbPhone = document.getElementById("l3-mb-phone");
    const mbStatus = document.getElementById("l3-mb-status");
    const rpiLight = document.getElementById("l3-rpi-light");
    const rpiOled = document.getElementById("l3-rpi-oled");
    const rpiPhone = document.getElementById("l3-rpi-phone");

    function renderL3(beep) {
      const isGreen = l3Sec < 20;
      const countdown = isGreen && l3Sec >= 10 ? 20 - l3Sec : null;

      renderMatrix(mbLight, isGreen ? "GREEN" : "RED");
      renderMatrix(mbPhone, countdown ? String(countdown) : "OFF");

      let toneLabel = "대기 (무음)";
      if (countdown !== null) {
        if (countdown >= 6) {
          toneLabel = "낮은 '미(E4 · 330Hz)' 0.5초";
          if (beep) playTone(329.63, 260);
        } else {
          toneLabel = "높은 '솔(G4 · 392Hz)' 0.5초 ⚠️";
          if (beep) playTone(392.0, 260);
        }
      }

      if (mbStatus) {
        mbStatus.innerHTML = isGreen
          ? (countdown
            ? `🟢 초록불 (전환 <strong>${countdown}초 전</strong>) · ${toneLabel}`
            : `🟢 초록불 안전 보행 (${l3Sec + 1}/20초)`)
          : `🔴 빨간불 정지 (${l3Sec - 19}/20초)`;
      }

      if (rpiLight) {
        rpiLight.innerHTML = isGreen
          ? `<span class="tl-bulb on-green">🟢 GREEN</span><span class="tl-bulb">⚫ RED</span>`
          : `<span class="tl-bulb">⚫ GREEN</span><span class="tl-bulb on-red">🔴 RED</span>`;
      }
      if (rpiOled) {
        rpiOled.innerHTML = `
          <div class="oled-hdr">CROSSWALK IOT</div>
          <div class="oled-line">SIGNAL: ${isGreen ? "GREEN" : "RED"}</div>
          <div class="oled-line">${countdown ? `LEFT  : ${countdown}s` : "STATUS: " + (isGreen ? "SAFE WALK" : "STOP")}</div>
          <div class="oled-line">TONE  : ${countdown ? (countdown >= 6 ? "MI 330Hz" : "SOL 392Hz") : "NONE"}</div>
        `;
      }
      if (rpiPhone) {
        rpiPhone.className = "phone-toast " + (countdown ? (countdown <= 5 ? "warn-high" : "warn-low") : (isGreen ? "safe" : "stop"));
        rpiPhone.innerHTML = countdown
          ? `📱 <strong>${countdown}초 뒤 빨간불!</strong> (${countdown >= 6 ? "여유 · 미음" : "서두르세요 · 솔음"})`
          : (isGreen ? "📱 초록불 — 안전하게 건너세요" : "📱 빨간불 — 잠시 멈춰 기다리세요");
      }
    }

    function setRunning(run) {
      l3Running = run;
      if (startBtn) startBtn.textContent = run ? "⏸️ 신호등 일시정지" : "▶️ 신호등 시뮬레이션 시작";
      if (crosswalkTimer) {
        clearInterval(crosswalkTimer);
        crosswalkTimer = null;
      }
      if (run) {
        crosswalkTimer = setInterval(() => {
          l3Sec = (l3Sec + 1) % 40;
          renderL3(true);
        }, 1000);
      }
    }

    if (startBtn) startBtn.addEventListener("click", () => setRunning(!l3Running));
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        l3Sec = 9; // Next tick = 10s countdown!
        renderL3(false);
        if (!l3Running) setRunning(true);
      });
    }
    renderL3(false);
  }

  // --- Lab 4: Elderly Safety Monitor ---
  let l4Count = 0; // 0..100 (100ms per step -> 10s = 100)
  let l4Running = false;
  let l4Danger = false;
  let l4LastDiff = 12;

  function initLab4() {
    const startBtn = document.getElementById("l4-toggle-btn");
    const shakeBtn = document.getElementById("l4-shake-btn");
    const resetBtn = document.getElementById("l4-reset-btn");
    const barEl = document.getElementById("l4-bar");
    const countEl = document.getElementById("l4-count-text");
    const mbRx = document.getElementById("l4-mb-rx");
    const mbInfo = document.getElementById("l4-mb-info");
    const rpiOled = document.getElementById("l4-rpi-oled");
    const rpiFamily = document.getElementById("l4-rpi-family");

    function renderL4() {
      const pct = Math.min(100, l4Count);
      const sec = (l4Count * 0.1).toFixed(1);
      if (barEl) {
        barEl.style.width = pct + "%";
        barEl.style.background = l4Danger ? "#dc2626" : (pct > 65 ? "#f59e0b" : "#10b981");
      }
      if (countEl) {
        countEl.innerHTML = `<code>|a - b| = ${l4LastDiff}</code> (&lt; 100 → 무활동) · <strong>count = ${l4Count} / 100</strong> (${sec}초 경과)`;
      }
      renderMatrix(mbRx, l4Danger ? "DANGER" : "SAFE");
      if (mbInfo) {
        mbInfo.innerHTML = l4Danger
          ? `🚨 라디오 수신: <strong>"danger"</strong> (A버튼으로 해제)`
          : `✅ 정상 활동 감지 중 (10초간 무활동 시 danger 송출)`;
      }
      if (rpiOled) {
        rpiOled.innerHTML = `
          <div class="oled-hdr">ELDERLY CARE IOT</div>
          <div class="oled-line">${l4Danger ? "!! DANGER !!" : `IDLE: ${sec} / 10.0s`}</div>
          <div class="oled-line">${l4Danger ? "CALL FAMILY NOW" : "STATUS: SAFE"}</div>
          <div class="oled-line">BLYNK: V3=${l4Danger ? "1 (ALERT)" : "0 (OK)"}</div>
        `;
      }
      if (rpiFamily) {
        rpiFamily.className = "phone-toast " + (l4Danger ? "warn-high" : "safe");
        rpiFamily.innerHTML = l4Danger
          ? "📱 [가족 스마트폰 긴급 푸시] 🚨 할머니 댁 화장실 문 10초 이상 무활동! 안부 확인 필요!"
          : "📱 [가족 스마트폰 Blynk] ✅ 할머니 댁 정상 활동 중 (최근 활동 기록 저장됨)";
      }
    }

    function setL4Running(run) {
      l4Running = run;
      if (startBtn) startBtn.textContent = run ? "⏸️ 감시 일시정지" : "▶️ 무활동 감시 시작 (10초)";
      if (elderlyTimer) {
        clearInterval(elderlyTimer);
        elderlyTimer = null;
      }
      if (run) {
        elderlyTimer = setInterval(() => {
          l4LastDiff = Math.floor(Math.random() * 28); // small sensor noise < 100
          if (l4Count <= 100) l4Count += 2; // 200ms step = +2 counts (accurate 10s!)
          if (l4Count > 100 && !l4Danger) {
            l4Danger = true;
            playTone(587.33, 450);
          }
          renderL4();
        }, 200);
      }
    }

    if (startBtn) startBtn.addEventListener("click", () => setL4Running(!l4Running));
    if (shakeBtn) {
      shakeBtn.addEventListener("click", () => {
        l4LastDiff = 420; // > 100 motion!
        l4Count = 0;
        l4Danger = false;
        playTone(440, 120);
        renderL4();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        l4Count = 0;
        l4Danger = false;
        renderL4();
      });
    }
    renderL4();
  }

  /* ==================== 4. Simulator Tab Switching & Mute ==================== */
  function initSimTabs() {
    const tabs = document.querySelectorAll(".sim-lab-tab");
    const panels = document.querySelectorAll(".sim-lab-panel");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-sim-target");
        activeSimTab = target;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panels.forEach((p) => p.classList.toggle("active", p.id === target));
      });
    });

    const muteBtn = document.getElementById("sim-mute-btn");
    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        soundMuted = !soundMuted;
        muteBtn.textContent = soundMuted ? "🔇 소리 꺼짐" : "🔊 실제 음계 켜짐";
      });
    }
  }

  /* ==================== 5. Textbook p.33 Count Calculator ==================== */
  function initCountCalc() {
    const hrsInput = document.getElementById("calc-hours");
    const msInput = document.getElementById("calc-ms");
    const outEl = document.getElementById("calc-result");
    if (!hrsInput || !msInput || !outEl) return;

    function recalc() {
      const hours = Math.max(0.001, Number(hrsInput.value) || 5);
      const ms = Math.max(10, Number(msInput.value) || 100);
      const totalSec = hours * 3600;
      const count = Math.round(totalSec / (ms / 1000));
      outEl.innerHTML = `<code>${hours}시간 (${totalSec.toLocaleString()}초) ÷ ${ms / 1000}초 = <strong>${count.toLocaleString()}</strong></code>`;
    }

    hrsInput.addEventListener("input", recalc);
    msInput.addEventListener("input", recalc);
    document.querySelectorAll("[data-calc-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hrsInput.value = btn.getAttribute("data-calc-preset");
        recalc();
      });
    });
    recalc();
  }

  /* ==================== 6. Dual-Track Code View Toggle in Lab Cards ==================== */
  function initTrackSwitchers() {
    document.querySelectorAll(".dual-track-switch").forEach((bar) => {
      const container = bar.closest(".dual-lab-body");
      if (!container) return;
      const buttons = bar.querySelectorAll("button[data-track]");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.getAttribute("data-track");
          buttons.forEach((b) => b.classList.toggle("active", b === btn));
          container.setAttribute("data-view-mode", mode);
        });
      });
    });
  }

  /* ==================== 7. Shared UI (Copy, Theme, Switcher, KaTeX, ScrollSpy) ==================== */
  function initSharedUI() {
    // Theme toggle
    const themeBtn = document.getElementById("theme-toggle");
    const saved = localStorage.getItem("hwlab-theme");
    if (saved === "dark") document.documentElement.setAttribute("data-theme", "dark");
    function syncThemeIcon() {
      if (!themeBtn) return;
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      themeBtn.textContent = isDark ? "☀️" : "🌙";
    }
    syncThemeIcon();
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("hwlab-theme", next);
        syncThemeIcon();
      });
    }

    // Project switcher
    const swBtn = document.getElementById("switcher-btn");
    const swMenu = document.getElementById("switcher-menu");
    const currentId = document.body.getAttribute("data-project-id");
    if (swBtn && swMenu && Array.isArray(window.HW_PROJECTS)) {
      swMenu.innerHTML = window.HW_PROJECTS.map((p) => {
        const active = p.id === currentId ? " active" : "";
        const upcoming = p.status !== "published" ? " upcoming" : "";
        return `<a class="switcher-item${active}${upcoming}" href="${p.href}">
          <span class="sw-icon">${p.icon}</span>
          <div><div class="sw-title">${p.number}. ${p.shortTitle}</div><div class="sw-sub">${p.difficulty} · ${p.duration}</div></div>
        </a>`;
      }).join("");
      swBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = swMenu.classList.toggle("open");
        swBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", () => {
        swMenu.classList.remove("open");
        swBtn.setAttribute("aria-expanded", "false");
      });
    }

    // Code copy buttons
    const toast = document.getElementById("toast");
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2000);
    }
    document.querySelectorAll(".copy-code-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-copy-target");
        const codeEl = document.getElementById(targetId);
        if (!codeEl) return;
        navigator.clipboard.writeText(codeEl.textContent).then(() => {
          showToast("✅ 코드가 클립보드에 복사되었습니다!");
        });
      });
    });

    // KaTeX auto-render
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }

    // Sidebar TOC scroll spy
    const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
    const sections = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if (sections.length) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            tocLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
          }
        });
      }, { rootMargin: "-20% 0px -65% 0px" });
      sections.forEach((s) => obs.observe(s));
    }
  }

  /* ==================== 8. micro:bit v2 Front/Back Interactive Anatomy ==================== */
  const MB_PARTS = {
    1: {
      side: "앞면 (Front)",
      role: "출력 + 입력 겸용",
      roleClass: "role-io",
      name: "① 5×5 LED 매트릭스 & 내장 빛(조도) 센서",
      summary: "25개의 빨간 LED로 숫자·문자·아이콘을 표시하는 동시에, 주변 밝기(0~255)를 측정하는 빛 센서 역할까지 1인 2역을 합니다!",
      principle: "LED는 전기를 흘리면 빛을 내지만(출력), 반대로 외부 빛이 LED 반도체에 닿으면 역방향으로 아주 미세한 전류가 흐릅니다(광전 효과). 마이크로비트는 화면을 잠깐 끄는 찰나에 이 미세 전류를 읽어 주변 밝기를 계산합니다.",
      code: "display.show(Image.HEART) / display.read_light_level()",
      textbook: "실습 1(전등 ON/OFF) · 실습 2(테이블 번호) · 실습 3(10→1 카운트) · 실습 4('danger' 스크롤)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 0.96\" I2C OLED 디스플레이(출력) + CdS 조도센서 + PCF8591 ADC(밝기 입력)"
    },
    2: {
      side: "앞면 (Front)",
      role: "입력 장치 (디지털)",
      roleClass: "role-in",
      name: "② A 버튼 · B 버튼 (좌·우 물리 스위치)",
      summary: "양옆에 내장된 2개의 택트 스위치입니다. 따로 브레드보드나 저항을 연결하지 않아도 누름(True/False)을 즉시 감지합니다.",
      principle: "보드 내부에 풀업(Pull-up) 저항 회로가 이미 들어 있어, 평상시 HIGH(3.3V)를 유지하다가 손가락으로 누르면 GND(0V)와 연결되어 신호 변화를 CPU가 읽습니다.",
      code: "button_a.was_pressed() / button_b.is_pressed()",
      textbook: "실습 2(식당 테이블 호출 송신) · 실습 4(가족 수신기 'danger' 메시지 확인 및 삭제)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 외부 택트 스위치 모듈 (GPIO 17/27/22 ↔ GND, pull_up=True)"
    },
    3: {
      side: "앞면 (Front)",
      role: "입력 장치 (정전식 터치)",
      roleClass: "role-in",
      name: "③ 금색 터치 로고 (v2 전용 정전식 센서)",
      summary: "마이크로비트 상단의 금색 로고 자체가 스마트폰 화면처럼 손가락 접촉을 감지하는 3번째 숨은 터치 버튼입니다.",
      principle: "우리 몸(손가락)에는 미세한 전하가 흐릅니다. 금색 금속판에 손가락을 대면 정전 용량(Capacitance)이 미세하게 변하는데, MCU가 이 변화를 감지해 터치로 인식합니다.",
      code: "pin_logo.is_touched()",
      textbook: "확장 실습: 버튼 A/B 외에 '직원 응답 완료' 또는 '긴급 해제' 추가 입력으로 활용 가능",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: TTP229 16키 정전식 터치 키패드 (보유 부품 #09)"
    },
    4: {
      side: "앞면 (Front)",
      role: "입력 장치 (소리 통로)",
      roleClass: "role-in",
      name: "④ 마이크 입력 구멍 & 마이크 상태 LED (v2 전용)",
      summary: "앞면 우측 상단의 작은 구멍으로 소리가 들어가고, 옆의 빨간 마이크 아이콘 LED가 켜지면 소리 측정이 작동 중임을 알려줍니다.",
      principle: "실제 소리 센서 칩(MEMS 마이크)은 뒷면(⑫)에 납땜되어 있고, 앞면의 미세 구멍(Acoustic Port)을 통해 공기의 진동(음파)이 뒷면 진동판으로 전달됩니다.",
      code: "microphone.sound_level()  # 0(조용) ~ 255(큰 소리)",
      textbook: "실습 1(p.26~27): 손뼉 소리 > 100 감지 시 전등 토글 + 0.5초 디바운스",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 외부 사운드 센서 모듈(GPIO 17) 또는 USB 마이크"
    },
    5: {
      side: "앞면 (Front)",
      role: "입출력 확장 핀",
      roleClass: "role-io",
      name: "⑤ 0 · 1 · 2번 대형 입출력 링 핀 (Edge Pins)",
      summary: "악어클립이나 바나나 플러그를 바로 꽂아 외부 LED·서보모터·센서를 연결할 수 있는 대표 GPIO 핀 3개입니다.",
      principle: "디지털(0V/3.3V) 입출력뿐 아니라 아날로그 전압 읽기(ADC, 0~1023)와 PWM 출력(서보 각도·LED 밝기 제어)까지 모두 지원합니다.",
      code: "pin0.write_digital(1) / pin1.read_analog()",
      textbook: "실습 3(p.31) 참고: 삼색 LED를 연결해 빨강/초록 신호등을 실제 색으로 표현할 때 사용!",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 40핀 GPIO 헤더 (GPIO 17, 18, 23, 24 등 — 단, RPi는 ADC 없음)"
    },
    6: {
      side: "앞면 (Front)",
      role: "전원 & 접지 (폐회로)",
      roleClass: "role-pwr",
      name: "⑥ 3V 전원 핀 & GND 접지 핀 (전기의 출발과 도착)",
      summary: "외부 부품에 전기를 공급하는 출발점(3V)과 전기가 되돌아오는 도착점(GND)입니다.",
      principle: "전기는 반드시 3V(+)에서 출발해 외부 센서/LED를 거쳐 GND(-)로 돌아오는 '닫힌 고리(폐회로)'를 만들어야 흐릅니다. 최대 출력 전류가 작아(약 190mA) 큰 모터는 외부 전원이 필요합니다.",
      code: "하드웨어 전원선 (3V ↔ VCC, GND ↔ GND)",
      textbook: "외부 LED·부저·센서 확장 시 필수 연결 (라즈베리 파이 3.3V/GND와 동일한 전기 원리)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: Pin 1/17 (3.3V), Pin 2/4 (5V), Pin 6/9/14/20/39 (GND)"
    },
    7: {
      side: "앞면 (Front)",
      role: "고급 확장 버스",
      roleClass: "role-io",
      name: "⑦ 하단 미세 골드핑거 (Pin 3 ~ 22 확장 커넥터)",
      summary: "대형 구멍 사이에 촘촘히 배열된 금색 접촉면으로, 확장 보드(슬롯)에 꽂으면 숨겨진 핀을 모두 쓸 수 있습니다.",
      principle: "I2C 통신선(Pin 19 SCL, Pin 20 SDA), SPI 통신선, 추가 디지털 핀들이 모여 있어 OLED 화면이나 다중 센서를 깔끔하게 연결할 때 사용합니다.",
      code: "i2c.read() / i2c.write() (Pin 19, 20)",
      textbook: "심화 확장: 외부 OLED·초음파·모터 드라이버 확장 쉴드 장착용",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: Pin 3(SDA) / Pin 5(SCL) I2C 버스 + SPI + UART 풀 내장"
    },
    8: {
      side: "뒷면 (Back)",
      role: "무선 통신 (핵심!)",
      roleClass: "role-comm",
      name: "⑧ 2.4GHz 라디오 & 블루투스 안테나 (구리 지그재그 패턴)",
      summary: "뒷면 왼쪽 위에 지그재그 모양으로 인쇄된 구리선 자체가 무선 전파를 쏘고 받는 안테나입니다!",
      principle: "2.4GHz 대역의 전파를 이용해 같은 그룹 번호(group=0~255)를 쓰는 다른 마이크로비트와 근거리(10~20m) 데이터를 주고받습니다. ⚠️ 단, Wi-Fi 칩이 없어 인터넷 공유기에는 직접 접속할 수 없습니다!",
      code: "import radio; radio.on(); radio.config(group=1); radio.send('2')",
      textbook: "실습 2(식당 호출) · 실습 3(보행 신호등 10→1) · 실습 4(할머니 'danger' 전송)의 핵심 통신 장치!",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 내장 듀얼밴드 Wi-Fi + 기가비트 이더넷 + 블루투스 (진짜 인터넷 접속 가능!)"
    },
    9: {
      side: "뒷면 (Back)",
      role: "두뇌 (MCU) + 온도 센서",
      roleClass: "role-comm",
      name: "⑨ 마이크로컨트롤러(nRF52833) & 내장 온도 센서",
      summary: "마이크로비트의 두뇌(CPU + 메모리 + 무선칩 통합)이자, 칩 내부에 온도 센서가 함께 들어 있습니다.",
      principle: "우리가 작성한 블록·파이썬 코드를 초당 수천만 번 연산하며 센서 입력을 판단해 출력을 제어합니다. 실리콘 칩 내부 온도를 측정해 주변 온도(℃)도 추정합니다.",
      code: "temperature()  # 섭씨 온도(℃) 반환",
      textbook: "모든 실습(1~4)의 알고리즘 판단·반복문·조건문·타이머 처리 담당",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: Broadcom 64비트 쿼드코어 CPU + 리눅스 OS (웹서버·AI 모델까지 실행!)"
    },
    10: {
      side: "뒷면 (Back)",
      role: "입력 장치 (움직임·방위)",
      roleClass: "role-in",
      name: "⑩ 가속도 · 나침반 복합 센서 (LSM303 / Motion Sensor)",
      summary: "보드가 어느 쪽으로 기울었는지, 흔들렸는지(X·Y·Z 3축 가속도)와 동서남북 방향(자기장)을 감지합니다.",
      principle: "칩 내부의 초미세 스프링 구조물(MEMS)이 움직임이나 중력에 의해 휘어질 때 생기는 전기 신호 변화를 -1024 ~ +1024 숫자로 변환합니다.",
      code: "accelerometer.get_x()  # -1024 ~ +1024 / compass.heading()",
      textbook: "실습 4(p.32~33 할머니 위험 방지): 화장실 문 x축 가속도를 100ms마다 비교(|a-b| < 100)!",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: HC-SR04 초음파 센서(문 열림 거리 변화) 또는 PIR 인체감지 / MPU6050 모듈"
    },
    11: {
      side: "뒷면 (Back)",
      role: "출력 장치 (소리)",
      roleClass: "role-out",
      name: "⑪ 내장 스피커 (v2 전용 검정 원형 스피커)",
      summary: "뒷면 중앙의 검정색 둥근 부품으로, 별도 부저를 연결하지 않아도 음계·멜로디·효과음을 바로 재생합니다!",
      principle: "CPU가 특정 주파수(예: 미=330Hz, 솔=392Hz)의 빠른 전기 진동(PWM)을 코일에 보내면 진동판이 공기를 흔들어 소리가 납니다.",
      code: "music.play(['G4:2', 'E4:2'])  # 솔, 미 0.5초씩",
      textbook: "실습 2(식당 '솔·미' 딩동 알림) · 실습 3(10~6초 낮은 '미' / 5~1초 높은 '솔' 경고음)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 외부 피에조 부저(PWM) 또는 3.5mm/HDMI 스피커 · 스마트폰 웹 오디오"
    },
    12: {
      side: "뒷면 (Back)",
      role: "입력 장치 (음파 감지)",
      roleClass: "role-in",
      name: "⑫ MEMS 마이크 칩 (실제 소리 변환 부품)",
      summary: "앞면 마이크 구멍(④) 바로 뒤쪽에 납땜된 은색 초소형 사각 칩으로, 소리를 전기 신호로 바꿉니다.",
      principle: "손뼉을 치면 공기의 압력 변화가 앞면 구멍을 통과해 이 칩의 미세 진동판을 흔들고, 내장 증폭기가 이를 0~255 숫자로 변환해 CPU에 전달합니다.",
      code: "microphone.sound_level() / microphone.current_event()",
      textbook: "실습 1(p.26~27): 소리 크기 > 100 감지 핵심 센서",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 사운드 센서 모듈(DO/AO) 또는 PCF8591 ADC + 아날로그 마이크"
    },
    13: {
      side: "뒷면 (Back)",
      role: "제어·상태 표시",
      roleClass: "role-pwr",
      name: "⑬ 리셋(Reset) & 전원 버튼 + 노란/빨간 상태 LED",
      summary: "USB 포트 옆의 작은 버튼으로 프로그램을 처음부터 다시 실행하거나(짧게), 전원을 끕니다(3초 길게).",
      principle: "노란 LED는 USB로 코드가 전송될 때 깜빡이며, 빨간 LED는 전원 공급 상태를 보여줍니다. 실습 중 코드를 재시작할 때 가장 많이 누릅니다.",
      code: "하드웨어 리셋 (코드 처음부터 재실행)",
      textbook: "실습 1~4 실행 확인 시 초기 상태로 되돌릴 때 사용",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: 터미널 Ctrl+C 종료 및 재실행 / 리눅스 shutdown 명령"
    },
    14: {
      side: "뒷면 (Back)",
      role: "전원 · 코드 전송 · 시리얼",
      roleClass: "role-pwr",
      name: "⑭ 마이크로 USB 포트 (PC & 라즈베리 파이 연결통로)",
      summary: "PC에서 작성한 MakeCode/파이썬 프로그램을 전송하고, 5V 전원을 공급받으며, 시리얼 데이터도 주고받습니다.",
      principle: "USB 안의 인터페이스 칩이 컴퓨터에 마이크로비트를 USB 메모리처럼 인식시켜 주며, 동시에 UART 시리얼 통로(/dev/ttyACM0)로 실시간 텍스트 데이터를 보낼 수 있습니다.",
      code: "print('danger') → USB 시리얼로 라즈베리 파이 4에 실시간 전송!",
      textbook: "p.25 사전 준비(프로그램 전송) + 🤝 하이브리드 IoT(마이크로비트→라즈베리 파이 게이트웨이)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: USB-A 포트 4개에 마이크로비트를 꽂아 센서 데이터를 그대로 수신 가능!"
    },
    15: {
      side: "뒷면 (Back)",
      role: "무선 독립 전원",
      roleClass: "role-pwr",
      name: "⑮ JST 3V 배터리 커넥터 (AAA 건전지 2개 연결)",
      summary: "컴퓨터 USB 선을 뽑고도 화장실 문이나 식당 테이블에 붙여 독립적으로 작동하게 해주는 흰색 배터리 소켓입니다.",
      principle: "1.5V AAA 건전지 2개를 직렬 연결한 3V 전원을 공급합니다. 저전력 MCU 특성 덕분에 건전지 2개로도 장시간 무선 센서 노드로 동작합니다.",
      code: "무선 독립 구동 (USB 분리 후에도 저장된 코드 자동 실행)",
      textbook: "실습 2(식당 테이블 부착) · 실습 3(휴대 전화처럼 들고 이동) · 실습 4(화장실 문 부착)",
      rpiEquiv: "🟩 라즈베리 파이 4 대응: USB-C 5V 3A 어댑터 또는 대용량 보조배터리 필요 (고성능 OS 구동)"
    }
  };

  function initMicrobitAnatomy() {
    const hotspots = document.querySelectorAll(".mb-hotspot");
    const detailEl = document.getElementById("mb-anatomy-detail");
    const filterBtns = document.querySelectorAll(".mb-filter-btn");
    const tableRows = document.querySelectorAll("#mb-anatomy-table tbody tr[data-part-id]");
    if (!hotspots.length || !detailEl) return;

    function selectPart(id) {
      const p = MB_PARTS[id];
      if (!p) return;
      hotspots.forEach((h) => h.classList.toggle("active", Number(h.getAttribute("data-part-id")) === Number(id)));
      tableRows.forEach((r) => r.classList.toggle("is-selected", Number(r.getAttribute("data-part-id")) === Number(id)));

      detailEl.innerHTML = `
        <div class="mb-detail-top">
          <span class="mb-detail-side">${p.side}</span>
          <span class="mb-detail-role ${p.roleClass}">${p.role}</span>
        </div>
        <h3 class="mb-detail-title">${p.name}</h3>
        <p class="mb-detail-summary">${p.summary}</p>
        <div class="mb-detail-grid">
          <div class="mb-detail-card">
            <strong>⚙️ 왜 여기에 있고 어떻게 작동할까?</strong>
            <p>${p.principle}</p>
          </div>
          <div class="mb-detail-card">
            <strong>📘 천재교과서 실습 활용 &amp; 파이썬 명령</strong>
            <p>${p.textbook}<br /><code style="display:inline-block;margin-top:5px;">${p.code}</code></p>
          </div>
        </div>
        <div class="mb-detail-rpi">${p.rpiEquiv}</div>
      `;
    }

    hotspots.forEach((h) => {
      h.addEventListener("click", () => selectPart(h.getAttribute("data-part-id")));
      h.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectPart(h.getAttribute("data-part-id"));
        }
      });
    });

    tableRows.forEach((r) => {
      r.addEventListener("click", () => {
        const id = r.getAttribute("data-part-id");
        selectPart(id);
        detailEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-cat");
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        hotspots.forEach((h) => {
          const hCat = h.getAttribute("data-cat");
          const match = cat === "all" || hCat === cat;
          h.classList.toggle("dimmed", !match);
        });
      });
    });

    // Default selection: ① 5x5 LED & Light Sensor (most surprising built-in dual role!)
    selectPart(1);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSharedUI();
    initMicrobitAnatomy();
    initSimTabs();
    initLab1();
    initLab2();
    initLab3();
    initLab4();
    initCountCalc();
    initTrackSwitchers();
  });
})();
