# 오프라인 파티 현장 실시간 상호작용 MVP 구현 계획

본 계획은 오프라인 파티 현장에서 사용되는 'QR 접속 기반 실시간 상호작용 MVP 서비스'의 아키텍처 설계 및 구현 방향을 정의합니다. 
빠른 MVP 검증이라는 비즈니스 목표를 달성함과 동시에, 현대적인 프론트엔드/백엔드 스택(Next.js, NestJS)을 학습하고 실시간 트래픽 처리 역량을 포트폴리오로 자산화하는 것이 핵심 목적입니다.

## 🎯 MVP 기획 확정 사항 (User Confirmed)

> [!NOTE]
> 유저 피드백에 따라 다음 기획 사항이 확정되었습니다.
> *   **파티 규모:** 단일 활성 파티 기준으로 설계하여 속도감 있는 MVP 구현에 집중합니다.
> *   **사용자 인증:** 복잡한 가입 절차 없이, 임시 세션 (브라우저 LocalStorage 기반 UUID)을 사용한 익명 참여 방식을 채택합니다.
> *   **관리자 계정:** 간편한 특정 Secret Key (또는 발급된 보안 URL)를 통한 접근 방식을 사용합니다.

## 🚀 확정된 기술 스택 (Tech Stack)

> [!NOTE]
> 유저 결정에 따라 다음 스택으로 프로젝트를 진행합니다.
> *   **Frontend:** Next.js (React) + TypeScript + Tailwind CSS (빠른 모바일 UI 구현)
> *   **Backend:** Node.js (NestJS) + TypeScript + Socket.io (Spring과 유사한 아키텍처로 빠른 적응 및 실시간 통신 구현)
> *   **Database & ORM:** PostgreSQL + Prisma ORM (빠른 스키마 정의 및 강력한 타입 안정성)
> *   **Concurrency & Ranking:** PostgreSQL 단독 처리 (Prisma 트랜잭션 등을 활용한 동시성 제어, Redis 배제)

---

## Proposed Architecture

### 1. System Components
*   **Mobile Web Client:** Next.js 기반 모바일 최적화 SPA. Socket.io 클라이언트를 탑재하여 실시간 알림 수신.
*   **Admin Web Client:** 파티 현황 모니터링 및 제어를 위한 데스크탑/태블릿 최적화 대시보드.
*   **API Server:** NestJS 기반 RESTful API (사용자 등록, 통계 조회 등) 및 Socket.io 이벤트 브로커 (실시간 알림).
*   **Data Store:** 
    *   **PostgreSQL:** 영구 보존 데이터 및 현재 상태 데이터 (유저 정보, 쪽지/액션 로그, 랭킹 정보).

### 2. Database Schema (PostgreSQL via Prisma)
*   **`Party`**: 파티 기본 정보 및 상태 (시작시간, 종료시간, 현재 상태 등).
*   **`User`**: 유저 기본 정보 (세션 식별자 UUID, 닉네임, 신청 상태, 닉네임 변경 남은 횟수).
*   **`Message`**: 쪽지 전송 이력 (보낸 유저 ID, 받는 유저 ID, 내용, 발송 시간, 읽음 상태).
*   **`Interaction`**: 큐피트 및 호감도 발송 이력 (발신자, 수신자, 타입: CUPID/LIKE).

### 3. Real-time Communication Strategy (Socket.io)
Socket.io Room 및 Event를 활용하여 다음을 운용합니다.
*   `party-room` (Room): 파티 카운트다운 타이머 동기화, 실시간 호감도 랭킹 브로드캐스트 (전체 대상).
*   `user-{uuid}` (Room): 개인별 쪽지 수신 알림, 큐피트/호감도 수신 알림 (개인 대상).

## Verification Plan

### Automated Tests
*   `InteractionServiceTest`: 다수의 유저가 동시에 큐피트/호감도를 전송할 때, 기본 제한 횟수(예: 2회, 3회)를 초과하지 않도록 하는 동시성 제어 로직 단위/통합 테스트 (Prisma Transaction 검증).

### Manual Verification
*   **실시간 양방향 통신 검증:** 브라우저 탭을 여러 개(유저 A, B, 관리자) 띄운 상태에서 유저 A가 B에게 쪽지를 보냈을 때, 새로고침 없이 B의 화면에 알림이 뜨는지 확인.
*   **모바일 반응형 검증:** 크롬 모바일 에뮬레이터에서 QR코드 진입 시뮬레이션을 통해 모바일 화면 레이아웃과 버튼 터치 영역이 적절한지 확인.
