# 설계 문서 — 주판 마스터

## 아키텍처 개요

### 단일 페이지 앱 (SPA) 구조

프레임워크 없이 순수 JavaScript로 구현한 SPA입니다.  
페이지 전환은 CSS `display` 토글 방식으로 처리합니다.

```
index.html
  ├── page-home      (홈/랜딩)
  ├── page-learn     (학습 모드)
  ├── page-practice  (연습 모드)
  └── page-tutorial  (사용법)
```

### 모듈 구조

```
abacus.js      ← 핵심 주판 컴포넌트 (독립 모듈)
tutorial.js    ← 튜토리얼 데이터 + TutorialManager 클래스
practice.js    ← ProblemGenerator + PracticeManager 클래스
app.js         ← AppState, navigate(), 이벤트 바인딩
```

---

## Abacus 컴포넌트 설계

### 클래스: `Abacus`

```javascript
new Abacus(containerId, {
  cols: 7,           // 열 개수 (기본 7)
  scale: 1,          // SVG 스케일
  onChange: fn,      // 값 변경 콜백
  readonly: false,   // 읽기 전용
})
```

### 주판 구조 (소로반 1-4)

- 천주 (Heaven Bead): 가름대 위, 1개, 값 = 5
- 지주 (Earth Bead):  가름대 아래, 4개, 각 값 = 1
- 열당 표현 가능 숫자: 0 ~ 9

### 값 계산 공식

```
column_digit = heavenState[c] × 5 + earthState[c]
total_value  = Σ column_digit[c] × 10^(cols-1-c)
```

### 상태 관리

```javascript
heavenState: number[]   // 0 or 1, 열마다 하나
earthState:  number[]   // 0..4, 활성화된 지주 개수
```

### SVG 렌더링

- `<defs>`: 그라디언트, 필터 정의
- `<rect>`: 프레임, 가름대
- `<line>`: 심대 (Rod)
- `<g>` + `<ellipse>`: 구슬 (Bead) — hover/active 상태 CSS로 처리
- `transform: translate(x, y)`: 구슬 위치 이동 (CSS transition 적용)

---

## 디자인 시스템

### 컬러 팔레트

| 토큰 | 값 | 용도 |
|------|-----|------|
| `--color-primary` | `#f59e0b` | 황금 (천주, 강조) |
| `--color-secondary` | `#6366f1` | 인디고 (지주, 보조) |
| `--bg-base` | `#0a0e1a` | 메인 배경 |
| `--bg-card` | `rgba(255,255,255,0.04)` | 카드 패널 |

### 반응형 브레이크포인트

| 크기 | 너비 | 변경 사항 |
|------|------|-----------|
| Desktop | > 1100px | 풀 레이아웃 |
| Tablet | 600–1100px | 사이드바 숨김 |
| Mobile | < 600px | 단일 컬럼 |

---

## 데이터 저장

`localStorage` 사용 (서버 불필요):

```json
{
  "sessions": 5,
  "correct": 42,
  "streak": 7
}
```

키: `abacus-stats`
