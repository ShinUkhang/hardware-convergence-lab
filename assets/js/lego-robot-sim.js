/**
 * HW Convergence Lab — 레고 로봇 & AI 모빌리티 통합 인터랙티브 시뮬레이터
 * 1) 레고 테크닉 스퍼기어 기어비·속도·토크 실시간 애니메이션 시뮬레이터
 * 2) microbit-controller v13 (RC카 / 로봇개 / 허스키 / 크레인) BLE UART 프로토콜 시뮬레이터
 * 3) 얼굴 랜드마크 & 센서 비례변환(Linear Mapping) 실시간 계산기
 * 4) 3.7V LiPo 배터리 안전 전압 체커
 */
(function () {
  "use strict";

  /* ==================== 1. Gear Ratio & Dual-Gear SVG Simulator ==================== */
  function initGearSim() {
    const driveSel = document.getElementById("gear-drive");
    const drivenSel = document.getElementById("gear-driven");
    const rpmInp = document.getElementById("gear-rpm");
    const g1 = document.getElementById("svg-gear-1");
    const g2 = document.getElementById("svg-gear-2");
    const outEl = document.getElementById("gear-stats");
    if (!driveSel || !drivenSel || !g1 || !g2 || !outEl) return;

    let a1 = 0;
    let a2 = 0;
    let ratio = 40 / 24;
    let baseRpm = 60;

    function buildGearPath(teeth, rOuter, rInner) {
      const pts = [];
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a = i * step;
        const p1 = a;
        const p2 = a + step * 0.22;
        const p3 = a + step * 0.48;
        const p4 = a + step * 0.72;
        pts.push(`${(Math.cos(p1) * rInner).toFixed(1)},${(Math.sin(p1) * rInner).toFixed(1)}`);
        pts.push(`${(Math.cos(p2) * rOuter).toFixed(1)},${(Math.sin(p2) * rOuter).toFixed(1)}`);
        pts.push(`${(Math.cos(p3) * rOuter).toFixed(1)},${(Math.sin(p3) * rOuter).toFixed(1)}`);
        pts.push(`${(Math.cos(p4) * rInner).toFixed(1)},${(Math.sin(p4) * rInner).toFixed(1)}`);
      }
      return "M" + pts.join(" L") + " Z";
    }

    function updateGears() {
      const t1 = Number(driveSel.value);
      const t2 = Number(drivenSel.value);
      baseRpm = Number(rpmInp ? rpmInp.value : 60);
      ratio = t1 / t2; // speed multiplier of driven wheel
      const torqueRatio = t2 / t1;
      const outRpm = (baseRpm * ratio).toFixed(1);

      // Scale visual radius nicely within viewBox
      const r1 = 18 + t1 * 0.85;
      const r2 = 18 + t2 * 0.85;
      const cx1 = 140 - r1 * 0.25;
      const cx2 = cx1 + r1 + r2 - 4;

      g1.setAttribute("data-cx", cx1.toFixed(1));
      g2.setAttribute("data-cx", cx2.toFixed(1));
      g1.innerHTML = `<path d="${buildGearPath(t1, r1, r1 - 7)}" fill="#f59e0b" stroke="#b45309" stroke-width="2" />
        <circle r="10" fill="#1e293b" /><rect x="-4" y="-4" width="8" height="8" fill="#cbd5e1" />
        <circle cx="${(r1 * 0.52).toFixed(1)}" cy="0" r="3.5" fill="#fff" />`;
      g2.innerHTML = `<path d="${buildGearPath(t2, r2, r2 - 7)}" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2" />
        <circle r="10" fill="#1e293b" /><rect x="-4" y="-4" width="8" height="8" fill="#cbd5e1" />
        <circle cx="${(r2 * 0.52).toFixed(1)}" cy="0" r="3.5" fill="#fff" />`;

      const modeText =
        ratio > 1.05
          ? "🏎️ 가속형 (속도 ↑ · 토크 ↓ — 평지 고속 주행 유리)"
          : ratio < 0.95
          ? "🚜 감속형 (속도 ↓ · 토크 ↑ — 오르막·무거운 차체 유리)"
          : "⚖️ 1:1 등속 전달 (방향만 반대로 전환)";

      outEl.innerHTML = `
        <div><strong>속도 배율:</strong> <code>${t1} ÷ ${t2} = ${ratio.toFixed(2)}배</code> (바퀴 <strong>${outRpm} RPM</strong>)</div>
        <div><strong>힘(토크) 배율:</strong> <code>${t2} ÷ ${t1} = ${torqueRatio.toFixed(2)}배</code> · 회전 방향: <strong>서로 반대(↻ vs ↺)</strong></div>
        <div style="margin-top:4px;color:var(--primary);font-weight:700;">${modeText}</div>
      `;
    }

    function animate() {
      const step1 = (baseRpm / 60) * 2.2;
      a1 = (a1 + step1) % 360;
      a2 = (a2 - step1 * ratio) % 360;
      const cx1 = g1.getAttribute("data-cx") || "120";
      const cx2 = g2.getAttribute("data-cx") || "230";
      g1.setAttribute("transform", `translate(${cx1}, 90) rotate(${a1.toFixed(1)})`);
      g2.setAttribute("transform", `translate(${cx2}, 90) rotate(${a2.toFixed(1)})`);
      requestAnimationFrame(animate);
    }

    driveSel.addEventListener("change", updateGears);
    drivenSel.addEventListener("change", updateGears);
    if (rpmInp) rpmInp.addEventListener("input", updateGears);
    updateGears();
    requestAnimationFrame(animate);
  }

  /* ==================== 2. microbit-controller v13 BLE Protocol Simulator ==================== */
  const BLE_MODES = {
    rc: {
      title: "🏎️ 레고 RC카 (Wukong DC + S0 서보)",
      rxHint: "D:18 (초음파 거리) / S:1 (5cm 이하 자동 정지)",
      keys: {
        w: ["전진", "M1/M2 +80%, 서보 중앙(90°)"],
        a: ["좌회전", "서보 좌조향(60°) + 주행"],
        d: ["우회전", "서보 우조향(120°) + 주행"],
        s: ["후진", "M1/M2 -70% 역회전"],
        x: ["정지", "M1/M2 0% 즉시 정지"],
        "1": ["서보 +20°", "S0 서보 각도 미세 우측 보정"],
        "2": ["서보 -20°", "S0 서보 각도 미세 좌측 보정"],
        "3": ["라인 추적", "바닥 검정선 자동 추적 모드"],
        "4": ["초음파 정지", "5cm 이내 장애물 자동 정지 ON/OFF"]
      }
    },
    dog: {
      title: "🐕 8자유도 4족 보행 로봇개 (Kitronik 16 Servo)",
      rxHint: "MG90 서보 8개(엉덩이 4 + 무릎 4) 위상차 보행 제어",
      keys: {
        w: ["전진 보행", "대각선 다리 교차 트롯(Trot) 보행"],
        a: ["좌회전", "좌측 보폭 축소 · 우측 보폭 확대"],
        d: ["우회전", "우측 보폭 축소 · 좌측 보폭 확대"],
        s: ["후진 보행", "위상 반전 후진 스텝"],
        x: ["기본 자세", "8개 서보 기준각(90°) 정렬"],
        "1": ["빠르게", "스텝 주기 단축(딜레이 감소)"],
        "2": ["느리게", "스텝 주기 연장(안정 보행)"],
        "3": ["장애물 넘기", "무릎 서보 리프트 각도 최대화"],
        "4": ["보폭 넓게", "엉덩이 스윙 각도 +10°"],
        "5": ["보폭 좁게", "엉덩이 스윙 각도 -10°"],
        "6": ["낮은 걸음", "무게중심 하강 크롤링 자세"]
      }
    },
    husky: {
      title: "👁️ 허스키렌즈 AI 자율주행 (튜닝 값 실시간 수신)",
      rxHint: "V:17,20,0 (속도=17 · 꺾임=20° · 가운데 보정=0°)",
      keys: {
        w: ["자율 출발", "허스키렌즈 라인/객체 추적 주행 시작"],
        x: ["정지", "자율주행 중지 및 모터 0%"],
        "1": ["속도 +2", "주행 속도 파라미터 +2 증가 → V 패킷 회신"],
        "2": ["속도 -2", "주행 속도 파라미터 -2 감소 → V 패킷 회신"],
        "3": ["색 신호 토글", "빨강/초록 신호등 인식 기능 ON/OFF"],
        "4": ["꺾임 +2°", "코너 조향 각도 +2° 증가"],
        "5": ["꺾임 -2°", "코너 조향 각도 -2° 감소"],
        "7": ["중앙 보정 +2°", "직진 서보 영점(Center Trim) +2°"],
        "8": ["중앙 보정 -2°", "직진 서보 영점(Center Trim) -2°"]
      }
    },
    crane: {
      title: "🏗️ 집게 크레인 (1회 클릭 = 1초 정밀 구동)",
      rxHint: "누를 때마다 1초간 서보/모터 이동 후 자동 정지",
      keys: {
        w: ["팔 올리기", "크레인 암 서보 1초 상승"],
        s: ["팔 내리기", "크레인 암 서보 1초 하강"],
        a: ["축 좌회전", "타워 회전 모터 1초 반시계"],
        d: ["축 우회전", "타워 회전 모터 1초 시계"],
        x: ["모두 정지", "전체 구동기 즉시 정지"],
        "1": ["집게 잡기", "그리퍼 서보 1초 닫기"],
        "2": ["집게 놓기", "그리퍼 서보 1초 열기"]
      }
    }
  };

  const GLYPHS = {
    w: ["00100","01110","10101","00100","00100"],
    a: ["00100","01000","11111","01000","00100"],
    s: ["00100","00100","10101","01110","00100"],
    d: ["00100","00010","11111","00010","00100"],
    x: ["00000","01110","01110","01110","00000"],
    "1": ["00100","01100","00100","00100","01110"],
    "2": ["01110","10001","00110","01000","11111"],
    "3": ["11110","00001","01110","00001","11110"],
    "4": ["00010","00110","01010","11111","00010"],
    "5": ["11111","10000","11110","00001","11110"],
    "6": ["01110","10000","11110","10001","01110"],
    "7": ["11111","00001","00010","00100","00100"],
    "8": ["01110","10001","01110","10001","01110"],
    heart: ["01010","11111","11111","01110","00100"]
  };

  function initBleSim() {
    const modeBtns = document.querySelectorAll("[data-ble-mode]");
    const gridEl = document.getElementById("ble-keys-grid");
    const matEl = document.getElementById("ble-mb-matrix");
    const txEl = document.getElementById("ble-tx-packet");
    const actEl = document.getElementById("ble-action-desc");
    const rxEl = document.getElementById("ble-rx-hint");
    const sonarInp = document.getElementById("ble-sonar-dist");
    const sonarOut = document.getElementById("ble-sonar-status");
    if (!gridEl || !matEl) return;

    let currentMode = "rc";

    function drawGlyph(key) {
      const rows = GLYPHS[key] || GLYPHS.heart;
      let html = "";
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          html += `<span class="mb-dot${rows[r][c] === "1" ? " on" : ""}"></span>`;
        }
      }
      matEl.innerHTML = html;
    }

    function renderMode(mode) {
      currentMode = mode;
      const cfg = BLE_MODES[mode];
      modeBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-ble-mode") === mode));
      if (rxEl) rxEl.textContent = cfg.rxHint;
      gridEl.innerHTML = Object.entries(cfg.keys)
        .map(([k, [label]]) => `<button class="ble-key-btn" data-ble-key="${k}" type="button"><strong>${k.toUpperCase()}</strong><span>${label}</span></button>`)
        .join("");

      gridEl.querySelectorAll("[data-ble-key]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.getAttribute("data-ble-key");
          const [label, detail] = cfg.keys[k];
          drawGlyph(k);
          if (txEl) txEl.innerHTML = `브라우저 → UART RX 송신: <code>"${k}\\n"</code> (ASCII ${k.charCodeAt(0)}, 10)`;
          if (actEl) actEl.innerHTML = `<strong>[${label}]</strong> ${detail}`;
        });
      });

      drawGlyph("heart");
      if (txEl) txEl.innerHTML = `준비됨 — <strong>${cfg.title}</strong> 키를 눌러 UART 패킷을 확인하세요.`;
      if (actEl) actEl.textContent = "마이크로비트(UART TX) ↔ 스마트폰(Chrome / Bluefy) 양방향 BLE 통신";
    }

    modeBtns.forEach((b) => b.addEventListener("click", () => renderMode(b.getAttribute("data-ble-mode"))));

    if (sonarInp && sonarOut) {
      function updateSonar() {
        const d = Number(sonarInp.value);
        const stop = d <= 5;
        sonarOut.innerHTML = `마이크로비트 → 브라우저 수신: <code>D:${d}</code> · ${
          stop
            ? `<strong style="color:#dc2626;">🚨 5cm 이하! 자동 긴급 정지 (S:1)</strong>`
            : `<strong style="color:#059669;">✅ 안전 주행 가능 (${d}cm)</strong>`
        }`;
      }
      sonarInp.addEventListener("input", updateSonar);
      updateSonar();
    }

    renderMode("rc");
  }

  /* ==================== 3. Face AI & Sensor Linear Mapping (비례변환) Simulator ==================== */
  function initMapSim() {
    const faceX = document.getElementById("map-face-x");
    const faceY = document.getElementById("map-face-y");
    const mouthInp = document.getElementById("map-mouth");
    const outEl = document.getElementById("map-output");
    const pktEl = document.getElementById("map-lofi-packet");
    const carEl = document.getElementById("map-car-steer");
    if (!faceX || !faceY || !outEl) return;

    function mapRange(x, inMin, inMax, outMin, outMax) {
      return outMin + ((x - inMin) / (inMax - inMin)) * (outMax - outMin);
    }

    function update() {
      const fx = Number(faceX.value); // 0..99 (50 = center)
      const fy = Number(faceY.value); // 0..99 (50 = center)
      const mouth = Number(mouthInp ? mouthInp.value : 0); // 0 or 1

      // Linear mapping: face X (0..99) -> Servo angle (60°..120°), face Y (0..99) -> Motor speed (+100..-100)
      const servoAngle = Math.round(mapRange(fx, 0, 99, 60, 120));
      const motorSpeed = mouth === 1 ? 0 : Math.round(mapRange(fy, 0, 99, 100, -100));
      // Textbook p.23 accel example mapping (-1023..1023 -> 1..9)
      const accelSim = Math.round(mapRange(fx, 0, 99, -1023, 1023));
      const mapped1to9 = Math.round(mapRange(accelSim, -1023, 1023, 1, 9));

      // LOFI 19-digit packet simulation (8 x 2-digit + 3 x 1-digit)
      const p2 = (n) => String(Math.max(0, Math.min(99, Math.round(n)))).padStart(2, "0");
      const packet19 = `${p2(fx)}${p2(fy)}505045553020${mouth}10`;

      if (pktEl) {
        pktEl.innerHTML = `LOFI 19자리 BLE 패킷: <code><mark>${p2(fx)}</mark><mark style="background:#bfdbfe">${p2(fy)}</mark>505045553020<mark style="background:#fecaca">${mouth}</mark>10</code> (앞 8개×2자리 + 뒤 3개×1자리)`;
      }
      outEl.innerHTML = `
        <div>🎯 <strong>서보 조향각(S0)</strong>: <code>map(${fx}, 0..99 → 60°..120°) = <strong>${servoAngle}°</strong></code></div>
        <div>⚡ <strong>DC 모터 속력(M1/M2)</strong>: <code>${mouth ? "입 벌림 감지 → 긴급 정지 (0%)" : `map(${fy}, 0..99 → +100..-100) = ${motorSpeed > 0 ? "+" : ""}${motorSpeed}%`}</code></div>
        <div>📐 <strong>교안 p.23 가속도 비례변환</strong>: <code>x=${accelSim} (-1023..1023) → <strong>${mapped1to9}</strong> (1..9)</code></div>
      `;
      if (carEl) {
        carEl.style.transform = `rotate(${(servoAngle - 90) * 1.1}deg)`;
      }
    }

    faceX.addEventListener("input", update);
    faceY.addEventListener("input", update);
    if (mouthInp) mouthInp.addEventListener("change", update);
    update();
  }

  /* ==================== 4. LiPo Battery Safe Voltage Checker ==================== */
  function initLipoChecker() {
    const slider = document.getElementById("lipo-volt-slider");
    const out = document.getElementById("lipo-volt-status");
    if (!slider || !out) return;

    function update() {
      const v = Number(slider.value);
      let badge = "";
      let bg = "";
      if (v >= 3.85) {
        badge = `🟢 안전 · 충전 양호 (${v.toFixed(2)}V / 완충 4.20V) — MG90 서보 8개 정상 구동 가능`;
        bg = "#ecfdf5";
      } else if (v >= 3.5) {
        badge = `🟡 충전 권장 구간 (${v.toFixed(2)}V / 알람 3.50~3.60V) — 쉬는 시간에 USB 충전기에 연결하세요`;
        bg = "#fffbeb";
      } else if (v >= 3.2) {
        badge = `🟠 방전 한계 접근! (${v.toFixed(2)}V / 3.20V 즉시 사용 중지) — 로봇 전원을 끄고 충전하세요`;
        bg = "#ffedd5";
      } else {
        badge = `🔴 위험! 절대 금지 구간 (${v.toFixed(2)}V ≤ 3.00V) — 과방전으로 리튬 폴리머 배터리 영구 손상·부풀어오름 위험!`;
        bg = "#fef2f2";
      }
      out.style.background = bg;
      out.innerHTML = `<strong>${badge}</strong>`;
    }
    slider.addEventListener("input", update);
    update();
  }

  /* ==================== 5. Shared Header / Copy / KaTeX / ScrollSpy ==================== */
  function initShared() {
    const themeBtn = document.getElementById("theme-toggle");
    if (localStorage.getItem("hwlab-theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    function syncIcon() {
      if (themeBtn) themeBtn.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙";
    }
    syncIcon();
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("hwlab-theme", next);
        syncIcon();
      });
    }

    const swBtn = document.getElementById("switcher-btn");
    const swMenu = document.getElementById("switcher-menu");
    const currentId = document.body.getAttribute("data-project-id");
    if (swBtn && swMenu && typeof window.renderCurriculumSwitcher === "function") {
      window.renderCurriculumSwitcher(swMenu, currentId);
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

    const toast = document.getElementById("toast");
    document.querySelectorAll(".copy-code-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(btn.getAttribute("data-copy-target"));
        if (!el) return;
        navigator.clipboard.writeText(el.textContent).then(() => {
          if (toast) {
            toast.textContent = "✅ 코드가 클립보드에 복사되었습니다!";
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 2000);
          }
        });
      });
    });

    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }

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
    initShared();
    initGearSim();
    initBleSim();
    initMapSim();
    initLipoChecker();
  });
})();
