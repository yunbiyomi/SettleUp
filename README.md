# 정산하자

![정산하자: 누가 얼마 보낼지 영수증 한 장으로 끝내요](public/og-image.png)

모인 사람, 간 곳, 쓴 돈만 적으면 누가 얼마 보낼지 영수증 한 장으로 정리해 주는 더치페이 정산 웹앱이에요. 정리한 내용은 카카오톡이나 문자로 바로 공유할 수 있어요.

로그인이나 설치 없이 브라우저에서 바로 쓰고, 입력한 내용은 서버에 저장하지 않아요.

**바로 쓰기 → https://settle-up-umber.vercel.app/**

## 사용 흐름

1. **멤버** (`/`): 정산할 사람을 모두 적어요.
2. **정산 코스** (`/expenses`): 1차, 2차처럼 간 곳마다 장소, 금액, 참여한 사람을 적어요. 빠진 사람은 칩을 눌러 제외해요.
3. **결과** (`/result`)
   - 끝자리 처리 방식과 돈을 받을 사람, 계좌를 정해요.
   - 메시지를 확인하고 공유하거나 복사해요.

## 기능

- **차수별 참여자**: 2차에 빠진 사람은 2차 금액을 나누지 않아요.
- **끝자리 처리**
  - 단위는 정확히 / 1원 / 10원 / 100원, 방식은 반올림 / 올림 / 내림 중에서 골라요. 기본값은 10원 올림이에요.
  - 바꾸면 금액이 바로 다시 계산돼요.
- **받는 사람 지정**: 돈을 받을 멤버를 고르면 그 사람은 보내는 목록에서 빠지고, 예금주 칸이 그 사람 이름으로 채워져요.
- **메시지 두 가지**: 상세(보낼 금액, 입금 계좌, 차수별 내역) / 간단(보낼 금액, 입금 계좌)
- **공유**
  - 휴대폰에서는 기기 공유 창(카카오톡, 문자 등)이 떠요.
  - 공유 창이 없는 브라우저에서는 복사로 대신해요.
- **항목 수정**: 이미 적은 장소를 그 자리에서 고칠 수 있어요.
- **라이트 / 다크 테마**

### 계산 방식

- 항목마다 `금액 ÷ 참여 인원`을 구한 뒤 끝자리를 처리하고, 멤버별로 더해요.
  - 그래서 상세 메시지의 차수별 금액을 더하면 합계와 정확히 맞아요.
  - 대신 끝자리를 올리거나 내리면 전체 합이 실제 쓴 돈과 몇십 원 다를 수 있어요.
- 계산 로직은 화면과 분리된 순수 함수(`src/utils/settle.ts`)이고, 테스트(`settle.test.ts`)로 검증해요.

## 기술 스택

| 영역 | 사용 |
|---|---|
| 앱 | React 19, TypeScript, Vite |
| 라우팅 | React Router v7 (`createBrowserRouter`) |
| 상태 | React Context (`SettlementProvider`) |
| 스타일 | 순수 CSS + CSS 변수 (라이트/다크) |
| 글꼴 | IBM Plex Sans KR(한글), Geist Mono(숫자), `@fontsource`로 번들 |
| 테스트 | Vitest |
| 배포 | Vercel |

## 시작하기

Node 22가 필요해요 (`.nvmrc`).

```bash
nvm use
npm install
npm run dev        # http://localhost:5173
```

### 명령어

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run dev:seed` | 샘플 데이터(멤버 4명, 항목 10개)를 넣은 정산 코스 화면을 바로 열어요 |
| `npm run build` | 타입 검사 후 배포용 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과를 로컬에서 확인 |
| `npm test` | 테스트 한 번 실행 |
| `npm run test:watch` | 파일을 고칠 때마다 테스트 다시 실행 |
| `npm run lint` | ESLint |
| `npm run format` | Prettier로 전체 정리 |

### 개발용 샘플 데이터

개발 서버에서 주소에 `?seed=N`을 붙이면 멤버 4명과 항목 N개(최대 50개)로 시작해요. 배포 빌드에는 들어가지 않아요.

```
http://localhost:5173/expenses?seed=10
http://localhost:5173/result?seed=3
```

## 폴더 구조

```
src/
  page/         MemberPage, ExpensesPage, ResultPage
  components/   ReceiptLayout(공통 영수증 레이아웃), Avatar, ThemeToggle
  context/      정산 상태(멤버, 항목, 끝자리 규칙, 계좌, 받는 사람)
  utils/        settle(계산), message(공유 메시지), format, theme  + 테스트
  types/        Member, ExpenseInfo, RoundingRule, Account 등 (index.ts로 re-export)
  constants/    은행 목록
  style/        index.css(토큰), receipt.css(공통 부품), 페이지별 CSS
  dev/          개발용 샘플 데이터
public/         og-image.png(링크 미리보기), apple-touch-icon.png
design/         미리보기 이미지와 아이콘을 그린 원본 HTML
```

## 배포

Vercel에 GitHub 저장소를 연결해 두었어요. `main`에 push하면 자동으로 다시 배포돼요.

- **`vercel.json`**: 어떤 주소로 들어와도 `index.html`을 돌려줘요. `/result` 같은 주소에서 새로고침해도 404가 나지 않아요.
- **링크 미리보기 주소**: `index.html`의 `%SITE_URL%`은 빌드할 때 `vite.config.ts`가 배포 주소로 바꿔요.
  - 기본은 Vercel의 `VERCEL_PROJECT_PRODUCTION_URL`이에요.
  - 개인 도메인을 쓰면 Vercel 환경 변수 `SITE_URL`에 그 주소를 넣으면 돼요.
- **카카오톡 미리보기 캐시**: 미리보기 이미지나 문구를 바꾼 뒤에는 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 캐시를 초기화해야 카카오톡에 반영돼요.

## 앞으로 할 것

- 새로고침해도 입력한 내용이 남도록 브라우저에 저장
- 차수별 결제자 지정 (1차는 철수, 2차는 영희가 결제한 경우)
- 장소 순서 바꾸기, 항목 안에서 품목별 분배 (술값 제외 등)
- 은행 검색, 영수증 사진으로 금액 입력(OCR)
