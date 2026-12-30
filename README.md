# ⚡ HW Convergence Lab — 라즈베리 파이·마이크로비트 하드웨어·SW·AI 융합 실습 시리즈

학생·초보자를 위한 **하드웨어·SW·AI 융합 전문 교육 웹페이지**입니다.

- 🌐 **라이브 웹페이지**: https://shinukhang.github.io/hardware-convergence-lab/

## 📚 공개 페이지 바로가기

| 단계 | 설명 | 바로가기 |
| :--- | :--- | :--- |
| **🌐 STEP 1 · 교과서 IoT** | **천재교과서 고등학교 정보(김현철) p.18~35** · 마이크로비트 v2 앞·뒷면 15종 해부 · 블록코딩 놀이터 · 4대 실습 2영역 비교 | [iot-dual-track.html](https://shinukhang.github.io/hardware-convergence-lab/iot-dual-track.html) |
| **📡 STEP 2 · 기초 회로** | 라즈베리 파이 4 초음파(HC-SR04) + 파란 LED + I2C OLED 스마트 전광판 · 배선도면/실제사진 전환 · 40핀 Pinout | [index.html](https://shinukhang.github.io/hardware-convergence-lab/) |
| **🥤 STEP 3 · 스마트 자판기** | 교과서 1단원 연계 재고·판매량 측정 · SG90 서보 · CSV 데이터 분석 · 우드락 대체 재료 5종 + [1:1 포맥스 도안](https://shinukhang.github.io/hardware-convergence-lab/blueprint-vending.html) | [project-02.html](https://shinukhang.github.io/hardware-convergence-lab/project-02.html) |
| **🤖 STEP 4 · 레고 로봇 · AI** | Wukong 레고 RC카(5대 기어비 시뮬레이터) · MediaPipe 얼굴 랜드마크 AI 비례변환 · 8자유도 4족 보행 · [웹블루투스 컨트롤러 v13](https://shinukhang.github.io/microbit-controller/) | [lego-robot.html](https://shinukhang.github.io/hardware-convergence-lab/lego-robot.html) |
| **🧊 LAB · 3D 부품 도감** | 보유 부품 16종 배경 제거 스튜디오 사진 + Three.js 360° 3D 모델 + 학생 창작 조합 6선 + AI·데이터 과학 융합 | [catalog.html](https://shinukhang.github.io/hardware-convergence-lab/catalog.html) |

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
