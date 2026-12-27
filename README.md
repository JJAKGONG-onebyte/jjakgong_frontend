# 짝공 (Jjakgong) - Frontend

## 1. 프로젝트 소개

> 어디서든 함께할 수 있는 나만의 스터디 짝꿍

## 2. 기술 스택

- **Frontend**: React, TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Create React App
- **Package Manager**: npm

## 3. 디렉터리 구조

```text
jk/
│
├── public/                 # 정적 파일 관리 (favicon, 이미지 등)
│   ├── images/             # HTML에서 직접 참조하는 이미지
│   └── robots.txt
│
├── src/
│   ├── assets/             # 컴포넌트에서 사용하는 이미지, 아이콘, 폰트
│   ├── components/         # 여러 페이지에서 재사용하는 UI 컴포넌트
│   ├── pages/              # 서비스 개별 페이지 화면
│   ├── services/           # 백엔드 API 통신
│   ├── types/              # TypeScript 타입 및 인터페이스 정의
│   └── utils/              # 공통 유틸리티 함수
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 4. 실행 방법

### 4.1 프로젝트 실행

```bash
# 저장소 클론
git clone https://github.com/JJAKGONG-onebyte/jjakgong_frontend.git

# 프로젝트 디렉터리 이동
cd jjakgong_frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm start
```

개발 서버 실행 후 아래 주소에서 서비스를 확인할 수 있습니다.

- 기본 주소: http://localhost:3000

### 4.2 페이지별 확인 방법

개발 서버를 실행한 상태에서 아래 주소로 접속하면 각 페이지를 확인할 수 있습니다.

| 페이지 | 접속 경로 | 설명 |
|---|---|---|
| 학습 화면 A | /studyA | 영상 통화형 학습 화면 |
| 학습 화면 B | /studyB | 자료 집중형 학습 화면 |
| 학습 설정 | /settings | 학습 시간 및 학습 설정 |
| 학습 자료 관리 | /materials | 학습 자료 업로드·목록·이번 학습에 사용할 자료 선택 |
| 마이페이지 | /mypage | 회원 정보 수정, 내 캐릭터, 아이템 착용 (상단바 이름 클릭으로도 이동) |
| 캐릭터 설정 | /character | 캐릭터 미리보기, 아이템 장착, 색상 선택 |
| 회원가입 | /signup | 이메일·비밀번호·닉네임 입력 화면 |
| 초기 캐릭터 선택 | /signup/character | 회원가입 후 캐릭터 선택 화면 (최초 1회) |
| 로그인 | /login | 이메일·비밀번호 로그인 화면 |
| 비밀번호 재설정 | /login/reset | 비밀번호 재설정 화면 |
| 새 비밀번호 설정 | /login/reset/new?token=demo | 메일 링크로 들어오는 새 비밀번호 입력 · 변경 완료 화면 (`?token=expired` 또는 토큰 없음 → 링크 만료 화면) |
| 홈 | /home | 홈 대시보드 화면 |
| 일정 관리 | /schedules | 일정 관리 화면 |

> 새로운 페이지가 추가되거나 접속 경로가 변경되면 이 표도 함께 업데이트해주세요.

**캐릭터별 화면 확인 (짝이 / 꽁이)**

학습 화면은 사용자 캐릭터(짝이/꽁이)에 따라 캐릭터 이미지가 바뀝니다. 주소 뒤에 `?character=` 를 붙이면 저장된 캐릭터와 상관없이 해당 캐릭터로 확인할 수 있습니다. (그 화면에서만 적용되고 저장되지는 않습니다.)

| 캐릭터 | 예시 |
|---|---|
| 짝이 | /studyA?character=jjaki |
| 꽁이 | /studyA?character=kkongi |

- 적용 화면: 학습 화면 A·B (/studyA, /studyB), 학습 시작 팝업 (/start), 학습 종료 팝업, 캐릭터 반응 카드
- 학습 화면 B에서 자료와 함께 볼 때는 `&` 로 이어 붙입니다. 예: /studyB?material=자료ID&character=kkongi


## 6. 개발 현황

본 프로젝트는 현재 개발 진행 중이며, 페이지별 기능 및 백엔드·AI 서버 연동 사항은 구현 상황에 따라 업데이트됩니다.
