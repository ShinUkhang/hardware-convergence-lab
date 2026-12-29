/**
 * Project 02 — Interactive Smart Vending Machine Inventory & Sales Simulator
 */
document.addEventListener("DOMContentLoaded", () => {
  const MAX_STOCK = 5;
  const D0 = 3.0;
  const ITEM_L = 6.5;

  let stock = 5;
  let totalSold = 0;
  let isDispensing = false;
  const logs = [];

  const buyBtn = document.getElementById("sim-vending-buy");
  const refillBtn = document.getElementById("sim-vending-refill");
  const cansGroup = document.getElementById("sim-cans-group");
  const beamLine = document.getElementById("sim-ultra-beam");
  const beamText = document.getElementById("sim-ultra-label");
  const servoArm = document.getElementById("sim-servo-arm");
  const oledL1 = document.getElementById("sim-v-oled1");
  const oledL2 = document.getElementById("sim-v-oled2");
  const oledL3 = document.getElementById("sim-v-oled3");
  const ledCircle = document.getElementById("sim-v-led");
  const formulaOut = document.getElementById("sim-v-formula");
  const csvBody = document.getElementById("sim-v-csv-body");

  if (!buyBtn || !cansGroup) return;

  const canColors = ["#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

  function render() {
    const emptySlots = MAX_STOCK - stock;
    const dist = D0 + emptySlots * ITEM_L;
    const lowStock = stock <= 1;

    // Render remaining cans stacked toward the front (right side of chute: x from 140 to 390)
    // Slot width = 46px, gap = 4px -> 50px per can
    const slotW = 50;
    const backWallX = 112;
    let cansHtml = "";
    for (let i = 0; i < stock; i++) {
      // Fill from front (slot index 4) backward to back (slot index 0)
      const slotIdx = (MAX_STOCK - stock) + i;
      const x = backWallX + 18 + slotIdx * slotW;
      const col = canColors[slotIdx % canColors.length];
      cansHtml += `
        <g transform="translate(${x}, 78)">
          <rect x="0" y="0" width="42" height="72" rx="7" fill="${col}" stroke="#0f172a" stroke-width="1.8" />
          <rect x="4" y="4" width="34" height="8" rx="3" fill="rgba(255,255,255,0.45)" />
          <text x="21" y="43" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">#${MAX_STOCK - slotIdx}</text>
        </g>
      `;
    }
    cansGroup.innerHTML = cansHtml;

    // Ultrasonic beam extends from back wall sensor (x=108) to nearest can (or front gate x=382 if empty)
    const targetX = stock > 0 ? backWallX + 18 + (MAX_STOCK - stock) * slotW : 382;
    if (beamLine) {
      beamLine.setAttribute("x1", "108");
      beamLine.setAttribute("x2", String(targetX - 4));
    }
    if (beamText) {
      const midX = (108 + targetX) / 2;
      beamText.setAttribute("x", String(Math.max(145, midX)));
      beamText.textContent = `d = ${dist.toFixed(1)} cm`;
    }

    // OLED display text
    if (oledL1) oledL1.textContent = `Stock:${stock}/${MAX_STOCK} Sold:${totalSold}`;
    if (oledL2) oledL2.textContent = `Dist : ${dist.toFixed(1)} cm`;
    if (oledL3) {
      oledL3.textContent = isDispensing
        ? "DISPENSING..."
        : stock === 0
        ? "SOLD OUT! REFILL!"
        : lowStock
        ? "LOW STOCK ALERT!"
        : "READY TO BUY";
    }

    // Blue warning LED
    if (ledCircle) {
      ledCircle.setAttribute("fill", lowStock ? "#3b82f6" : "#334155");
      ledCircle.setAttribute("stroke", lowStock ? "#93c5fd" : "#64748b");
      ledCircle.style.filter = lowStock ? "drop-shadow(0 0 8px #3b82f6)" : "none";
    }

    // Live formula readout
    if (formulaOut) {
      formulaOut.innerHTML =
        `측정 거리 <strong>d = ${dist.toFixed(1)} cm</strong> ` +
        `→ 남은 재고 N = 5 − (${dist.toFixed(1)} − 3.0) ÷ 6.5 = <strong>${stock}개</strong> ` +
        `｜ 누적 판매량 = <strong>${totalSold}개</strong> ` +
        `｜ 파란 LED: <strong>${lowStock ? "ON (품절 임박 경고!)" : "OFF (정상)"}</strong>`;
    }

    buyBtn.disabled = isDispensing || stock <= 0;
  }

  function appendLog(eventName) {
    const dist = D0 + (MAX_STOCK - stock) * ITEM_L;
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    logs.unshift({ ts, eventName, dist: dist.toFixed(1), stock, totalSold });
    if (logs.length > 6) logs.pop();

    if (csvBody) {
      csvBody.innerHTML = logs
        .map(
          (row) => `
          <tr>
            <td><code>${row.ts}</code></td>
            <td><span class="dir-badge">${row.eventName}</span></td>
            <td><code>${row.dist} cm</code></td>
            <td><strong>${row.stock} / ${MAX_STOCK}</strong></td>
            <td><strong>${row.totalSold}개</strong></td>
          </tr>`
        )
        .join("");
    }
  }

  buyBtn.addEventListener("click", () => {
    if (isDispensing || stock <= 0) return;
    isDispensing = true;
    if (servoArm) servoArm.setAttribute("transform", "rotate(-80 392 152)");
    render();

    setTimeout(() => {
      stock = Math.max(0, stock - 1);
      totalSold += 1;
      isDispensing = false;
      if (servoArm) servoArm.setAttribute("transform", "rotate(0 392 152)");
      render();
      appendLog("SALE (서보 배출)");
    }, 520);
  });

  if (refillBtn) {
    refillBtn.addEventListener("click", () => {
      stock = MAX_STOCK;
      isDispensing = false;
      if (servoArm) servoArm.setAttribute("transform", "rotate(0 392 152)");
      render();
      appendLog("REFILL (재고 보충)");
    });
  }

  render();
  appendLog("INIT (시스템 가동)");
});
