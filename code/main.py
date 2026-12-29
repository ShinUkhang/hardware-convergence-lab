"""
Project 01. 초음파 센서(HC-SR04) + 파란 LED + I2C OLED 스마트 전광판
라즈베리 파이 4 (Raspberry Pi 4B) 실습 최종 코드

[핀 연결 요약]
- HC-SR04 : VCC(2번/5V), GND(6번/GND), TRIG(16번/GPIO 23), ECHO(18번/GPIO 24)
- 파란 LED : 저항+긴다리(+)(12번/GPIO 18), 짧은다리(-)(14번/GND)
- OLED    : VCC(1번/3.3V), SDA(3번/GPIO 2), SCL(5번/GPIO 3), GND(9번/GND)
"""

import time
from gpiozero import DistanceSensor, LED
from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306

# 1. 하드웨어 객체 초기화 (BCM GPIO 번호 기준)
# echo=24(물리 18번 핀), trigger=23(물리 16번 핀)
sensor = DistanceSensor(echo=24, trigger=23, max_distance=2.0)

# 파란색 LED: GPIO 18 (물리 12번 핀)
led = LED(18)

# I2C OLED 디스플레이 초기화 (I2C 포트 1, 기본 주소 0x3C)
serial = i2c(port=1, address=0x3C)
device = ssd1306(serial, width=128, height=64)

# 경고 기준 거리 (cm)
ALERT_DISTANCE_CM = 15.0

print("초음파 스마트 전광판을 시작합니다. 종료하려면 Ctrl+C를 누르세요.")

try:
    while True:
        # sensor.distance는 미터(m) 단위로 반환됨 -> 100을 곱해 센티미터(cm)로 변환
        dist_cm = sensor.distance * 100

        # 기준 거리(15cm) 이내로 물체가 가까워지면 LED 켜기
        if dist_cm < ALERT_DISTANCE_CM:
            led.on()
            status_msg = "WARNING: TOO CLOSE!"
        else:
            led.off()
            status_msg = "STATUS: SAFE"

        # OLED 화면 그리기 (128 x 64 픽셀 좌표계)
        with canvas(device) as draw:
            # 화면 외곽 테두리 사각형 그리기
            draw.rectangle(device.bounding_box, outline="white", fill="black")
            # 첫째 줄 (x=10, y=12): 측정 거리 표시
            draw.text((10, 12), f"Dist: {dist_cm:.1f} cm", fill="white")
            # 둘째 줄 (x=10, y=24): 상태 메시지 표시 (y 간격 12px)
            draw.text((10, 24), status_msg, fill="white")

        print(f"거리: {dist_cm:.1f} cm | {status_msg}")
        time.sleep(0.2)

except KeyboardInterrupt:
    print("\n프로그램을 안전하게 종료합니다.")
finally:
    led.off()
    device.clear()
