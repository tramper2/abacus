/**
 * practice.js — Practice Mode for the Abacus Learning App
 */

'use strict';

/* ===================================================
   PROBLEM GENERATOR
   =================================================== */
class ProblemGenerator {
  static generate(op, difficulty) {
    const range = { easy: [1, 9], medium: [10, 99], hard: [100, 999] };
    const [lo, hi] = range[difficulty] ?? range.medium;

    const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

    let a, b, answer, opSymbol, expression;

    switch (op) {
      case 'add':
        a = rand(lo, hi);
        b = rand(lo, hi);
        answer = a + b;
        opSymbol = '+';
        break;

      case 'sub':
        a = rand(lo, hi);
        b = rand(lo, a); // ensure b <= a for non-negative result
        answer = a - b;
        opSymbol = '-';
        break;

      case 'addsub':
        if (Math.random() < 0.5) {
          a = rand(lo, hi);
          b = rand(lo, hi);
          answer = a + b;
          opSymbol = '+';
        } else {
          a = rand(lo, hi);
          b = rand(lo, a);
          answer = a - b;
          opSymbol = '-';
        }
        break;

      case 'mul': {
        const mulRange = { easy: [1, 9], medium: [2, 12], hard: [2, 25] };
        const [mlo, mhi] = mulRange[difficulty] ?? mulRange.easy;
        a = rand(1, mhi);
        b = rand(1, mhi);
        answer = a * b;
        opSymbol = '×';
        break;
      }

      default:
        a = rand(lo, hi); b = rand(lo, hi); answer = a + b; opSymbol = '+';
    }

    return { a, b, answer, opSymbol };
  }
}

/* ===================================================
   PRACTICE MANAGER
   =================================================== */
class PracticeManager {
  constructor() {
    this.abacus = null;
    this.currentProblem = null;
    this.score = { correct: 0, wrong: 0, streak: 0 };
    this.history = [];
    this.timerInterval = null;
    this.timerRemaining = 0;
    this.isRunning = false;

    this._bindUI();
  }

  _bindUI() {
    document.getElementById('btn-start-practice')?.addEventListener('click', () => this.start());
    document.getElementById('btn-submit')?.addEventListener('click', () => this.submit());
    document.getElementById('btn-skip')?.addEventListener('click', () => this.nextProblem());
    document.getElementById('btn-reset-practice')?.addEventListener('click', () => this.abacus?.reset());
    document.getElementById('timer-toggle')?.addEventListener('change', (e) => {
      const s = document.getElementById('timer-settings');
      if (s) s.style.display = e.target.checked ? 'block' : 'none';
    });
  }

  start() {
    this.score = { correct: 0, wrong: 0, streak: 0 };
    this.history = [];
    this.isRunning = true;

    this._updateScoreUI();
    this._clearHistory();

    // Init abacus
    if (!this.abacus) {
      this.abacus = new Abacus('practice-abacus', {
        cols: 7, scale: 0.75,
        onChange: (val) => {
          const el = document.getElementById('practice-value');
          if (el) el.textContent = val.toLocaleString('ko-KR');
        },
      });
    } else {
      this.abacus.reset();
    }

    // Show answer section
    const answerSection = document.getElementById('answer-section');
    if (answerSection) answerSection.style.display = 'flex';

    // Handle timer
    const useTimer = document.getElementById('timer-toggle')?.checked;
    if (useTimer) {
      const duration = parseInt(document.getElementById('timer-duration')?.value ?? '60');
      this._startTimer(duration);
    } else {
      this._stopTimer();
    }

    this.nextProblem();

    window.showToast('연습 시작!', 'success');
  }

  nextProblem() {
    const op = document.querySelector('input[name="op"]:checked')?.value ?? 'add';
    const diff = document.getElementById('difficulty-select')?.value ?? 'medium';
    this.currentProblem = ProblemGenerator.generate(op, diff);
    this._renderProblem(this.currentProblem);

    // Reset abacus and feedback
    if (this.abacus) this.abacus.reset();
    const fb = document.getElementById('practice-feedback');
    if (fb) fb.style.display = 'none';
  }

  submit() {
    if (!this.currentProblem || !this.isRunning) return;
    const userAnswer = this.abacus?.getValue() ?? 0;
    const correct = userAnswer === this.currentProblem.answer;

    this._recordResult(correct, userAnswer);
    this._showFeedback(correct, userAnswer);
    this._addHistory(correct, userAnswer);
    this._updateScoreUI();

    // Auto advance after delay
    setTimeout(() => this.nextProblem(), 1400);
  }

  _recordResult(correct, userAnswer) {
    if (correct) {
      this.score.correct++;
      this.score.streak++;
    } else {
      this.score.wrong++;
      this.score.streak = 0;
    }
    this.history.unshift({ problem: this.currentProblem, userAnswer, correct });
  }

