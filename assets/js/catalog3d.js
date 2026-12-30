/**
 * HW Convergence Lab — Interactive 3D Hardware Component Studio (Three.js r128)
 * Renders all 15 photographed components in real-time rotatable 3D matching actual colors & labels.
 */
(function () {
  "use strict";

  const PARTS = window.HW_CATALOG_PARTS || [];
  let scene, camera, renderer, currentGroup, animFrameId;
  let activePartId = PARTS[0] ? PARTS[0].id : "ir_remote";
  let autoRotate = true;
  let isDragging = false;
  let prevX = 0, prevY = 0;
  let rotX = 0.42, rotY = 0.55;
  let targetCamDist = 6.2;
  let animTick = 0;
  let dynamicUpdater = null;

  document.addEventListener("DOMContentLoaded", () => {
    initCatalogUI();
    initCombosAndAI();
    init3DStudio();
    selectPart(activePartId, false);
  });

  /* ------------------------------------------------------------------------
     Helper: Crisp CanvasTexture generator for 3D PCB markings & keypads
     ------------------------------------------------------------------------ */
  function makeCanvasTexture(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function addHeaderPins(parent, count, startX, y, z, spacing, horizontal) {
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 });

    const totalLen = (count - 1) * spacing + 0.16;
    const housingGeo = horizontal
      ? new THREE.BoxGeometry(totalLen, 0.16, 0.16)
      : new THREE.BoxGeometry(0.16, 0.16, totalLen);
    const housing = new THREE.Mesh(housingGeo, housingMat);
    housing.position.set(
      horizontal ? startX + ((count - 1) * spacing) / 2 : startX,
      y,
      horizontal ? z : z + ((count - 1) * spacing) / 2
    );
    parent.add(housing);

    for (let i = 0; i < count; i++) {
      const pinGeo = horizontal
        ? new THREE.BoxGeometry(0.045, 0.045, 0.55)
        : new THREE.BoxGeometry(0.55, 0.045, 0.045);
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(
        horizontal ? startX + i * spacing : startX + 0.22,
        y,
        horizontal ? z + 0.22 : z + i * spacing
      );
      parent.add(pin);
    }
  }

  function addMountingHoles(parent, coords, y) {
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.75, roughness: 0.3 });
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    coords.forEach(([x, z]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 20), ringMat);
      ring.position.set(x, y, z);
      parent.add(ring);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), holeMat);
      hole.position.set(x, y, z);
      parent.add(hole);
    });
  }

  /* ------------------------------------------------------------------------
     3D Component Procedural Builders (All 15 Parts Matching Real Photos)
     ------------------------------------------------------------------------ */
  function buildPart3D(id) {
    const g = new THREE.Group();
    dynamicUpdater = null;

    const pcbRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.1 });
    const pcbBlue = new THREE.MeshStandardMaterial({ color: 0x0b5ea8, roughness: 0.35, metalness: 0.12 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.85, roughness: 0.25 });
    const darkPlastic = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
    const chipMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });

    switch (id) {
      /* 01. KEYES IR Remote */
      case "ir_remote": {
        const tex = makeCanvasTexture(256, 512, (ctx, w, h) => {
          ctx.fillStyle = "#18181b";
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "#3f3f46";
          ctx.lineWidth = 6;
          ctx.strokeRect(8, 8, w - 16, h - 16);

          // D-pad white cross background
          ctx.fillStyle = "#f1f5f9";
          ctx.beginPath();
          ctx.roundRect(96, 48, 64, 152, 26);
          ctx.roundRect(52, 92, 152, 64, 26);
          ctx.fill();

          const drawBtn = (x, y, r, bg, txt, fg) => {
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = fg;
            ctx.font = "bold 20px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(txt, x, y + 1);
          };

          drawBtn(128, 72, 22, "#2563eb", "▲", "#0f172a");
          drawBtn(128, 176, 22, "#2563eb", "▼", "#0f172a");
          drawBtn(76, 124, 22, "#2563eb", "◀", "#0f172a");
          drawBtn(180, 124, 22, "#2563eb", "▶", "#0f172a");
          drawBtn(128, 124, 24, "#dc2626", "OK", "#ffffff");

          const nums = [
            ["1", "2", "3"],
            ["4", "5", "6"],
            ["7", "8", "9"],
            ["*", "0", "#"]
          ];
          nums.forEach((row, rIdx) => {
            row.forEach((label, cIdx) => {
              const bx = 64 + cIdx * 64;
              const by = 248 + rIdx * 52;
              const isRed = label === "*" || label === "#";
              drawBtn(bx, by, 20, isRed ? "#dc2626" : "#f8fafc", label, isRed ? "#ffffff" : "#0f172a");
            });
          });

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 24px sans-serif";
          ctx.fillText("KEYES", 128, 468);
        });

        const mats = [
          darkPlastic, darkPlastic,
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }),
          darkPlastic, darkPlastic, darkPlastic
        ];
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 3.6), mats);
        g.add(body);
        // IR LED emitter dome at front
        const irLed = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x312e81, transparent: true, opacity: 0.85, roughness: 0.1 })
        );
        irLed.position.set(0, 0, -1.82);
        g.add(irLed);
        break;
      }

      /* 02, 03, 04. Jumper Wires (F-M, M-M, F-F) */
      case "jumper_fm":
      case "jumper_mm":
      case "jumper_ff": {
        const leftMale = id === "jumper_mm";
        const rightMale = id === "jumper_fm" || id === "jumper_mm";
        const colors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x2563eb, 0x92400e];
        colors.forEach((col, i) => {
          const z = (i - 2.5) * 0.22;
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.55, 0, z),
            new THREE.Vector3(-0.75, 0.45 + (i % 2) * 0.08, z * 1.05),
            new THREE.Vector3(0.75, 0.45 + ((i + 1) % 2) * 0.08, z * 1.05),
            new THREE.Vector3(1.55, 0, z)
          ]);
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 32, 0.065, 10, false),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
          );
          g.add(tube);

          // Left Dupont housing
          const lh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.16), darkPlastic);
          lh.position.set(-1.75, 0, z);
          g.add(lh);
          if (leftMale) {
            const pin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.045), metalMat);
            pin.position.set(-2.15, 0, z);
            g.add(pin);
          } else {
            const hole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.08), chipMat);
            hole.position.set(-1.98, 0, z);
            g.add(hole);
          }

          // Right Dupont housing
          const rh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.16), darkPlastic);
          rh.position.set(1.75, 0, z);
          g.add(rh);
          if (rightMale) {
            const pin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.045), metalMat);
            pin.position.set(2.15, 0, z);
            g.add(pin);
          } else {
            const hole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.08), chipMat);
            hole.position.set(1.98, 0, z);
            g.add(hole);
          }
        });
        break;
      }

      /* 05. Potentiometer */
      case "potentiometer": {
        const brownMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.45, 32), metalMat);
        base.position.y = 0;
        g.add(base);
        const tab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.8), brownMat);
        tab.position.set(0, -0.1, 0.88);
        g.add(tab);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 24), metalMat);
        collar.position.y = 0.42;
        g.add(collar);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.95, 20), metalMat);
        shaft.position.y = 1.0;
        g.add(shaft);
        // Split slot on top of shaft
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.08), chipMat);
        slot.position.y = 1.28;
        g.add(slot);
        // 3 legs
        [-0.45, 0, 0.45].forEach((x) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.65), metalMat);
          leg.position.set(x, -0.1, 1.52);
          g.add(leg);
        });
        dynamicUpdater = (t) => {
          shaft.rotation.y = Math.sin(t * 1.4) * 1.2;
          slot.rotation.y = shaft.rotation.y;
        };
        break;
      }

      /* 06. SG90 Servo Motor (Translucent blue + animated white horn!) */
      case "servo_sg90": {
        const blueTranslucent = new THREE.MeshStandardMaterial({
          color: 0x1d4ed8,
          transparent: true,
          opacity: 0.78,
          roughness: 0.22,
          metalness: 0.1
        });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.65, 2.1), blueTranslucent);
        g.add(body);
        // Mounting ears
        const ears = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 2.9), blueTranslucent);
        ears.position.y = 0.4;
        g.add(ears);
        // Top gear turret
        const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 24), blueTranslucent);
        turret.position.set(0, 0.98, -0.45);
        g.add(turret);
        // Animated White Servo Horn
        const hornGroup = new THREE.Group();
        hornGroup.position.set(0, 1.22, -0.45);
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 20), whiteMat);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 1.35), whiteMat);
        arm.position.z = 0.52;
        hornGroup.add(hub, arm);
        g.add(hornGroup);
        // 3-wire cable (orange, red, brown)
        [0xf97316, 0xef4444, 0x78350f].forEach((c, i) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3((i - 1) * 0.12, -0.5, 1.05),
            new THREE.Vector3((i - 1) * 0.12, -0.65, 1.85),
            new THREE.Vector3((i - 1) * 0.12, -0.25, 2.3)
          ]);
          g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.055, 8, false), new THREE.MeshStandardMaterial({ color: c })));
        });
        dynamicUpdater = (t) => {
          hornGroup.rotation.y = Math.sin(t * 1.8) * 1.1;
        };
        break;
      }

      /* 07. 28BYJ-48 Stepper Motor */
      case "stepper_28byj48": {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.25, 36), metalMat);
        g.add(cyl);
        // Mounting wings
        const wings = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.12, 0.52), metalMat);
        wings.position.y = 0.56;
        g.add(wings);
        // Blue plastic wire housing on side
        const blueCap = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 1.15, 0.72),
          new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
        );
        blueCap.position.set(0, 0.02, 1.12);
        g.add(blueCap);
        // Brass D-shaft (offset like real 28BYJ-48!)
        const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
        const shaftBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 20), metalMat);
        shaftBoss.position.set(0, 0.72, -0.32);
        g.add(shaftBoss);
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.75, 0.28), brassMat);
        shaft.position.set(0, 1.05, -0.32);
        g.add(shaft);
        // 5 colored wires
        [0x2563eb, 0xf472b6, 0xeab308, 0xf97316, 0xef4444].forEach((c, i) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3((i - 2) * 0.14, 0.2, 1.45),
            new THREE.Vector3((i - 2) * 0.18, 0.35, 2.25)
          ]);
          g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.045, 8, false), new THREE.MeshStandardMaterial({ color: c })));
        });
        dynamicUpdater = (t) => {
          shaft.rotation.y = t * 1.4;
        };
        break;
      }

      /* 08. Keyes Joystick Module (Red PCB + Black Thumbstick) */
      case "joystick": {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 2.9), pcbRed);
        g.add(pcb);
        addMountingHoles(g, [[-0.82, -1.2], [0.82, -1.2], [-0.82, 1.2], [0.82, 1.2]], 0.03);
        const gimbal = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 1.15), darkPlastic);
        gimbal.position.set(0, 0.38, -0.15);
        g.add(gimbal);
        const stickGroup = new THREE.Group();
        stickGroup.position.set(0, 0.7, -0.15);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), darkPlastic);
        dome.position.y = 0.05;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.56, 0.22, 28), darkPlastic);
        cap.position.y = 0.65;
        stickGroup.add(dome, cap);
        g.add(stickGroup);
        addHeaderPins(g, 5, -0.5, 0.12, 1.38, 0.25, true);
        dynamicUpdater = (t) => {
          stickGroup.rotation.x = Math.sin(t * 1.5) * 0.25;
          stickGroup.rotation.z = Math.cos(t * 1.5) * 0.25;
        };
        break;
      }

      /* 09. Keyes 1-Ch 5V Relay (Red PCB + Amber Relay Cube + Green Terminal) */
      case "relay_1ch": {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 2.85), pcbRed);
        g.add(pcb);
        addMountingHoles(g, [[-0.78, 1.12], [0.78, 1.12]], 0.03);
        // Amber HK4100F relay cube
        const relayTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
          ctx.fillStyle = "#d97706";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#78350f";
          ctx.font = "bold 26px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("HUI KE", w / 2, 85);
          ctx.font = "bold 20px monospace";
          ctx.fillText("HK4100F-DC5V", w / 2, 130);
          ctx.font = "16px monospace";
          ctx.fillText("3A 250V AC / 30V DC", w / 2, 175);
        });
        const amberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 });
        const cube = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.85, 1.48), [
          amberMat, amberMat, new THREE.MeshStandardMaterial({ map: relayTex, roughness: 0.35 }), amberMat, amberMat, amberMat
        ]);
        cube.position.set(0.15, 0.48, 0.1);
        g.add(cube);
        // Green 3-screw terminal block
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
        const term = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.58), greenMat);
        term.position.set(0.15, 0.36, -1.02);
        g.add(term);
        [-0.4, 0, 0.4].forEach((x) => {
          const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), metalMat);
          screw.position.set(0.15 + x, 0.69, -1.02);
          g.add(screw);
        });
        addHeaderPins(g, 3, -0.25, 0.12, 1.38, 0.25, true);
        break;
      }

      /* 10. Keyes Rotary Encoder (Red PCB + Silver D-Shaft + 5 Pins) */
      case "rotary_encoder": {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 2.55), pcbRed);
        g.add(pcb);
        addMountingHoles(g, [[-0.78, -0.95], [0.78, -0.95]], 0.03);
        const encBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), metalMat);
        encBase.position.set(0, 0.26, -0.1);
        g.add(encBase);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.36, 20), metalMat);
        collar.position.set(0, 0.62, -0.1);
        g.add(collar);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.88, 20), metalMat);
        shaft.position.set(0, 1.15, -0.1);
        g.add(shaft);
        const flat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.32), darkPlastic);
        flat.position.set(0.18, 1.3, -0.1);
        shaft.add(flat);
        addHeaderPins(g, 5, -0.5, 0.12, 1.22, 0.25, true);
        dynamicUpdater = (t) => {
          shaft.rotation.y = t * 1.1;
        };
        break;
      }

      /* 11. Keyes MQ Gas Sensor (Red PCB + Silver Mesh Dome + Blue Trimmer) */
      case "gas_mq": {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 3.25), pcbRed);
        g.add(pcb);
        // Silver mesh gas chamber cylinder
        const meshTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 3;
          for (let i = 0; i < w; i += 12) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        });
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.24, 28), metalMat);
        ring.position.set(0, 0.18, -0.88);
        g.add(ring);
        const dome = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.65, 0.72, 28),
          new THREE.MeshStandardMaterial({ map: meshTex, metalness: 0.7, roughness: 0.35 })
        );
        dome.position.set(0, 0.62, -0.88);
        g.add(dome);
        // Blue trimmer potentiometer
        const pot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.55), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 }));
        pot.position.set(0.28, 0.22, 0.35);
        g.add(pot);
        // LM393 comparator chip
        const ic = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.55), chipMat);
        ic.position.set(-0.35, 0.14, 0.25);
        g.add(ic);
        addHeaderPins(g, 4, -0.38, 0.12, 1.58, 0.25, true);
        break;
      }

      /* 12. PCF8591T ADC/DAC Module (Blue PCB + Built-in CdS Light Sensor + VR1 + IC) */
      case "pcf8591": {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 1.95), pcbBlue);
        g.add(pcb);
        addMountingHoles(g, [[-1.2, -0.78], [1.2, -0.78], [-1.2, 0.78], [1.2, 0.78]], 0.03);
        // PCF8591T IC
        const ic = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 0.58), chipMat);
        ic.position.set(-0.32, 0.17, -0.25);
        g.add(ic);
        // Built-in CdS photoresistor (white disk + red zig-zag!)
        const cdsTex = makeCanvasTexture(128, 128, (ctx) => {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(0, 0, 128, 128);
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 8;
          ctx.beginPath();
          for (let y = 24; y <= 104; y += 20) {
            ctx.moveTo(22, y);
            ctx.lineTo(106, y);
          }
          ctx.stroke();
        });
        const cds = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.18, 20),
          [metalMat, new THREE.MeshStandardMaterial({ map: cdsTex }), metalMat]
        );
        cds.position.set(0.65, 0.16, -0.22);
        g.add(cds);
        // Blue/White VR1 potentiometer dial
        const vr1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.55), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        vr1.position.set(-0.22, 0.2, 0.48);
        g.add(vr1);
        const vrKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
        vrKnob.position.set(-0.22, 0.36, 0.48);
        g.add(vrKnob);
        // Jumper block
        const jp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.42), darkPlastic);
        jp.position.set(0.68, 0.23, 0.42);
        g.add(jp);
        // Left 5 analog pins & Right 4 I2C pins
        addHeaderPins(g, 5, -1.55, 0.12, -0.45, 0.22, false);
        addHeaderPins(g, 4, 1.38, 0.12, -0.35, 0.22, false);
        break;
      }

      /* 13. PN532 NFC/RFID Reader (Blue PCB + Crisp NFC Logo Coil + Crystal + Switches) */
      case "nfc_pn532": {
        const tex = makeCanvasTexture(512, 320, (ctx, w, h) => {
          ctx.fillStyle = "#075985";
          ctx.fillRect(0, 0, w, h);
          // Copper-trace coil rings on left half
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            ctx.strokeRect(24 + i * 9, 24 + i * 9, 225 - i * 18, h - 48 - i * 18);
          }
          // White NFC emblem
          ctx.fillStyle = "#f8fafc";
          ctx.beginPath();
          ctx.arc(136, h / 2, 62, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#075985";
          ctx.beginPath();
          ctx.arc(136, h / 2, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 36px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("NFC", 136, h / 2 + 2);
          // Right side labels
          ctx.fillStyle = "#e0f2fe";
          ctx.font = "bold 16px monospace";
          ctx.fillText("PN532 13.56MHz", 365, 50);
          ctx.fillText("SET0    SET1", 365, 255);
        });
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 2.2), [
          pcbBlue, pcbBlue, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), pcbBlue, pcbBlue, pcbBlue
        ]);
        g.add(pcb);
        addMountingHoles(g, [[-1.52, -0.88], [1.52, -0.88], [-1.52, 0.88], [1.52, 0.88]], 0.03);
        // PN532 QFN chip
        const ic = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.45), chipMat);
        ic.position.set(0.62, 0.13, -0.1);
        g.add(ic);
        // 27.120MHz Silver Crystal
        const xtal = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.24), metalMat);
        xtal.position.set(0.62, 0.15, 0.38);
        g.add(xtal);
        // SET0 & SET1 DIP switches
        [0.35, 0.95].forEach((x) => {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.18), metalMat);
          sw.position.set(x, 0.17, 0.88);
          g.add(sw);
        });
        // Header strip on right edge
        const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 1.45), darkPlastic);
        hdr.position.set(1.48, 0.22, 0.02);
        g.add(hdr);
        break;
      }

      /* 14. 1-Digit & 4-Digit 7-Segment + 74HC595 Shift Register */
      case "seg7_595": {
        const makeSegTex = (digits) => makeCanvasTexture(digits * 128, 180, (ctx, w, h) => {
          ctx.fillStyle = "#18181b";
          ctx.fillRect(0, 0, w, h);
          const draw8 = (ox) => {
            ctx.fillStyle = "#ef4444";
            ctx.shadowColor = "#ef4444";
            ctx.shadowBlur = 10;
            // a, g, d horizontal bars
            ctx.fillRect(ox + 26, 20, 62, 14);
            ctx.fillRect(ox + 24, 82, 62, 14);
            ctx.fillRect(ox + 22, 144, 62, 14);
            // vertical bars
            ctx.fillRect(ox + 16, 30, 14, 52);
            ctx.fillRect(ox + 84, 30, 14, 52);
            ctx.fillRect(ox + 14, 92, 14, 52);
            ctx.fillRect(ox + 82, 92, 14, 52);
            // decimal dot
            ctx.beginPath();
            ctx.arc(ox + 106, 152, 8, 0, Math.PI * 2);
            ctx.fill();
          };
          for (let d = 0; d < digits; d++) draw8(d * 124 + 6);
        });

        const whiteSide = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
        // 4-Digit display
        const seg4 = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.42, 1.05), [
          whiteSide, whiteSide, new THREE.MeshStandardMaterial({ map: makeSegTex(4), roughness: 0.3 }), whiteSide, whiteSide, whiteSide
        ]);
        seg4.position.set(0.15, 0.22, -0.58);
        g.add(seg4);
        // 1-Digit display
        const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 1.05), [
          whiteSide, whiteSide, new THREE.MeshStandardMaterial({ map: makeSegTex(1), roughness: 0.3 }), whiteSide, whiteSide, whiteSide
        ]);
        seg1.position.set(-0.92, 0.22, 0.72);
        g.add(seg1);
        // SN74HC595N 16-pin DIP IC
        const ic = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.46), chipMat);
        ic.position.set(0.58, 0.16, 0.72);
        g.add(ic);
        for (let i = 0; i < 8; i++) {
          const lx = 0.58 - 0.56 + i * 0.16;
          [-0.27, 0.27].forEach((dz) => {
            const pin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), metalMat);
            pin.position.set(lx, 0.04, 0.72 + dz);
            g.add(pin);
          });
        }
        break;
      }

      /* 15. TTP229 16-Key Capacitive Touch Keypad (Blue PCB + 1~16 Pads) */
      case "touch_ttp229": {
        const tex = makeCanvasTexture(384, 512, (ctx, w, h) => {
          ctx.fillStyle = "#0369a1";
          ctx.fillRect(0, 0, w, h);
          // Top header & IC zone
          ctx.fillStyle = "#e0f2fe";
          ctx.font = "bold 16px monospace";
          ctx.fillText("TTP229 16-KEY TOUCH", 24, 42);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(215, 62, 105, 42);
          // 4x4 Touch Pads (1~16)
          const padW = 78, padH = 78, gap = 12;
          const startX = 18, startY = 148;
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
              const num = r * 4 + c + 1;
              const px = startX + c * (padW + gap);
              const py = startY + r * (padH + gap);
              ctx.fillStyle = "#0284c7";
              ctx.fillRect(px, py, padW, padH);
              ctx.strokeStyle = "#38bdf8";
              ctx.lineWidth = 3;
              ctx.strokeRect(px, py, padW, padH);
              ctx.fillStyle = "#ffffff";
              ctx.font = "bold 30px sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(String(num), px + padW / 2, py + padH / 2 + 2);
            }
          }
        });
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 3.35), [
          pcbBlue, pcbBlue, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32 }), pcbBlue, pcbBlue, pcbBlue
        ]);
        g.add(pcb);
        addMountingHoles(g, [[-1.08, -1.45], [1.08, -1.45]], 0.03);
        addHeaderPins(g, 8, -0.78, 0.12, -1.7, 0.22, true);
        break;
      }

      /* 16. Keyes Water Level Sensor (Red PCB + 10 Parallel Silver Sensing Stripes + 3 Pins) */
      case "water_sensor": {
        const tex = makeCanvasTexture(512, 224, (ctx, w, h) => {
          ctx.fillStyle = "#a61b1b";
          ctx.fillRect(0, 0, w, h);
          // 10 parallel metallic sensing traces on left 65%
          for (let i = 0; i < 10; i++) {
            const y = 16 + i * 19.5;
            ctx.fillStyle = "#e2e8f0";
            ctx.fillRect(14, y, 316, 10);
            // Tiny via circle at right end of each stripe
            ctx.beginPath();
            ctx.arc(330, y + 5, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#7f1d1d";
            ctx.beginPath();
            ctx.arc(330, y + 5, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          // Silkscreen text
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 18px sans-serif";
          ctx.fillText("Water Sensor", 342, 42);
          ctx.font = "bold 26px sans-serif";
          ctx.fillText("keyes", 356, 196);
          ctx.font = "bold 16px monospace";
          ctx.fillText("S", 442, 86);
          ctx.fillText("VCC", 426, 118);
          ctx.fillText("GND", 426, 150);
        });
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.11, 1.55), [
          pcbRed, pcbRed, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.18 }), pcbRed, pcbRed, pcbRed
        ]);
        g.add(pcb);
        // 2 mounting holes on right end
        addMountingHoles(g, [[1.52, -0.52], [1.52, 0.52]], 0.03);
        // SMD transistor Q1 & tiny power LED D1
        const q1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), chipMat);
        q1.position.set(0.92, 0.1, 0.02);
        g.add(q1);
        const ledD1 = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.09, 0.09),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.65 })
        );
        ledD1.position.set(0.92, 0.09, 0.36);
        g.add(ledD1);
        // 3 right-angle header pins (S, VCC, GND)
        addHeaderPins(g, 3, 1.8, 0.12, -0.22, 0.22, false);
        break;
      }

      default: {
        g.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.8), pcbBlue));
      }
    }

    return g;
  }

  /* ------------------------------------------------------------------------
     Three.js Studio Initialization & Pointer/Touch Orbit Controls
     ------------------------------------------------------------------------ */
  function init3DStudio() {
    const mount = document.getElementById("studio-3d-canvas");
    if (!mount || typeof THREE === "undefined") return;

    scene = new THREE.Scene();

    const width = mount.clientWidth || 600;
    const height = mount.clientHeight || 380;
    camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 1.4, targetCamDist);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    // 3-Point Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(5, 9, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fillLight.position.set(-6, 4, -5);
    scene.add(fillLight);

    // Subtle Grid Floor
    const grid = new THREE.GridHelper(10, 16, 0x94a3b8, 0xcbd5e1);
    grid.position.y = -1.25;
    grid.material.opacity = 0.28;
    grid.material.transparent = true;
    scene.add(grid);

    // Pointer / Touch Drag Orbit
    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onDown = (x, y) => {
      isDragging = true;
      prevX = x;
      prevY = y;
      dom.style.cursor = "grabbing";
    };
    const onMove = (x, y) => {
      if (!isDragging) return;
      const dx = x - prevX;
      const dy = y - prevY;
      rotY += dx * 0.011;
      rotX = Math.max(-1.25, Math.min(1.45, rotX + dy * 0.011));
      prevX = x;
      prevY = y;
    };
    const onUp = () => {
      isDragging = false;
      dom.style.cursor = "grab";
    };

    dom.addEventListener("mousedown", (e) => onDown(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", onUp);

    dom.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && isDragging) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    dom.addEventListener("touchend", onUp);

    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      targetCamDist = Math.max(3.4, Math.min(10.5, targetCamDist + e.deltaY * 0.004));
    }, { passive: false });

    // Resize Observer
    window.addEventListener("resize", () => {
      if (!mount || !renderer) return;
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    // Studio Control Buttons
    const autoBtn = document.getElementById("btn-3d-autorotate");
    const resetBtn = document.getElementById("btn-3d-reset");
    const topBtn = document.getElementById("btn-3d-top");
    const zoomInBtn = document.getElementById("btn-3d-zoomin");
    const zoomOutBtn = document.getElementById("btn-3d-zoomout");
    const compareBtn = document.getElementById("btn-3d-photo-toggle");
    const photoOverlay = document.getElementById("studio-photo-overlay");

    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        autoRotate = !autoRotate;
        autoBtn.classList.toggle("active", autoRotate);
        autoBtn.textContent = autoRotate ? "🔄 자동회전 ON" : "⏸ 자동회전 OFF";
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        rotX = 0.42;
        rotY = 0.55;
        targetCamDist = 6.2;
      });
    }
    if (topBtn) {
      topBtn.addEventListener("click", () => {
        rotX = 1.38;
        rotY = 0;
        targetCamDist = 5.6;
      });
    }
    if (zoomInBtn) zoomInBtn.addEventListener("click", () => { targetCamDist = Math.max(3.4, targetCamDist - 0.8); });
    if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => { targetCamDist = Math.min(10.5, targetCamDist + 0.8); });

    if (compareBtn && photoOverlay) {
      compareBtn.addEventListener("click", () => {
        const showPhoto = photoOverlay.classList.toggle("open");
        compareBtn.classList.toggle("active", showPhoto);
        compareBtn.textContent = showPhoto ? "🧊 3D 모델로 보기" : "📷 실제 사진 비교";
      });
    }

    // Animation Loop
    function animate() {
      animFrameId = requestAnimationFrame(animate);
      animTick += 0.016;
      if (currentGroup) {
        if (autoRotate && !isDragging) rotY += 0.0065;
        currentGroup.rotation.x += (rotX - currentGroup.rotation.x) * 0.14;
        currentGroup.rotation.y += (rotY - currentGroup.rotation.y) * 0.14;
      }
      camera.position.z += (targetCamDist - camera.position.z) * 0.12;
      if (dynamicUpdater) dynamicUpdater(animTick);
      renderer.render(scene, camera);
    }
    animate();
  }

  /* ------------------------------------------------------------------------
     Select Part -> Update 3D Model + Info Inspector + Active Card Highlight
     ------------------------------------------------------------------------ */
  function selectPart(partId, shouldScroll) {
    const part = PARTS.find((p) => p.id === partId) || PARTS[0];
    if (!part) return;
    activePartId = part.id;

    // Replace 3D Mesh
    if (scene) {
      if (currentGroup) scene.remove(currentGroup);
      currentGroup = buildPart3D(part.id);
      currentGroup.rotation.set(rotX, rotY, 0);
      scene.add(currentGroup);
    }

    // Update Info Panel
    const numEl = document.getElementById("studio-part-num");
    const nameEl = document.getElementById("studio-part-name");
    const enEl = document.getElementById("studio-part-en");
    const summaryEl = document.getElementById("studio-part-summary");
    const voltEl = document.getElementById("studio-part-volt");
    const ifaceEl = document.getElementById("studio-part-iface");
    const pinsEl = document.getElementById("studio-part-pins");
    const tipEl = document.getElementById("studio-part-tip");
    const photoImg = document.getElementById("studio-photo-img");

    if (numEl) numEl.textContent = `부품 #${part.num} · ${part.catLabel}`;
    if (nameEl) nameEl.textContent = part.name;
    if (enEl) enEl.textContent = part.enName;
    if (summaryEl) summaryEl.textContent = part.summary;
    if (voltEl) voltEl.textContent = part.voltage;
    if (ifaceEl) ifaceEl.textContent = part.interface;
    if (pinsEl) pinsEl.textContent = part.pins;
    if (tipEl) tipEl.textContent = part.tip;
    if (photoImg) {
      photoImg.src = part.photo;
      photoImg.alt = part.name + " 실제 촬영 사진";
    }

    // Highlight active card
    document.querySelectorAll(".catalog-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.partId === part.id);
    });

    if (shouldScroll) {
      const studio = document.getElementById("studio-3d");
      if (studio) studio.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
     Render 15-Part Catalog Grid & Category Filters
     ------------------------------------------------------------------------ */
  function initCatalogUI() {
    const grid = document.getElementById("catalog-parts-grid");
    const filterBtns = Array.from(document.querySelectorAll(".catalog-filter-btn"));
    if (!grid) return;

    grid.innerHTML = PARTS.map((p) => `
      <article class="catalog-card" data-part-id="${p.id}" data-category="${p.category}">
        <div class="catalog-card-thumb">
          <span class="part-qty-badge">#${p.num} · ${p.catLabel}</span>
          <img src="${p.photo}" alt="${p.name} 실제 사진" loading="lazy" />
        </div>
        <div class="catalog-card-body">
          <h4>${p.name}</h4>
          <div class="catalog-card-meta">${p.interface}</div>
          <p>${p.summary}</p>
          <div class="catalog-card-actions">
            <button type="button" class="btn btn-primary btn-sm view-3d-btn" data-part-id="${p.id}">🧊 3D 회전 보기</button>
          </div>
        </div>
      </article>
    `).join("");

    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".catalog-card");
      if (card) selectPart(card.dataset.partId, true);
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        document.querySelectorAll(".catalog-card").forEach((c) => {
          c.classList.toggle("hidden", cat !== "all" && c.dataset.category !== cat);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Render 5 Creative Combinations + 5 AI / Data Science Fusion Tracks
     ------------------------------------------------------------------------ */
  function initCombosAndAI() {
    const comboGrid = document.getElementById("combos-grid");
    const aiGrid = document.getElementById("ai-ds-grid");

    if (comboGrid && window.HW_CREATIVE_COMBOS) {
      // Raspberry Pi 4 40-pin physical layout (Top row = even 2..40, Bottom row = odd 1..39)
      const RPI_POWER_5V = new Set([2, 4]);
      const RPI_POWER_3V = new Set([1, 17]);
      const RPI_GND = new Set([6, 9, 14, 20, 25, 30, 34, 39]);

      function buildMini40PinHeader(comboIdx, conns) {
        const pinMap = {};
        (conns || []).forEach((row, rIdx) => {
          [row.rpiPin, row.rpiPin2].forEach((pn) => {
            if (pn) pinMap[pn] = { hex: row.hex, label: `${row.comp} (${row.compPin})`, rIdx };
          });
        });

        const renderRow = (nums) =>
          nums
            .map((n) => {
              const hit = pinMap[n];
              const baseType = RPI_POWER_5V.has(n)
                ? "p-5v"
                : RPI_POWER_3V.has(n)
                ? "p-3v"
                : RPI_GND.has(n)
                ? "p-gnd"
                : "p-gpio";
              const activeStyle = hit ? `style="--pin-hex:${hit.hex};"` : "";
              const title = hit ? `Pin ${n}: ${hit.label}` : `Pin ${n}`;
              return `<span class="mini40-pin ${baseType}${hit ? " is-used" : ""}" data-cidx="${comboIdx}" data-pin="${n}" ${activeStyle} title="${title}">${n}</span>`;
            })
            .join("");

        const evenPins = Array.from({ length: 20 }, (_, i) => (i + 1) * 2);
        const oddPins = Array.from({ length: 20 }, (_, i) => i * 2 + 1);

        return `
          <div class="mini40-wrap">
            <div class="mini40-head">
              <span>🍓 라즈베리 파이 4 실제 40핀 헤더 (빛나는 번호에 점퍼선 꽂기!)</span>
              <span class="mini40-legend"><i style="background:#dc2626"></i>5V <i style="background:#f97316"></i>3.3V <i style="background:#334155"></i>GND <i style="background:#2563eb"></i>신호</span>
            </div>
            <div class="mini40-board">
              <div class="mini40-row">${renderRow(evenPins)}</div>
              <div class="mini40-row">${renderRow(oddPins)}</div>
            </div>
            <div class="mini40-callout" id="mini40-callout-${comboIdx}">
              👆 아래 배선 표의 행이나 위 빛나는 핀 번호를 클릭하면 꽂아야 할 위치가 반짝입니다!
            </div>
          </div>
        `;
      }

      comboGrid.innerHTML = window.HW_CREATIVE_COMBOS.map((c, idx) => {
        const usedParts = c.parts.map((pid) => PARTS.find((x) => x.id === pid)).filter(Boolean);
        const partChips = usedParts
          .map((p) => `<button type="button" class="combo-part-chip" data-jump-part="${p.id}">🧊 ${p.name}</button>`)
          .join("");
        const extraChips = c.extraParts.map((ep) => `<span class="combo-extra-chip">+ ${ep}</span>`).join("");

        // Real-photo visual assembly strip: [Input/Module real photos] -> [RPi 4B] -> [Actuator real photos]
        const inputPhotos = usedParts.filter((p) => p.category !== "actuator" && p.category !== "wiring");
        const outputPhotos = usedParts.filter((p) => p.category === "actuator");
        const photoTile = (p, roleTag) => `
          <button type="button" class="combo-photo-node" data-jump-part="${p.id}" title="${p.name} 3D로 자세히 보기">
            <span class="combo-node-tag">${roleTag}</span>
            <img src="${p.photo}" alt="${p.name} 실물 사진" loading="lazy" />
            <span class="combo-node-name">${p.name.split("(")[0].trim()}</span>
          </button>
        `;

        const realPhotoStrip = `
          <div class="combo-visual-strip">
            <div class="combo-visual-group">
              ${inputPhotos.map((p) => photoTile(p, "입력·센서")).join("")}
            </div>
            <span class="combo-visual-arrow" aria-hidden="true">➜</span>
            <div class="combo-photo-node is-rpi">
              <span class="combo-node-tag">두뇌 (GPIO)</span>
              <img src="assets/images/parts/part_rpi4.jpg" alt="라즈베리 파이 4B" loading="lazy" />
              <span class="combo-node-name">라즈베리 파이 4B</span>
            </div>
            <span class="combo-visual-arrow" aria-hidden="true">➜</span>
            <div class="combo-visual-group">
              ${outputPhotos.map((p) => photoTile(p, "출력·구동")).join("")}
            </div>
          </div>
        `;

        const pinRowsHtml = (c.pinConnections || [])
          .map((row, rIdx) => {
            const pinBadge = row.rpiPin
              ? `Pin ${row.rpiPin}${row.rpiPin2 ? ` · Pin ${row.rpiPin2}` : ""}`
              : "모듈 직결";
            return `
              <tr class="pin-guide-row" data-cidx="${idx}" data-p1="${row.rpiPin || ""}" data-p2="${row.rpiPin2 || ""}" data-desc="${row.comp} [${row.compPin}] ↔ ${pinBadge} (${row.bcm}) · ${row.wire} 점퍼선">
                <td><strong>${row.comp}</strong><br /><span style="font-size:11px;color:var(--text-muted);">${row.compPin}</span></td>
                <td><span class="wire-dot" style="background:${row.hex};"></span>${row.wire}</td>
                <td><code>${pinBadge}</code><br /><span style="font-size:11px;color:var(--text-muted);">${row.bcm}</span></td>
                <td>${row.role}</td>
              </tr>
            `;
          })
          .join("");

        const isOpenDefault = idx === 0;

        return `
          <article class="combo-card">
            <div class="combo-head">
              <span class="pill pill-primary">조합 0${Number(c.num)}</span>
              <span class="pill pill-neutral">${c.difficulty} · ${c.time}</span>
            </div>
            <h3>${c.title}</h3>

            <!-- Real-Photo Assembly Preview Strip -->
            ${realPhotoStrip}

            <div class="combo-parts-row">${partChips}${extraChips}</div>
            <div class="combo-flow-box">
              <div class="flow-path-label">⚡ 조립 &amp; 동작 흐름 (입력 → 처리 → 출력)</div>
              <div>${c.flow}</div>
            </div>
            <p class="combo-detail"><strong>🔌 핵심 배선 포인트:</strong> ${c.wiringPoint}</p>

            <!-- Interactive Real Pin-Plugging Drawer -->
            <button type="button" class="combo-pin-toggle${isOpenDefault ? " open" : ""}" data-pin-toggle="${idx}">
              <span>🔌 실제 핀 꽂기 &amp; 40핀 헤더 미리보기 (${(c.pinConnections || []).length}개 배선)</span>
              <span class="toggle-arrow">${isOpenDefault ? "▲ 접기" : "▼ 펼치기"}</span>
            </button>
            <div class="combo-pin-drawer${isOpenDefault ? " open" : ""}" id="combo-pin-drawer-${idx}">
              ${buildMini40PinHeader(idx, c.pinConnections)}
              <div class="combo-pin-table-wrap">
                <table class="combo-pin-table">
                  <thead>
                    <tr>
                      <th>부품 · 핀</th>
                      <th>점퍼선</th>
                      <th>라즈베리 파이 핀</th>
                      <th>전기·신호 역할</th>
                    </tr>
                  </thead>
                  <tbody>${pinRowsHtml}</tbody>
                </table>
              </div>
            </div>

            <div class="concept-tip">💡 <strong>학생 창작 확장 미션:</strong> ${c.challenge}</div>
          </article>
        `;
      }).join("");

      comboGrid.addEventListener("click", (e) => {
        // 1) Jump to 3D viewer on part chip or real-photo click
        const jumpBtn = e.target.closest("[data-jump-part]");
        if (jumpBtn) {
          selectPart(jumpBtn.dataset.jumpPart, true);
          return;
        }

        // 2) Expand/collapse pin-plugging drawer
        const togBtn = e.target.closest("[data-pin-toggle]");
        if (togBtn) {
          const idx = togBtn.dataset.pinToggle;
          const drawer = document.getElementById(`combo-pin-drawer-${idx}`);
          if (drawer) {
            const nowOpen = drawer.classList.toggle("open");
            togBtn.classList.toggle("open", nowOpen);
            const arrow = togBtn.querySelector(".toggle-arrow");
            if (arrow) arrow.textContent = nowOpen ? "▲ 접기" : "▼ 펼치기";
          }
          return;
        }

        // 3) Highlight pins on 40-pin mini header when clicking a wiring row
        const row = e.target.closest(".pin-guide-row");
        if (row) {
          const cidx = row.dataset.cidx;
          const p1 = row.dataset.p1;
          const p2 = row.dataset.p2;
          const drawer = document.getElementById(`combo-pin-drawer-${cidx}`);
          if (drawer) {
            drawer.querySelectorAll(".pin-guide-row").forEach((r) => r.classList.toggle("is-active", r === row));
            drawer.querySelectorAll(".mini40-pin").forEach((pinEl) => {
              const pn = pinEl.dataset.pin;
              pinEl.classList.toggle("is-pulse", (p1 && pn === p1) || (p2 && pn === p2));
            });
            const callout = document.getElementById(`mini40-callout-${cidx}`);
            if (callout) callout.innerHTML = `📍 <strong>꽂기 안내:</strong> ${row.dataset.desc}`;
          }
          return;
        }

        // 4) Clicking a glowing pin directly highlights its matching row
        const pinEl = e.target.closest(".mini40-pin.is-used");
        if (pinEl) {
          const cidx = pinEl.dataset.cidx;
          const pn = pinEl.dataset.pin;
          const drawer = document.getElementById(`combo-pin-drawer-${cidx}`);
          if (drawer) {
            const matchingRow = Array.from(drawer.querySelectorAll(".pin-guide-row")).find(
              (r) => r.dataset.p1 === pn || r.dataset.p2 === pn
            );
            if (matchingRow) matchingRow.click();
          }
        }
      });
    }

    if (aiGrid && window.HW_AI_DS_TRACKS) {
      aiGrid.innerHTML = window.HW_AI_DS_TRACKS.map((t) => `
        <article class="concept-card ai-track-card">
          <div class="concept-head">
            <div class="concept-icon">${t.icon}</div>
            <div>
              <div style="font-size:11.5px; font-weight:800; color:var(--primary); margin-bottom:2px;">${t.badge}</div>
              <h3>${t.title}</h3>
            </div>
          </div>
          <div class="tag-row" style="padding-top:0;">
            ${t.parts.map((p) => `<span class="mini-tag">${p}</span>`).join("")}
          </div>
          <div class="formula-box">${t.formula}</div>
          <p>${t.method}</p>
          <div class="concept-tip">📝 <strong>${t.deliverable}</strong></div>
        </article>
      `).join("");
    }
  }
})();
