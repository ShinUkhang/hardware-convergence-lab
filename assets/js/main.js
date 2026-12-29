/**
 * HW Convergence Lab - Interactive Guide Logic
 */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initProjectSwitcher();
  initHeroVisualToggle();
  initChecklist();
  initGalleryAndLightbox();
  initPinoutDiagram();
  initCopyButtons();
  initAccordions();
  initOledSimulator();
  initScrollSpy();
});

/* --------------------------------------------------------------------------
   1. Light / Dark Theme Toggle (Default: Light)
   -------------------------------------------------------------------------- */
function initTheme() {
  const html = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("hwlab-theme");

  if (saved === "dark") {
    html.setAttribute("data-theme", "dark");
  }
  updateThemeIcon();

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isDark = html.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("hwlab-theme", next);
      updateThemeIcon();
      showToast(next === "dark" ? "🌙 다크 모드로 전환했습니다." : "☀️ 라이트 모드로 전환했습니다.");
    });
  }

  function updateThemeIcon() {
    if (!toggleBtn) return;
    const isDark = html.getAttribute("data-theme") === "dark";
    toggleBtn.textContent = isDark ? "☀️" : "🌙";
    toggleBtn.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
    toggleBtn.title = isDark ? "라이트 모드" : "다크 모드";
  }
}

/* --------------------------------------------------------------------------
   2. Extensible Project Switcher & Series Roadmap
   -------------------------------------------------------------------------- */
function initProjectSwitcher() {
  const projects = window.HW_PROJECTS || [];
  const currentId = document.body.dataset.projectId || "project-01";
  const btn = document.getElementById("switcher-btn");
  const menu = document.getElementById("switcher-menu");
  const roadmapGrid = document.getElementById("roadmap-grid");

  if (menu && projects.length) {
    const itemsHtml = projects
      .map((p) => {
        const isActive = p.id === currentId;
        const badge =
          p.status === "published"
            ? `<span class="status-tag live">실습 가능</span>`
            : `<span class="status-tag soon">예정</span>`;
        return `
          <a class="switcher-item ${isActive ? "active" : ""}" href="${p.href}">
            <span class="switcher-item-icon">${p.icon}</span>
            <div class="switcher-item-info">
              <div class="switcher-item-title">Project ${p.number}. ${p.shortTitle} ${badge}</div>
              <div class="switcher-item-desc">${p.subtitle}</div>
            </div>
          </a>
        `;
      })
      .join("");

    menu.innerHTML = `
      <div class="switcher-menu-header">하드웨어 융합 실습 시리즈</div>
      ${itemsHtml}
    `;
  }

  if (btn && menu) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target) && !btn.contains(e.target)) {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (roadmapGrid && projects.length) {
    roadmapGrid.innerHTML = projects
      .map((p) => {
        const isCurrent = p.id === currentId;
        const statusBadge =
          p.status === "published"
            ? `<span class="status-tag live">현재 프로젝트</span>`
            : `<span class="status-tag soon">추후 공개 예정</span>`;
        const tags = p.tags.map((t) => `<span class="mini-tag">${t}</span>`).join("");
        return `
          <div class="roadmap-card ${isCurrent ? "current" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="roadmap-num">${p.icon} PROJECT ${p.number}</span>
              ${statusBadge}
            </div>
            <h4>${p.title}</h4>
            <p>${p.subtitle}</p>
            <div class="tag-row">${tags}</div>
          </div>
        `;
      })
      .join("");
  }
}

/* --------------------------------------------------------------------------
   3. Interactive Materials Checklist (with localStorage)
   -------------------------------------------------------------------------- */
