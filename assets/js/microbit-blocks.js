/**
 * HW Convergence Lab — MakeCode 스타일 마이크로비트 블록코딩 뷰어 & 인터랙티브 조립 놀이터
 * - 실습 1~4 각 카드: [🧩 블록코딩 (MakeCode)] ↔ [🐍 파이썬] 전환 + 실습 3 (가)/(나) 빈칸 정답 토글
 * - 인터랙티브 블록 놀이터: 블록 클릭 추가 · 순서 이동(↑↓) · 파라미터 편집 · 실시간 실행(5x5 LED + 실제 음계) · MicroPython/RPi Python 자동 변환
 */
(function () {
  "use strict";

  /* ==================== 1. Web Audio Helper ==================== */
  let blkAudio = null;
  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25
  };
  const NOTE_KO = {
    E4: "미 (E4 · 330Hz)",
    G4: "솔 (G4 · 392Hz)",
    C5: "높은 도 (C5 · 523Hz)",
    A4: "라 (A4 · 440Hz)"
  };

  function beep(noteKey, ms) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!blkAudio) blkAudio = new AC();
      if (blkAudio.state === "suspended") blkAudio.resume();
      const osc = blkAudio.createOscillator();
      const g = blkAudio.createGain();
      osc.type = "triangle";
      osc.frequency.value = NOTE_FREQ[noteKey] || 392;
      g.gain.setValueAtTime(0.18, blkAudio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, blkAudio.currentTime + (ms || 300) / 1000);
      osc.connect(g);
      g.connect(blkAudio.destination);
      osc.start();
      osc.stop(blkAudio.currentTime + (ms || 300) / 1000);
    } catch (e) {}
  }

  /* ==================== 2. Lab 1~4 Block / Python Tabs & Blank Toggle ==================== */
  function initLabCodeTabs() {
    document.querySelectorAll(".mb-lang-tabs").forEach((tabBar) => {
      const parent = tabBar.closest(".dual-pane");
      if (!parent) return;
      const btns = tabBar.querySelectorAll("button[data-lang]");
      const blockPane = parent.querySelector(".mb-view-blocks");
      const pyPane = parent.querySelector(".mb-view-python");

      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const lang = btn.getAttribute("data-lang");
          btns.forEach((b) => b.classList.toggle("active", b === btn));
          if (blockPane) blockPane.style.display = lang === "blocks" ? "block" : "none";
          if (pyPane) pyPane.style.display = lang === "python" ? "block" : "none";
        });
      });
    });

    // Lab 3 (가)/(나) quiz blank reveal toggle
    const blankToggle = document.getElementById("lab3-blank-toggle");
    if (blankToggle) {
      let revealed = false;
      blankToggle.addEventListener("click", () => {
        revealed = !revealed;
        blankToggle.textContent = revealed ? "🙈 교과서 빈칸 (가)/(나) 다시 가리기" : "👀 교과서 빈칸 (가)/(나) 정답 보기";
        document.querySelectorAll(".mk-blank").forEach((el) => {
          el.textContent = revealed ? el.getAttribute("data-answer") : el.getAttribute("data-blank");
          el.classList.toggle("revealed", revealed);
        });
      });
    }
  }

  /* ==================== 3. Interactive Block Playground ==================== */
  const LED_PATTERNS = {
    OFF:   ["00000","00000","00000","00000","00000"],
    FULL:  ["11111","11111","11111","11111","11111"],
    HEART: ["01010","11111","11111","01110","00100"],
    YES:   ["00000","00001","00010","10100","01000"],
    SMILE: ["01010","00000","10001","01110","00000"],
    X:     ["10001","01010","00100","01010","10001"],
    "1":   ["00100","01100","00100","00100","01110"],
    "2":   ["01110","10001","00110","01000","11111"],
    "3":   ["11110","00001","01110","00001","11110"],
    "5":   ["11111","10000","11110","00001","11110"],
    "10":  ["10111","10101","10101","10101","10111"]
  };

  // Block definitions for the interactive workspace
  const BLOCK_CATALOG = {
    radio_group: {
      cat: "radio",
      label: "라디오 그룹 설정",
      defaultParams: { group: 1 },
      render: (p) => `라디오 그룹 설정 <input class="blk-inp" type="number" min="0" max="255" data-param="group" value="${p.group}" />`,
      toMB: (p) => `radio.on(); radio.config(group=${p.group})`,
      toRPi: (p) => `# Wi-Fi / HTTP 그룹 ID = ${p.group}`
    },
    if_sound: {
      cat: "input",
      label: "소리 크기 조건 확인",
      defaultParams: { threshold: 100 },
      render: (p) => `만약 <span class="blk-pill">소리 크기</span> &gt; <input class="blk-inp" type="number" min="10" max="255" data-param="threshold" value="${p.threshold}" /> 이면 아래 실행`,
      toMB: (p) => `if microphone.sound_level() > ${p.threshold}:`,
      toRPi: (p) => `if sound_sensor.value == 1:  # 기준 ${p.threshold} 초과`
    },
    toggle_tag: {
      cat: "var",
      label: "tag 전등 토글 (0↔1)",
      defaultParams: {},
      render: () => `변수 <span class="blk-pill">tag</span> 반전 (0→LED켜기, 1→LED끄기)`,
      toMB: () => `tag = 1 - tag; display.show(FULL_LED if tag else Image())`,
      toRPi: () => `tag = 1 - tag; led.value = tag; relay.value = tag`
    },
    show_icon: {
      cat: "basic",
      label: "LED 아이콘 출력",
      defaultParams: { icon: "YES" },
      render: (p) => `LED 아이콘 출력 <select class="blk-sel" data-param="icon">
        <option value="FULL"${p.icon==="FULL"?" selected":""}>전체 켜기 (전등 ON)</option>
        <option value="YES"${p.icon==="YES"?" selected":""}>체크 (V)</option>
        <option value="HEART"${p.icon==="HEART"?" selected":""}>하트 (♥)</option>
        <option value="SMILE"${p.icon==="SMILE"?" selected":""}>스마일 (☺)</option>
        <option value="X"${p.icon==="X"?" selected":""}>위험 (X)</option>
      </select>`,
      toMB: (p) => p.icon === "FULL" ? `display.show(Image("99999:99999:99999:99999:99999"))` : `display.show(Image.${p.icon === "X" ? "NO" : p.icon})`,
      toRPi: (p) => `led.on(); update_oled("ICON: ${p.icon}")`
    },
    show_text: {
      cat: "basic",
      label: "숫자/문자 출력",
      defaultParams: { text: "2" },
      render: (p) => `문자/숫자 출력 <input class="blk-inp wide" type="text" data-param="text" value="${p.text}" />`,
      toMB: (p) => `display.scroll("${p.text}")`,
      toRPi: (p) => `update_oled("${p.text}")`
    },
    radio_send: {
      cat: "radio",
      label: "라디오 신호 전송",
      defaultParams: { msg: "2" },
      render: (p) => `라디오 전송 <input class="blk-inp wide" type="text" data-param="msg" value="${p.msg}" />`,
      toMB: (p) => `radio.send("${p.msg}")`,
      toRPi: (p) => `urlopen(f"http://rpi-server:8080/send?msg=${p.msg}")`
    },
    play_tone: {
      cat: "music",
      label: "음 재생 (미/솔/도)",
      defaultParams: { note: "G4", ms: 500 },
      render: (p) => `음 재생 <select class="blk-sel" data-param="note">
        <option value="E4"${p.note==="E4"?" selected":""}>미 (E4 · 330Hz)</option>
        <option value="G4"${p.note==="G4"?" selected":""}>솔 (G4 · 392Hz)</option>
        <option value="A4"${p.note==="A4"?" selected":""}>라 (A4 · 440Hz)</option>
        <option value="C5"${p.note==="C5"?" selected":""}>높은 도 (C5 · 523Hz)</option>
      </select> <input class="blk-inp" type="number" min="100" max="2000" step="100" data-param="ms" value="${p.ms}" />ms`,
      toMB: (p) => `music.play(["${p.note}:${Math.max(1, Math.round(p.ms/250))}"])`,
      toRPi: (p) => `buzzer.play("${p.note}"); time.sleep(${(p.ms/1000).toFixed(2)})`
    },
    pause: {
      cat: "basic",
      label: "일시 중지 (ms)",
      defaultParams: { ms: 500 },
      render: (p) => `일시 중지 (ms) <input class="blk-inp" type="number" min="100" max="3000" step="100" data-param="ms" value="${p.ms}" />`,
      toMB: (p) => `sleep(${p.ms})`,
      toRPi: (p) => `time.sleep(${(p.ms/1000).toFixed(2)})`
    },
    clear_screen: {
      cat: "basic",
      label: "화면 지우기",
      defaultParams: {},
      render: () => `화면 지우기 (LED 모두 끄기)`,
      toMB: () => `display.clear()`,
      toRPi: () => `led.off(); oled_device.clear()`
    }
  };

  // Presets matching Chunjae Info textbook Labs 1~4!
  const PRESETS = {
    lab1: [
      { type: "if_sound", params: { threshold: 100 } },
      { type: "toggle_tag", params: {} },
      { type: "pause", params: { ms: 500 } }
    ],
    lab2: [
      { type: "radio_group", params: { group: 1 } },
      { type: "radio_send", params: { msg: "2" } },
      { type: "show_icon", params: { icon: "YES" } },
      { type: "play_tone", params: { note: "G4", ms: 400 } },
      { type: "play_tone", params: { note: "E4", ms: 400 } },
      { type: "pause", params: { ms: 800 } },
      { type: "clear_screen", params: {} }
    ],
    lab3: [
      { type: "radio_group", params: { group: 1 } },
      { type: "show_text", params: { text: "10" } },
      { type: "play_tone", params: { note: "E4", ms: 450 } },
      { type: "pause", params: { ms: 300 } },
      { type: "show_text", params: { text: "5" } },
      { type: "play_tone", params: { note: "G4", ms: 450 } },
      { type: "radio_send", params: { msg: "5" } }
    ],
    lab4: [
      { type: "radio_group", params: { group: 1 } },
      { type: "show_icon", params: { icon: "X" } },
      { type: "radio_send", params: { msg: "danger" } },
      { type: "play_tone", params: { note: "C5", ms: 450 } },
      { type: "show_text", params: { text: "danger" } }
    ]
  };

  let workspace = [];
  let isRunning = false;
  let simTag = 0;

  function renderLedMatrix(el, key) {
    if (!el) return;
    const rows = LED_PATTERNS[key] || LED_PATTERNS.OFF;
    let html = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        html += `<span class="mb-dot${rows[r][c] === "1" ? " on" : ""}"></span>`;
      }
    }
    el.innerHTML = html;
  }

  function initPlayground() {
    const wsEl = document.getElementById("blk-workspace");
    const mbCodeEl = document.getElementById("blk-gen-mb");
    const rpiCodeEl = document.getElementById("blk-gen-rpi");
    const ledEl = document.getElementById("blk-sim-matrix");
    const logEl = document.getElementById("blk-sim-log");
    const soundInp = document.getElementById("blk-sim-sound");
    const soundValEl = document.getElementById("blk-sim-sound-val");
    const runBtn = document.getElementById("blk-run-btn");
    const clearWsBtn = document.getElementById("blk-clear-ws");
    if (!wsEl) return;

    function addLog(msg) {
      if (!logEl) return;
      const line = document.createElement("div");
      line.textContent = msg;
      logEl.prepend(line);
      while (logEl.children.length > 8) logEl.removeChild(logEl.lastChild);
    }

    function updateGeneratedCode() {
      const mbLines = ["from microbit import *", "import radio, music", "tag = 0", ""];
      const rpiLines = ["import time", "from gpiozero import LED, DigitalInputDevice", "led = LED(18); tag = 0", ""];

      let indent = "";
      workspace.forEach((b) => {
        const def = BLOCK_CATALOG[b.type];
        if (!def) return;
        const mbLine = def.toMB(b.params);
        const rpiLine = def.toRPi(b.params);
        if (b.type === "if_sound") {
          mbLines.push(mbLine);
          rpiLines.push(rpiLine);
          indent = "    ";
        } else {
          mbLines.push(indent + mbLine);
          rpiLines.push(indent + rpiLine);
        }
      });

      if (mbCodeEl) mbCodeEl.textContent = mbLines.join("\n");
      if (rpiCodeEl) rpiCodeEl.textContent = rpiLines.join("\n");
    }

    function renderWorkspace() {
      if (!workspace.length) {
        wsEl.innerHTML = `<div class="blk-empty">왼쪽 팔레트에서 블록을 클릭해 추가하거나, 위 <strong>교과서 실습 1~4 프리셋</strong>을 불러오세요!</div>`;
        updateGeneratedCode();
        return;
      }

      wsEl.innerHTML = workspace.map((b, idx) => {
        const def = BLOCK_CATALOG[b.type];
        return `<div class="ws-block cat-${def.cat}" data-idx="${idx}">
          <span class="ws-step">${idx + 1}</span>
          <div class="ws-body">${def.render(b.params)}</div>
          <div class="ws-actions">
            <button type="button" data-act="up" title="위로">↑</button>
            <button type="button" data-act="down" title="아래로">↓</button>
            <button type="button" data-act="del" title="삭제">×</button>
          </div>
        </div>`;
      }).join("");

      // Bind parameter editors & reorder/delete buttons
      wsEl.querySelectorAll(".ws-block").forEach((row) => {
        const idx = Number(row.getAttribute("data-idx"));
        row.querySelectorAll("[data-param]").forEach((inp) => {
          const key = inp.getAttribute("data-param");
          inp.addEventListener("input", () => {
            workspace[idx].params[key] = inp.type === "number" ? Number(inp.value) : inp.value;
            updateGeneratedCode();
          });
        });
        row.querySelectorAll("button[data-act]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const act = btn.getAttribute("data-act");
            if (act === "del") workspace.splice(idx, 1);
            else if (act === "up" && idx > 0) [workspace[idx - 1], workspace[idx]] = [workspace[idx], workspace[idx - 1]];
            else if (act === "down" && idx < workspace.length - 1) [workspace[idx + 1], workspace[idx]] = [workspace[idx], workspace[idx + 1]];
            renderWorkspace();
          });
        });
      });

      updateGeneratedCode();
    }

    function loadPreset(name) {
      const list = PRESETS[name] || [];
      workspace = list.map((x) => ({ type: x.type, params: Object.assign({}, x.params) }));
      renderWorkspace();
      addLog(`📦 '${name.toUpperCase()}' 교과서 블록 프리셋 불러옴 (${workspace.length}개 블록)`);
    }

    // Palette buttons
    document.querySelectorAll("[data-add-block]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.getAttribute("data-add-block");
        const def = BLOCK_CATALOG[t];
        if (!def) return;
        workspace.push({ type: t, params: Object.assign({}, def.defaultParams) });
        renderWorkspace();
      });
    });

    // Preset buttons
    document.querySelectorAll("[data-blk-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.getAttribute("data-blk-preset")));
    });

    if (clearWsBtn) {
      clearWsBtn.addEventListener("click", () => {
        workspace = [];
        renderWorkspace();
        renderLedMatrix(ledEl, "OFF");
      });
    }

    if (soundInp && soundValEl) {
      soundInp.addEventListener("input", () => {
        soundValEl.textContent = soundInp.value;
      });
    }

    // Execute assembled blocks step-by-step!
    async function runBlocks() {
      if (isRunning || !workspace.length) return;
      isRunning = true;
      if (runBtn) runBtn.textContent = "⏳ 블록 실행 중...";
      addLog("▶️ 블록 프로그램 실행 시작!");

      const rows = wsEl.querySelectorAll(".ws-block");
      let conditionPassed = true;

      for (let i = 0; i < workspace.length; i++) {
        const b = workspace[i];
        rows.forEach((r, ri) => r.classList.toggle("is-running", ri === i));

        if (!conditionPassed && b.type !== "if_sound") {
          addLog(`⏭️ [${i + 1}] 조건 불만족으로 건너뜀`);
          await new Promise((r) => setTimeout(r, 180));
          continue;
        }

        if (b.type === "radio_group") {
          addLog(`📡 [${i + 1}] 라디오 그룹 ${b.params.group} 설정`);
          await new Promise((r) => setTimeout(r, 260));
        } else if (b.type === "if_sound") {
          const curSound = Number(soundInp ? soundInp.value : 180);
          conditionPassed = curSound > Number(b.params.threshold);
          addLog(`🎤 [${i + 1}] 소리(${curSound}) > ${b.params.threshold} → ${conditionPassed ? "참(실행!)" : "거짓(중단)"}`);
          await new Promise((r) => setTimeout(r, 320));
        } else if (b.type === "toggle_tag") {
          simTag = 1 - simTag;
          renderLedMatrix(ledEl, simTag ? "FULL" : "OFF");
          beep(simTag ? "C5" : "E4", 150);
          addLog(`💡 [${i + 1}] tag=${simTag} → 전등 ${simTag ? "켜짐(ON)" : "꺼짐(OFF)"}`);
          await new Promise((r) => setTimeout(r, 320));
        } else if (b.type === "show_icon") {
          renderLedMatrix(ledEl, b.params.icon);
          addLog(`🟥 [${i + 1}] LED 아이콘 출력: ${b.params.icon}`);
          await new Promise((r) => setTimeout(r, 320));
        } else if (b.type === "show_text") {
          const txt = String(b.params.text).trim();
          renderLedMatrix(ledEl, LED_PATTERNS[txt] ? txt : "X");
          addLog(`🔤 [${i + 1}] LED 화면 출력: "${txt}"`);
          await new Promise((r) => setTimeout(r, 350));
        } else if (b.type === "radio_send") {
          addLog(`📡 [${i + 1}] 라디오 송출 → "${b.params.msg}"`);
          await new Promise((r) => setTimeout(r, 300));
        } else if (b.type === "play_tone") {
          const ms = Math.min(1200, Math.max(120, Number(b.params.ms) || 400));
          beep(b.params.note, ms);
          addLog(`🎵 [${i + 1}] 음 재생: ${NOTE_KO[b.params.note] || b.params.note} (${ms}ms)`);
          await new Promise((r) => setTimeout(r, ms));
        } else if (b.type === "pause") {
          const ms = Math.min(1500, Math.max(100, Number(b.params.ms) || 500));
          addLog(`⏳ [${i + 1}] ${ms}ms 일시 중지...`);
          await new Promise((r) => setTimeout(r, ms));
        } else if (b.type === "clear_screen") {
          renderLedMatrix(ledEl, "OFF");
          addLog(`⬛ [${i + 1}] LED 화면 지우기`);
          await new Promise((r) => setTimeout(r, 250));
        }
      }

      rows.forEach((r) => r.classList.remove("is-running"));
      addLog("✅ 실행 완료!");
      if (runBtn) runBtn.textContent = "▶️ 조립한 블록 실행하기";
      isRunning = false;
    }

    if (runBtn) runBtn.addEventListener("click", runBlocks);

    // Initialize with Lab 2 preset (fun visual + sound!)
    renderLedMatrix(ledEl, "OFF");
    loadPreset("lab2");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLabCodeTabs();
    initPlayground();
  });
})();
