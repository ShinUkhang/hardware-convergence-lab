---
trigger: always_on
description: 작업 시작과 동시에 Google Drive의 신규 하드웨어 실습 파일/폴더를 확인하고 동기화한다.
---

# Google Drive 자동 확인 규칙

1. 이 워크스페이스(`/Users/paiwha/Desktop/하드웨어 수업자료`)에서 작업을 시작할 때, **가장 먼저** `/Users/paiwha/Google Drive/내 드라이브/`를 확인하여 새로 추가되거나 수정된 하드웨어 실습 자료(폴더, `.heic`/`.jpg`/`.png` 사진, `.md`/`.txt`/`.docx`/`.py`/`.gdoc` 파일 등)가 있는지 점검한다.
2. 신규 자료가 발견되면 사용자에게 발견된 파일 목록을 알리고, `.heic` → `.jpg` 변환 및 UTF-8 NFC 파일명 정규화 후 `assets/images/`에 반영한다.
3. 실제 사진은 교과서형 브레드보드 배선도면 스타일(`05_LED_저항_배선도면.png` 톤) 일러스트로도 제작하여 함께 제공한다.
4. 수정 사항은 GitHub(`ShinUkhang/hardware-convergence-lab`)에 커밋·푸시하여 GitHub Pages(`https://shinukhang.github.io/hardware-convergence-lab/`)에 즉시 반영한다.
