/**
 * HW Convergence Lab — 체계적 커리큘럼 레지스트리 & 통합 드롭다운 렌더러
 * 모든 페이지의 상단 [전체 학습 목차] 드롭다운과 시리즈 로드맵에 자동 반영됩니다.
 */
window.HW_CURRICULUM_TRACKS = [
  { id: "track-iot",  label: "📘 Track 1 · 교과서 사물 인터넷 (입문 · 개념)" },
  { id: "track-rpi",  label: "⚡ Track 2 · 라즈베리 파이 4 실물 제작 (회로 · 데이터)" },
  { id: "track-lego", label: "🤖 Track 3 · 레고 로봇 & Physical AI 모빌리티" },
  { id: "track-lab",  label: "🧊 Track 4 · 부품 3D 스튜디오 & AI 융합" }
];

window.HW_PROJECTS = [
  {
    id: "iot-dual",
    track: "track-iot",
    stepCode: "STEP 1",
    number: "STEP 1",
    title: "천재 정보(p.18~35) 교과서 IoT — 마이크로비트 × 라즈베리 파이",
    shortTitle: "교과서 IoT (마이크로비트×RPi)",
    subtitle: "앞·뒷면 15종 해부 · 블록코딩 놀이터 · 4대 실습 2영역 비교",
    status: "published",
    difficulty: "고등 정보 1단원",
    duration: "4차시",
    tags: ["천재교과서", "micro:bit", "블록코딩", "Raspberry Pi 4", "Blynk"],
    href: "iot-dual-track.html",
    icon: "🌐"
  },
  {
    id: "remote-guide",
    track: "track-rpi",
    stepCode: "사전",
    number: "사전",
    title: "라즈베리 파이 큰 화면 원격 접속 (Raspberry Pi Connect 4단계)",
    shortTitle: "큰 화면 원격 접속 가이드",
    subtitle: "작은 모니터 대신 노트북 크롬에서 FHD 화면 공유 따라하기",
    status: "published",
    difficulty: "사전 준비",
    duration: "3분 완성",
    tags: ["Raspberry Pi Connect", "원격 제어", "학교 와이파이"],
    href: "remote-guide.html",
    icon: "🖥️"
  },
  {
    id: "project-01",
    track: "track-rpi",
    stepCode: "STEP 2",
    number: "STEP 2",
    title: "기초 회로 · 초음파 + LED + OLED 스마트 전광판",
    shortTitle: "기초 회로 · 초음파 OLED",
    subtitle: "전기(폐회로)·신호 흐름 · 배선도면 · GPIO 40핀 · I2C 좌표",
    status: "published",
    difficulty: "기초 · 입문",
    duration: "50~90분",
    tags: ["HC-SR04", "LED", "I2C OLED", "GPIO", "옴의 법칙"],
    href: "index.html",
    icon: "📡"
  },
  {
    id: "project-02",
    track: "track-rpi",
    stepCode: "STEP 3",
    number: "STEP 3",
    title: "실전 제작 · 스마트 자판기 재고·판매량 시스템",
    shortTitle: "실전 제작 · 스마트 자판기",
    subtitle: "초음파 재고 수식 · SG90 서보 배출 · CSV 분석 · 대체 재료 5종",
    status: "published",
    difficulty: "교과서 연계",
    duration: "90분",
    tags: ["SG90 Servo", "HC-SR04", "OLED", "CSV 데이터", "포맥스 5T"],
    href: "project-02.html",
    icon: "🥤"
  },
  {
    id: "blueprint-vending",
    track: "track-rpi",
    stepCode: "도안",
    number: "도안",
    title: "포맥스 5T 1:1 실측 절단 도안 (A4 가로 3장 인쇄용)",
    shortTitle: "포맥스 5T 1:1 절단 도안",
    subtitle: "붙이고 칼로 자르는 mm 정밀 도안 · 전 부품 타공 위치 포함",
    status: "published",
    difficulty: "제작 도면",
    duration: "인쇄용",
    tags: ["A4 1:1", "포맥스 5T", "부품 타공", "인쇄"],
    href: "blueprint-vending.html",
    icon: "📐"
  },
  {
    id: "lego-robot",
    track: "track-lego",
    stepCode: "STEP 4",
    number: "STEP 4",
    title: "레고 로봇 & AI 모빌리티 통합 허브 (RC카 · 얼굴 AI · 4족 보행)",
    shortTitle: "레고 로봇 · AI 모빌리티",
    subtitle: "Wukong RC카 · 5대 기어 · MediaPipe 얼굴 AI · 8자유도 로봇개 · BLE v13",
    status: "published",
    difficulty: "로봇·AI 융합",
    duration: "6차시",
    tags: ["Wukong", "레고 테크닉", "MediaPipe", "4족 보행", "Web Bluetooth"],
    href: "lego-robot.html",
    icon: "🤖"
  },
  {
    id: "ble-controller",
    track: "track-lego",
    stepCode: "BLE",
    number: "BLE",
    title: "micro:bit 웹블루투스 컨트롤러 v13 (단독 실행)",
    shortTitle: "웹블루투스 컨트롤러 v13 ↗",
    subtitle: "RC카 · 로봇개 · 허스키렌즈 · 크레인 실물 BLE UART 조종기",
    status: "published",
    difficulty: "실물 조종",
    duration: "상시 도구",
    tags: ["Web Bluetooth", "Bluefy", "UART"],
    href: "https://shinukhang.github.io/microbit-controller/",
    icon: "🎮"
  },
  {
    id: "catalog",
    track: "track-lab",
    stepCode: "LAB",
    number: "LAB",
    title: "보유 부품 16종 3D 도감 · 창작 조합 6선 · AI 융합",
    shortTitle: "3D 부품 도감 · AI 융합",
    subtitle: "배경 제거 실물 16종 360° 3D 모델 · 창작 조합 · AI 이상탐지",
    status: "published",
    difficulty: "상시 참고",
    duration: "도감·AI",
    tags: ["3D 뷰어", "부품 16종", "창작 조합", "Physical AI", "Data Science"],
    href: "catalog.html",
    icon: "🧊"
  },
  {
    id: "project-03",
    track: "track-rpi",
    stepCode: "예정",
    number: "예정",
    title: "심화 제어 · 온습도 센서 + DC 팬모터 스마트 쿨러",
    shortTitle: "심화 제어 · 스마트 쿨러",
    subtitle: "트랜지스터/릴레이 스위칭 회로와 외부 전원 분리 원리",
    status: "upcoming",
    difficulty: "중급",
    duration: "90분",
    tags: ["DHT22", "DC Fan", "릴레이", "외부 전원"],
    href: "index.html#series-roadmap",
    icon: "🌀"
  },
  {
    id: "project-04",
    track: "track-rpi",
    stepCode: "예정",
    number: "예정",
    title: "보안 IoT · NFC/RFID 태그 스마트 출입 통제 시스템",
    shortTitle: "보안 IoT · NFC 출입 통제",
    subtitle: "PN532 근거리 무선 통신과 전자기 유도 원리 탐구",
    status: "upcoming",
    difficulty: "중급",
    duration: "90분",
    tags: ["PN532 NFC", "I2C/SPI", "전자기 유도", "보안 IoT"],
    href: "index.html#series-roadmap",
    icon: "💳"
  }
];

