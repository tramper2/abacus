# 배포 가이드 — 주판 마스터

## GitHub Pages 배포 절차

### 사전 요구 사항

- Node.js 18+ 설치
- GitHub 계정 및 저장소: `https://github.com/tramper2/abacus`
- 저장소에 `gh-pages` 브랜치 쓰기 권한

---

## 방법 1: npm 스크립트 사용 (권장)

### 1단계 — 의존성 설치

```bash
cd /path/to/abacus
npm install
```

### 2단계 — 배포 실행

```bash
npm run deploy
```

이 명령은 `gh-pages` 패키지를 사용해 현재 디렉토리의 파일을 `gh-pages` 브랜치에 자동 푸시합니다.

### 3단계 — GitHub 저장소 설정 확인

1. GitHub → `tramper2/abacus` 저장소로 이동
2. **Settings** → **Pages**
3. **Source** → `gh-pages` 브랜치, `/ (root)` 선택
4. **Save** 클릭

### 4단계 — 배포 확인

약 1~2분 후: `https://tramper2.github.io/abacus` 에서 사이트 확인

---

## 방법 2: 수동 배포 (git 명령어)

```bash
# gh-pages 브랜치가 없는 경우 생성
git checkout --orphan gh-pages
git reset --hard
git commit --allow-empty -m "Initial gh-pages"
git push origin gh-pages
git checkout main

# 이후 배포 시
git subtree push --prefix . origin gh-pages
# 또는
npm run deploy
```

---

## 방법 3: GitHub Actions 자동화

`.github/workflows/deploy.yml` 파일을 생성하면 `main` 브랜치에 push할 때마다 자동 배포됩니다:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

permissions:
  contents: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./
          exclude_assets: '.github,node_modules,Doc,package*.json,*.md'
```

---

## 트러블슈팅

### 404 오류

- `gh-pages` 브랜치에 `index.html`이 있는지 확인
- Pages 설정에서 올바른 브랜치/폴더 선택 여부 확인

### 배포 후 CSS/JS가 로드 안 됨

- 경로가 상대 경로인지 확인 (`./style.css` 형식)
- 이 프로젝트는 루트 상대 경로를 사용하므로 서브디렉토리 배포 시 `base` 경로 조정 불필요

### `gh-pages` 명령어를 찾을 수 없음

```bash
npm install  # 재실행
npx gh-pages -d .  # 직접 실행
```

---

## 배포 파일 목록

배포되는 파일:
- `index.html`
- `style.css`
- `abacus.js`
- `tutorial.js`
- `practice.js`
- `app.js`

배포 제외:
- `node_modules/`
- `package.json`, `package-lock.json`
- `.git/`
- `Doc/` (선택 사항, 포함해도 무방)
- `README.md` (선택 사항)

---

## 커스텀 도메인 연결 (선택 사항)

1. DNS 공급업체에서 CNAME 레코드 추가:
   - Name: `www` (또는 원하는 서브도메인)
   - Value: `tramper2.github.io`
2. GitHub Pages Settings → Custom domain에 도메인 입력
3. **Enforce HTTPS** 체크