function initChecklist() {
  const storageKey = "hwlab-p01-checklist";
  const cards = Array.from(document.querySelectorAll(".check-card"));
  const progressText = document.getElementById("checklist-progress-text");
  const progressFill = document.getElementById("checklist-progress-fill");
  const checkAllBtn = document.getElementById("check-all-btn");
  const resetBtn = document.getElementById("reset-check-btn");

  if (!cards.length) return;

  let savedState = {};
  try {
    savedState = JSON.parse(localStorage.getItem(storageKey) || "{}");
  } catch {
    savedState = {};
  }

  cards.forEach((card, idx) => {
    const key = card.dataset.item || `item-${idx}`;
    const checkbox = card.querySelector('input[type="checkbox"]');
    if (!checkbox) return;

    if (savedState[key]) {
      checkbox.checked = true;
      card.classList.add("checked");
    }

    checkbox.addEventListener("change", () => {
      card.classList.toggle("checked", checkbox.checked);
      savedState[key] = checkbox.checked;
      saveAndUpdate();
    });
  });

  if (checkAllBtn) {
    checkAllBtn.addEventListener("click", () => {
      cards.forEach((card, idx) => {
        const key = card.dataset.item || `item-${idx}`;
        const cb = card.querySelector('input[type="checkbox"]');
        if (cb) {
          cb.checked = true;
          card.classList.add("checked");
          savedState[key] = true;
        }
      });
      saveAndUpdate();
      showToast("✅ 모든 준비물을 체크했습니다!");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      cards.forEach((card, idx) => {
        const key = card.dataset.item || `item-${idx}`;
        const cb = card.querySelector('input[type="checkbox"]');
        if (cb) {
          cb.checked = false;
          card.classList.remove("checked");
          savedState[key] = false;
        }
      });
      saveAndUpdate();
    });
  }

  function saveAndUpdate() {
    localStorage.setItem(storageKey, JSON.stringify(savedState));
    const total = cards.length;
    const checked = cards.filter((c) => c.classList.contains("checked")).length;
    const pct = Math.round((checked / total) * 100);
    if (progressText) {
      progressText.textContent = `${checked} / ${total} 준비 완료 (${pct}%)`;
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
  }

  saveAndUpdate();
}

/* --------------------------------------------------------------------------
   3-B. Hero Visual Mode Toggle (Illustrated Diagram <-> Real Photo)
   -------------------------------------------------------------------------- */
function initHeroVisualToggle() {
  const heroBox = document.getElementById("hero-visual-box");
  const heroImg = document.getElementById("hero-visual-img");
  const heroCap = document.getElementById("hero-visual-caption-text");
  const modeBtns = Array.from(document.querySelectorAll(".hero-mode-btn"));

  if (!heroBox || !heroImg || !modeBtns.length) return;

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const mode = btn.dataset.mode;
      const src = btn.dataset.src;
      const caption = btn.dataset.caption;

      heroImg.src = src;
      heroImg.alt = caption;
      heroBox.dataset.lightboxSrc = src;
      heroBox.dataset.lightboxCaption = caption;
      heroBox.classList.toggle("photo-mode", mode === "photo");

      if (heroCap) {
        heroCap.innerHTML =
          mode === "diagram"
            ? "<strong>전체 회로 배선도:</strong> 라즈베리 파이 4 + 초음파·LED·OLED 한눈에 보기"
            : "<strong>실제 완성 샷:</strong> OLED에 실시간 거리(<code>Dist: 12.1 cm</code>)와 파란 LED 점등";
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. Wiring Photo Tabs & Fullscreen Lightbox
   -------------------------------------------------------------------------- */
function initGalleryAndLightbox() {
  const tabs = Array.from(document.querySelectorAll(".tab-btn"));
  const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));

  function applyFilter(filter) {
    galleryCards.forEach((card) => {
      const cats = (card.dataset.category || "").split(/\s+/);
      const show = filter === "all" || cats.includes(filter);
      card.classList.toggle("hidden", !show);
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      applyFilter(tab.dataset.filter);
    });
  });

  const initialTab = tabs.find((t) => t.classList.contains("active"));
  if (initialTab) {
    applyFilter(initialTab.dataset.filter);
  }

  // Lightbox setup
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");

  const zoomables = Array.from(document.querySelectorAll("[data-lightbox-src]"));
  let currentIndex = 0;

  function openLightbox(index) {
    if (!lightbox || !zoomables.length) return;
    currentIndex = (index + zoomables.length) % zoomables.length;
    const item = zoomables[currentIndex];
    lbImg.src = item.dataset.lightboxSrc;
    lbImg.alt = item.dataset.lightboxCaption || "";
    lbCap.textContent = `${item.dataset.lightboxCaption || ""} (${currentIndex + 1} / ${zoomables.length})`;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  zoomables.forEach((el, idx) => {
    el.addEventListener("click", (e) => {
      if (el.classList.contains("part-zoom-btn")) {
        e.preventDefault();
        e.stopPropagation();
      }
      openLightbox(idx);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", (e) => { e.stopPropagation(); openLightbox(currentIndex - 1); });
  if (lbNext) lbNext.addEventListener("click", (e) => { e.stopPropagation(); openLightbox(currentIndex + 1); });

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
  });
}

/* --------------------------------------------------------------------------
   5. Code Block Copy Buttons + Toast Notification
   -------------------------------------------------------------------------- */
function initCopyButtons() {
  const buttons = document.querySelectorAll(".copy-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const wrapper = btn.closest(".code-block-wrapper");
      const codeEl = wrapper ? wrapper.querySelector("code") : null;
      if (!codeEl) return;

      const text = codeEl.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }

      const origHtml = btn.innerHTML;
      btn.classList.add("copied");
      btn.innerHTML = "✓ 복사됨";
      showToast("📋 코드가 클립보드에 복사되었습니다!");

      setTimeout(() => {
        btn.classList.remove("copied");
        btn.innerHTML = origHtml;
      }, 1800);
    });
  });
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* --------------------------------------------------------------------------
   6. Accordion Troubleshooting
   -------------------------------------------------------------------------- */
