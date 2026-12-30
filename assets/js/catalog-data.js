/**
 * HW Convergence Lab — 보유 부품 15종 데이터, 창작 조합 5선, AI·데이터과학 융합 방안
 * (Google Drive `부품_도감` 실제 촬영 사진 15종 기반)
 */
window.HW_CATALOG_PARTS = [
  {
    id: "ir_remote",
    num: "01",
    name: "적외선 IR 리모컨 (KEYES)",
    enName: "KEYES Infrared Remote Controller",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/01_IR_리모컨_KEYES.jpg",
    voltage: "CR2025 3V 배터리",
    interface: "38kHz 적외선(IR) NEC 프로토콜",
    pins: "무선 송신 (수신기 모듈과 쌍으로 사용)",
    summary: "숫자 0~9, 방향키 4개, OK, *, # 버튼으로 라즈베리 파이 프로젝트를 무선 원격 제어하는 리모컨입니다.",
    tip: "처음 사용할 때 하단의 투명 절연 필름을 뽑아야 전원이 들어옵니다. 스마트폰 카메라로 앞쪽 IR LED를 비추고 버튼을 누르면 보라색 불빛으로 정상 작동을 확인할 수 있어요!"
  },
  {
    id: "jumper_fm",
    num: "02",
    name: "암-수 (F-M) 점퍼선",
    enName: "Female-to-Male Dupont Jumper Wires",
    category: "wiring",
    catLabel: "변환·배선",
    photo: "assets/images/catalog/photos/02_암수_FM_점퍼선.jpg",
    voltage: "신호·전원 공용",
    interface: "1:1 물리 배선",
    pins: "한쪽 구멍(암·F) ↔ 반대쪽 금속 핀(수·M)",
    summary: "라즈베리 파이의 튀어나온 40핀 헤더(수)와 브레드보드 구멍(암)을 연결할 때 가장 많이 쓰는 핵심 케이블입니다.",
    tip: "전원(+)은 빨강/노랑, 접지(GND)는 검정/갈색으로 색상을 통일하면 실수를 80% 이상 줄일 수 있습니다."
  },
  {
    id: "jumper_mm",
    num: "03",
    name: "수-수 (M-M) 점퍼선",
    enName: "Male-to-Male Dupont Jumper Wires",
    category: "wiring",
    catLabel: "변환·배선",
    photo: "assets/images/catalog/photos/03_점퍼선_수수_MM.jpg",
    voltage: "신호·전원 공용",
    interface: "1:1 물리 배선",
    pins: "양쪽 모두 뾰족한 금속 핀 (M ↔ M)",
    summary: "브레드보드의 서로 다른 구멍끼리 연결하거나, 전원 레일(+/-)에서 각 부품으로 전기를 분배할 때 사용합니다.",
    tip: "7세그먼트나 74HC595 칩처럼 브레드보드에 직접 꽂는 부품을 연결할 때 필수입니다."
  },
  {
    id: "jumper_ff",
    num: "04",
    name: "암-암 (F-F) 점퍼선",
    enName: "Female-to-Female Dupont Jumper Wires",
    category: "wiring",
    catLabel: "변환·배선",
    photo: "assets/images/catalog/photos/04_점퍼선_암암_FF.jpg",
    voltage: "신호·전원 공용",
    interface: "1:1 물리 배선",
    pins: "양쪽 모두 구멍 소켓 (F ↔ F)",
    summary: "라즈베리 파이 핀(수)과 핀 헤더가 달려 나온 센서 모듈(조이스틱·릴레이·가스센서·PN532 등)을 브레드보드 없이 직결할 때 씁니다.",
    tip: "Keyes 모듈들(조이스틱, 릴레이, 로터리엔코더, 가스센서)은 핀이 옆으로 뻗어 있어 F-F 선으로 라즈베리 파이와 바로 연결하기 아주 편합니다."
  },
  {
    id: "potentiometer",
    num: "05",
    name: "가변저항 (포텐셔미터)",
    enName: "Rotary Potentiometer (10kΩ)",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/05_가변저항_포텐셔미터.jpg",
    voltage: "3.3V (ADC 연동)",
    interface: "아날로그 전압 분배 (0~3.3V)",
    pins: "3핀: 양끝(VCC·GND) + 가운데(출력 Vout)",
    summary: "손잡이를 돌리면 내부 저항 비율이 바뀌어 출력 전압이 연속적으로 변하는 다이얼형 아날로그 입력 부품입니다.",
    tip: "라즈베리 파이는 아날로그 입력 핀이 없으므로 반드시 12번 PCF8591 ADC 모듈의 AIN 핀에 연결해 디지털 값(0~255)으로 읽어야 합니다!"
  },
  {
    id: "servo_sg90",
    num: "06",
    name: "서보모터 (SG90)",
    enName: "Micro Servo Motor SG90 (0°~180°)",
    category: "actuator",
    catLabel: "모터·액추에이터",
    photo: "assets/images/catalog/photos/06_서보모터_SG90.jpg",
    voltage: "5V (Pin 2/4)",
    interface: "PWM (50Hz 펄스 폭 변조)",
    pins: "3선: 주황(신호) · 빨강(5V) · 갈색(GND)",
    summary: "0°에서 180°까지 원하는 각도로 정확하게 회전하고 멈출 수 있는 소형 액추에이터입니다. 자동문·차단기·로봇팔 관절에 사용합니다.",
    tip: "손으로 날개(혼)를 억지로 돌리면 내부 플라스틱 기어가 부러질 수 있으니 반드시 코드로 회전시키세요!"
  },
  {
    id: "stepper_28byj48",
    num: "07",
    name: "스텝모터 (28BYJ-48)",
    enName: "5V Stepper Motor 28BYJ-48",
    category: "actuator",
    catLabel: "모터·액추에이터",
    photo: "assets/images/catalog/photos/07_스텝모터_28BYJ48.jpg",
    voltage: "5V (ULN2003 드라이버 권장)",
    interface: "4상 디지털 스텝 시퀀스 (GPIO 4핀)",
    pins: "5선: 빨강(5V 공통) + 파랑·분홍·노랑·주황(코일 4상)",
    summary: "360° 무한 회전이 가능하며 한 스텝씩 아주 정밀하게 각도를 제어하는 감속 기어 내장 모터입니다. 스마트 커튼·레이더 회전대에 적합합니다.",
    tip: "라즈베리 파이 GPIO에 직접 꽂으면 전류가 부족하므로 ULN2003 드라이버 보드를 거쳐 전원을 공급하는 것이 안전합니다."
  },
  {
    id: "joystick",
    num: "08",
    name: "2축 조이스틱 모듈 (Keyes)",
    enName: "Keyes 2-Axis Analog Joystick + Button",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/08_조이스틱모듈_Keyes.jpg",
    voltage: "3.3V ~ 5V",
    interface: "아날로그 2축(X·Y) + 디지털 버튼(B)",
    pins: "5핀: GND · VCC · B(눌림) · X(좌우) · Y(상하)",
    summary: "게임 패드처럼 X축·Y축 두 개의 가변저항과 중앙 푸시 스위치가 결합된 3-in-1 조종 모듈입니다.",
    tip: "X와 Y는 아날로그 출력이므로 PCF8591의 AIN0·AIN1에 연결하고, B(버튼)는 라즈베리 파이 일반 GPIO에 바로 연결합니다."
  },
  {
    id: "relay_1ch",
    num: "09",
    name: "1채널 5V 릴레이 모듈 (Keyes)",
    enName: "Keyes 1-Channel 5V Relay (HK4100F)",
    category: "actuator",
    catLabel: "모터·액추에이터",
    photo: "assets/images/catalog/photos/09_릴레이모듈_1채널_5V.jpg",
    voltage: "5V 구동 / 3.3V 신호 제어",
    interface: "디지털 출력 (GPIO 1핀)",
    pins: "입력 3핀(GND·VCC·S) / 출력 3단자(NO·COM·NC)",
    summary: "라즈베리 파이의 작은 신호로 내부 전자석을 '딸깍' 작동시켜 DC 팬모터·LED 바·미니 펌프 등 큰 전원의 스위치를 켜고 끕니다.",
    tip: "교육 실습에서는 안전을 위해 반드시 5V~12V 저전압 DC 부하(팬, 펌프 등)만 연결하고, 220V 가정용 교류 전원은 절대 직접 연결하지 마세요!"
  },
  {
    id: "rotary_encoder",
    num: "10",
    name: "로터리 엔코더 모듈 (Keyes)",
    enName: "Keyes KY-040 Rotary Encoder",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/10_로터리엔코더_Keyes.jpg",
    voltage: "3.3V",
    interface: "디지털 직교 펄스 (CLK·DT) + 스위치(SW)",
    pins: "5핀: CLK · DT · SW(눌림) · VCC · GND",
    summary: "가변저항과 달리 끝없이 360° 돌아가며 '딸깍딸깍' 회전 방향(시계/반시계)과 칸 수를 디지털 신호로 정확히 감지하는 다이얼입니다.",
    tip: "CLK와 DT 두 신호의 위상(누가 먼저 바뀌는지)을 비교하면 오른쪽으로 돌렸는지 왼쪽으로 돌렸는지 판별할 수 있습니다!"
  },
  {
    id: "gas_mq",
    num: "11",
    name: "가스 센서 모듈 (MQ 시리즈 · Keyes)",
    enName: "Keyes MQ-Series Gas/Smoke Sensor",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/11_가스센서_MQ시리즈_Keyes.jpg",
    voltage: "5V (내부 히터 가열 필요)",
    interface: "디지털(DO) + 아날로그(AO)",
    pins: "4핀: VCC · GND · DO(임계값) · AO(농도 전압)",
    summary: "공기 중 알코올·연기·유해가스 농도에 따라 저항이 변하는 센서입니다. DO는 기준 초과 여부(0/1), AO는 정밀한 연속 농도를 출력합니다.",
    tip: "전원을 넣으면 금속 망 안의 히터가 따뜻해집니다(정상!). 약 1~2분 예열 후 측정해야 데이터 과학 분석용으로 안정적인 값이 나옵니다."
  },
  {
    id: "pcf8591",
    num: "12",
    name: "ADC/DAC 모듈 (PCF8591T)",
    enName: "PCF8591T 8-bit I2C ADC/DAC + Built-in Sensors",
    category: "wiring",
    catLabel: "변환·배선",
    photo: "assets/images/catalog/photos/12_ADC_DAC_모듈_PCF8591.jpg",
    voltage: "3.3V (I2C 안전!)",
    interface: "I2C (기본 주소 0x48)",
    pins: "I2C 4핀(SCL·SDA·GND·VCC) + 아날로그(AOUT·AIN0~3)",
    summary: "라즈베리 파이에 없는 아날로그 입력(4채널)과 출력(1채널)을 I2C로 확장해 주는 만능 보드! 게다가 보드 자체에 조도센서(CdS)·온도 서미스터·가변저항이 내장되어 있습니다.",
    tip: "OLED(주소 0x3C)와 PCF8591(주소 0x48)은 주소가 달라서 같은 I2C 핀(3번·5번)에 동시에 여러 개 연결할 수 있습니다!"
  },
  {
    id: "nfc_pn532",
    num: "13",
    name: "NFC / RFID 리더기 (PN532)",
    enName: "PN532 13.56MHz NFC/RFID Reader Module",
    category: "comm",
    catLabel: "디스플레이·통신",
    photo: "assets/images/catalog/photos/13_NFC_RFID_리더기_PN532.jpg",
    voltage: "3.3V ~ 5V",
    interface: "I2C / SPI / HSU (SET0·SET1 스위치 선택)",
    pins: "모드 스위치 SET0/SET1 + I2C(SDA·SCL) / SPI 핀",
    summary: "교통카드·학생증·스마트폰 NFC 태그(13.56MHz)의 고유 ID(UID)를 비접촉 전자기 유도 방식으로 읽어내는 무선 통신 모듈입니다.",
    tip: "라즈베리 파이 I2C로 쓸 때는 보드 하단의 SET0=H, SET1=L로 스위치를 맞추면 i2cdetect -y 1에서 주소 0x24로 인식됩니다!"
  },
  {
    id: "seg7_595",
    num: "14",
    name: "7세그먼트 (1자리·4자리) + 74HC595",
    enName: "1-Digit & 4-Digit 7-Segment + SN74HC595N",
    category: "comm",
    catLabel: "디스플레이·통신",
    photo: "assets/images/catalog/photos/14_7세그먼트_1자리_4자리_시프트레지스터.jpg",
    voltage: "3.3V ~ 5V (저항 필수)",
    interface: "직렬→병렬 시프트 레지스터 (GPIO 3핀)",
    pins: "74HC595: DATA(DS) · CLOCK(SH_CP) · LATCH(ST_CP)",
    summary: "LED 막대 7개(+소수점)로 숫자를 선명하게 보여주는 디스플레이와, 단 3개의 GPIO 핀으로 8개 출력을 확장하는 SN74HC595N 칩 세트입니다.",
    tip: "1자리 7세그먼트(5161AS)만 써도 핀이 8개 필요하지만, 74HC595 시프트 레지스터를 함께 쓰면 단 3핀만으로 제어할 수 있어 컴퓨터 구조 학습에 최고입니다!"
  },
  {
    id: "touch_ttp229",
    num: "15",
    name: "16키 정전식 터치 키패드 (TTP229)",
    enName: "TTP229 16-Key Capacitive Touch Keypad",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/15_16키_터치키패드_TTP229.jpg",
    voltage: "3.3V",
    interface: "2선 직렬(SCL·SDO) / 8키 직접 출력",
    pins: "VCC · GND · SCL · SDO · OUT1~OUT8",
    summary: "스마트폰 화면처럼 손가락의 정전용량 변화를 감지해 1~16번 패드 터치를 인식하는 비접촉식 디지털 키패드입니다.",
    tip: "기본 출고 상태는 8키 모드인 경우가 많습니다. 16키 전체를 쓰려면 보드 상단 TP2 점퍼(P1 영역)를 연결하고 SCL·SDO 2선 직렬 프로토콜로 읽습니다."
  },
  {
    id: "water_sensor",
    num: "16",
    name: "수위 센서 모듈 (Keyes Water Sensor)",
    enName: "Keyes Analog Water Level / Rain Sensor",
    category: "input",
    catLabel: "입력·센서",
    photo: "assets/images/catalog/photos/16_수위센서_WaterSensor.jpg",
    voltage: "3.3V ~ 5V",
    interface: "아날로그 전압 출력 (PCF8591 ADC 연동)",
    pins: "3핀: S(신호 출력) · VCC(전원) · GND(접지)",
    summary: "기판 위 나란히 배열된 10개의 금속 선에 물이 닿으면 전기가 통해 수위(물 높이)에 비례하는 아날로그 전압을 출력하는 센서입니다.",
    tip: "금속 선이 그려진 하단 부분만 물에 담그고, 위쪽 SMD 부품(Q1·R1·핀 헤더)은 절대 물에 닿지 않게 주의하세요! PCF8591의 AIN 핀에 연결하면 0~255 단계로 수위를 정밀 측정할 수 있습니다."
  }
];

