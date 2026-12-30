#!/usr/bin/env python3
"""
천재 정보 교과서(p.32~33) 창의·융합·코딩 — 라즈베리 파이 4 확장판
[할머니를 지켜 줄 위험 방지 장치 — 화장실 문 무활동 감지 + 원격 가족 알림 + CSV 활동 패턴 기록]

교과서 원안 (마이크로비트):
- 화장실 문 가속도 센서 x축을 100ms 간격으로 비교(|a - b| < 100 이면 count += 1)
- count > 100 (실습용 10초, 실제 5시간이면 180,000)이면 라디오로 'danger' 전송

라즈베리 파이 4 확장 (진짜 원격 돌봄 IoT):
- 보유 중인 HC-SR04 초음파 센서(또는 PIR 인체감지 센서)로 화장실 문 여닫힘/움직임 감지
- 일정 시간 이상 움직임이 없으면:
  1) OLED 화면에 'DANGER! NO MOTION' 경고 출력
  2) 경고 LED(또는 1채널 릴레이 경광등) 점등
  3) 인터넷(Blynk 클라우드 API)을 통해 멀리 떨어진 가족 스마트폰에 실시간 알림 전송!
  4) 활동 시각을 elderly_activity.csv에 저장하여 AI 이상탐지 데이터로 활용!

[핀 연결표 (Project 01과 100% 동일!)]
- HC-SR04 초음파: VCC(Pin 2), GND(Pin 6), TRIG(GPIO 23, Pin 16), ECHO(GPIO 24, Pin 18)
- 경고 LED (+220Ω): GPIO 18 (Pin 12) ↔ GND (Pin 14)
- 확인(해제) 버튼: GPIO 17 (Pin 11) ↔ GND (Pin 9)
- 0.96" I2C OLED: SDA(GPIO 2, Pin 3), SCL(GPIO 3, Pin 5), 3.3V(Pin 1), GND(Pin 9)
"""

import csv
import os
import time
from urllib.request import urlopen
from gpiozero import Button, DistanceSensor, LED

# ===== 1. 설정값 =====
ALERT_SECONDS = 10      # 교실 테스트용 10초 (실제 5시간 = 5 * 3600 = 18000초)
CHECK_INTERVAL = 0.1    # 100ms 간격 (교과서와 동일!)
MOVE_THRESHOLD_CM = 3.0 # 문이 열려 거리가 3cm 이상 변하면 '움직임 있음'으로 판정
BLYNK_TOKEN = ""        # 선택: 가족 스마트폰 알림용 Blynk 인증키 입력
LOG_FILE = "elderly_activity.csv"

sensor = DistanceSensor(echo=24, trigger=23, max_distance=2.0)
alarm_led = LED(18)
reset_btn = Button(17, pull_up=True, bounce_time=0.2)

# 선택: OLED 초기화
oled_device = None
try:
    from luma.core.interface.serial import i2c
    from luma.core.render import canvas
    from luma.oled.device import ssd1306
    oled_device = ssd1306(i2c(port=1, address=0x3C))
except Exception:
    pass


def update_oled(elapsed_sec: float, is_danger: bool) -> None:
    if oled_device is None:
        return
    with canvas(oled_device) as draw:
        draw.rectangle((0, 0, 127, 63), outline="white")
        draw.text((8, 6), "ELDERLY CARE IOT", fill="white")
        draw.line((0, 19, 127, 19), fill="white")
        if is_danger:
            draw.text((10, 26), "!! DANGER !!", fill="white")
            draw.text((10, 44), "CALL FAMILY NOW", fill="white")
        else:
            draw.text((10, 26), f"IDLE: {elapsed_sec:4.1f} / {ALERT_SECONDS}s", fill="white")
            draw.text((10, 44), "STATUS: SAFE", fill="white")


def notify_family(status_val: int) -> None:
    """Blynk 클라우드 V3 핀으로 가족 스마트폰에 원격 상태 전송 (0: 안전, 1: 위험)"""
    if not BLYNK_TOKEN:
        return
    try:
        url = f"https://blynk.cloud/external/api/update?token={BLYNK_TOKEN}&v3={status_val}"
        urlopen(url, timeout=3).read()
    except OSError:
        pass


def log_activity(event: str, dist_cm: float, idle_count: int) -> None:
    is_new = not os.path.exists(LOG_FILE)
    with open(LOG_FILE, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if is_new:
            w.writerow(["timestamp", "event", "distance_cm", "idle_count"])
        w.writerow([time.strftime("%Y-%m-%d %H:%M:%S"), event, round(dist_cm, 1), idle_count])


# ===== 2. 메인 감시 루프 (교과서 |a - b| 알고리즘 동일 원리) =====
limit_count = int(ALERT_SECONDS / CHECK_INTERVAL)  # 10초 ÷ 0.1초 = 100
count = 0
danger_sent = False

print(f"🏠 독거 어르신 안전 감시 시작 (무활동 기준: {ALERT_SECONDS}초 = count {limit_count})")

try:
    while True:
        # 가족/어르신이 확인 버튼을 누르면 경보 해제
        if reset_btn.is_pressed and danger_sent:
            count = 0
            danger_sent = False
            alarm_led.off()
            notify_family(0)
            log_activity("RESET_SAFE", sensor.distance * 100, count)
            print("✅ 확인 버튼 눌림 → 안전 상태로 복귀")

        a = sensor.distance * 100           # 현재 문 거리(cm)
        time.sleep(CHECK_INTERVAL)          # 100ms 대기
        b = sensor.distance * 100           # 100ms 뒤 문 거리(cm)

        if abs(a - b) < MOVE_THRESHOLD_CM:  # 움직임 없음 → count 1 증가
            count += 1
        else:                               # 문 열림(활동 감지!) → count 초기화
            if count > 5:
                log_activity("DOOR_MOVED", b, count)
                print(f"🚪 움직임 감지(|a-b|={abs(a-b):.1f}cm) → 타이머 초기화")
            count = 0
            if danger_sent:
                danger_sent = False
                alarm_led.off()
                notify_family(0)

        elapsed = count * CHECK_INTERVAL
        if count > limit_count:
            if not danger_sent:
                danger_sent = True
                alarm_led.blink(on_time=0.3, off_time=0.3, background=True)
                notify_family(1)
                log_activity("DANGER_ALERT", b, count)
                print(f"🚨 [DANGER] {ALERT_SECONDS}초 이상 움직임 없음! 가족에게 긴급 알림 전송!")
            update_oled(elapsed, is_danger=True)
        else:
            update_oled(elapsed, is_danger=False)

except KeyboardInterrupt:
    alarm_led.off()
    if oled_device:
        oled_device.clear()
    print("\n안전 감시 시스템을 종료했습니다.")
