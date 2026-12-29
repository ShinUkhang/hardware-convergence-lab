"""
Project 02. 스마트 자판기 재고·판매량 측정 시스템 (정보 교과서 1단원 연계)
라즈베리 파이 4 보유 부품 100% 활용 실습 코드

[핀 연결 요약 (BCM GPIO 기준)]
- 초음파 센서 (HC-SR04) : VCC(2번/5V), GND(6번), TRIG(16번/GPIO 23), ECHO(18번/GPIO 24)
- 서보모터 (SG90)       : VCC(4번/5V), GND(20번), SIGNAL(주황선, 32번/GPIO 12 PWM)
- 파란 LED + 220Ω 저항  : 긴다리(+)(12번/GPIO 18), 짧은다리(-)(14번/GND)
- I2C OLED (128x64)     : VCC(1번/3.3V), SDA(3번/GPIO 2), SCL(5번/GPIO 3), GND(9번/GND)
- 구매 버튼(또는 TTP229): 입력 신호(11번/GPIO 17)
"""

import csv
import os
import time
from gpiozero import Button, DistanceSensor, LED, Servo
from luma.core.interface.serial import i2c
from luma.core.render import canvas
from luma.oled.device import ssd1306

# 1. 자판기 슬롯 물리 파라미터 (학생이 자로 직접 측정해 입력!)
MAX_STOCK = 5          # 슬롯 최대 적재 개수 (개)
EMPTY_OFFSET_CM = 3.0  # 가득 찼을 때 센서~맨 앞 캔까지 기본 거리 d0 (cm)
ITEM_WIDTH_CM = 6.5    # 음료 캔/상자 1개의 두께 L (cm)
LOW_STOCK_ALERT = 1    # 남은 재고가 1개 이하이면 품절 임박 경고 LED ON

# 2. 하드웨어 초기화
sensor = DistanceSensor(echo=24, trigger=23, max_distance=1.5)
servo = Servo(12)  # 물리 32번 핀 (GPIO 12, 하드웨어 PWM)
led = LED(18)      # 물리 12번 핀 (GPIO 18, 품절 임박 경고등)
buy_btn = Button(17, pull_up=True, bounce_time=0.2)  # 물리 11번 핀 (구매 버튼)

serial = i2c(port=1, address=0x3C)
device = ssd1306(serial, width=128, height=64)

CSV_FILE = "vending_sales.csv"
total_sold = 0


def init_csv():
    if not os.path.exists(CSV_FILE):
        with open(CSV_FILE, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["timestamp", "event", "distance_cm", "stock_left", "total_sold"])


def measure_stock():
    """초음파 거리(cm)를 측정해 남은 재고 개수(0 ~ MAX_STOCK)로 변환"""
    dist_cm = sensor.distance * 100
    # 1개 팔릴 때마다 거리가 ITEM_WIDTH_CM 만큼 늘어남
    sold_slots = round((dist_cm - EMPTY_OFFSET_CM) / ITEM_WIDTH_CM)
    stock = max(0, min(MAX_STOCK, MAX_STOCK - sold_slots))
    return dist_cm, stock


def update_display(dist_cm: float, stock: int, status: str):
    """OLED 전광판 및 품절 경고 LED 갱신"""
    if stock <= LOW_STOCK_ALERT:
        led.on()
    else:
        led.off()

    with canvas(device) as draw:
        draw.rectangle(device.bounding_box, outline="white", fill="black")
        draw.text((8, 6),  f"Stock: {stock}/{MAX_STOCK}  Sold: {total_sold}", fill="white")
        draw.text((8, 24), f"Dist : {dist_cm:4.1f} cm", fill="white")
        draw.text((8, 42), status, fill="white")


def log_event(event: str, dist_cm: float, stock: int):
    ts = time.strftime("%Y-%m-%d %H:%M:%S")
    with open(CSV_FILE, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([ts, event, round(dist_cm, 1), stock, total_sold])


def dispense_one():
    """서보모터 게이트를 90도 열었다 닫아 음료 1개 배출"""
    global total_sold
    dist_cm, stock = measure_stock()
    if stock <= 0:
        update_display(dist_cm, 0, "SOLD OUT! REFILL!")
        print("[품절] 재고가 없어 배출할 수 없습니다.")
        return

    print("음료 1개 배출 중 (서보모터 작동)...")
    update_display(dist_cm, stock, "DISPENSING...")
    servo.max()      # 게이트 열기 (+90도)
    time.sleep(0.7)
    servo.min()      # 게이트 닫기 (원위치)
    time.sleep(0.6)  # 캔이 굴러 내려간 뒤 안정화 대기

    total_sold += 1
    new_dist, new_stock = measure_stock()
    status = "LOW STOCK ALERT!" if new_stock <= LOW_STOCK_ALERT else "THANK YOU!"
    update_display(new_dist, new_stock, status)
    log_event("SALE", new_dist, new_stock)
    print(f"[판매 기록] 거리={new_dist:.1f}cm | 남은재고={new_stock}개 | 누적판매={total_sold}개")


init_csv()
servo.min()
buy_btn.when_pressed = dispense_one
print("스마트 자판기 재고·판매량 측정 시스템 가동! (Ctrl+C 종료)")

try:
    while True:
        d, s = measure_stock()
        msg = "SOLD OUT!" if s == 0 else ("LOW STOCK!" if s <= LOW_STOCK_ALERT else "READY TO BUY")
        update_display(d, s, msg)
        time.sleep(0.4)
except KeyboardInterrupt:
    print(f"\n종료합니다. 판매 데이터 저장 위치: {CSV_FILE}")
finally:
    led.off()
    servo.detach()
    device.clear()
