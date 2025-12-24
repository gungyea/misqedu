# 학교 Q&A 멘토링 플랫폼 - 프로젝트 구조

## 📁 폴더 구조

```
/
├── index.html                          # HTML 엔트리 포인트
├── package.json                        # npm 의존성
├── vite.config.ts                      # Vite 설정
├── postcss.config.mjs                  # PostCSS 설정
├── PROJECT_STRUCTURE.md                # 이 파일
│
└── src/
    ├── main.tsx                        # React 엔트리 포인트
    │
    ├── app/
    │   ├── App.tsx                     # 메인 애플리케이션 컴포넌트
    │   │
    │   ├── types/
    │   │   └── index.ts                # TypeScript 타입 정의
    │   │
    │   ├── utils/
    │   │   └── storage.ts              # localStorage 관리 유틸리티
    │   │
    │   └── components/
    │       ├── Login.tsx               # 로그인 화면
    │       ├── Header.tsx              # 헤더 (로그아웃, 알림, 설정)
    │       ├── QuestionList.tsx        # 질문 목록 (필터링, 검색)
    │       ├── QuestionForm.tsx        # 질문 작성 폼
    │       ├── QuestionDetail.tsx      # 질문 상세 + 답변 목록
    │       ├── NotificationPanel.tsx   # 알림 패널
    │       ├── SettingsPanel.tsx       # 설정 (관심 태그)
    │       ├── ActivityPanel.tsx       # 내 활동 기록
    │       │
    │       └── ui/                     # Radix UI 기반 컴포넌트
    │           ├── button.tsx
    │           ├── card.tsx
    │           ├── input.tsx
    │           ├── textarea.tsx
    │           ├── badge.tsx
    │           ├── select.tsx
    │           ├── tabs.tsx
    │           ├── dialog.tsx
    │           ├── label.tsx
    │           ├── sonner.tsx          # Toast 알림
    │           └── ...
    │
    └── styles/
        ├── index.css                   # 전역 CSS
        ├── tailwind.css                # Tailwind 기본 설정
        ├── theme.css                   # 테마 설정
        └── fonts.css                   # 폰트 설정
```

## 🚀 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

## 📦 주요 데이터 모델

### User
- `id`: 유저 고유 ID
- `nickname`: 닉네임 (로그인용, 노출되지 않음)
- `interestedTags`: 관심 태그 목록 (알림용)
- `createdAt`: 생성 시간

### Question
- `id`: 질문 고유 ID
- `title`: 제목
- `content`: 내용
- `category`: 카테고리 (AP, 공학, 대회, 학교생활, 진로, 동아리, 기타)
- `tags`: 태그 목록
- `authorId`: 작성자 ID (null이면 익명)
- `views`: 조회수
- `createdAt`: 생성 시간

### Answer
- `id`: 답변 고유 ID
- `questionId`: 연결된 질문 ID
- `content`: 내용
- `authorId`: 작성자 ID (null이면 익명)
- `likes`: 좋아요 수
- `likedBy`: 좋아요 누른 유저 ID 목록
- `isAccepted`: 채택 여부
- `createdAt`: 생성 시간

### Notification
- `id`: 알림 고유 ID
- `userId`: 수신자 ID
- `questionId`: 연결된 질문 ID
- `questionTitle`: 질문 제목
- `message`: 알림 메시지
- `isRead`: 읽음 여부
- `createdAt`: 생성 시간

### ActivityLog
- `id`: 로그 고유 ID
- `userId`: 유저 ID
- `type`: 활동 타입 (question, answer, accepted, like_received)
- `questionId`: 연결된 질문 ID
- `answerId`: 연결된 답변 ID (선택)
- `createdAt`: 생성 시간

## 🎯 주요 기능

### 1. 로그인
- 닉네임만으로 간단 로그인
- 기존 닉네임 자동 인식
- localStorage 기반 세션 관리

### 2. 질문 작성
- 제목, 내용, 카테고리, 태그 입력
- 익명/실명 선택 (실명도 실제로는 노출 안 됨)
- 태그 기반 자동 알림 전송

### 3. 답변 작성
- 여러 답변 가능
- 좋아요 기능
- 질문 작성자의 답변 채택 기능

### 4. 알림 시스템
- 관심 태그 기반 알림
- 읽음/안 읽음 상태 관리
- 알림 클릭 시 해당 질문으로 이동

### 5. 활동 기록
- 작성한 질문/답변 통계
- 채택된 답변 수
- 받은 좋아요 수
- 시간순 활동 내역 로그

## ⚠️ 중요 정책

1. **봉사시간 자동 계산 금지**
   - 시스템은 활동 기록만 제공
   - 실제 봉사시간은 교사 검토 후 결정

2. **익명성 보장**
   - 닉네임은 내부 식별용
   - 질문/답변에 작성자 정보 노출 안 됨

3. **활동 증빙**
   - 내 활동 탭에서 활동 기록 확인
   - 화면 캡처하여 교사에게 제출

## 🔧 기술 스택

- **React 18** + TypeScript
- **Vite** - 빌드 도구
- **Tailwind CSS** - 스타일링
- **Radix UI** - UI 컴포넌트
- **Lucide React** - 아이콘
- **Sonner** - Toast 알림
- **localStorage** - 데이터 저장

## 📝 주요 컴포넌트 설명

### App.tsx
- 전체 애플리케이션 상태 관리
- 탭 전환 (질문 게시판 / 내 활동)
- 모달 표시 제어

### Login.tsx
- 닉네임 입력 폼
- 유저 생성 또는 기존 유저 로드

### QuestionList.tsx
- 질문 목록 표시
- 검색 및 필터링 (카테고리, 태그)
- 질문 선택 시 상세 페이지로 이동

### QuestionDetail.tsx
- 질문 상세 내용
- 답변 목록 (채택된 답변 우선)
- 답변 작성 폼
- 좋아요 및 채택 기능

### ActivityPanel.tsx
- 활동 통계 카드
- 활동 내역 타임라인
- 증빙 안내 메시지

### NotificationPanel.tsx
- 알림 목록
- 읽음/안 읽음 표시
- 모두 읽음 처리

### SettingsPanel.tsx
- 관심 태그 설정
- 정책 안내 메시지

## 💾 데이터 저장

모든 데이터는 localStorage에 저장됩니다:
- `currentUser`: 현재 로그인 유저
- `users`: 전체 유저 목록
- `questions`: 전체 질문 목록
- `answers`: 전체 답변 목록
- `notifications`: 전체 알림 목록
- `activityLogs`: 전체 활동 로그

## 🎨 UI/UX 특징

- 반응형 디자인 (모바일/데스크톱)
- 실시간 업데이트
- Toast 알림으로 사용자 피드백
- 직관적인 아이콘 사용
- 깔끔한 카드 기반 레이아웃

## 🔄 확장 가능성

이 프로젝트는 다음과 같이 확장할 수 있습니다:

1. **백엔드 연동**
   - localStorage → Supabase/Firebase
   - storage.ts 파일만 수정하면 됨

2. **인증 시스템**
   - 학교 이메일 인증
   - OAuth (Google, Naver 등)

3. **추가 기능**
   - 답변 수정/삭제
   - 질문 북마크
   - 검색 고도화
   - 파일 첨부

4. **관리자 페이지**
   - 질문/답변 관리
   - 유저 관리
   - 통계 대시보드
