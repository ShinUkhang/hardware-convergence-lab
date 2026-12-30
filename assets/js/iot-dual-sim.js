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

  document.addEventListener("DOMContentLoaded", () => {
    initSharedUI();
    initSimTabs();
    initLab1();
    initLab2();
    initLab3();
    initLab4();
    initCountCalc();
    initTrackSwitchers();
  });
})();