window.HW_CREATIVE_COMBOS = [
  {
    num: "01",
    title: "스마트 NFC + 16키 터치 이중 보안 금고 & 출입문",
    difficulty: "초급~중급",
    time: "90분",
    parts: ["nfc_pn532", "touch_ttp229", "servo_sg90", "jumper_ff"],
    extraParts: ["I2C OLED (Project 01)", "파란 LED + 220Ω 저항"],
    flow: "NFC 카드 태그(1차) + 터치 4자리 비밀번호(2차) → 라즈베리 파이 검증 → 서보모터 잠금장치 90° 개방 & OLED 출입 로그 출력",
    wiringPoint: "PN532(주소 0x24)와 OLED(주소 0x3C)를 같은 I2C 버스(Pin 3·5)에 병렬 공유하고, TTP229(SCL/SDO)와 서보모터 SG90(PWM)을 연결합니다.",
    challenge: "비밀번호 3회 오입력 시 파란 LED 깜빡임 경보 + 침입 시도 시각을 파일로 자동 저장하는 보안 로거로 확장해 보세요!",
    pinConnections: [
      { comp: "PN532 NFC (+OLED 공유)", compPin: "VCC / GND", rpiPin: 1, rpiPin2: 6, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "I2C 전원 폐회로" },
      { comp: "PN532 NFC (+OLED 공유)", compPin: "SDA / SCL", rpiPin: 3, rpiPin2: 5, bcm: "GPIO 2 / 3", wire: "파랑·초록", hex: "#2563eb", role: "I2C 통신 (0x24 & 0x3C)" },
      { comp: "TTP229 16키 터치", compPin: "VCC / GND", rpiPin: 17, rpiPin2: 9, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "터치패드 전원" },
      { comp: "TTP229 16키 터치", compPin: "SCL / SDO", rpiPin: 11, rpiPin2: 13, bcm: "GPIO 17 / 27", wire: "보라·노랑", hex: "#7c3aed", role: "16키 디지털 입력" },
      { comp: "SG90 서보모터 (잠금)", compPin: "VCC(빨) / GND(갈)", rpiPin: 2, rpiPin2: 14, bcm: "5V / GND", wire: "빨강·갈색", hex: "#dc2626", role: "모터 5V 동력 전원" },
      { comp: "SG90 서보모터 (잠금)", compPin: "PWM(주황)", rpiPin: 32, bcm: "GPIO 12 (PWM)", wire: "주황", hex: "#ea580c", role: "잠금 0°↔90° 각도 제어" },
      { comp: "파란 LED (+220Ω)", compPin: "긴다리(+) / (-)", rpiPin: 12, rpiPin2: 20, bcm: "GPIO 18 / GND", wire: "하늘·검정", hex: "#0284c7", role: "오입력 경보 출력" }
    ]
  },
  {
    num: "02",
    title: "교실 공기질(유해가스) 감지 & 자동 환기 차단 시스템",
    difficulty: "중급",
    time: "90분",
    parts: ["gas_mq", "pcf8591", "relay_1ch", "jumper_fm"],
    extraParts: ["I2C OLED (Project 01)", "초음파 센서 HC-SR04"],
    flow: "MQ 가스센서(AO) + PCF8591 내장 조도/온도 → I2C 8비트 디지털 변환(0~255) → 임계치 초과 시 1채널 릴레이 '딸깍' ON (환기 팬 작동) & OLED 실시간 경고",
    wiringPoint: "MQ 가스센서 AO 출력을 PCF8591의 AIN0에 연결하고, PCF8591(0x48)과 OLED(0x3C)를 I2C로 연결해 아날로그 값을 정밀하게 읽습니다.",
    challenge: "초음파 센서로 교실에 사람이 있는지 확인해, 사람이 있을 때만 릴레이 환기 모드를 강하게 작동시키는 에너지 절약 로직을 추가하세요!",
    pinConnections: [
      { comp: "PCF8591 ADC (+OLED)", compPin: "VCC / GND", rpiPin: 1, rpiPin2: 6, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "ADC·OLED 3.3V 전원" },
      { comp: "PCF8591 ADC (+OLED)", compPin: "SDA / SCL", rpiPin: 3, rpiPin2: 5, bcm: "GPIO 2 / 3", wire: "파랑·초록", hex: "#2563eb", role: "I2C 통신 (0x48 & 0x3C)" },
      { comp: "MQ 가스센서", compPin: "VCC / GND", rpiPin: 2, rpiPin2: 9, bcm: "5V / GND", wire: "빨강·검정", hex: "#dc2626", role: "히터 5V 전원 공급" },
      { comp: "MQ 가스센서 → PCF8591", compPin: "AO → AIN0", rpiPin: null, bcm: "모듈 간 직결", wire: "노랑", hex: "#ca8a04", role: "아날로그 가스 농도 입력" },
      { comp: "1채널 릴레이 (환기팬)", compPin: "VCC / GND", rpiPin: 4, rpiPin2: 14, bcm: "5V / GND", wire: "빨강·검정", hex: "#dc2626", role: "릴레이 코일 5V 전원" },
      { comp: "1채널 릴레이 (환기팬)", compPin: "IN (제어)", rpiPin: 11, bcm: "GPIO 17", wire: "초록", hex: "#16a34a", role: "환기팬 ON/OFF 스위칭" },
      { comp: "HC-SR04 초음파 (선택)", compPin: "TRIG / ECHO", rpiPin: 16, rpiPin2: 18, bcm: "GPIO 23 / 24", wire: "보라·하늘", hex: "#7c3aed", role: "교실 재실 여부 감지" }
    ]
  },
  {
    num: "03",
    title: "조이스틱 조종 2축 스마트 팬-틸트(Pan-Tilt) 초음파 레이더",
    difficulty: "중급",
    time: "100분",
    parts: ["joystick", "pcf8591", "servo_sg90", "stepper_28byj48"],
    extraParts: ["초음파 센서 HC-SR04", "I2C OLED"],
    flow: "조이스틱 X·Y 아날로그(PCF8591) + 버튼 B → 스텝모터 360° 좌우 회전 + 서보모터 상하 틸트 → 초음파 센서 거리 스캔 결과를 OLED 레이더로 표시",
    wiringPoint: "조이스틱 X/Y를 PCF8591(AIN0/AIN1)에 연결해 중앙값(~128) 대비 기울기에 따라 스텝모터 방향과 서보모터 각도를 실시간 매핑합니다.",
    challenge: "조이스틱 버튼(B)을 누르면 수동 모드 ↔ 자동 180° 레이더 스캔 모드로 전환되어 가장 가까운 물체 방향을 자동으로 조준하게 만들어 보세요!",
    pinConnections: [
      { comp: "PCF8591 ADC", compPin: "VCC/GND · SDA/SCL", rpiPin: 1, rpiPin2: 3, bcm: "Pin 1·6 / GPIO 2·3(Pin 3·5)", wire: "주황·파랑", hex: "#2563eb", role: "I2C 아날로그 변환" },
      { comp: "Keyes 조이스틱", compPin: "VRx/VRy → AIN0/1", rpiPin: 17, rpiPin2: 9, bcm: "3.3V / GND + ADC 직결", wire: "노랑·초록", hex: "#ca8a04", role: "X·Y 기울기 아날로그 입력" },
      { comp: "Keyes 조이스틱 버튼", compPin: "SW (누름)", rpiPin: 11, bcm: "GPIO 17", wire: "보라", hex: "#7c3aed", role: "수동↔자동 스캔 전환" },
      { comp: "SG90 서보 (상하 틸트)", compPin: "5V / GND / PWM", rpiPin: 2, rpiPin2: 32, bcm: "5V / Pin 14 / GPIO 12", wire: "빨강·주황", hex: "#ea580c", role: "초음파 상하 각도 조절" },
      { comp: "28BYJ-48 스텝 (ULN2003)", compPin: "IN1 / IN2", rpiPin: 29, rpiPin2: 31, bcm: "GPIO 5 / 6", wire: "초록·파랑", hex: "#16a34a", role: "360° 좌우 회전 코일 A/B" },
      { comp: "28BYJ-48 스텝 (ULN2003)", compPin: "IN3 / IN4", rpiPin: 33, rpiPin2: 35, bcm: "GPIO 13 / 19", wire: "노랑·주황", hex: "#0891b2", role: "360° 좌우 회전 코일 C/D" },
      { comp: "28BYJ-48 스텝 전원", compPin: "5V / GND", rpiPin: 4, rpiPin2: 20, bcm: "5V / GND", wire: "빨강·검정", hex: "#dc2626", role: "스텝모터 5V 동력" }
    ]
  },
  {
    num: "04",
    title: "IR 리모컨·로터리 다이얼 스마트 수업 타이머 & 자동 블라인드",
    difficulty: "초급~중급",
    time: "80분",
    parts: ["rotary_encoder", "ir_remote", "seg7_595", "stepper_28byj48"],
    extraParts: ["브레드보드", "220Ω 저항"],
    flow: "로터리 엔코더 회전 또는 IR 리모컨 숫자 입력 → 74HC595 시프트 레지스터(3핀)로 4자리 7세그먼트 카운트다운 표시 → 종료 시 스텝모터로 알림 깃발/커튼 자동 개폐",
    wiringPoint: "로터리 엔코더(CLK·DT·SW)로 분/초를 직관적으로 조절하고, 74HC595의 DATA·CLOCK·LATCH 단 3핀으로 7세그먼트 숫자를 멀티플렉싱 출력합니다.",
    challenge: "리모컨의 OK 버튼으로 일시정지/재개, 방향키로 스텝모터 블라인드 높이를 미세 조절하는 스마트 교실 컨트롤러로 완성해 보세요!",
    pinConnections: [
      { comp: "로터리 엔코더", compPin: "+ / GND", rpiPin: 1, rpiPin2: 6, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "엔코더 3.3V 전원" },
      { comp: "로터리 엔코더", compPin: "CLK / DT", rpiPin: 11, rpiPin2: 13, bcm: "GPIO 17 / 27", wire: "노랑·초록", hex: "#16a34a", role: "좌/우 회전 펄스 입력" },
      { comp: "로터리 엔코더 버튼", compPin: "SW", rpiPin: 15, bcm: "GPIO 22", wire: "보라", hex: "#7c3aed", role: "타이머 시작/일시정지" },
      { comp: "IR 적외선 수신기", compPin: "DAT (신호)", rpiPin: 12, rpiPin2: 9, bcm: "GPIO 18 / GND (3.3V Pin 17)", wire: "하늘·검정", hex: "#0284c7", role: "리모컨 적외선 코드 수신" },
      { comp: "74HC595 + 7세그먼트", compPin: "DATA / CLOCK", rpiPin: 16, rpiPin2: 18, bcm: "GPIO 23 / 24", wire: "파랑·초록", hex: "#2563eb", role: "직렬 데이터 & 클럭" },
      { comp: "74HC595 + 7세그먼트", compPin: "LATCH", rpiPin: 22, rpiPin2: 14, bcm: "GPIO 25 / GND", wire: "주황·검정", hex: "#ea580c", role: "숫자 출력 래치 신호" },
      { comp: "28BYJ-48 스텝 (블라인드)", compPin: "IN1~4 · 5V/GND", rpiPin: 29, rpiPin2: 31, bcm: "GPIO 5·6·13·19 (Pin 29·31·33·35)", wire: "4색 점퍼", hex: "#dc2626", role: "종료 시 블라인드 개폐" }
    ]
  },
  {
    num: "05",
    title: "아날로그 다이얼 스마트 디머(Dimmer) & 과부하 안전 제어대",
    difficulty: "입문~초급",
    time: "60분",
    parts: ["potentiometer", "pcf8591", "seg7_595", "relay_1ch"],
    extraParts: ["파란 LED + 220Ω 저항", "I2C OLED"],
    flow: "가변저항 회전(0~3.3V) → PCF8591(0~255) → LED 밝기 PWM 제어 + 1자리 7세그먼트(0~9 단계) 표시 → 최대치(9단계) 초과 시 릴레이로 안전 차단!",
    wiringPoint: "가변저항 가운데 핀을 PCF8591 AIN0에 연결하고, 읽은 값 `val`을 `level = int(val / 255 * 9)`로 매핑해 PWM 듀티 사이클과 7세그먼트를 동시에 제어합니다.",
    challenge: "PCF8591 보드 내장 조도센서(CdS)와 결합해 어두워지면 자동으로 LED 밝기를 높여주는 스마트 자동 가로등 모드를 추가해 보세요!",
    pinConnections: [
      { comp: "10kΩ 가변저항", compPin: "양끝(1·3번) → 3.3V/GND", rpiPin: 1, rpiPin2: 6, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "전압 분배 기준 전원" },
      { comp: "가변저항 → PCF8591", compPin: "가운데(2번) → AIN0", rpiPin: null, bcm: "모듈 간 직결", wire: "노랑", hex: "#ca8a04", role: "0~3.3V 아날로그 전압" },
      { comp: "PCF8591 ADC", compPin: "SDA / SCL", rpiPin: 3, rpiPin2: 5, bcm: "GPIO 2 / 3 (3.3V Pin 17)", wire: "파랑·초록", hex: "#2563eb", role: "I2C 8비트(0~255) 읽기" },
      { comp: "파란 LED (+220Ω)", compPin: "긴다리(+) / (-)", rpiPin: 12, rpiPin2: 14, bcm: "GPIO 18 (PWM) / GND", wire: "하늘·검정", hex: "#0284c7", role: "PWM 밝기 무단 조절" },
      { comp: "74HC595 + 1자리 7세그먼트", compPin: "DATA / CLK / LATCH", rpiPin: 16, rpiPin2: 18, bcm: "GPIO 23 / 24 / 25(Pin 22)", wire: "초록·파랑·보라", hex: "#7c3aed", role: "0~9 밝기 단계 숫자 표시" },
      { comp: "1채널 릴레이 (안전 차단)", compPin: "IN / 5V / GND", rpiPin: 11, rpiPin2: 2, bcm: "GPIO 17 / 5V(Pin 2) / Pin 20", wire: "초록·빨강", hex: "#dc2626", role: "9단계 과부하 시 자동 차단" }
    ]
  },
  {
    num: "06",
    title: "스마트 침수·빗물 감지 & 자동 창문 닫힘 / 배수 펌프 제어기",
    difficulty: "초급~중급",
    time: "80분",
    parts: ["water_sensor", "pcf8591", "servo_sg90", "relay_1ch"],
    extraParts: ["I2C OLED (Project 01)", "파란 LED + 220Ω 저항"],
    flow: "수위 센서(S) 아날로그 전압 → PCF8591 ADC(0~255) 변환 → 빗물/침수 감지 시 서보모터로 창문 자동 닫힘 + 위험 수위 도달 시 릴레이로 배수 펌프 가동 & OLED 경보",
    wiringPoint: "수위 센서의 S 핀을 PCF8591 AIN0에, VCC를 3.3V에 연결하고, 수위 단계(안전/주의/위험)에 따라 서보모터 각도와 릴레이 출력을 분리 제어합니다.",
    challenge: "시간에 따른 수위 상승 속도(기울기 Δy/Δt)를 계산해, 단순 수위가 아니라 '폭우로 급격히 차오르는 상황'을 조기 경보하는 데이터 과학 알고리즘을 구현해 보세요!",
    pinConnections: [
      { comp: "수위 센서 (Keyes)", compPin: "VCC / GND", rpiPin: 1, rpiPin2: 6, bcm: "3.3V / GND", wire: "주황·검정", hex: "#f97316", role: "수위 센서 3.3V 전원" },
      { comp: "수위 센서 → PCF8591", compPin: "S (신호) → AIN0", rpiPin: null, bcm: "모듈 간 직결", wire: "노랑", hex: "#ca8a04", role: "수위 비례 아날로그 전압" },
      { comp: "PCF8591 ADC (+OLED)", compPin: "SDA / SCL", rpiPin: 3, rpiPin2: 5, bcm: "GPIO 2 / 3 (3.3V Pin 17)", wire: "파랑·초록", hex: "#2563eb", role: "I2C 0~255 측정 & OLED 표시" },
      { comp: "SG90 서보 (창문 개폐)", compPin: "5V / GND / PWM", rpiPin: 2, rpiPin2: 32, bcm: "5V / Pin 14 / GPIO 12", wire: "빨강·주황", hex: "#ea580c", role: "빗물 감지 시 창문 0° 닫힘" },
      { comp: "1채널 릴레이 (배수 펌프)", compPin: "IN / 5V / GND", rpiPin: 11, rpiPin2: 4, bcm: "GPIO 17 / 5V(Pin 4) / Pin 20", wire: "초록·빨강", hex: "#dc2626", role: "위험 수위 시 펌프 ON" },
      { comp: "파란 LED (+220Ω 경보)", compPin: "긴다리(+) / (-)", rpiPin: 12, rpiPin2: 9, bcm: "GPIO 18 / GND", wire: "하늘·검정", hex: "#0284c7", role: "침수 위험 점멸 경보" }
    ]
  }
];

