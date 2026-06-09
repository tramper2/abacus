/**
 * tutorial.js — Tutorial Mode for the Abacus Learning App
 */

'use strict';

const TUTORIAL_STEPS = [
  {
    title: '① 주판의 구조',
    desc: '주판(소로반)의 기본 구조를 알아봅시다.',
    body: `
      <h4>주판이란?</h4>
      <p>주판은 구슬(알)을 움직여 수를 나타내고 계산하는 도구입니다. 
         우리나라와 일본에서 널리 쓰이는 <span class="highlight">소로반(Soroban)</span> 형태를 기준으로 배웁니다.</p>
      <h4>주판의 구성</h4>
      <ul>
        <li><span class="highlight">틀(Frame)</span> — 주판의 외형. 나무로 만들어져 있습니다.</li>
        <li><span class="highlight">심대(Rod)</span> — 구슬이 꿰어진 세로 막대기. 각 막대가 하나의 자릿값을 나타냅니다.</li>
        <li><span class="highlight">가름대(Separator)</span> — 주판 가운데를 가로로 나누는 가름대.</li>
        <li><span class="highlight">천주(Heaven Bead)</span> — 가름대 위의 구슬. 하나가 <span class="highlight">5</span>를 나타냅니다.</li>
        <li><span class="highlight">지주(Earth Bead)</span> — 가름대 아래의 구슬. 각각 <span class="highlight">1</span>씩을 나타냅니다.</li>
      </ul>
      <h4>오른쪽 열 → 왼쪽 열</h4>
      <ul>
        <li>가장 오른쪽 열: <span class="highlight">일의 자리 (1)</span></li>
        <li>그 왼쪽 열: <span class="highlight">십의 자리 (10)</span></li>
        <li>그 왼쪽 열: <span class="highlight">백의 자리 (100)</span></li>
        <li>이런 식으로 왼쪽으로 갈수록 10배씩 커집니다.</li>
      </ul>
    `,
    demoValue: 0,
    hint: '데모 주판을 클릭하여 구슬이 어떻게 움직이는지 살펴보세요.',
  },
  {
    title: '② 구슬의 의미',
    desc: '천주(위 구슬)와 지주(아래 구슬)가 나타내는 값을 이해해 봅시다.',
    body: `
      <h4>천주 (Heaven Bead)</h4>
      <p>가름대 <span class="highlight">위</span>에 있는 구슬 1개입니다.<br>
      구슬이 <strong>아래로 내려와</strong> 가름대에 닿으면 활성화되어 <span class="highlight">5</span>를 나타냅니다.</p>
      <h4>지주 (Earth Bead)</h4>
      <p>가름대 <span class="highlight">아래</span>에 있는 구슬 4개입니다.<br>
      구슬이 <strong>위로 올라가</strong> 가름대에 닿으면 활성화되고, 활성화된 개수만큼 값을 더합니다.</p>
      <h4>한 자리에서 표현 가능한 숫자</h4>
      <ul>
        <li>지주만 → 0, 1, 2, 3, 4</li>
        <li>천주만 → 5</li>
        <li>천주 + 지주 1개 → 6</li>
        <li>천주 + 지주 4개 → 9</li>
      </ul>
      <h4>계산식</h4>
      <p>각 자리의 값 = <span class="formula">천주×5 + 지주 활성 개수</span></p>
    `,
    demoValue: 5,
    hint: '황금 구슬(천주)을 클릭해 5를 만들어보세요. 파란 구슬(지주)을 1개씩 눌러 1~4를 추가해보세요.',
  },
  {
    title: '③ 숫자 표현하기',
    desc: '다양한 숫자를 주판으로 표현해 봅시다.',
    body: `
      <h4>1자리 숫자 표현</h4>
      <ul>
        <li><span class="highlight">0</span> — 모든 구슬 비활성</li>
        <li><span class="highlight">3</span> — 지주 3개 올리기</li>
        <li><span class="highlight">5</span> — 천주 내리기</li>
        <li><span class="highlight">7</span> — 천주 내리기 + 지주 2개 올리기</li>
        <li><span class="highlight">9</span> — 천주 내리기 + 지주 4개 올리기</li>
      </ul>
      <h4>2자리 이상 숫자</h4>
      <ul>
        <li>오른쪽 열은 <span class="highlight">일의 자리</span>, 왼쪽 열은 <span class="highlight">십의 자리</span>입니다.</li>
        <li><span class="highlight">37</span> → 십의 자리: 3, 일의 자리: 7</li>
        <li><span class="highlight">52</span> → 십의 자리: 5(천주), 일의 자리: 2(지주 2개)</li>
      </ul>
      <h4>연습해 보세요</h4>
      <p>오른쪽 데모 주판에서 숫자 <span class="highlight">37</span>을 만들어보세요!</p>
    `,
    demoValue: 37,
    hint: '주판에 37이 표시되어 있습니다. 구슬의 위치를 확인하며 3과 7이 어떻게 표현되는지 살펴보세요.',
  },
  {
    title: '④ 덧셈 방법',
    desc: '주판으로 덧셈하는 방법을 배워봅시다.',
    body: `
      <h4>기본 덧셈</h4>
      <p>왼쪽(높은 자리)부터 오른쪽(낮은 자리) 순서로 더합니다.</p>
      <h4>예시: 23 + 15 = 38</h4>
      <ul>
        <li>1. 주판에 <span class="highlight">23</span>을 표시합니다.</li>
        <li>2. 십의 자리에 <span class="highlight">1</span>을 더합니다 → 십의 자리: 3</li>
        <li>3. 일의 자리에 <span class="highlight">5</span>를 더합니다 (천주 사용) → 일의 자리: 8</li>
        <li>4. 결과: <span class="highlight">38</span></li>
      </ul>
      <h4>받아올림 (올림수)</h4>
      <ul>
        <li>한 자리가 <span class="highlight">10</span>이 되면 해당 자리를 0으로 만들고 왼쪽 자리에 1을 더합니다.</li>
        <li>예: 7 + 5 = 12 → 일의 자리 2, 십의 자리에 1 추가</li>
      </ul>
      <h4>보수 활용</h4>
      <p>주산에서는 <span class="highlight">5의 보수</span>(5를 만드는 조합)와 <span class="highlight">10의 보수</span>를 활용합니다.</p>
      <ul>
        <li>5의 보수: 1↔4, 2↔3</li>
        <li>10의 보수: 1↔9, 2↔8, 3↔7, 4↔6</li>
      </ul>
    `,
    demoValue: 23,
    hint: '주판에 23이 표시되어 있습니다. 연습 모드에서 23 + 15를 직접 풀어보세요!',
  },
  {
    title: '⑤ 뺄셈 방법',
    desc: '주판으로 뺄셈하는 방법을 배워봅시다.',
    body: `
      <h4>기본 뺄셈</h4>
      <p>왼쪽(높은 자리)부터 오른쪽(낮은 자리) 순서로 뺍니다.</p>
      <h4>예시: 56 - 23 = 33</h4>
      <ul>
        <li>1. 주판에 <span class="highlight">56</span>을 표시합니다.</li>
        <li>2. 십의 자리에서 <span class="highlight">2</span>를 뺍니다 → 십의 자리: 3</li>
        <li>3. 일의 자리에서 <span class="highlight">3</span>을 뺍니다 → 일의 자리: 3</li>
        <li>4. 결과: <span class="highlight">33</span></li>
      </ul>
      <h4>받아내림 (빌림수)</h4>
      <ul>
        <li>일의 자리가 빼는 수보다 작으면 왼쪽에서 10을 빌립니다.</li>
        <li>예: 32 - 7 → 일의 자리 2에서 7을 못 빼므로 십의 자리에서 10을 빌려 12 - 7 = 5</li>
      </ul>
      <h4>5의 보수 뺄셈</h4>
      <p>천주를 사용하는 방법:</p>
      <ul>
        <li>예: 6 - 4 = 2 → 천주 내리기(+5) 후 지주 1개 올리기(+1) = 6. 그에서 4 빼기는 지주4 내리기(직접 뺄 수 없을때 보수 활용)</li>
      </ul>
    `,
    demoValue: 56,
    hint: '주판에 56이 표시되어 있습니다. 56 - 23을 직접 계산해 33을 만들어보세요!',
  },
  {
    title: '⑥ 이제 연습해보세요!',
    desc: '배운 내용을 바탕으로 연습 모드에서 실력을 키워보세요.',
    body: `
      <h4>🎓 수고하셨습니다!</h4>
      <p>주판의 기본 구조와 사용법을 모두 배웠습니다. 이제 실제로 연습해볼 시간입니다.</p>
      <h4>추천 학습 순서</h4>
      <ul>
        <li>1️⃣ <span class="highlight">학습 모드</span> → 숫자 표현 연습으로 감각 익히기</li>
        <li>2️⃣ <span class="highlight">연습 모드 (쉬움)</span> → 1자리 덧셈·뺄셈부터 시작</li>
        <li>3️⃣ <span class="highlight">연습 모드 (보통)</span> → 2자리 혼합 연산</li>
        <li>4️⃣ <span class="highlight">스피드 연습</span> → 타이머로 속도 향상</li>
      </ul>
      <h4>💡 학습 팁</h4>
      <ul>
        <li>매일 10~15분씩 꾸준히 연습하면 빠르게 실력이 늘어납니다.</li>
        <li>5의 보수와 10의 보수를 외우면 계산이 훨씬 빨라집니다.</li>
        <li>틀려도 괜찮습니다! 반복이 핵심입니다.</li>
      </ul>
    `,
    demoValue: 12345,
    hint: '주판에 12345가 표시되어 있습니다. 이제 학습 모드와 연습 모드를 자유롭게 사용해보세요!',
  },
];

