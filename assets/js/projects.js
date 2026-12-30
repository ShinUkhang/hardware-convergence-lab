/**
 * HW Convergence Lab - 확장 가능한 프로젝트 시리즈 레지스트리
 * 추후 Project 02, 03, 04... 를 추가할 때 이 배열에 항목을 등록하면
 * 모든 페이지의 상단 네비게이션과 시리즈 목록에 자동 반영됩니다.
 */
window.HW_PROJECTS = [
  {
    id: "catalog",
    number: "3D",
    title: "보유 부품 16종 3D 도감 · 창작 조합 6선 · AI 융합",
    shortTitle: "3D 부품 도감 & AI 융합",
    subtitle: "실제 보유 부품 16종 360° 3D 모델, 창작 조합 6선, AI·데이터 과학 적용 방안",
    status: "published",
    difficulty: "전체 공통",
    duration: "상시 참고",
    tags: ["3D 뷰어", "부품 16종", "창작 조합", "Physical AI", "Data Science"],
    href: "catalog.html",
    icon: "🧊"
  },
  {
    id: "project-01",
    number: "01",
    title: "초음파 센서 + LED + OLED 스마트 전광판",
    shortTitle: "초음파·LED·OLED 전광판",
    subtitle: "거리 측정, 조건 제어, I2C 디스플레이 출력과 기초 전기·물리 원리",
    status: "published",
    difficulty: "입문 · 기초",
    duration: "50~90분",
    tags: ["HC-SR04", "LED", "I2C OLED", "GPIO", "옴의 법칙"],
    href: "index.html",
    icon: "📡"
  },
  {
    id: "project-02",
    number: "02",
    title: "스마트 자판기 재고·판매량 측정 시스템 (교과서 1단원)",
    shortTitle: "스마트 자판기 재고·판매량",
    subtitle: "초음파 재고 감지 + SG90 서보 배출 + CSV 판매 데이터 분석 & 포맥스 제작 가이드",
    status: "published",
    difficulty: "초급 · 교과서 연계",
    duration: "90분",
    tags: ["SG90 Servo", "HC-SR04", "OLED", "CSV 데이터", "포맥스 5T"],
    href: "project-02.html",
    icon: "🥤"
  },
  {
    id: "iot-dual",
    number: "IoT",
    title: "천재 정보 교과서(p.18~35) IoT — 마이크로비트 vs 라즈베리 파이 2영역",
    shortTitle: "교과서 IoT (마이크로비트×RPi)",
    subtitle: "손뼉 전등·식당 호출·보행 신호등·어르신 안전 4대 실습 2영역 비교 & 듀얼 시뮬레이터",
    status: "published",
    difficulty: "고등 정보 · 1단원",
    duration: "4차시",
    tags: ["천재교과서", "micro:bit", "Raspberry Pi 4", "Wi-Fi", "Blynk"],
    href: "iot-dual-track.html",
    icon: "🌐"
  },
  {
    id: "project-03",
    number: "03",
    title: "온습도 센서 + DC 팬모터 스마트 쿨러",
    shortTitle: "DC 팬모터 스마트 쿨러",
    subtitle: "트랜지스터/릴레이 스위칭 회로와 외부 전원 분리 원리",
    status: "upcoming",
    difficulty: "중급",
    duration: "90분",
    tags: ["DHT22", "DC Fan", "트랜지스터", "모터 드라이버"],
    href: "#series-roadmap",
    icon: "🌀"
  },
  {
    id: "project-04",
    number: "04",
    title: "NFC/RFID 태그 스마트 출입 통제 시스템",
    shortTitle: "NFC/RFID 출입 시스템",
    subtitle: "SPI/I2C 근거리 무선 통신과 전자기 유도 원리 탐구",
    status: "upcoming",
    difficulty: "중급",
    duration: "90분",
    tags: ["RC522/PN532", "SPI", "전자기 유도", "IoT"],
    href: "#series-roadmap",
    icon: "💳"
  }
];
