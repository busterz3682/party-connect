# Party Connect MVP - 작업 재개 가이드

> 이 문서는 다른 환경에서 작업을 이어나갈 때 참고하는 가이드입니다.

## 1. 프로젝트 개요

- **프로젝트명:** Party Connect - 오프라인 파티 실시간 상호작용 MVP
- **목적:** QR 코드로 접속 → 닉네임 입력 → 실시간으로 쪽지/호감도 주고받기

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| Frontend | Next.js 16 (TypeScript, Tailwind CSS) | App Router, `src/` 구조 |
| Backend | NestJS (TypeScript, Socket.io) | REST API + WebSocket |
| Database | PostgreSQL (Supabase 클라우드) | 리전: ap-northeast-1 (도쿄) |
| ORM | Prisma 7.8.0 | **Driver Adapter 패턴 필수** (`@prisma/adapter-pg`) |

## 3. 폴더 구조

```
d:\side-project\
├── backend\                # NestJS 백엔드
│   ├── src\
│   │   ├── main.ts              # 진입점 (CORS, dotenv 설정)
│   │   ├── app.module.ts        # 루트 모듈
│   │   ├── prisma\              # DB 연결 (Global)
│   │   ├── users\               # 유저 참여/조회
│   │   ├── parties\             # 파티 관리
│   │   ├── interactions\        # 쪽지/호감도 전송
│   │   └── events\              # Socket.io 게이트웨이 (Global)
│   ├── prisma\
│   │   ├── schema.prisma        # DB 스키마 정의
│   │   └── seed.ts              # 테스트 데이터 생성
│   ├── prisma.config.ts         # Prisma 7 설정 (datasource, seed)
│   └── .env                     # Supabase 접속 정보 (⚠️ 비밀번호 포함)
├── frontend\               # Next.js 프론트엔드
│   └── src\
│       ├── app\
│       │   ├── page.tsx         # 메인 (닉네임 입력 → 입장)
│       │   ├── dashboard\
│       │   │   └── page.tsx     # 대시보드 (쪽지/호감도/참가자)
│       │   └── globals.css      # 디자인 시스템
│       ├── hooks\
│       │   └── useSocket.ts     # Socket.io 커스텀 훅
│       └── lib\
│           └── api.ts           # 백엔드 API 통신 유틸리티
└── docs\                   # 프로젝트 문서
    ├── task.md                  # 진행 상황 체크리스트
    └── resume_guide.md          # 이 문서
```

## 4. 새 환경에서 재개하는 법

### Step 1: 의존성 설치
```bash
cd d:\side-project\backend
npm install

cd d:\side-project\frontend
npm install
```

### Step 2: 환경변수 확인
`backend/.env` 파일에 Supabase 접속 정보가 있는지 확인합니다.
```env
DATABASE_URL="postgresql://postgres.buvnioxokryyugyrzxka:[비밀번호]@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.buvnioxokryyugyrzxka:[비밀번호]@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres"
```
> ⚠️ `.env` 파일은 Git에 올리지 마세요. `.gitignore`에 포함되어 있어야 합니다.

### Step 3: Prisma Client 생성
```bash
cd d:\side-project\backend
npx prisma generate
```

### Step 4: 서버 실행
```bash
# 터미널 1 - 백엔드 (포트 3000)
cd d:\side-project\backend
npm run start:dev

# 터미널 2 - 프론트엔드 (포트 3001)
cd d:\side-project\frontend
npm run dev
```

### Step 5: 브라우저 접속
`http://localhost:3001` 으로 접속하면 닉네임 입력 화면이 나타납니다.

## 5. 현재 완료된 기능

- ✅ 닉네임 입력 → 파티 참여 (UUID 자동 발급)
- ✅ 참가자 목록 조회
- ✅ 쪽지 보내기 (DB 저장 + 실시간 소켓 알림)
- ✅ 호감도(LIKE/CUPID) 보내기 (DB 저장 + 실시간 소켓 알림)
- ✅ 탭별 독립 세션 (sessionStorage)

## 6. 남은 작업 (우선순위 순)

1. **호감도 횟수 제한 및 동시성 제어** - 유저당 호감도 전송 횟수를 제한하는 로직
2. **실시간 호감도 랭킹** - 받은 호감도를 집계하여 TOP 10 실시간 브로드캐스트
3. **QR 코드 기반 파티 참여** - 관리자가 파티를 생성하면 QR이 생성되고, 참가자는 QR을 스캔하여 입장
4. **관리자 대시보드** - Secret Key 인증, 파티 상태 관리, 실시간 모니터링
5. **통합 테스트 및 배포**

## 7. Prisma 7 주의사항 (트러블슈팅 기록)

- **`datasource` 블록에 `url` 사용 불가:** `prisma.config.ts`에서 설정해야 함
- **`PrismaClient` 빈 생성자 불가:** 반드시 `adapter`를 전달해야 함 (`@prisma/adapter-pg` 사용)
- **`.env` 자동 로드 안 됨:** `import 'dotenv/config'`를 명시적으로 추가해야 함
- **Seed 실행기:** `ts-node` 대신 `tsx` 사용 권장
