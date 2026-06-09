# 주판 마스터 — 온라인 주산 학습 웹앱

> **인터랙티브 주판으로 수학을 재미있게 배워보세요!**  
> GitHub Pages 기반 순수 HTML/CSS/JavaScript 웹앱

🔗 **라이브 데모**: [https://tramper2.github.io/abacus](https://tramper2.github.io/abacus)

---

## ✨ 주요 기능

| 기능 | 설명 |
|------|------|
| 🧮 **인터랙티브 주판** | SVG 기반 클릭형 주판 — 구슬을 클릭하여 숫자 표현 |
| 📚 **학습 모드** | 숫자 표현 및 자릿값 연습, 자유 연습 |
| 🏋️ **연습 모드** | 덧셈·뺄셈·곱셈 문제 자동 출제, 타이머 기능 |
| 📖 **튜토리얼** | 6단계 주산 기초 학습 가이드 |
| 📊 **점수 추적** | 정답률, 연속 정답, 학습 세션 기록 |
| 📱 **반응형** | 모바일·태블릿·데스크탑 완전 지원 |

---

## 🎨 디자인 특징

- **다크 테마** — 딥 네이비 배경 + 황금/인디고 포인트 컬러
- **Glassmorphism** — 반투명 패널과 블러 효과
- **마이크로 애니메이션** — 구슬 클릭, 정답 피드백, 배경 오브 플로팅
- **SVG 주판** — 목재 질감 프레임, 황금 천주, 인디고 지주

---

## 🚀 빠른 시작

### 로컬 실행

```bash
git clone https://github.com/tramper2/abacus.git
cd abacus
# 아무 HTTP 서버로 열기 (예: VS Code Live Server)
# 또는:
python -m http.server 8000
# → http://localhost:8000 접속
```

### GitHub Pages 배포

```bash
npm install
npm run deploy
```

---

## 📁 프로젝트 구조

```
abacus/
├── index.html      # 메인 HTML (단일 페이지 앱)
├── style.css       # 전역 스타일시트
├── abacus.js       # SVG 주판 컴포넌트
├── tutorial.js     # 튜토리얼 로직 (6단계)
├── practice.js     # 연습 모드 + 문제 생성기
├── app.js          # 메인 앱 컨트롤러 + 네비게이션
├── package.json    # gh-pages 배포 설정
└── Doc/
    ├── DESIGN.md       # 설계 문서
    ├── FEATURES.md     # 기능 명세
    └── DEPLOYMENT.md   # 배포 가이드
```

---

## 🧮 주판(소로반) 소개

**소로반(Soroban)** 은 일본에서 발전한 1-4 구조의 주판입니다.  
가름대 위에 천주 1개(값: 5), 아래에 지주 4개(각 값: 1)로 구성됩니다.

```
┌─────────────────────────────┐
│  ○  ○  ○  ○  ○  ○  ○  ← 천주 (5)
├─────────────────────────────┤  ← 가름대
│  ○  ○  ○  ○  ○  ○  ○  ← 지주 (1)
│  ○  ○  ○  ○  ○  ○  ○
│  ○  ○  ○  ○  ○  ○  ○
│  ○  ○  ○  ○  ○  ○  ○
└─────────────────────────────┘
  백만 십만  만  천  백  십  일
```

---

## 🛠️ 기술 스택

- **HTML5** — 시맨틱 마크업, SEO 메타태그
- **CSS3** — CSS Variables, Flexbox/Grid, 애니메이션
- **Vanilla JavaScript** — 프레임워크 없음, 순수 ES6+
- **SVG** — 인터랙티브 주판 렌더링
- **GitHub Pages** — 정적 호스팅

---

## 📚 문서

- [설계 문서](Doc/DESIGN.md)
- [기능 명세](Doc/FEATURES.md)
- [배포 가이드](Doc/DEPLOYMENT.md)

---

## 📄 라이선스

MIT License © 2025 tramper2

---

<p align="center">Made with ❤️ for learners of all ages</p>
