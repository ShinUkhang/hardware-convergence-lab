# ⚡ HW Convergence Lab — 라즈베리 파이·마이크로비트 하드웨어·SW·AI 융합 실습 시리즈

학생·초보자를 위한 **하드웨어·SW·AI 융합 전문 교육 웹페이지**입니다.

- 🌐 **라이브 웹페이지**: https://shinukhang.github.io/hardware-convergence-lab/

## 📚 공개 페이지 바로가기

| 메뉴 | 설명 | 바로가기 |
| :--- | :--- | :--- |
| **📡 Project 01** | 초음파 센서(HC-SR04) + 파란 LED + I2C OLED 스마트 전광판 · 배선도면/실제사진 전환 · 40핀 Pinout · OLED 좌표 시뮬레이터 | [index.html](https://shinukhang.github.io/hardware-convergence-lab/) |
| **🥤 Project 02** | 스마트 자판기 재고·판매량 측정 시스템 (교과서 1단원 연계 · SG90 서보 · CSV 데이터 분석 · 우드락 대체 재료 5종 가이드) | [project-02.html](https://shinukhang.github.io/hardware-convergence-lab/project-02.html) |
| **📐 1:1 포맥스 도안** | 포맥스 5T 붙이고 칼로 자르는 A4 가로 3장 1:1 mm 실측 절단 도안 (HC-SR04 · SG90 · OLED · LED · RPi 4B · NFC/터치 타공 포함) | [blueprint-vending.html](https://shinukhang.github.io/hardware-convergence-lab/blueprint-vending.html) |
| **🌐 교과서 IoT · 영역 분리** | **천재교과서 고등학교 정보(김현철) p.18~35** 4대 실습을 **마이크로비트(영역 A)** vs **라즈베리 파이 4(영역 B)**로 분리한 듀얼 시뮬레이터 & 파이썬 확장 코드 | [iot-dual-track.html](https://shinukhang.github.io/hardware-convergence-lab/iot-dual-track.html) |
| **🧊 3D 부품 도감 · AI** | 실제 보유 부품 16종 배경 제거 스튜디오 사진 + Three.js 360° 3D 모델 + 학생 창작 조합 6선 + AI·데이터 과학 적용 방안 | [catalog.html](https://shinukhang.github.io/hardware-convergence-lab/catalog.html) |

## 📁 저장소 구조
- `index.html`, `project-02.html`, `blueprint-vending.html`, `iot-dual-track.html`, `catalog.html`
- `code/main.py` — Project 01 라즈베리 파이 코드
- `code/vending_tracker.py` — Project 02 스마트 자판기 재고·판매량 CSV 로깅 코드
- `code/iot_textbook/` — 천재 정보 교과서 p.26~33 4대 IoT 실습 라즈베리 파이 4 확장 코드 (`lab1` ~ `lab4`)
- `assets/` — 배선 도면 일러스트, 스튜디오 부품 사진 16종, Three.js 3D 뷰어, 인터랙티브 시뮬레이터

## 🚀 로컬 미리보기 실행
```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```
