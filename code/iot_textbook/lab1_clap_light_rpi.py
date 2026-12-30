#!/usr/bin/env python3
"""
천재 정보 교과서(p.26~27) 실습 1 — 라즈베리 파이 4 확장판
[손뼉(소리/조도)으로 전등(LED·릴레이) 켜고 끄기 + OLED 상태창 + 이벤트 로그]

[핀 연결표 (우리 보유 부품 기준)]
- 사운드 센서(또는 PCF8591 ADC + 마이크 / 테스트용 버튼): GPIO 17 (Pin 11), 3.3V (Pin 17), GND (Pin 9)
- 파란 LED (+ 220Ω 저항): GPIO 18 (Pin 12) → 저항 → LED(+) → LED(-) → GND (Pin 14)
- 1채널 릴레이 모듈 (선택: 실제 스탠드/전등): IN → GPIO 27 (Pin 13), VCC → 5V (Pin 2), GND → GND (Pin 6)
- 0.96" I2C OLED (선택): SDA → GPIO 2 (Pin 3), SCL → GPIO 3 (Pin 5), VCC → 3.3V (Pin 1), GND → GND (Pin 9)
"""

import csv
import os
import time
from gpiozero import DigitalInputDevice, LED, OutputDevice

# ===== 1. 하드웨어 핀 설정 =====
SOUND_PIN = 17      # 디지털 사운드 센서(DO) 또는 박수 테스트 버튼 입력
LED_PIN = 18        # 전등 시뮬레이션 LED (정보 1-2 기본 코드와 동일 핀)
RELAY_PIN = 27      # 1채널 릴레이 모듈 제어핀 (실제 전등/팬 확장용)
DEBOUNCE_SEC = 0.5  # 교과서 핵심! 박수 1회가 여러 번 감지되지 않도록 0.5초 대기
LOG_FILE = "clap_light_log.csv"

sound_sensor = DigitalInputDevice(SOUND_PIN, pull_up=False)
light_led = LED(LED_PIN)
relay = OutputDevice(RELAY_PIN, active_high=False, initial_value=False)  # 대부분 1CH 릴레이는 Low-Trigger

# ===== 2. 선택: OLED 초기화 (연결되지 않아도 자동 생략) =====
oled_device = None
try:
    from luma.core.interface.serial import i2c
    from luma.core.render import canvas
    from luma.oled.device import ssd1306
    oled_device = ssd1306(i2c(port=1, address=0x3C))
except Exception:
    pass


def update_oled(tag: int, count: int) -> None:
    if oled_device is None:
        return
    state = "LIGHT ON" if tag == 1 else "LIGHT OFF"
    with canvas(oled_device) as draw:
        draw.rectangle((0, 0, 127, 63), outline="white")
        draw.text((8, 6), "LAB 1: CLAP LIGHT", fill="white")
        draw.line((0, 20, 127, 20), fill="white")
        draw.text((10, 26), f"STATE : {state}", fill="white")
        draw.text((10, 42), f"TOGGLE: {count} times", fill="white")


def log_event(tag: int) -> None:
    is_new = not os.path.exists(LOG_FILE)
    with open(LOG_FILE, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if is_new:
            w.writerow(["timestamp", "tag", "light_state"])
        w.writerow([time.strftime("%Y-%m-%d %H:%M:%S"), tag, "ON" if tag == 1 else "OFF"])


# ===== 3. 메인 제어 루프 (교과서 tag 토글 알고리즘 동일 구현) =====
tag = 0          # 0: 전등 꺼짐, 1: 전등 켜짐
toggle_count = 0
update_oled(tag, toggle_count)
print("👏 손뼉(소리 신호)을 기다리는 중... (종료: Ctrl+C)")

try:
    while True:
        if sound_sensor.value == 1:       # 기준 크기 이상의 소리 감지!
            tag = 1 - tag                 # 0 -> 1, 1 -> 0 상태 반전 (교과서 if tag == 0과 동일)
            toggle_count += 1
            if tag == 1:
                light_led.on()
                relay.on()
                print(f"[{time.strftime('%H:%M:%S')}] 👏 소리 감지 → 전등 켜짐 (tag=1)")
            else:
                light_led.off()
                relay.off()
                print(f"[{time.strftime('%H:%M:%S')}] 👏 소리 감지 → 전등 꺼짐 (tag=0)")

            update_oled(tag, toggle_count)
            log_event(tag)
            time.sleep(DEBOUNCE_SEC)      # 0.5초 일시 중지 (연속 오감지 방지)
        time.sleep(0.02)
except KeyboardInterrupt:
    light_led.off()
    relay.off()
    if oled_device:
        oled_device.clear()
    print("\n프로그램을 안전하게 종료했습니다.")