function initAccordions() {
  const items = Array.from(document.querySelectorAll(".accordion-item"));
  const toggleAllBtn = document.getElementById("toggle-all-acc");

  items.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      trigger.setAttribute("aria-expanded", String(isOpen));
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      const anyClosed = items.some((i) => !i.classList.contains("open"));
      items.forEach((item) => {
        item.classList.toggle("open", anyClosed);
        const trigger = item.querySelector(".accordion-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", String(anyClosed));
      });
      toggleAllBtn.textContent = anyClosed ? "모두 접기" : "모두 펼치기";
    });
  }
}

/* --------------------------------------------------------------------------
   7. Interactive OLED (128x64) & Distance * 100 Simulator
   -------------------------------------------------------------------------- */
function initOledSimulator() {
  const slider = document.getElementById("sim-distance-slider");
  const distLabel = document.getElementById("sim-distance-val");
  const line1 = document.getElementById("oled-sim-line1");
  const line2 = document.getElementById("oled-sim-line2");
  const ledBulb = document.getElementById("sim-led-bulb");
  const ledStatus = document.getElementById("sim-led-status");
  const mathReadout = document.getElementById("sim-math-readout");

  if (!slider) return;

  function renderSim() {
    const cm = parseFloat(slider.value);
    const meters = cm / 100;
    const isClose = cm < 15.0;
    const roundTripMs = ((meters * 2) / 343) * 1000;

    if (distLabel) distLabel.textContent = `${cm.toFixed(1)} cm`;
    if (line1) line1.textContent = `Dist: ${cm.toFixed(1)} cm`;
    if (line2) line2.textContent = isClose ? "WARNING: TOO CLOSE!" : "STATUS: SAFE";

    if (ledBulb) ledBulb.classList.toggle("on", isClose);
    if (ledStatus) {
      ledStatus.textContent = isClose ? "GPIO 18: HIGH (3.3V) · ON" : "GPIO 18: LOW (0V) · OFF";
      ledStatus.style.color = isClose ? "#3b82f6" : "";
    }

    if (mathReadout) {
      mathReadout.innerHTML =
        `sensor.distance = <strong>${meters.toFixed(3)} m</strong> ` +
        `→ × 100 = <strong>${cm.toFixed(1)} cm</strong> ` +
        `｜ 초음파 왕복 시간 t ≈ <strong>${roundTripMs.toFixed(2)} ms</strong>`;
    }
  }

  slider.addEventListener("input", renderSim);
  renderSim();
}

