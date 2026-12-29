/**
 * HW Convergence Lab - Interactive Guide Logic
 */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initProjectSwitcher();
  initHeroVisualToggle();
  initChecklist();
  initGalleryAndLightbox();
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
