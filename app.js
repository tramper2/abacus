/**
 * app.js — Main Application Controller
 * Handles navigation, page initialization, and global state.
 */

'use strict';

/* ===================================================
   GLOBAL STATE
   =================================================== */
const AppState = {
  currentPage: 'home',
  sessions: 0,
  learnAbacus: null,
  practiceManager: null,
  tutorialManager: null,
  miniAbacus: null,
};

/* ===================================================
   NAVIGATION
   =================================================== */
function navigate(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target page
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });

  // Close mobile menu
  document.getElementById('nav-links')?.classList.remove('open');
  document.getElementById('hamburger')?.classList.remove('open');

  AppState.currentPage = page;

  // Page-specific init
  switch (page) {
    case 'learn':    initLearnPage(); break;
    case 'practice': initPracticePage(); break;
    case 'tutorial': initTutorialPage(); break;
    case 'home':     initHomePage(); break;
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Expose for tutorial.js
window.appNavigate = navigate;

/* ===================================================
   HOME PAGE INIT
   =================================================== */
function initHomePage() {
  // Mini abacus (hero)
  if (!AppState.miniAbacus) {
    AppState.miniAbacus = createMiniAbacus('hero-mini-abacus');
    // Demo animation: count up
    let demoVal = 0;
    const demoVals = [3, 27, 142, 8, 56, 0];
    let demoIdx = 0;
    setInterval(() => {
      AppState.miniAbacus.setValue(demoVals[demoIdx]);
      const el = document.getElementById('hero-display');
      if (el) el.textContent = demoVals[demoIdx].toLocaleString('ko-KR');
      demoIdx = (demoIdx + 1) % demoVals.length;
    }, 2500);
  }

  // Animate stats from localStorage
  const stored = JSON.parse(localStorage.getItem('abacus-stats') || '{}');
  animateCounter('stat-sessions', stored.sessions || 0);
  animateCounter('stat-correct', stored.correct || 0);
  animateCounter('stat-streak', stored.streak || 0);
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el || target === 0) return;
  let current = 0;
  const step = Math.ceil(target / 30);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 40);
}

/* ===================================================
   LEARN PAGE INIT
   =================================================== */
function initLearnPage() {
  if (!AppState.learnAbacus) {
    AppState.learnAbacus = new Abacus('learn-abacus', {
      cols: 7, scale: 0.85,
      onChange: (val) => {
        const el = document.getElementById('learn-value');
        if (el) el.textContent = val.toLocaleString('ko-KR');
        checkLearnTarget(val);
      },
    });
  }
}

let learnMode = 'free';
let learnTargetValue = null;
let learnTargetList = [];
let learnTargetIdx = 0;

function checkLearnTarget(val) {
  if (learnMode === 'free') return;
}

function generateLearnTarget(mode) {
  const lists = {
    number: [1, 5, 3, 7, 9, 4, 6, 8, 2, 0].map(n => n + Math.floor(Math.random() * 90)),
    place: [10, 50, 100, 500, 1000, 250, 777, 42, 305, 1234],
  };
  learnTargetList = lists[mode] ?? [];
  learnTargetIdx = 0;
  setLearnTarget(learnTargetList[0] ?? 0);
}

function setLearnTarget(n) {
  learnTargetValue = n;
  const el = document.getElementById('target-number');
  if (el) el.textContent = n.toLocaleString('ko-KR');
}

/* Learn page events */
document.addEventListener('DOMContentLoaded', () => {

  // ── Navigation events ──────────────────────────
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(link.dataset.page);
    });
  });

  // Hero buttons
  document.getElementById('btn-start-learn')?.addEventListener('click', () => navigate('learn'));
  document.getElementById('btn-tutorial')?.addEventListener('click', () => navigate('tutorial'));

  // Feature card buttons
  document.querySelectorAll('.btn-feature').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.target));
  });

  // Hamburger
  const ham = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  ham?.addEventListener('click', () => {
    ham.classList.toggle('open');
    navLinks?.classList.toggle('open');
  });

  // ── Learn page ─────────────────────────────────
  document.getElementById('learn-mode-selector')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-btn');
    if (!btn) return;
    document.querySelectorAll('#learn-mode-selector .mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    learnMode = btn.dataset.mode;

    const targetDisplay = document.getElementById('target-display');
    const instructionEl = document.getElementById('instruction-text');
    const fb = document.getElementById('learn-feedback');
    if (fb) fb.style.display = 'none';

    if (learnMode === 'free') {
      if (targetDisplay) targetDisplay.style.display = 'none';
      if (instructionEl) instructionEl.textContent = '주판의 구슬을 클릭하여 숫자를 자유롭게 표현해 보세요.';
    } else {
      if (targetDisplay) targetDisplay.style.display = 'block';
      generateLearnTarget(learnMode);
      const msgs = {
        number: '목표 숫자를 주판으로 표현해 보세요!',
        place: '각 자리에 숫자를 맞게 표현해 보세요!',
      };
      if (instructionEl) instructionEl.textContent = msgs[learnMode] ?? '';
    }
  });

  document.getElementById('btn-check-learn')?.addEventListener('click', () => {
    if (!AppState.learnAbacus) return;
    const val = AppState.learnAbacus.getValue();
    const correct = val === learnTargetValue;
    const fb = document.getElementById('learn-feedback');
    if (fb) {
      fb.style.display = 'block';
      fb.className = `feedback-box ${correct ? 'correct' : 'wrong'}`;
      fb.textContent = correct ? '🎉 정답! 잘 표현했어요!' : `❌ 다시 시도해보세요! (정답: ${learnTargetValue})`;
    }
    if (correct) {
      saveStats({ correct: 1 });
      setTimeout(() => { nextLearnTarget(); }, 1000);
    }
  });

  document.getElementById('btn-next-learn')?.addEventListener('click', () => nextLearnTarget());
  document.getElementById('btn-reset-learn')?.addEventListener('click', () => AppState.learnAbacus?.reset());

  function nextLearnTarget() {
    learnTargetIdx = (learnTargetIdx + 1) % learnTargetList.length;
    setLearnTarget(learnTargetList[learnTargetIdx]);
    AppState.learnAbacus?.reset();
    const fb = document.getElementById('learn-feedback');
    if (fb) fb.style.display = 'none';
  }

  // ── Practice page ──────────────────────────────
  AppState.practiceManager = new PracticeManager();

  // ── Tutorial page ──────────────────────────────
  // TutorialManager init deferred to page activation

  // ── Init home ──────────────────────────────────
  navigate('home');

  // Session counter
  AppState.sessions++;
  saveStats({ sessions: AppState.sessions });
  const sessionEl = document.getElementById('stat-sessions');
  if (sessionEl) animateCounter('stat-sessions', AppState.sessions);
});

/* ===================================================
   PAGE-SPECIFIC ACTIVATORS
   =================================================== */
function initPracticePage() {
  // PracticeManager was already created
}

function initTutorialPage() {
  if (!AppState.tutorialManager) {
    AppState.tutorialManager = new TutorialManager();
  } else {
    AppState.tutorialManager.activate();
  }
}

/* ===================================================
   TOAST NOTIFICATIONS
   =================================================== */
window.showToast = function(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] ?? 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

/* ===================================================
   LOCAL STORAGE STATS
   =================================================== */
function saveStats(delta) {
  const stored = JSON.parse(localStorage.getItem('abacus-stats') || '{}');
  for (const [k, v] of Object.entries(delta)) {
    stored[k] = (stored[k] || 0) + v;
  }
  localStorage.setItem('abacus-stats', JSON.stringify(stored));
}