  _showFeedback(correct, userAnswer) {
    const fb = document.getElementById('practice-feedback');
    if (!fb) return;
    fb.style.display = 'block';
    fb.className = `feedback-box ${correct ? 'correct' : 'wrong'}`;
    if (correct) {
      const msgs = ['🎉 정답입니다!', '✅ 잘했어요!', '🌟 훌륭합니다!', '👏 맞았습니다!'];
      fb.textContent = msgs[Math.floor(Math.random() * msgs.length)];
    } else {
      fb.textContent = `❌ 오답! 정답은 ${this.currentProblem.answer.toLocaleString('ko-KR')} 이었습니다.`;
    }
  }

  _addHistory(correct, userAnswer) {
    const { a, b, opSymbol, answer } = this.currentProblem;
    const list = document.getElementById('history-list');
    if (!list) return;

    const emptyEl = list.querySelector('.history-empty');
    if (emptyEl) emptyEl.remove();

    const li = document.createElement('li');
    li.className = `history-item ${correct ? 'correct' : 'wrong'}`;
    li.innerHTML = `
      <span class="history-badge">${correct ? '✓' : '✗'}</span>
      <span class="history-expr">${a} ${opSymbol} ${b}</span>
      <span class="history-ans">내 답: ${userAnswer} / 정답: ${answer}</span>
    `;
    list.prepend(li);
  }

  _clearHistory() {
    const list = document.getElementById('history-list');
    if (list) list.innerHTML = '<li class="history-empty">아직 풀이 기록이 없습니다.</li>';
  }

  _renderProblem({ a, b, opSymbol }) {
    const el = document.getElementById('problem-display');
    if (!el) return;
    el.innerHTML = `
      <div class="problem-content">
        <div class="problem-operands">
          <span class="problem-num">${a.toLocaleString('ko-KR')}</span>
          <span class="problem-op">${opSymbol}</span>
          <span class="problem-num">${b.toLocaleString('ko-KR')}</span>
        </div>
        <div class="problem-line"></div>
        <div class="problem-equal">= ?</div>
      </div>
    `;
  }

  _updateScoreUI() {
    const { correct, wrong, streak } = this.score;
    const total = correct + wrong;
    const pct = total > 0 ? Math.round((correct / total) * 100) : null;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('score-correct', correct);
    set('score-wrong', wrong);
    set('score-streak', streak);
    set('score-pct', pct !== null ? `${pct}%` : '—');

    // Update home stats too
    set('stat-correct', correct);
    set('stat-streak', streak);
  }

  /* ----- Timer ----- */
  _startTimer(duration) {
    this._stopTimer();
    this.timerRemaining = duration;

    const wrap = document.getElementById('timer-bar-wrap');
    const bar  = document.getElementById('timer-bar');
    const text = document.getElementById('timer-text');
    if (wrap) wrap.style.display = 'block';

    const update = () => {
      const pct = (this.timerRemaining / duration) * 100;
      if (bar) bar.style.width = `${pct}%`;
      if (text) text.textContent = this.timerRemaining;
      if (pct < 30) { if (bar) bar.style.background = 'linear-gradient(90deg, #ef4444, #f87171)'; }
      else if (pct < 60) { if (bar) bar.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)'; }
      else { if (bar) bar.style.background = 'linear-gradient(90deg, #6366f1, #818cf8)'; }
    };

    update();
    this.timerInterval = setInterval(() => {
      this.timerRemaining--;
      update();
      if (this.timerRemaining <= 0) {
        this._stopTimer();
        this._timeUp();
      }
    }, 1000);
  }

  _stopTimer() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
    const wrap = document.getElementById('timer-bar-wrap');
    if (wrap) wrap.style.display = 'none';
  }

  _timeUp() {
    this.isRunning = false;
    const { correct, wrong } = this.score;
    const total = correct + wrong;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    window.showToast(`⏰ 시간 종료! 정답률: ${pct}%`, 'info');
    const el = document.getElementById('problem-display');
    if (el) el.innerHTML = `
      <div class="problem-content" style="text-align:center">
        <div style="font-size:2rem;margin-bottom:8px">⏰</div>
        <div style="font-size:1.2rem;font-weight:700;color:var(--color-primary)">시간 종료!</div>
        <div style="color:var(--text-secondary);margin-top:8px">${correct}문제 정답 / ${total}문제 풀이 (${pct}%)</div>
      </div>
    `;
  }

  /** Called when the practice page is activated */
  activate() {
    if (!this.abacus && document.getElementById('practice-abacus')) {
      // Wait for layout
    }
  }
}

window.PracticeManager = PracticeManager;
