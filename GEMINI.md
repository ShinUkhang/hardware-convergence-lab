# HW Convergence Lab (하드웨어·SW 융합 실습 가이드) 작업 규칙

이 프로젝트는 라즈베리 파이 기반 **하드웨어·소프트웨어 융합 전문 교육 웹페이지**(`https://shinukhang.github.io/hardware-convergence-lab/`)입니다.

## 1. 작업 시작 시 Google Drive 자동 확인 (필수)
- 새로운 작업이나 업데이트를 시작할 때는 **반드시 시작과 동시에** 로컬 Google Drive 경로(`/Users/paiwha/Google Drive/내 드라이브/`)를 먼저 스캔하여 새로 올라온 하드웨어 실습 폴더나 자료(`01_*`, `02_*`, `03_*`, `04_*`, `하드웨어*`, `라즈베리*`, `.heic`, `.png`, `.jpg`, `.md`, `.txt`, `.docx`, `.py` 등)가 있는지 확인한다.
- 새 이미지(`.heic` 포함)가 발견되면 `sips`로 `.jpg` 변환 후 `assets/images/`에 **UTF-8 NFC** 파일명으로 정리한다.
- macOS FileProvider(Google Drive) 파일 복사 시 `shutil.copy2` 대신 `open(src, "rb")`로 청크 읽기하여 0바이트 복사 오류를 방지한다.

## 2. 배선 도면 일러스트 스타일 통일
- 실제 촬영한 하드웨어 사진은 `assets/images/05_LED_저항_배선도면.png` 스타일(깔끔한 흰 배경, 브레드보드 일러스트, 색상별 점퍼선, 한글 핀 번호 라벨, 하단 `💡 핵심 포인트` 박스)의 교과서형 배선 도면 일러스트로 함께 제작하여, 웹페이지에서 **배선도면 / 실제 사진**을 전환해 볼 수 있도록 구성한다.

## 3. 학생·초보자 중심 심화 해설 원칙
- 모든 프로젝트에서 아래 내용을 반드시 쉽게 풀어 설명한다:
  1. **전기의 흐름(폐회로)**: 전기가 어디서 나와(`5V`/`3.3V`/`GPIO`) 어디를 거쳐 `GND`로 돌아오는지
  2. **신호의 흐름(입출력)**: 출력/입력/통신 방향과 각 핀을 꽂는 이유
  3. **코드 속 숫자와 수식의 이유**: 단위 변환(예: `× 100`), 디스플레이 좌표 배치, KaTeX 물리·전자공학 공식

## 4. 확장성 및 GitHub Pages 배포
- 신규 프로젝트(Project 02, 03, 04...) 추가 시 `assets/js/projects.js`에 등록하여 상단 네비게이션과 시리즈 로드맵에 자동 반영한다.
- 변경 완료 후 `git -c http.version=HTTP/1.1 push origin main`으로 `ShinUkhang/hardware-convergence-lab`에 푸시하고, 라이브 주소(`https://shinukhang.github.io/hardware-convergence-lab/`)의 `HTTP 200`을 확인한다.
