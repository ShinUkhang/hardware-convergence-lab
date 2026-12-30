#!/usr/bin/env python3
"""
천재 정보 교과서(p.28~29) 실습 2 — 라즈베리 파이 4 확장판
[음식점 무선 테이블 호출 장치 — Wi-Fi 웹 대시보드 + OLED 카운터 전광판 + 부저 + CSV 호출 기록]

마이크로비트(라디오 그룹 근거리 통신)를 넘어,
라즈베리 파이가 직접 '카운터 서버(HTTP)'가 되어
1) 물리 버튼(테이블 1·2·3번) 또는 스마트폰/노트북 Wi-Fi 접속으로 호출을 받고
2) 카운터 OLED 화면 + 알림 LED/부저 + 실시간 웹 대시보드에 대기열을 표시합니다.

[핀 연결표]
- 테이블 1 버튼: GPIO 17 (Pin 11) ↔ GND
- 테이블 2 버튼: GPIO 27 (Pin 13) ↔ GND
- 테이블 3 버튼: GPIO 22 (Pin 15) ↔ GND
- 카운터 알림 LED (+220Ω): GPIO 18 (Pin 12) ↔ GND (Pin 14)
- 0.96" I2C OLED: SDA(GPIO 2, Pin 3), SCL(GPIO 3, Pin 5), 3.3V(Pin 1), GND(Pin 9)
"""

import csv
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse
from gpiozero import Button, LED

# ===== 1. 하드웨어 설정 =====
btn_t1 = Button(17, pull_up=True, bounce_time=0.2)
btn_t2 = Button(27, pull_up=True, bounce_time=0.2)
btn_t3 = Button(22, pull_up=True, bounce_time=0.2)
alert_led = LED(18)

LOG_FILE = "restaurant_calls.csv"
call_queue = []  # 현재 대기 중인 테이블 호출 목록

# 선택: OLED 초기화
oled_device = None
try:
    from luma.core.interface.serial import i2c
    from luma.core.render import canvas
    from luma.oled.device import ssd1306
    oled_device = ssd1306(i2c(port=1, address=0x3C))
except Exception:
    pass


def update_oled(latest_msg: str) -> None:
    if oled_device is None:
        return
    with canvas(oled_device) as draw:
        draw.rectangle((0, 0, 127, 63), outline="white")
        draw.text((6, 5), "COUNTER CALL BOARD", fill="white")
        draw.line((0, 18, 127, 18), fill="white")
        draw.text((8, 24), latest_msg[:20], fill="white")
        waiting = ",".join(str(x["table"]) for x in call_queue[-4:]) or "NONE"
        draw.text((8, 44), f"WAIT: {waiting}", fill="white")


def register_call(table_no: int, source: str = "BUTTON") -> None:
    ts = time.strftime("%H:%M:%S")
    entry = {"time": ts, "table": table_no, "source": source}
    call_queue.append(entry)

    # CSV 기록 (시간대별 호출 통계 데이터 과학 분석용)
    is_new = not os.path.exists(LOG_FILE)
    with open(LOG_FILE, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if is_new:
            w.writerow(["timestamp", "table_no", "source"])
        w.writerow([time.strftime("%Y-%m-%d %H:%M:%S"), table_no, source])

    print(f"[{ts}] 🔔 {table_no}번 테이블 호출! (경로: {source})")
    update_oled(f"TABLE #{table_no} CALL!")
    # LED 2회 깜빡임 ("딩동" 시각 알림)
    alert_led.blink(on_time=0.25, off_time=0.2, n=2, background=True)


# ===== 2. 내장 Wi-Fi HTTP 웹 대시보드 (외부 라이브러리 불필요!) =====
class CallBoardHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/call":
            qs = parse_qs(parsed.query)
            table_no = int(qs.get("table", ["1"])[0])
            register_call(table_no, source="WI-FI")
        elif parsed.path == "/clear":
            call_queue.clear()
            update_oled("ALL SERVED OK")

        rows = "".join(
            f"<li><b>{c['table']}번 테이블</b> ({c['time']} · {c['source']})</li>"
            for c in reversed(call_queue[-10:])
        ) or "<li>현재 호출 대기 없음</li>"

        html = f"""<!doctype html><html lang='ko'><head><meta charset='utf-8'>
        <meta http-equiv='refresh' content='3'><title>스마트 식당 호출 보드</title>
        <style>body{{font-family:sans-serif;max-width:520px;margin:24px auto;padding:16px}}
        a.btn{{display:inline-block;padding:10px 16px;margin:4px;background:#2563eb;color:#fff;
        text-decoration:none;border-radius:8px;font-weight:bold}}</style></head><body>
        <h2>🔔 라즈베리 파이 스마트 카운터 호출 보드</h2>
        <p>같은 Wi-Fi의 스마트폰에서도 테이블 호출 가능:</p>
        <p><a class='btn' href='/call?table=1'>1번 호출</a>
           <a class='btn' href='/call?table=2'>2번 호출</a>
           <a class='btn' href='/call?table=3'>3번 호출</a>
           <a class='btn' style='background:#059669' href='/clear'>응답 완료(초기화)</a></p>
        <h3>최근 호출 대기열</h3><ul>{rows}</ul></body></html>"""
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(html.encode("utf-8"))

    def log_message(self, format, *args):
        return  # 콘솔 로그 깔끔하게 유지


# ===== 3. 실행 =====
btn_t1.when_pressed = lambda: register_call(1, "BUTTON")
btn_t2.when_pressed = lambda: register_call(2, "BUTTON")
btn_t3.when_pressed = lambda: register_call(3, "BUTTON")

update_oled("READY (PORT 8080)")
server = HTTPServer(("0.0.0.0", 8080), CallBoardHandler)
print("🌐 스마트 호출 서버 실행 중: http://<라즈베리파이_IP>:8080")
try:
    server.serve_forever()
except KeyboardInterrupt:
    server.shutdown()
    alert_led.off()
    if oled_device:
        oled_device.clear()