window.HW_AI_DS_TRACKS = [
  {
    badge: "Data Science · 시계열 이상치 탐지",
    icon: "📊",
    title: "교실 환경(가스·조도·온도) 시계열 로깅 & 이상치 자동 경보",
    parts: ["MQ 가스센서", "PCF8591 (내장 CdS·온도)", "1채널 릴레이", "OLED"],
    formula: "$$z_t = \\frac{x_t - \\mu}{\\sigma}, \\qquad |z_t| > 2.5 \\Rightarrow \\text{이상치(환기 릴레이 ON)}$$",
    method: "1초 간격으로 PCF8591의 4채널 아날로그 값을 CSV로 자동 저장(`pandas`)한 뒤, 이동평균(Moving Average)으로 센서 노이즈를 제거하고 Z-score 또는 `scikit-learn`의 `IsolationForest`로 비정상적인 가스 급증·환기 필요 시점을 실시간 탐지합니다.",
    deliverable: "탐구 보고서 주제: 「이동평균 창 크기($k$)에 따른 센서 노이즈 감소율과 이상치 탐지 정밀도 비교」"
  },
  {
    badge: "Machine Learning · 지도학습 분류",
    icon: "🧠",
    title: "초음파 제스처 & 16키 터치 리듬 패턴 분류기 (KNN / Decision Tree)",
    parts: ["초음파 센서 HC-SR04", "TTP229 16키 터치패드", "조이스틱", "서보모터 SG90"],
    formula: "$$\\mathbf{x} = (\\Delta t_1, \\Delta t_2, \\Delta d_{\\min}, v_{\\text{approach}}) \\xrightarrow{\\text{KNN / RF}} \\hat{y} \\in \\{\\text{열기},\\ \\text{닫기},\\ \\text{무시}\\}$$",
    method: "손을 가까이 대는 속도·머무는 시간·터치 키패드 입력 간격(Keystroke Dynamics)을 특징 벡터로 수집해 라벨링한 뒤, `scikit-learn` 분류 모델로 '의도된 제스처'와 '지나가는 사람'을 구분해 서보모터를 지능적으로 제어합니다.",
    deliverable: "탐구 보고서 주제: 「초음파 시계열 특징 추출을 통한 비접촉 제스처 분류 모델의 혼동행렬(Confusion Matrix) 분석」"
  },
  {
    badge: "Math & Statistics · 양자화 & 회귀분석",
    icon: "📈",
    title: "8비트 ADC 양자화 오차 탐구 & 센서 선형/다항 회귀 캘리브레이션",
    parts: ["가변저항", "PCF8591 (8-bit ADC)", "초음파 센서", "7세그먼트 / OLED"],
    formula: "$$\\Delta V = \\frac{V_{\\text{ref}}}{2^8 - 1} \\approx 0.0129\\text{ V}, \\qquad \\hat{y} = \\beta_0 + \\beta_1 x + \\beta_2 x^2$$",
    method: "아날로그 연속 물리량(회전 각도, 실제 자로 잰 거리, 조도)과 PCF8591의 0~255 이산 디지털 값 사이의 관계를 측정하여, `numpy`/`scikit-learn`으로 최소제곱 회귀선을 구하고 결정계수($R^2$)와 잔차(Residual)로 센서를 직접 보정합니다.",
    deliverable: "탐구 보고서 주제: 「8비트 디지털 양자화 오차와 비선형 센서(CdS·MQ)의 다항 회귀 보정 효과 검증」"
  },
  {
    badge: "IoT Analytics · 행동 데이터 대시보드",
    icon: "🔐",
    title: "PN532 NFC 기반 스마트 교실·기자재 이용 패턴 분석 & 수요 예측",
    parts: ["PN532 NFC 리더기", "I2C OLED", "서보모터 SG90", "파란 LED"],
    formula: "$$P(\\text{혼잡} \\mid \\text{요일},\\ \\text{시간대}) = \\frac{1}{1 + e^{-(\\mathbf{w}^\\top \\mathbf{x} + b)}}$$",
    method: "NFC 태그별 출입·대여 시각을 SQLite/CSV에 누적 기록하고, 요일·시간대별 이용 빈도 히트맵(`matplotlib`/`seaborn`)과 로지스틱 회귀를 적용해 교실/기자재 피크 시간대를 예측하는 실생활 데이터 과학 프로젝트입니다.",
    deliverable: "탐구 보고서 주제: 「NFC 로그 데이터 시각화를 통한 학교 특별실 이용 패턴 분석 및 최적 개방 시간 제안」"
  },
  {
    badge: "Physical AI · 체화된 인공지능(Embodied AI)",
    icon: "🤖",
    title: "비전 AI(MediaPipe) · LLM 추론 결과를 물리 액추에이터로 출력하기",
    parts: ["서보모터 SG90", "스텝모터 28BYJ-48", "1채널 릴레이", "OLED · 7세그먼트"],
    formula: "$$\\text{Camera / Voice} \\xrightarrow{\\text{AI Model (Inference)}} \\text{Action } a_t \\xrightarrow{\\text{GPIO / PWM}} \\text{Physical World}$$",
    method: "웹캠 영상(손가락 개수 인식·졸음 감지 MediaPipe) 또는 자연어 명령(LLM API)의 AI 추론 결과를 라즈베리 파이 액추에이터와 직접 연결합니다. 예: 손가락 수만큼 7세그먼트 표시 + 스텝모터 회전, 졸음 감지 시 릴레이 쿨러 & 파란 LED 즉시 작동!",
    deliverable: "탐구 보고서 주제: 「소프트웨어 AI의 한계를 넘어 물리 세계와 상호작용하는 Physical AI 프로토타입 설계」"
  }
];