/* ===================================================
   TUTORIAL MANAGER
   =================================================== */
class TutorialManager {
  constructor() {
    this.currentStep = 0;
    this.abacus = null;
    this._init();
  }

  _init() {
    this._renderStep(0);
    this._buildDots();
    this._updateNav();
    document.getElementById('btn-tut-prev')?.addEventListener('click', () => this.prev());
    document.getElementById('btn-tut-next')?.addEventListener('click', () => this.next());
    document.getElementById('toc-list')?.addEventListener('click', (e) => {
      const item = e.target.closest('.toc-item');
      if (item) this.goTo(parseInt(item.dataset.step));
    });
    document.getElementById('btn-reset-tutorial')?.addEventListener('click', () => {
      if (this.abacus) this.abacus.reset();
    });
  }

  goTo(step) {
    this.currentStep = step;
    this._renderStep(step);
    this._updateToc(step);
    this._updateNav();
    this._updateDots();
  }

  prev() { if (this.currentStep > 0) this.goTo(this.currentStep - 1); }
  next() {
    if (this.currentStep < TUTORIAL_STEPS.length - 1) {
      this.goTo(this.currentStep + 1);
    } else {
      // Go to practice page
      if (window.appNavigate) window.appNavigate('practice');
    }
  }

  _renderStep(idx) {
    const step = TUTORIAL_STEPS[idx];
    const el = document.getElementById('tutorial-step-content');
    if (!el) return;
    el.innerHTML = `
      <div class="tutorial-step-header">
        <h2>${step.title}</h2>
        <p>${step.desc}</p>
      </div>
      <div class="tutorial-step-body">${step.body}</div>
    `;

    // Update demo abacus
    setTimeout(() => {
      if (!this.abacus) {
        this.abacus = new Abacus('tutorial-abacus', {
          cols: 7, scale: 0.7,
          onChange: (val) => {
            const el = document.getElementById('tutorial-value');
            if (el) el.textContent = val.toLocaleString('ko-KR');
          },
        });
      }
      this.abacus.setValue(step.demoValue);
      const valEl = document.getElementById('tutorial-value');
      if (valEl) valEl.textContent = step.demoValue.toLocaleString('ko-KR');
      const hintEl = document.getElementById('tutorial-hint');
      if (hintEl) hintEl.textContent = step.hint;
    }, 50);
  }

