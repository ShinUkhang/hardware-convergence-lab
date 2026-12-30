#!/usr/bin/env python3
"""
천재 정보 교과서(p.30~31) 선택 협력 실습 — 라즈베리 파이 4 확장판
[보행 신호등 변경 시기를 스마트폰 웹/스피커로 알리기 (시각장애인 배려 IoT)]

교과서 원안:
- 초록불 20초 → 빨간불 20초 반복
- 초록불이 시작되고 10초 뒤(= 빨간불 바뀌기 10초 전)부터 10, 9, ..., 1 카운트다운 전송
- 10~6초: 낮은 '미(E4, 330Hz)'음 0.5초 / 5~1초: 높은 '솔(G4, 392Hz)'음 0.5초

라즈베리 파이 4 확장:
- RGB LED(또는 빨강/초록 LED)로 실제 보행 신호등 표현
- OLED 전광판에 신호 상태 및 10→1 대형 카운트다운 출력
- 내장 Wi-Fi 웹페이지(포트 8081)로 학생 스마트폰이 실시간 남은 시간과 경고 상태를 수신!

[핀 연결표 (보유 부품 기준)]
- RGB LED 모듈 (10_RGB LED): R → GPIO 17 (Pin 11), G → GPIO 27 (Pin 13), B → GPIO 22 (Pin 15), GND → Pin 9
- 패시브 부저(선택): SIGNAL → GPIO 18 (Pin 12), GND → Pin 14
- 0.96" I2C OLED: SDA(GPIO 2, Pin 3), SCL(GPIO 3, Pin 5), 3.3V(Pin 1), GND(Pin 9)
"""

import json
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from gpiozero import LED

# ===== 1. 하드웨어 설정 =====
red_led = LED(17)
green_led = LED(27)

# 현재 신호 상태를 스마트폰 API와 공유
state = {"signal": "GREEN", "countdown": None, "tone": "NONE"}

# 선택: OLED 초기화
oled_device = None
try:
    from luma.core.interface.serial import i2c
    from luma.core.render import canvas
    from luma.oled.device import ssd1306
    oled_device = ssd1306(i2c(port=1, address=0x3C))
except Exception:
    pass


def update_oled() -> None:
    if oled_device is None:
        return
    with canvas(oled_device) as draw:
        draw.rectangle((0, 0, 127, 63), outline="white")
        draw.text((8, 6), "CROSSWALK IOT", fill="white")
        draw.line((0, 19, 127, 19), fill="white")
        draw.text((10, 25), f"SIGNAL: {state['signal']}", fill="white")
        if state["countdown"] is not None:
            draw.text((10, 43), f"LEFT: {state['countdown']:2d}s [{state['tone']}]", fill="white")
        else:
            draw.text((10, 43), "WAIT / SAFE WALK", fill="white")


# ===== 2. 스마트폰 수신용 웹 서버 (포트 8081) =====
class CrosswalkHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/status":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(state).encode("utf-8"))
            return

        html = """<!doctype html><html lang='ko'><head><meta charset='utf-8'>
        <title>보행자 스마트폰 알림기</title>
        <style>body{font-family:sans-serif;text-align:center;padding:30px}
        #box{font-size:48px;font-weight:900;padding:24px;border-radius:16px;margin:20px auto;max-width:360px}</style>
        </head><body><h2>🚶 보행 신호등 스마트폰 알림 수신기</h2>
        <div id='box'>연결 중...</div><p id='note'></p>
        <script>
        const ctx = new (window.AudioContext||window.webkitAudioContext)();
        function beep(freq){try{const o=ctx.createOscillator();o.frequency.value=freq;
        o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.35);}catch(e){}}
        let last=null;
        setInterval(async()=>{
          const d = await (await fetch('/status')).json();
          const b = document.getElementById('box');
          b.style.background = d.signal==='GREEN' ? '#dcfce7' : '#fee2e2';
          b.textContent = d.countdown ? d.countdown + ' 초 남음' : d.signal;
          document.getElementById('note').textContent = '알림음: ' + d.tone;
          if(d.countdown && d.countdown !== last){
            last = d.countdown;
            beep(d.countdown >= 6 ? 329.6 : 392.0); // 10~6초: 미(E4), 5~1초: 솔(G4)
          }
        }, 500);
        </script></body></html>"""
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(html.encode("utf-8"))

    def log_message(self, format, *args):
        return


def run_traffic_loop():
    while True:
        # 1) 초록불 시작 (처음 10초: 안전 보행)
        red_led.off()
        green_led.on()
        state.update({"signal": "GREEN", "countdown": None, "tone": "SAFE"})
        update_oled()
        print("🟢 GREEN (0~10초 안전 보행)")
        time.sleep(10)

        # 2) 초록불 후반 10초: 10부터 1까지 카운트다운 알림 전송!
        for sec in range(10, 0, -1):
            tone_label = "LOW MI (330Hz)" if sec >= 6 else "HIGH SOL (392Hz)"
            state.update({"signal": "GREEN", "countdown": sec, "tone": tone_label})
            update_oled()
            print(f"🟢⚠️ 빨간불 전환 {sec}초 전 → {tone_label}")
            # 마지막 5초는 초록 LED 깜빡임
            if sec <= 5:
                green_led.off(); time.sleep(0.25); green_led.on(); time.sleep(0.75)
            else:
                time.sleep(1.0)

        # 3) 빨간불 20초
        green_led.off()
        red_led.on()
        state.update({"signal": "RED", "countdown": None, "tone": "STOP"})
        update_oled()
        print("🔴 RED (20초 대기)")
        time.sleep(20)


server = HTTPServer(("0.0.0.0", 8081), CrosswalkHandler)
threading.Thread(target=run_traffic_loop, daemon=True).start()
print("🚦 보행 신호등 IoT 실행 중: 스마트폰에서 http://<라즈베리파이_IP>:8081 접속")
try:
    server.serve_forever()
except KeyboardInterrupt:
    server.shutdown()
    red_led.off()
    green_led.off()
    if oled_device:
        oled_device.clear()