/* --------------------------------------------------------------------------
   8. Sidebar & Mobile TOC ScrollSpy
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const links = Array.from(document.querySelectorAll(".toc-link, .mobile-toc a"));
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* --------------------------------------------------------------------------
   9. Interactive Raspberry Pi 4 40-Pin GPIO Pinout Diagram
   -------------------------------------------------------------------------- */
function initPinoutDiagram() {
  const grid = document.getElementById("rpi-pinout-grid");
  const inspector = document.getElementById("pin-inspector");
  const filterBtns = Array.from(document.querySelectorAll(".pinout-filter-btn"));
  if (!grid) return;

  // Complete Official Raspberry Pi 4B 40-Pin Header Definition
  const PINS = [
    { pin: 1,  name: "3.3V Power",      bcm: "3.3V",    type: "3v3",  usage: { comp: "oled",  tag: "OLED VCC",     wire: "#ef4444", wireName: "빨간선", dir: "⚡ Pi → OLED",     desc: "OLED 디스플레이에 3.3V 전원을 공급합니다." } },
    { pin: 2,  name: "5V Power",        bcm: "5V",      type: "5v",   usage: { comp: "ultra", tag: "초음파 VCC",   wire: "#eab308", wireName: "노란선", dir: "⚡ Pi → 초음파",   desc: "HC-SR04 초음파 센서에 5V 구동 전원을 공급합니다." } },
    { pin: 3,  name: "GPIO 2 (SDA)",    bcm: "GPIO 2",  type: "i2c",  usage: { comp: "oled",  tag: "OLED SDA",     wire: "#f97316", wireName: "주황선", dir: "⇄ Pi ↔ OLED",     desc: "I2C1 데이터선(SDA): OLED로 글자와 픽셀 데이터를 보냅니다." } },
    { pin: 4,  name: "5V Power",        bcm: "5V",      type: "5v" },
    { pin: 5,  name: "GPIO 3 (SCL)",    bcm: "GPIO 3",  type: "i2c",  usage: { comp: "oled",  tag: "OLED SCL",     wire: "#eab308", wireName: "노란선", dir: "📤 Pi → OLED",    desc: "I2C1 클럭선(SCL): OLED 데이터 전송 박자를 맞춥니다." } },
    { pin: 6,  name: "GND",             bcm: "GND",     type: "gnd",  usage: { comp: "ultra", tag: "초음파 GND",   wire: "#92400e", wireName: "갈색선", dir: "↩ 초음파 → Pi",   desc: "초음파 센서를 통과한 전류가 돌아오는 0V 접지선입니다." } },
    { pin: 7,  name: "GPIO 4 (GPCLK0)", bcm: "GPIO 4",  type: "gpio" },
    { pin: 8,  name: "GPIO 14 (TXD)",   bcm: "GPIO 14", type: "uart" },
    { pin: 9,  name: "GND",             bcm: "GND",     type: "gnd",  usage: { comp: "oled",  tag: "OLED GND",     wire: "#92400e", wireName: "갈색선", dir: "↩ OLED → Pi",     desc: "OLED 디스플레이의 전류 귀환 및 I2C 기준점(0V)입니다." } },
    { pin: 10, name: "GPIO 15 (RXD)",   bcm: "GPIO 15", type: "uart" },
    { pin: 11, name: "GPIO 17",         bcm: "GPIO 17", type: "gpio" },
    { pin: 12, name: "GPIO 18 (PWM0)",  bcm: "GPIO 18", type: "gpio", usage: { comp: "led",   tag: "LED 저항(+)",  wire: "#f97316", wireName: "주황선", dir: "📤 Pi → 저항 → LED", desc: "HIGH(3.3V) 출력 시 220Ω 저항을 거쳐 파란 LED를 켭니다." } },
    { pin: 13, name: "GPIO 27",         bcm: "GPIO 27", type: "gpio" },
    { pin: 14, name: "GND",             bcm: "GND",     type: "gnd",  usage: { comp: "led",   tag: "LED (-극)",    wire: "#ef4444", wireName: "빨간선", dir: "↩ LED → Pi",      desc: "LED 짧은 다리(-)에서 나온 전류가 돌아와 폐회로를 완성합니다." } },
    { pin: 15, name: "GPIO 22",         bcm: "GPIO 22", type: "gpio" },
    { pin: 16, name: "GPIO 23",         bcm: "GPIO 23", type: "gpio", usage: { comp: "ultra", tag: "초음파 TRIG",  wire: "#94a3b8", wireName: "회색선", dir: "📤 Pi → 초음파",  desc: "10μs 펄스를 보내 초음파 발사를 명령(Trigger)하는 출력 핀입니다." } },
    { pin: 17, name: "3.3V Power",      bcm: "3.3V",    type: "3v3" },
    { pin: 18, name: "GPIO 24",         bcm: "GPIO 24", type: "gpio", usage: { comp: "ultra", tag: "초음파 ECHO",  wire: "#2563eb", wireName: "파란선", dir: "📥 초음파 → Pi",  desc: "벽에서 반사되어 돌아온 초음파 시간(Echo)을 받는 입력 핀입니다." } },
    { pin: 19, name: "GPIO 10 (MOSI)",  bcm: "GPIO 10", type: "spi" },
    { pin: 20, name: "GND",             bcm: "GND",     type: "gnd" },
    { pin: 21, name: "GPIO 9 (MISO)",   bcm: "GPIO 9",  type: "spi" },
    { pin: 22, name: "GPIO 25",         bcm: "GPIO 25", type: "gpio" },
    { pin: 23, name: "GPIO 11 (SCLK)",  bcm: "GPIO 11", type: "spi" },
    { pin: 24, name: "GPIO 8 (CE0)",    bcm: "GPIO 8",  type: "spi" },
    { pin: 25, name: "GND",             bcm: "GND",     type: "gnd" },
    { pin: 26, name: "GPIO 7 (CE1)",    bcm: "GPIO 7",  type: "spi" },
    { pin: 27, name: "GPIO 0 (ID_SD)",  bcm: "GPIO 0",  type: "id" },
    { pin: 28, name: "GPIO 1 (ID_SC)",  bcm: "GPIO 1",  type: "id" },
    { pin: 29, name: "GPIO 5",          bcm: "GPIO 5",  type: "gpio" },
    { pin: 30, name: "GND",             bcm: "GND",     type: "gnd" },
    { pin: 31, name: "GPIO 6",          bcm: "GPIO 6",  type: "gpio" },
    { pin: 32, name: "GPIO 12 (PWM0)",  bcm: "GPIO 12", type: "gpio" },
    { pin: 33, name: "GPIO 13 (PWM1)",  bcm: "GPIO 13", type: "gpio" },
    { pin: 34, name: "GND",             bcm: "GND",     type: "gnd" },
    { pin: 35, name: "GPIO 19 (MISO)",  bcm: "GPIO 19", type: "gpio" },
    { pin: 36, name: "GPIO 16",         bcm: "GPIO 16", type: "gpio" },
    { pin: 37, name: "GPIO 26",         bcm: "GPIO 26", type: "gpio" },
    { pin: 38, name: "GPIO 20 (MOSI)",  bcm: "GPIO 20", type: "gpio" },
    { pin: 39, name: "GND",             bcm: "GND",     type: "gnd" },
    { pin: 40, name: "GPIO 21 (SCLK)",  bcm: "GPIO 21", type: "gpio" }
  ];

  let activeFilter = "used";
  let selectedPin = 12;

  // Render 20 rows (odd pin on left, even pin on right)
  const rowsHtml = [];
  for (let i = 0; i < 40; i += 2) {
    const L = PINS[i];
    const R = PINS[i + 1];

    const leftTag = L.usage
      ? `<span class="pin-usage-tag"><span class="wire-dot" style="background:${L.usage.wire};"></span>${L.usage.tag}</span>`
      : "";
    const rightTag = R.usage
      ? `<span class="pin-usage-tag"><span class="wire-dot" style="background:${R.usage.wire};"></span>${R.usage.tag}</span>`
      : "";

    const leftCls = L.usage ? `used comp-${L.usage.comp}` : "";
    const rightCls = R.usage ? `used comp-${R.usage.comp}` : "";

    rowsHtml.push(`
      <div class="pinout-row">
        <button type="button" class="pin-side left ${leftCls}" data-pin="${L.pin}" data-comp="${L.usage ? L.usage.comp : "none"}">
          ${leftTag}
          <span class="pin-name">${L.name}</span>
        </button>

        <div class="header-center-pair">
          <button type="button" class="pin-circle ptype-${L.type} ${L.usage ? "used" : ""}" data-pin="${L.pin}" data-comp="${L.usage ? L.usage.comp : "none"}" title="물리 ${L.pin}번 핀 (${L.name})">${L.pin}</button>
          <button type="button" class="pin-circle ptype-${R.type} ${R.usage ? "used" : ""}" data-pin="${R.pin}" data-comp="${R.usage ? R.usage.comp : "none"}" title="물리 ${R.pin}번 핀 (${R.name})">${R.pin}</button>
        </div>

        <button type="button" class="pin-side right ${rightCls}" data-pin="${R.pin}" data-comp="${R.usage ? R.usage.comp : "none"}">
          <span class="pin-name">${R.name}</span>
          ${rightTag}
        </button>
      </div>
    `);
  }
  grid.innerHTML = rowsHtml.join("");

  const pinNodes = Array.from(grid.querySelectorAll("[data-pin]"));

  function selectPin(pinNum) {
    selectedPin = pinNum;
    const p = PINS[pinNum - 1];
    pinNodes.forEach((node) => {
      node.classList.toggle("selected", Number(node.dataset.pin) === pinNum);
    });

    if (!inspector || !p) return;
    if (p.usage) {
      const compLabel =
        p.usage.comp === "ultra" ? "📡 초음파 HC-SR04" :
        p.usage.comp === "led" ? "💡 파란 LED + 저항" : "🖥️ OLED (I2C)";
      inspector.innerHTML = `
        <div class="pin-inspector-main">
          <span class="pin-num-pill">물리 Pin ${p.pin}</span>
          <span class="bcm-pill bcm-gpio">${p.name}</span>
          <span class="comp-badge comp-${p.usage.comp}">${compLabel} · ${p.usage.tag}</span>
          <span class="dir-badge"><span class="wire-dot" style="background:${p.usage.wire};"></span>${p.usage.wireName} (${p.usage.dir})</span>
        </div>
        <div class="pin-inspector-sub">${p.usage.desc}</div>
      `;
    } else {
      inspector.innerHTML = `
        <div class="pin-inspector-main">
          <span class="pin-num-pill">물리 Pin ${p.pin}</span>
          <span class="bcm-pill bcm-gnd">${p.name}</span>
          <span class="dir-badge">Project 01 미사용 핀 (향후 확장 여유 핀)</span>
        </div>
        <div class="pin-inspector-sub">이번 실습에서는 연결하지 않는 핀입니다. 추후 Project 02~04(서보모터·팬모터·NFC)에서 활용할 수 있습니다.</div>
      `;
    }
  }

  function applyPinFilter(filter) {
    activeFilter = filter;
    pinNodes.forEach((node) => {
      const comp = node.dataset.comp;
      let match = true;
      if (filter === "used") match = comp !== "none";
      else if (filter !== "all") match = comp === filter;
      node.classList.toggle("dimmed", !match);
    });
  }

  pinNodes.forEach((node) => {
    node.addEventListener("click", () => selectPin(Number(node.dataset.pin)));
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyPinFilter(btn.dataset.pinFilter);
    });
  });

  applyPinFilter(activeFilter);
  selectPin(selectedPin);
}

