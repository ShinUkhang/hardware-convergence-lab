/**
 * HW Convergence Lab — Physical AI 로봇 3D 가이드 (Three.js r128)
 * Claude Artifact 'Physical AI 로봇 3D 가이드' 완전 내장 & 업그레이드 버전
 *
 * 4대 로봇 × 4대 인터랙티브 탭:
 *   로봇: 1) 4족 보행 로봇  2) 레고 RC카  3) 허스키렌즈 AI RC카  4) + 초음파·라인트레이서
 *   탭  : 부품 찾기 (3D 클릭 하이라이트) | 조립하기 (5단계 3D 조립 애니메이션) | 작동 보기 (실시간 3D 동작) | 코딩 (MakeCode 블록 + JS/Python)
 */
(function () {
  "use strict";

  /* ==================== 1. Robot Curriculum Data ==================== */
  const ROBOTS = {
    dog: {
      num: "1",
      name: "4족 보행 로봇",
      tagline: "서보 8개로 걷는 레고 로봇개",
      board: "Kitronik Compact 16 Servo + micro:bit v2 + MG90 × 8",
      parts: [
        { key: "frame",  name: "레고 테크닉 5×7 프레임 (3개)", port: "기계 본체", desc: "로봇개의 등뼈와 배를 이루는 단단한 사각 레고 뼈대입니다. 마찰핀 약 30개로 결합합니다." },
        { key: "board",  name: "Kitronik 16 서보 보드 + 마이크로비트", port: "I2C 서보 16채널", desc: "서보모터 최대 16개를 동시에 제어합니다. 업로드 시에는 반드시 전원을 끄고 분리하세요!" },
        { key: "lipo",   name: "3.7V 1800mAh LiPo 배터리", port: "MOLEX (+빨강 / −검정)", desc: "서보 8개의 큰 순간 전류를 감당합니다. 3.5V 충전 알람 · 3.2V 즉시 정지 · 3.0V 이하 절대 금지!" },
        { key: "hip",    name: "엉덩이 MG90 서보 (4개) + 3D 브래킷", port: "Servo 0, 2, 4, 6", desc: "다리를 앞뒤로 스윙시키는 4개의 엉덩이 관절입니다. 조립 전 90° 영점 정렬이 필수입니다." },
        { key: "knee",   name: "무릎 MG90 서보 (4개) + 3L/7L 빔", port: "Servo 1, 3, 5, 7", desc: "다리를 들어 올려 계단·장애물을 넘게 해주는 무릎 관절입니다. 3D 출력 3L·7L 빔으로 연결합니다." }
      ],
      steps: [
        { title: "1단계 · 본체 5×7 프레임 & LiPo 배터리", desc: "레고 테크닉 5×7 프레임 3개를 마찰핀으로 연결하고, 하단에 3.7V LiPo 배터리를 고무줄로 단단히 고정합니다.", groups: ["frame", "lipo"] },
        { title: "2단계 · Kitronik 16 서보 보드 & 마이크로비트", desc: "상단에 Kitronik 보드를 올리고, 90° 영점 코드(joo.is/mbmbmb)를 먼저 업로드한 마이크로비트를 꽂습니다.", groups: ["frame", "lipo", "board"] },
        { title: "3단계 · 엉덩이 MG90 서보 4개 & 3D 브래킷", desc: "3D 출력 서보 브래킷 4개를 이용해 네 모서리에 엉덩이 서보를 대칭 방향으로 장착합니다.", groups: ["frame", "lipo", "board", "hip"] },
        { title: "4단계 · 허벅지(3L) & 무릎 서보 4개 결합", desc: "3D 출력 3L 빔의 작은 구멍 쪽을 서보 축에 맞춰 나사로 고정하고 무릎 서보 4개를 부착합니다.", groups: ["frame", "lipo", "board", "hip", "knee"] },
        { title: "5단계 · 정강이(7L) & 보행 영점 테스트 완료!", desc: "7L 다리 빔과 미끄럼 방지 발을 달아 8자유도(8-DOF) 4족 보행 로봇개를 완성합니다!", groups: ["frame", "lipo", "board", "hip", "knee", "foot"] }
      ],
      actions: [
        { id: "stand", label: "🐕 기본 자세 (X)", hint: "8개 서보 모두 90° 기준 자세 정렬" },
        { id: "trot",  label: "🚶 트롯 전진 (W)", hint: "대각선 다리(앞왼+뒤오 ↔ 앞오+뒤왼) 교차 보행!" },
        { id: "fast",  label: "🏃 빠르게 (1)", hint: "스텝 딜레이를 줄여 빠른 트롯 주행" },
        { id: "climb", label: "🧗 장애물 넘기 (3)", hint: "무릎 서보 리프트 각도를 최대로 높여 계단·턱 돌파" },
        { id: "crawl", label: "🐾 낮은 걸음 (6)", hint: "무게중심을 낮춰 흔들림 최소화" }
      ],
      blocks: [
        { cat: "basic", text: "시작하면 → Kitronik 16 서보 0~7번 모두 90° 정렬 (기본 자세)" },
        { cat: "radio", text: "블루투스 UART 수신 (줄바꿈) → cmd 저장" },
        { cat: "logic", text: "만약 cmd = \"w\" → 대각선 다리(0·6번 vs 2·4번) 교차 트롯 보행 반복" },
        { cat: "logic", text: "만약 cmd = \"3\" → 무릎(1·3·5·7번) 리프트 +25° (장애물 넘기)" },
        { cat: "logic", text: "만약 cmd = \"x\" → 모든 서보 90° 기본 자세 정지" }
      ],
      code: `// [4족 보행 로봇개] Kitronik 16 Servo + BLE UART 핵심 보행 로직
// MakeCode 확장: bluetooth, kitronik-i2c-16-servo (No Pairing Required ON)
let mode = "x"
let stepDelay = 160
let lift = 22
bluetooth.startUartService()

function standPose() {
    for (let i = 0; i < 8; i++) kitronik_i2c_16_servo.servoWrite(i, 90)
}
standPose()

bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    mode = bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)).trim()
    if (mode == "1") stepDelay = 95        // 빠르게
    else if (mode == "2") stepDelay = 240  // 느리게
    else if (mode == "3") lift = 40        // 장애물 넘기 (무릎 높이 ↑)
    else if (mode == "x") standPose()      // 기본 자세
})

basic.forever(function () {
    if (mode == "w") {
        // 대각선 1조(FL+BR) 들어 앞으로, 2조(FR+BL) 지지
        kitronik_i2c_16_servo.servoWrite(1, 90 + lift)
        kitronik_i2c_16_servo.servoWrite(7, 90 - lift)
        kitronik_i2c_16_servo.servoWrite(0, 110); kitronik_i2c_16_servo.servoWrite(6, 70)
        basic.pause(stepDelay)
        standPose()
        basic.pause(stepDelay)
    }
})`
    },

    rc: {
      num: "2",
      name: "레고 RC카",
      tagline: "DC모터·서보 + 블루투스 조종",
      board: "Wukong 확장 보드 + micro:bit v2 + DC×2 + 서보 S0",
      parts: [
        { key: "chassis", name: "레고 테크닉 RC카 섀시", port: "기계 프레임", desc: "가벼우면서도 뒤틀리지 않는 레고 테크닉 빔 차체입니다. 스퍼기어(40T→24T)로 속도를 높일 수 있습니다." },
        { key: "wukong",  name: "Wukong 확장 보드 + 마이크로비트", port: "M1/M2 · S0~S7 · P16 LED", desc: "리튬 배터리가 내장된 노란 레고 호환 보드! 코드 업로드 시에는 마이크로비트를 분리하고 USB 연결하세요." },
        { key: "dcmotor", name: "뒷바퀴 DC 모터 2개 & 스퍼기어", port: "M1 · M2 포트", desc: "전진/후진 추진력을 담당합니다. 전진(w) 시 제자리 회전하면 한쪽 모터 부호(-80)를 반대로 바꾸세요!" },
        { key: "steer",   name: "앞바퀴 조향 서보(S0) & 랙·피니언", port: "S0 (주황→파랑/빨강→빨강/갈색→검정)", desc: "서보 회전 운동을 랙과 피니언으로 좌우 직선 조향으로 바꿉니다. 90°=직진, 60°=좌, 120°=우." },
        { key: "neopix",  name: "Wukong 하단 네오픽셀 LED (4개)", port: "P16 핀", desc: "전진(초록), 회전(노랑), 정지(빨강) 등 주행 상태를 불빛으로 실시간 표현합니다." }
      ],
      steps: [
        { title: "1단계 · 레고 테크닉 하부 섀시 조립", desc: "앞뒤 바퀴 축을 지탱할 테크닉 프레임과 크로스 액슬을 수평으로 조립합니다.", groups: ["chassis"] },
        { title: "2단계 · 뒷바퀴 DC 모터(M1/M2) & 타이어 장착", desc: "좌우 DC 모터를 차체 뒤쪽에 고정하고 스퍼기어 또는 직결 바퀴를 연결합니다.", groups: ["chassis", "dcmotor"] },
        { title: "3단계 · 앞바퀴 서보(S0) & 랙·피니언 조향", desc: "앞차축에 180° 서보모터를 90° 중앙 정렬해 조향 링크와 연결합니다.", groups: ["chassis", "dcmotor", "steer"] },
        { title: "4단계 · 노란 Wukong 확장 보드 & 마이크로비트", desc: "차체 중앙에 Wukong 보드를 얹고 M1/M2·S0 선을 색상에 맞춰 꽂은 뒤 마이크로비트를 장착합니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "neopix"] },
        { title: "5단계 · 블루투스 컨트롤러 v13 연결 완성!", desc: "Chrome/Bluefy에서 컨트롤러 v13을 열어 W/A/S/D/X 및 1·2 서보 미세 보정으로 코스 주행!", groups: ["chassis", "dcmotor", "steer", "wukong", "neopix", "spoiler"] }
      ],
      actions: [
        { id: "forward", label: "⬆️ 전진 (W)", hint: "S0=90° 중앙 정렬 · M1/M2 +80% 직진 · 초록 LED" },
        { id: "left",    label: "⬅️ 좌회전 (A)", hint: "S0=62° 좌조향 + 주행 · 노랑 LED" },
        { id: "right",   label: "➡️ 우회전 (D)", hint: "S0=118° 우조향 + 주행 · 노랑 LED" },
        { id: "back",    label: "⬇️ 후진 (S)", hint: "S0=90° · M1/M2 -70% 역회전 · 파랑 LED" },
        { id: "stop",    label: "⏹️ 정지 (X)", hint: "M1/M2 0% 즉시 정지 · 빨강 브레이크 LED" }
      ],
      blocks: [
        { cat: "basic", text: "시작하면 → 블루투스 UART 시작 + P16 네오픽셀 4개 초기화 + S0=90°" },
        { cat: "radio", text: "블루투스 UART 수신 → cmd = 수신 문자열" },
        { cat: "logic", text: "만약 cmd = \"w\" → S0=90°, M1=80%, M2=80% (전진)" },
        { cat: "logic", text: "만약 cmd = \"a\" / \"d\" → S0=60°(좌) / 120°(우) + M1/M2=70%" },
        { cat: "logic", text: "만약 cmd = \"x\" → Wukong 모든 모터 정지 + 빨강 LED" }
      ],
      code: `// [레고 RC카] Wukong DC모터(M1/M2) + 서보(S0) + 웹블루투스 v13 수신 코드
let trim = 0
let cmd = ""
bluetooth.startUartService()
wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90)

bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    cmd = bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)).trim()
    if (cmd == "w") {
        wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90 + trim)
        wuKong.setAllMotor(80, 80)
    } else if (cmd == "a") {
        wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 62 + trim)
        wuKong.setAllMotor(70, 70)
    } else if (cmd == "d") {
        wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 118 + trim)
        wuKong.setAllMotor(70, 70)
    } else if (cmd == "s") {
        wuKong.setAllMotor(-70, -70)
    } else if (cmd == "1") { trim += 5 }  // 서보 미세 보정
    else if (cmd == "2") { trim -= 5 }
    else if (cmd == "x") { wuKong.stopAllMotor() }
})`
    },

    husky: {
      num: "3",
      name: "허스키렌즈 AI RC카",
      tagline: "AI 카메라로 선 따라가기 · 빨강 정지 · 노랑 감속",
      board: "Wukong 보드 + HuskyLens AI 비전 카메라 (I2C)",
      parts: [
        { key: "husky",   name: "허스키렌즈 (HuskyLens) AI 카메라", port: "I2C (SDA·SCL · 3.3V/5V · GND)", desc: "내장 AI 칩(Kendryte K210)으로 선 추적·색상 인식·얼굴 인식을 실시간 처리하고 좌표를 마이크로비트에 전송합니다." },
        { key: "mast",    name: "전방 카메라 거치대 (30° 하향 각도)", port: "레고 테크닉 마스트", desc: "바닥의 주행 선과 앞쪽 신호등 색상을 동시에 볼 수 있게 25~35° 아래로 기울여 고정합니다." },
        { key: "wukong",  name: "Wukong 보드 + 마이크로비트", port: "M1/M2 · S0 · I2C", desc: "허스키렌즈가 보낸 선의 X 좌표 오차로 서보 각도를 자동 계산하고, 튜닝값(V:17,20,0)을 앱에 보냅니다." },
        { key: "steer",   name: "자동 조향 서보 (S0) & DC 모터", port: "S0 · M1/M2", desc: "선이 왼쪽에 있으면 S0 좌조향, 빨간 신호를 보면 정지, 노란 신호를 보면 50% 감속합니다!" }
      ],
      steps: [
        { title: "1단계 · Wukong 레고 RC카 본체 준비", desc: "RC카의 DC 모터(M1/M2)와 조향 서보(S0)가 정상 주행하는지 먼저 확인합니다.", groups: ["chassis", "dcmotor", "steer", "wukong"] },
        { title: "2단계 · 전방 카메라 거치대(레고 빔) 설치", desc: "차체 앞부분에 레고 빔으로 카메라가 흔들리지 않는 지지대를 세웁니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "mast"] },
        { title: "3단계 · 허스키렌즈 AI 카메라 장착 & I2C 연결", desc: "허스키렌즈의 4핀 케이블(T/R/+/−)을 Wukong I2C 포트에 꽂고 프로토콜을 I2C로 설정합니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "mast", "husky"] },
        { title: "4단계 · AI 모델 학습 (선 추적 + 빨강·노랑 색상)", desc: "허스키렌즈 학습 버튼으로 바닥 검정선과 빨강(ID 1)/노랑(ID 2) 신호판을 학습시킵니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "mast", "husky", "signal"] },
        { title: "5단계 · BLE 컨트롤러 '허스키' 모드 실시간 튜닝!", desc: "앱의 1·2(속도±2), 4·5(꺾임±2°), 7·8(중앙보정±2°)로 주행하며 완벽한 자율주행을 맞춥니다!", groups: ["chassis", "dcmotor", "steer", "wukong", "mast", "husky", "signal", "track"] }
      ],
      actions: [
        { id: "green",  label: "🟢 초록 · 선 따라 주행", hint: "AI 선 중심 추적 · 정상 속도(V:17,20,0) 자동 조향!" },
        { id: "yellow", label: "🟡 노랑 신호 · 감속", hint: "노란색 감지 → 속도 50% 감속(V:9,20,0) 주의 주행!" },
        { id: "red",    label: "🔴 빨강 신호 · 정지", hint: "빨간색 감지 → 모터 즉시 정지(0%) · 정지선 대기!" },
        { id: "curve",  label: "〰️ 급커브 자동 조향", hint: "허스키렌즈 화살표 X 오차에 따라 서보 좌우 꺾임(±20°)" }
      ],
      blocks: [
        { cat: "basic", text: "시작하면 → 허스키렌즈 I2C 초기화 + 선 추적/색상 인식 모드 설정" },
        { cat: "var",   text: "변수 speed=17, turn=20, center=0 (BLE 1·2·4·5·7·8로 실시간 튜닝!)" },
        { cat: "logic", text: "만약 빨강 신호(ID 1) 인식 → 모든 모터 즉시 정지 (0%)" },
        { cat: "logic", text: "아니면 만약 노랑 신호(ID 2) 인식 → speed ÷ 2 로 감속 주행" },
        { cat: "logic", text: "아니면 선 X좌표 < 140 → 좌조향(90-turn) / > 180 → 우조향(90+turn)" }
      ],
      code: `// [허스키렌즈 AI RC카] 선 따라가기 + 빨강 정지 + 노랑 감속 + BLE V:튜닝 피드백
let spd = 17, ang = 20, diff = 0, runAI = true
huskylens.initI2c()
huskylens.initMode(protocolAlgorithm.ALGORITHM_LINE_TRACKING)

basic.forever(function () {
    if (!runAI) return
    huskylens.request()
    // 1) 색상 신호 우선 판단 (ID 1: 빨강 정지, ID 2: 노랑 감속)
    if (huskylens.isAppear(1, HUSKYLENSResultType_t.HUSKYLENSResultBlock)) {
        wuKong.stopAllMotor()                         // 🔴 빨강: 즉시 정지!
        return
    }
    let curSpd = huskylens.isAppear(2, HUSKYLENSResultType_t.HUSKYLENSResultBlock)
        ? Math.round(spd / 2) : spd                   // 🟡 노랑: 50% 감속!

    // 2) 선 추적 X좌표(0~320, 중앙 160)로 자동 조향
    let x = huskylens.readeArrow(1, Content2.xTarget)
    if (x < 140)      wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90 + diff - ang)
    else if (x > 180) wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90 + diff + ang)
    else              wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90 + diff)
    wuKong.setAllMotor(curSpd * 4, curSpd * 4)
    bluetooth.uartWriteLine("V:" + spd + "," + ang + "," + diff)
})`
    },

    ultra: {
      num: "+",
      name: "초음파·라인트레이서",
      tagline: "추가 활동: 선 따라 달리다 장애물 앞 멈춤",
      board: "Wukong 보드 + HC-SR04 초음파 + 바닥 IR 라인 센서 2구",
      parts: [
        { key: "sonar",  name: "HC-SR04 초음파 거리 센서 (전방)", port: "P1(TRIG) · P2(ECHO) · 3V/GND", desc: "전방 장애물까지 거리를 cm로 재어 5cm 이하이면 즉시 멈추고 컨트롤러 앱에 'D:4 / S:1'을 전송합니다!" },
        { key: "irline", name: "2채널 적외선(IR) 라인트레이서 센서", port: "P13(좌) · P14(우)", desc: "바닥에 적외선을 쏘아 흰 바닥(반사=0)과 검정선(흡수=1)을 구분해 선 위를 따라 달립니다." },
        { key: "wukong", name: "Wukong 보드 + 마이크로비트", port: "M1/M2 · S0 · BLE UART", desc: "BLE '3'번 키로 라인 추적 시작, '4'번 키로 초음파 자동 정지 기능을 켜고 끌 수 있습니다." },
        { key: "box",    name: "전방 장애물 감지 테스트 존 (5cm 기준)", port: "SONAR_STOP_CM = 5", desc: "아래 [작동 보기] 탭에서 장애물 거리를 5cm 이하로 가까이 당겨 자동 긴급 정지를 체험해 보세요!" }
      ],
      steps: [
        { title: "1단계 · 레고 RC카 기본 차체 준비", desc: "DC 모터 2개와 조향 서보(S0), Wukong 보드가 연결된 기본 RC카를 준비합니다.", groups: ["chassis", "dcmotor", "steer", "wukong"] },
        { title: "2단계 · 바닥 IR 라인트레이서 센서 2구 장착", desc: "앞범퍼 바로 아래, 바닥에서 5~10mm 띄워 좌/우 적외선 센서를 수평 장착합니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "irline"] },
        { title: "3단계 · 전방 HC-SR04 초음파 센서 부착", desc: "앞면 정중앙에 두 원통 눈이 정면을 보도록 초음파 센서를 고정하고 P1/P2에 연결합니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "irline", "sonar"] },
        { title: "4단계 · 검정 트랙 라인 & 장애물 세팅", desc: "흰 바닥에 검정 전기테이프로 트랙을 만들고, 트랙 위에 장애물 상자를 놓습니다.", groups: ["chassis", "dcmotor", "steer", "wukong", "irline", "sonar", "track", "box"] },
        { title: "5단계 · BLE '3'(라인)·'4'(초음파 정지) 연동!", desc: "컨트롤러 v13 화면 상단에 실시간 거리 막대(D:xx cm)가 뜨며 5cm 앞에서 정확히 멈춥니다!", groups: ["chassis", "dcmotor", "steer", "wukong", "irline", "sonar", "track", "box"] }
      ],
      actions: [
        { id: "trace", label: "〰️ 라인 추적 주행 (3)", hint: "좌/우 IR 센서로 검정선 따라 자동 주행 (장애물 5cm 이하 시 자동 정지!)" },
        { id: "stop",  label: "⏹️ 주행 정지 (X)", hint: "라인 추적 종료 및 모터 정지" }
      ],
      blocks: [
        { cat: "basic", text: "무한 반복 → dist = 초음파 거리(P1/P2, cm) 측정 후 BLE 'D:' + dist 전송" },
        { cat: "logic", text: "만약 초음파정지=ON 그리고 dist > 0 그리고 dist ≤ 5 → 즉시 정지! ('S:1')" },
        { cat: "logic", text: "아니면 좌/우 IR 센서 읽기 (좌=검정 → 좌회전 / 우=검정 → 우회전)" },
        { cat: "logic", text: "둘 다 검정 또는 둘 다 흰색 → 직진(S0=90°, M1/M2=65%)" }
      ],
      code: `// [초음파·라인트레이서] 선 따라 달리다 5cm 장애물 앞 자동 정지 + BLE D:/S: 피드백
let autoStop = true, lineMode = true
basic.forever(function () {
    let dist = sonar.ping(DigitalPin.P1, DigitalPin.P2, PingUnit.Centimeters)
    bluetooth.uartWriteLine("D:" + dist)                 // 앱 상단 거리 막대 표시!
    bluetooth.uartWriteLine("S:" + (autoStop ? 1 : 0))

    if (autoStop && dist > 0 && dist <= 5) {
        wuKong.stopAllMotor()                            // 🚨 5cm 이하 긴급 정지!
        basic.showIcon(IconNames.No)
        return
    }
    if (lineMode) {
        let L = pins.digitalReadPin(DigitalPin.P13)      // 1=검정선 감지
        let R = pins.digitalReadPin(DigitalPin.P14)
        if (L == 1 && R == 0)      wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 65)
        else if (L == 0 && R == 1) wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 115)
        else                       wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, 90)
        wuKong.setAllMotor(60, 60)
    }
    basic.pause(60)
})`
    }
  };

  /* ==================== 2. Three.js Scene & Procedural 3D Robot Builders ==================== */
  let scene, camera, renderer, rootGroup;
  let currentRobotKey = "dog";
  let currentTab = "parts"; // parts | assemble | run | code
  let currentStep = 5;
  let currentAction = "trot";
  let selectedPartKey = null;
  let ultraObstacleDist = 22; // cm (for ultra robot)
  let animTime = 0;

  // Orbit drag state
  let isDrag = false, prevX = 0, prevY = 0;
  let camYaw = 0.65, camPitch = 0.42, camDist = 6.2;

  // Dynamic rig references for live animations
  let rig = {};
  let partMeshes = {}; // partKey -> Array<THREE.Mesh>

  function makeMat(hex, rough, metal) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: rough !== undefined ? rough : 0.45,
      metalness: metal !== undefined ? metal : 0.1
    });
  }

  function tagMesh(mesh, key, groupName) {
    mesh.userData.partKey = key;
    mesh.userData.asmGroup = groupName || key;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (!partMeshes[key]) partMeshes[key] = [];
    partMeshes[key].push(mesh);
    return mesh;
  }

  function addBox(parent, w, h, d, color, x, y, z, key, groupName, rough, metal) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), makeMat(color, rough, metal));
    m.position.set(x, y, z);
    tagMesh(m, key, groupName);
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, color, x, y, z, rx, ry, rz, key, groupName, rough, metal) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 22), makeMat(color, rough, metal));
    m.position.set(x, y, z);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    tagMesh(m, key, groupName);
    parent.add(m);
    return m;
  }

  /* ---- Build micro:bit v2 miniature (reusable on all 4 robots!) ---- */
  function buildMicrobit(parent, x, y, z, rotX, key, groupName) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.x = rotX || 0;
    addBox(g, 0.95, 0.72, 0.08, 0x18181b, 0, 0, 0, key, groupName, 0.5, 0.1);
    // Gold edge pins strip
    addBox(g, 0.92, 0.14, 0.09, 0xeab308, 0, -0.29, 0, key, groupName, 0.3, 0.7);
    // 5x5 LED glowing red grid
    const ledMat = makeMat(0xff3b30, 0.2, 0.0);
    ledMat.emissive = new THREE.Color(0xff2222);
    ledMat.emissiveIntensity = 0.75;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if ((r + c) % 2 === 0 || r === 2) {
          const d = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.03), ledMat);
          d.position.set((c - 2) * 0.11, (2 - r) * 0.09 + 0.05, 0.045);
          tagMesh(d, key, groupName);
          g.add(d);
        }
      }
    }
    parent.add(g);
    return g;
  }

  /* ---- Build Robot 1: 8-DOF Quadruped Robot Dog ---- */
  function buildDog() {
    const body = new THREE.Group();
    body.position.y = 1.35;
    rootGroup.add(body);
    rig.body = body;

    // 1. LEGO Technic 5x7 Frames (3 layers/beams)
    addBox(body, 1.55, 0.16, 2.3, 0x94a3b8, 0, 0, 0, "frame", "frame", 0.45, 0.15);
    addBox(body, 1.65, 0.12, 0.22, 0x64748b, 0, 0.02, 0.95, "frame", "frame");
    addBox(body, 1.65, 0.12, 0.22, 0x64748b, 0, 0.02, -0.95, "frame", "frame");

    // 2. Blue 3.7V LiPo Battery underneath
    addBox(body, 0.95, 0.24, 1.35, 0x0284c7, 0, -0.2, 0, "lipo", "lipo", 0.35, 0.15);

    // 3. Kitronik 16 Servo Board + micro:bit v2 on top
    addBox(body, 1.3, 0.14, 1.55, 0x1e293b, 0, 0.16, 0, "board", "board", 0.4, 0.2);
    addBox(body, 1.2, 0.08, 0.2, 0xfacc15, 0, 0.24, 0.58, "board", "board", 0.35, 0.5);
    addBox(body, 1.2, 0.08, 0.2, 0xfacc15, 0, 0.24, -0.58, "board", "board", 0.35, 0.5);
    buildMicrobit(body, 0, 0.58, -0.1, 0, "board", "board");

    // 4. Four 2-DOF Legs (Hip MG90 + 3L beam + Knee MG90 + 7L beam + foot)
    rig.legs = [];
    const corners = [
      { name: "FL", x: -0.92, z:  0.85, side: -1 },
      { name: "FR", x:  0.92, z:  0.85, side:  1 },
      { name: "BL", x: -0.92, z: -0.85, side: -1 },
      { name: "BR", x:  0.92, z: -0.85, side:  1 }
    ];

    corners.forEach((c) => {
      // 3D printed servo bracket + Hip MG90 (blue housing + metal top)
      addBox(body, 0.34, 0.28, 0.42, 0xf59e0b, c.x * 0.85, -0.02, c.z, "hip", "hip", 0.4, 0.1);
      addBox(body, 0.28, 0.32, 0.36, 0x2563eb, c.x, -0.02, c.z, "hip", "hip", 0.35, 0.2);

      const hipPivot = new THREE.Group();
      hipPivot.position.set(c.x + c.side * 0.18, -0.02, c.z);
      body.add(hipPivot);

      // 3L upper leg beam (yellow 3D print)
      addBox(hipPivot, 0.16, 0.68, 0.2, 0xfacc15, 0, -0.32, 0, "knee", "knee", 0.4, 0.1);
      // Knee MG90 Servo
      addBox(hipPivot, 0.26, 0.3, 0.34, 0x2563eb, c.side * 0.06, -0.66, 0, "knee", "knee", 0.35, 0.2);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(c.side * 0.16, -0.66, 0);
      hipPivot.add(kneePivot);

      // 7L lower leg beam + black rubber foot
      addBox(kneePivot, 0.15, 0.84, 0.18, 0x38bdf8, 0, -0.4, 0, "knee", "foot", 0.4, 0.1);
      addCyl(kneePivot, 0.15, 0.15, 0.14, 0x18181b, 0, -0.82, 0, 0, 0, Math.PI / 2, "knee", "foot", 0.7, 0.05);

      rig.legs.push({ name: c.name, side: c.side, hipPivot, kneePivot });
    });
  }

  /* ---- Build Shared Wukong LEGO RC Car Base (used by RC, HuskyLens, Ultra!) ---- */
  function buildCarBase(variant) {
    const car = new THREE.Group();
    car.position.y = 0.56;
    rootGroup.add(car);
    rig.car = car;

    // 1. LEGO Technic Chassis
    addBox(car, 1.7, 0.18, 2.75, 0x94a3b8, 0, 0, 0, "chassis", "chassis", 0.45, 0.15);
    addBox(car, 1.95, 0.12, 0.22, 0xeab308, 0, 0.02, 1.32, "chassis", "chassis");
    addBox(car, 1.95, 0.12, 0.22, 0x334155, 0, 0.02, -1.32, "chassis", "chassis");

    // 2. Rear DC Motors (M1/M2) + Spur Gears + Rear Tires
    addBox(car, 0.45, 0.42, 0.65, 0xdc2626, -0.58, 0.14, -0.78, "dcmotor", "dcmotor", 0.4, 0.2);
    addBox(car, 0.45, 0.42, 0.65, 0xdc2626,  0.58, 0.14, -0.78, "dcmotor", "dcmotor", 0.4, 0.2);
    // Yellow spur gears
    addCyl(car, 0.34, 0.34, 0.1, 0xfacc15, -0.92, 0.1, -0.82, 0, 0, Math.PI / 2, "dcmotor", "dcmotor", 0.35, 0.2);
    addCyl(car, 0.34, 0.34, 0.1, 0xfacc15,  0.92, 0.1, -0.82, 0, 0, Math.PI / 2, "dcmotor", "dcmotor", 0.35, 0.2);

    rig.rearWheels = [];
    [-1.16, 1.16].forEach((wx) => {
      const wg = new THREE.Group();
      wg.position.set(wx, -0.02, -0.82);
      addCyl(wg, 0.54, 0.54, 0.34, 0x18181b, 0, 0, 0, 0, 0, Math.PI / 2, "dcmotor", "dcmotor", 0.85, 0.05);
      addCyl(wg, 0.28, 0.28, 0.36, 0xfacc15, 0, 0, 0, 0, 0, Math.PI / 2, "dcmotor", "dcmotor", 0.35, 0.3);
      addBox(wg, 0.38, 0.08, 0.42, 0x1e293b, 0, 0, 0, "dcmotor", "dcmotor");
      car.add(wg);
      rig.rearWheels.push(wg);
    });

    // 3. Front Steering Servo (S0) + Rack & Pinion + Front Steerable Wheels
    addBox(car, 0.44, 0.36, 0.34, 0x2563eb, 0, 0.22, 0.88, "steer", "steer", 0.35, 0.2);
    addBox(car, 1.85, 0.1, 0.12, 0x475569, 0, -0.02, 0.88, "steer", "steer");
    rig.frontSteer = [];
    rig.frontWheels = [];
    [-1.08, 1.08].forEach((wx) => {
      const pivot = new THREE.Group();
      pivot.position.set(wx, -0.06, 0.88);
      car.add(pivot);
      rig.frontSteer.push(pivot);

      const wg = new THREE.Group();
      addCyl(wg, 0.46, 0.46, 0.28, 0x18181b, 0, 0, 0, 0, 0, Math.PI / 2, "steer", "steer", 0.85, 0.05);
      addCyl(wg, 0.24, 0.24, 0.3, 0xe2e8f0, 0, 0, 0, 0, 0, Math.PI / 2, "steer", "steer", 0.3, 0.4);
      addBox(wg, 0.32, 0.07, 0.34, 0x334155, 0, 0, 0, "steer", "steer");
      pivot.add(wg);
      rig.frontWheels.push(wg);
    });

    // 4. Yellow Wukong Expansion Board + micro:bit v2 + 4 NeoPixel LEDs
    addBox(car, 1.38, 0.32, 1.25, 0xf6c400, 0, 0.28, -0.05, "wukong", "wukong", 0.32, 0.15);
    buildMicrobit(car, 0, 0.78, -0.1, 0, "wukong", "wukong");

    rig.neoLeds = [];
    [[-0.55, 0.42], [0.55, 0.42], [-0.55, -0.52], [0.55, -0.52]].forEach(([lx, lz]) => {
      const mat = makeMat(0x22c55e, 0.2, 0.0);
      mat.emissive = new THREE.Color(0x22c55e);
      mat.emissiveIntensity = 0.8;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), mat);
      bulb.position.set(lx, 0.12, lz);
      tagMesh(bulb, "neopix", "neopix");
      car.add(bulb);
      rig.neoLeds.push(bulb);
    });

    if (variant === "rc") {
      // Rear LEGO wing spoiler
      addBox(car, 1.65, 0.08, 0.28, 0xef4444, 0, 0.72, -1.25, "chassis", "spoiler");
      addBox(car, 0.1, 0.52, 0.16, 0x334155, -0.55, 0.42, -1.22, "chassis", "spoiler");
      addBox(car, 0.1, 0.52, 0.16, 0x334155,  0.55, 0.42, -1.22, "chassis", "spoiler");
    }

    if (variant === "husky") {
      // Front Mast + HuskyLens AI Camera
      addBox(car, 0.16, 0.95, 0.16, 0x64748b, -0.45, 0.55, 1.15, "mast", "mast");
      addBox(car, 0.16, 0.95, 0.16, 0x64748b,  0.45, 0.55, 1.15, "mast", "mast");
      const hGroup = new THREE.Group();
      hGroup.position.set(0, 1.08, 1.24);
      hGroup.rotation.x = 0.28;
      addBox(hGroup, 1.08, 0.72, 0.22, 0x111827, 0, 0, 0, "husky", "husky", 0.35, 0.2);
      // Front AI lens + cyan screen back
      addCyl(hGroup, 0.22, 0.22, 0.16, 0x0f172a, 0, 0, 0.15, Math.PI / 2, 0, 0, "husky", "husky", 0.2, 0.7);
      addCyl(hGroup, 0.13, 0.13, 0.18, 0x38bdf8, 0, 0, 0.16, Math.PI / 2, 0, 0, "husky", "husky", 0.1, 0.5);
      addBox(hGroup, 0.88, 0.54, 0.04, 0x0ea5e9, 0, 0, -0.11, "husky", "husky");
      car.add(hGroup);

      // Virtual Track Line & Traffic Light post ahead
      addBox(rootGroup, 0.22, 0.02, 7.5, 0x0f172a, 0, 0.02, 1.2, "husky", "track");
      const sigPost = new THREE.Group();
      sigPost.position.set(1.55, 0, 2.75);
      addCyl(sigPost, 0.06, 0.06, 1.9, 0x475569, 0, 0.95, 0, 0, 0, 0, "husky", "signal");
      addBox(sigPost, 0.42, 0.95, 0.28, 0x1e293b, 0, 1.75, 0, "husky", "signal");
      const makeSigBulb = (yOff, hex) => {
        const m = makeMat(hex, 0.2, 0.0);
        m.emissive = new THREE.Color(hex);
        m.emissiveIntensity = 0.15;
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), m);
        s.position.set(0, yOff, -0.14);
        tagMesh(s, "husky", "signal");
        sigPost.add(s);
        return s;
      };
      rig.sigRed = makeSigBulb(2.02, 0xef4444);
      rig.sigYel = makeSigBulb(1.75, 0xfacc15);
      rig.sigGrn = makeSigBulb(1.48, 0x22c55e);
      rootGroup.add(sigPost);
    }

    if (variant === "ultra") {
      // Bottom 2-CH IR Line Sensor
      addBox(car, 0.85, 0.1, 0.32, 0x1e3a8a, 0, -0.22, 1.28, "irline", "irline");
      addCyl(car, 0.07, 0.07, 0.12, 0x0f172a, -0.24, -0.28, 1.32, 0, 0, 0, "irline", "irline");
      addCyl(car, 0.07, 0.07, 0.12, 0x0f172a,  0.24, -0.28, 1.32, 0, 0, 0, "irline", "irline");

      // Front HC-SR04 Ultrasonic Sensor (blue PCB + twin silver transducers!)
      addBox(car, 0.96, 0.44, 0.1, 0x1d4ed8, 0, 0.34, 1.44, "sonar", "sonar", 0.35, 0.2);
      addCyl(car, 0.18, 0.18, 0.24, 0xe2e8f0, -0.24, 0.34, 1.54, Math.PI / 2, 0, 0, "sonar", "sonar", 0.25, 0.85);
      addCyl(car, 0.18, 0.18, 0.24, 0xe2e8f0,  0.24, 0.34, 1.54, Math.PI / 2, 0, 0, "sonar", "sonar", 0.25, 0.85);

      // Curved black floor line + movable red obstacle box
      addBox(rootGroup, 0.22, 0.02, 7.5, 0x0f172a, 0, 0.02, 1.2, "irline", "track");
      const obs = addBox(rootGroup, 0.95, 0.95, 0.55, 0xef4444, 0, 0.48, 2.9, "box", "box", 0.45, 0.1);
      rig.obstacle = obs;
    }
  }

  function rebuildScene() {
    while (rootGroup.children.length) rootGroup.remove(rootGroup.children[0]);
    rig = {};
    partMeshes = {};
    selectedPartKey = null;

    if (currentRobotKey === "dog") buildDog();
    else buildCarBase(currentRobotKey);

    applyAssemblyVisibility();
  }

  function applyAssemblyVisibility() {
    const r = ROBOTS[currentRobotKey];
    const activeGroups =
      currentTab === "assemble"
        ? r.steps[Math.min(currentStep, r.steps.length) - 1].groups
        : null;

    rootGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.userData.asmGroup) return;
      obj.visible = !activeGroups || activeGroups.includes(obj.userData.asmGroup);
    });
  }

  function highlightPart(key) {
    selectedPartKey = key;
    rootGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.material || !obj.material.emissive) return;
      if (obj.userData.partKey === "neopix") return;
      const isMatch = key && obj.userData.partKey === key;
      obj.material.emissive.setHex(isMatch ? 0xfacc15 : 0x000000);
      obj.material.emissiveIntensity = isMatch ? 0.55 : 0.0;
    });
  }

  /* ==================== 3. Live 3D Animation Loop ==================== */
  function animate3D() {
    requestAnimationFrame(animate3D);
    animTime += 0.025;

    // Camera orbit
    camera.position.set(
      Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      Math.sin(camPitch) * camDist + 1.0,
      Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.lookAt(0, 0.85, 0.25);

    const activeRun = currentTab === "run";

    // Robot 1: 8-DOF Dog Gait
    if (currentRobotKey === "dog" && rig.legs) {
      let speed = 0, hipAmp = 0, kneeAmp = 0, bodyY = 1.35;
      if (activeRun) {
        if (currentAction === "trot")  { speed = 4.2; hipAmp = 0.42; kneeAmp = 0.45; }
        if (currentAction === "fast")  { speed = 7.8; hipAmp = 0.48; kneeAmp = 0.5; }
        if (currentAction === "climb") { speed = 3.2; hipAmp = 0.38; kneeAmp = 0.85; bodyY = 1.48; }
        if (currentAction === "crawl") { speed = 3.5; hipAmp = 0.32; kneeAmp = 0.35; bodyY = 1.05; }
      }
      if (rig.body) rig.body.position.y = bodyY + (speed > 0 ? Math.abs(Math.sin(animTime * speed)) * 0.08 : 0);
      rig.legs.forEach((l) => {
        const phase = (l.name === "FL" || l.name === "BR") ? 0 : Math.PI;
        if (speed === 0) {
          l.hipPivot.rotation.x = 0;
          l.kneePivot.rotation.x = 0;
        } else {
          const s = Math.sin(animTime * speed + phase);
          const c = Math.max(0, Math.cos(animTime * speed + phase));
          l.hipPivot.rotation.x = s * hipAmp;
          l.kneePivot.rotation.x = -c * kneeAmp;
        }
      });
    }

    // Robots 2, 3, 4: Car Chassis Motion
    if (currentRobotKey !== "dog" && rig.rearWheels) {
      let wheelSpd = 0;
      let steerAngle = 0;
      let neoHex = 0x22c55e;

      if (activeRun) {
        if (currentRobotKey === "rc") {
          if (currentAction === "forward") { wheelSpd = 0.14; steerAngle = 0; neoHex = 0x22c55e; }
          else if (currentAction === "left") { wheelSpd = 0.11; steerAngle = 0.45; neoHex = 0xfacc15; }
          else if (currentAction === "right") { wheelSpd = 0.11; steerAngle = -0.45; neoHex = 0xfacc15; }
          else if (currentAction === "back") { wheelSpd = -0.11; steerAngle = 0; neoHex = 0x38bdf8; }
          else { wheelSpd = 0; steerAngle = 0; neoHex = 0xef4444; }
        } else if (currentRobotKey === "husky") {
          if (currentAction === "green") { wheelSpd = 0.14; steerAngle = Math.sin(animTime * 2) * 0.12; neoHex = 0x22c55e; }
          else if (currentAction === "yellow") { wheelSpd = 0.06; steerAngle = 0; neoHex = 0xfacc15; }
          else if (currentAction === "red") { wheelSpd = 0; steerAngle = 0; neoHex = 0xef4444; }
          else if (currentAction === "curve") { wheelSpd = 0.11; steerAngle = Math.sin(animTime * 3.2) * 0.48; neoHex = 0x38bdf8; }
          if (rig.sigRed) rig.sigRed.material.emissiveIntensity = currentAction === "red" ? 1.0 : 0.12;
          if (rig.sigYel) rig.sigYel.material.emissiveIntensity = currentAction === "yellow" ? 1.0 : 0.12;
          if (rig.sigGrn) rig.sigGrn.material.emissiveIntensity = (currentAction === "green" || currentAction === "curve") ? 1.0 : 0.12;
        } else if (currentRobotKey === "ultra") {
          const stopped = ultraObstacleDist <= 5 || currentAction === "stop";
          wheelSpd = stopped ? 0 : 0.11;
          steerAngle = stopped ? 0 : Math.sin(animTime * 2.4) * 0.25;
          neoHex = stopped ? 0xef4444 : 0x22c55e;
          if (rig.obstacle) rig.obstacle.position.z = 1.72 + (ultraObstacleDist / 35) * 2.3;
        }
      }

      rig.rearWheels.forEach((w) => { w.rotation.x += wheelSpd; });
      rig.frontWheels.forEach((w) => { w.rotation.x += wheelSpd; });
      rig.frontSteer.forEach((p) => { p.rotation.y += (steerAngle - p.rotation.y) * 0.18; });
      if (rig.neoLeds) {
        rig.neoLeds.forEach((b) => {
          b.material.color.setHex(neoHex);
          b.material.emissive.setHex(neoHex);
        });
      }
    }

    renderer.render(scene, camera);
  }

  /* ==================== 4. UI Panel Renderer ==================== */
  function renderSidePanel() {
    const panel = document.getElementById("pai-side-panel");
    const r = ROBOTS[currentRobotKey];
    if (!panel || !r) return;

    if (currentTab === "parts") {
      const sel = r.parts.find((p) => p.key === selectedPartKey) || r.parts[0];
      highlightPart(sel.key);
      panel.innerHTML = `
        <div class="pai-panel-kicker">🔍 3D 모델 또는 아래 부품을 클릭해 위치를 확인하세요</div>
        <div class="pai-parts-list">
          ${r.parts.map((p) => `
            <button type="button" class="pai-part-btn${p.key === sel.key ? " active" : ""}" data-pick-part="${p.key}">
              <strong>${p.name}</strong>
              <span>${p.port}</span>
            </button>
          `).join("")}
        </div>
        <div class="pai-part-info">
          <div style="font-size:12px;font-weight:800;color:#b45309;margin-bottom:4px;">📌 ${sel.port}</div>
          <div style="font-size:15px;font-weight:800;margin-bottom:5px;">${sel.name}</div>
          <p style="margin:0;font-size:13px;line-height:1.6;">${sel.desc}</p>
        </div>
      `;
      panel.querySelectorAll("[data-pick-part]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedPartKey = btn.getAttribute("data-pick-part");
          renderSidePanel();
        });
      });
    } else if (currentTab === "assemble") {
      highlightPart(null);
      const st = r.steps[Math.min(currentStep, r.steps.length) - 1];
      applyAssemblyVisibility();
      panel.innerHTML = `
        <div class="pai-panel-kicker">🧱 단계별 3D 조립 가이드 (${currentStep} / ${r.steps.length} 단계)</div>
        <div class="pai-step-pills">
          ${r.steps.map((_, idx) => `<button type="button" class="pai-step-pill${idx + 1 === currentStep ? " active" : ""}" data-asm-step="${idx + 1}">${idx + 1}단계</button>`).join("")}
        </div>
        <div class="pai-part-info" style="margin-top:12px;">
          <div style="font-size:15.5px;font-weight:800;margin-bottom:6px;">${st.title}</div>
          <p style="margin:0;font-size:13.5px;line-height:1.65;">${st.desc}</p>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:12px;gap:8px;">
          <button type="button" class="btn-secondary" id="pai-asm-prev" ${currentStep <= 1 ? "disabled" : ""}>← 이전 단계</button>
          <button type="button" class="btn-primary" id="pai-asm-next" ${currentStep >= r.steps.length ? "disabled" : ""}>다음 단계 →</button>
        </div>
      `;
      panel.querySelectorAll("[data-asm-step]").forEach((b) => {
        b.addEventListener("click", () => { currentStep = Number(b.getAttribute("data-asm-step")); renderSidePanel(); });
      });
      const prev = document.getElementById("pai-asm-prev");
      const next = document.getElementById("pai-asm-next");
      if (prev) prev.addEventListener("click", () => { if (currentStep > 1) { currentStep--; renderSidePanel(); } });
      if (next) next.addEventListener("click", () => { if (currentStep < r.steps.length) { currentStep++; renderSidePanel(); } });
    } else if (currentTab === "run") {
      highlightPart(null);
      applyAssemblyVisibility();
      const actObj = r.actions.find((a) => a.id === currentAction) || r.actions[0];
      currentAction = actObj.id;

      const ultraExtra = currentRobotKey === "ultra" ? `
        <div style="margin-top:12px;padding:12px;border-radius:10px;background:var(--surface-alt);border:1.5px solid var(--border);">
          <label style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-bottom:6px;">
            <span>🚧 앞 장애물 거리 슬라이더:</span>
            <span id="pai-ultra-cm" style="color:${ultraObstacleDist <= 5 ? "#dc2626" : "#059669"};">D:${ultraObstacleDist}cm (${ultraObstacleDist <= 5 ? "🚨 자동 정지!" : "주행 중"})</span>
          </label>
          <input id="pai-ultra-slider" type="range" min="2" max="35" value="${ultraObstacleDist}" style="width:100%;" />
        </div>
      ` : "";

      panel.innerHTML = `
        <div class="pai-panel-kicker">🕹️ 버튼을 눌러 3D 로봇을 직접 움직여 보세요!</div>
        <div class="pai-action-grid">
          ${r.actions.map((a) => `<button type="button" class="pai-act-btn${a.id === currentAction ? " active" : ""}" data-run-act="${a.id}">${a.label}</button>`).join("")}
        </div>
        ${ultraExtra}
        <div class="pai-part-info" style="margin-top:12px;">
          <strong>⚙️ 현재 동작 원리</strong>
          <p style="margin:4px 0 0;font-size:13px;line-height:1.6;">${actObj.hint}</p>
        </div>
        <div style="margin-top:12px;">
          <a class="btn-primary" href="https://shinukhang.github.io/microbit-controller/" target="_blank" rel="noopener noreferrer" style="width:100%;justify-content:center;">🎮 실물 로봇은 웹블루투스 컨트롤러 v13로 조종 ↗</a>
        </div>
      `;
      panel.querySelectorAll("[data-run-act]").forEach((b) => {
        b.addEventListener("click", () => { currentAction = b.getAttribute("data-run-act"); renderSidePanel(); });
      });
      const uSlider = document.getElementById("pai-ultra-slider");
      const uLabel = document.getElementById("pai-ultra-cm");
      if (uSlider && uLabel) {
        uSlider.addEventListener("input", () => {
          ultraObstacleDist = Number(uSlider.value);
          uLabel.style.color = ultraObstacleDist <= 5 ? "#dc2626" : "#059669";
          uLabel.textContent = `D:${ultraObstacleDist}cm (${ultraObstacleDist <= 5 ? "🚨 자동 정지!" : "주행 중"})`;
        });
      }
    } else if (currentTab === "code") {
      highlightPart(null);
      applyAssemblyVisibility();
      panel.innerHTML = `
        <div class="pai-panel-kicker">💻 MakeCode 핵심 블록 흐름 &amp; 코드 (${r.name})</div>
        <div class="pai-block-stack">
          ${r.blocks.map((b) => `<div class="pai-blk cat-${b.cat}">${b.text}</div>`).join("")}
        </div>
        <div class="mini-code-head" style="margin-top:10px;">
          <span>MakeCode JavaScript · ${r.name}</span>
          <button type="button" class="copy-code-btn" id="pai-copy-code">📋 복사</button>
        </div>
        <pre class="pai-code-pre"><code id="pai-code-src">${r.code.replace(/</g, "&lt;")}</code></pre>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn-secondary" href="https://makecode.microbit.org/?lang=ko" target="_blank" rel="noopener noreferrer" style="font-size:12px;padding:6px 12px;">🧩 MakeCode 새 프로젝트 ↗</a>
          <a class="btn-secondary" href="https://shinukhang.github.io/microbit-controller/" target="_blank" rel="noopener noreferrer" style="font-size:12px;padding:6px 12px;">🎮 BLE 컨트롤러 v13 ↗</a>
        </div>
      `;
      const cp = document.getElementById("pai-copy-code");
      if (cp) {
        cp.addEventListener("click", () => {
          navigator.clipboard.writeText(r.code).then(() => {
            cp.textContent = "✓ 복사됨!";
            setTimeout(() => (cp.textContent = "📋 복사"), 1500);
          });
        });
      }
    }
  }

  /* ==================== 5. Bootstrap Three.js Viewport & Events ==================== */
  function initPhysicalAI3D() {
    const canvasWrap = document.getElementById("pai-3d-canvas");
    if (!canvasWrap || typeof THREE === "undefined") return;

    const w = canvasWrap.clientWidth || 540;
    const h = 390;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    canvasWrap.innerHTML = "";
    canvasWrap.appendChild(renderer.domElement);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const dir = new THREE.DirectionalLight(0xffffff, 0.95);
    dir.position.set(5, 9, 6);
    dir.castShadow = true;
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0xbae6fd, 0.45);
    fill.position.set(-6, 4, -5);
    scene.add(fill);

    // Floor Grid
    const grid = new THREE.GridHelper(12, 24, 0xcbd5e1, 0xe2e8f0);
    scene.add(grid);

    rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Pointer Drag Orbit + Click Raycasting for '부품 찾기'
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0, downY = 0;

    renderer.domElement.addEventListener("pointerdown", (e) => {
      isDrag = true;
      prevX = downX = e.clientX;
      prevY = downY = e.clientY;
    });
    window.addEventListener("pointerup", (e) => {
      if (isDrag && Math.hypot(e.clientX - downX, e.clientY - downY) < 6 && currentTab === "parts") {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(rootGroup.children, true);
        if (hits.length && hits[0].object.userData.partKey) {
          selectedPartKey = hits[0].object.userData.partKey;
          renderSidePanel();
        }
      }
      isDrag = false;
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDrag) return;
      camYaw -= (e.clientX - prevX) * 0.01;
      camPitch = Math.max(0.12, Math.min(1.25, camPitch + (e.clientY - prevY) * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    });
    renderer.domElement.addEventListener("wheel", (e) => {
      e.preventDefault();
      camDist = Math.max(3.6, Math.min(10.5, camDist + e.deltaY * 0.004));
    }, { passive: false });

    // Resize observer
    window.addEventListener("resize", () => {
      const nw = canvasWrap.clientWidth || 540;
      camera.aspect = nw / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, h);
    });

    // Robot card selectors
    document.querySelectorAll("[data-pai-robot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentRobotKey = btn.getAttribute("data-pai-robot");
        currentStep = 1;
        currentAction = ROBOTS[currentRobotKey].actions[0].id;
        document.querySelectorAll("[data-pai-robot]").forEach((b) => b.classList.toggle("active", b === btn));
        rebuildScene();
        renderSidePanel();
      });
    });

    // Mode tabs (부품 찾기 / 조립하기 / 작동 보기 / 코딩)
    document.querySelectorAll("[data-pai-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentTab = btn.getAttribute("data-pai-tab");
        if (currentTab === "assemble") currentStep = 1;
        document.querySelectorAll("[data-pai-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        renderSidePanel();
      });
    });

    // Camera reset button
    const resetCamBtn = document.getElementById("pai-reset-cam");
    if (resetCamBtn) {
      resetCamBtn.addEventListener("click", () => { camYaw = 0.65; camPitch = 0.42; camDist = 6.2; });
    }

    rebuildScene();
    renderSidePanel();
    animate3D();
  }

  document.addEventListener("DOMContentLoaded", initPhysicalAI3D);
})();