/**
 * 모든 페이지에서 동일한 체계적 커리큘럼 드롭다운을 렌더링하는 공용 함수
 */
window.renderCurriculumSwitcher = function (menuEl, currentId) {
  if (!menuEl || !Array.isArray(window.HW_PROJECTS)) return;
  const tracks = window.HW_CURRICULUM_TRACKS || [];
  let html = "";

  tracks.forEach((tr) => {
    const items = window.HW_PROJECTS.filter((p) => p.track === tr.id);
    if (!items.length) return;
    html += `<div class="switcher-menu-header">${tr.label}</div>`;
    html += items
      .map((p) => {
        const isActive = p.id === currentId;
        const isExternal = /^https?:\/\//i.test(p.href);
        const extAttr = isExternal ? `target="_blank" rel="noopener noreferrer"` : "";
        const badge =
          p.status === "published"
            ? `<span class="status-tag live">실습 가능</span>`
            : `<span class="status-tag soon">예정</span>`;
        const codeClass =
          p.stepCode === "LAB"
            ? "is-lab"
            : p.stepCode === "도안" || p.stepCode === "BLE"
            ? "is-tool"
            : p.status !== "published"
            ? "is-soon"
            : "";
        return `
          <a class="switcher-item ${isActive ? "active" : ""}" href="${p.href}" ${extAttr}>
            <span class="switcher-item-icon">${p.icon}</span>
            <div class="switcher-item-info">
              <div class="switcher-item-title">
                <span class="switcher-step-code ${codeClass}">${p.stepCode}</span>
                <span>${p.shortTitle}</span>
                ${badge}
              </div>
              <div class="switcher-item-desc">${p.subtitle}</div>
            </div>
          </a>
        `;
      })
      .join("");
  });

  menuEl.innerHTML = html;
};