  _buildDots() {
    const el = document.getElementById('step-dots');
    if (!el) return;
    el.innerHTML = TUTORIAL_STEPS.map((_, i) =>
      `<div class="step-dot${i === 0 ? ' active' : ''}" data-step="${i}"></div>`
    ).join('');
  }
  _updateDots() {
    document.querySelectorAll('.step-dot').forEach((d, i) => d.classList.toggle('active', i === this.currentStep));
  }
  _updateToc(active) {
    document.querySelectorAll('.toc-item').forEach((el, i) => el.classList.toggle('active', i === active));
  }
  _updateNav() {
    const prevBtn = document.getElementById('btn-tut-prev');
    const nextBtn = document.getElementById('btn-tut-next');
    if (prevBtn) prevBtn.disabled = this.currentStep === 0;
    if (nextBtn) nextBtn.textContent = this.currentStep === TUTORIAL_STEPS.length - 1 ? '연습하러 가기 →' : '다음 →';
  }

  /** Called when the tutorial page is opened */
  activate() {
    if (!this.abacus) {
      setTimeout(() => {
        this.abacus = new Abacus('tutorial-abacus', {
          cols: 7, scale: 0.7,
          onChange: (val) => {
            const el = document.getElementById('tutorial-value');
            if (el) el.textContent = val.toLocaleString('ko-KR');
          },
        });
        this.abacus.setValue(TUTORIAL_STEPS[this.currentStep].demoValue);
      }, 80);
    }
  }
}

window.TutorialManager = TutorialManager;
