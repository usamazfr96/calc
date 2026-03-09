/**
 * CALC — Modern Calculator
 * Full-featured calculator with history, keyboard support, and animations.
 */

'use strict';

// ─── State ───────────────────────────────────────────────────
const state = {
  current:        '0',
  previous:       null,
  operator:       null,
  waitingForOperand: false,
  expression:     '',
  history:        [],
  justEvaluated:  false,
};

// ─── DOM Refs ────────────────────────────────────────────────
const $result   = document.getElementById('result');
const $expr     = document.getElementById('expression');
const $histItems= document.getElementById('history-items');

// ─── Helpers ─────────────────────────────────────────────────
function formatNumber(num) {
  const n = parseFloat(num);
  if (isNaN(n)) return num;
  // Use toLocaleString only for display; keep raw for calc
  if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-6 && n !== 0)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  // Max 10 significant decimals
  const str = String(parseFloat(n.toPrecision(10)));
  return str;
}

function updateDisplay(animate = false) {
  const formatted = formatNumber(state.current);
  $result.textContent = formatted;
  $result.classList.toggle('shrink', formatted.length > 9);
  if (animate) {
    $result.classList.remove('pulse');
    void $result.offsetWidth; // reflow
    $result.classList.add('pulse');
  }
  $expr.innerHTML = state.expression || '&nbsp;';
}

function ripple(btn, e) {
  const r = document.createElement('span');
  r.className = 'ripple-effect';
  const rect = btn.getBoundingClientRect();
  r.style.left = (e.clientX - rect.left) + 'px';
  r.style.top  = (e.clientY - rect.top)  + 'px';
  btn.appendChild(r);
  setTimeout(() => r.remove(), 500);
}

function setActiveOp(opValue) {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  if (opValue) {
    document.querySelectorAll('.btn-op').forEach(b => {
      if (b.dataset.value === opValue) b.classList.add('active');
    });
  }
}

function clearActiveOp() {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
}

function pushHistory(entry) {
  state.history.unshift(entry);
  if (state.history.length > 8) state.history.pop();
  renderHistory();
}

function renderHistory() {
  $histItems.innerHTML = state.history
    .map(h => `<span class="history-item" title="${h}">${h}</span>`)
    .join('');
  // Click to recall
  $histItems.querySelectorAll('.history-item').forEach((el, i) => {
    el.addEventListener('click', () => {
      const parts = state.history[i].split('=');
      const val = parts[parts.length - 1].trim();
      state.current = val;
      state.expression = '';
      state.justEvaluated = false;
      state.waitingForOperand = false;
      state.operator = null;
      state.previous = null;
      clearActiveOp();
      updateDisplay(true);
    });
  });
}

// ─── Core Logic ──────────────────────────────────────────────
function calculate(a, op, b) {
  const fa = parseFloat(a);
  const fb = parseFloat(b);
  switch (op) {
    case '+': return fa + fb;
    case '−': return fa - fb;
    case '×': return fa * fb;
    case '÷':
      if (fb === 0) return 'Error: ÷0';
      return fa / fb;
    default:   return fb;
  }
}

// ─── Actions ─────────────────────────────────────────────────
const actions = {

  number(value) {
    if (state.waitingForOperand) {
      state.current = value;
      state.waitingForOperand = false;
    } else if (state.justEvaluated) {
      // Start fresh after equals
      state.current = value;
      state.expression = '';
      state.operator = null;
      state.previous = null;
      state.justEvaluated = false;
    } else {
      state.current = state.current === '0' ? value : state.current + value;
    }
    clearActiveOp();
    updateDisplay();
  },

  decimal() {
    if (state.waitingForOperand) {
      state.current = '0.';
      state.waitingForOperand = false;
      updateDisplay();
      return;
    }
    if (state.justEvaluated) {
      state.current = '0.';
      state.expression = '';
      state.operator = null;
      state.previous = null;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }
    if (!state.current.includes('.')) {
      state.current += '.';
      updateDisplay();
    }
  },

  operator(op) {
    state.justEvaluated = false;

    if (state.operator && !state.waitingForOperand) {
      // Chain operators
      const result = calculate(state.previous, state.operator, state.current);
      const resultStr = String(result);
      state.expression = `${formatNumber(state.previous)} ${state.operator} ${formatNumber(state.current)} ${op}`;
      state.previous = resultStr;
      state.current  = resultStr;
      $result.classList.remove('error');
    } else {
      state.expression = `${formatNumber(state.current)} ${op}`;
      state.previous = state.current;
    }

    state.operator = op;
    state.waitingForOperand = true;
    setActiveOp(op);
    updateDisplay();
  },

  equals() {
    if (!state.operator || state.waitingForOperand) return;

    const expr = `${formatNumber(state.previous)} ${state.operator} ${formatNumber(state.current)}`;
    const result = calculate(state.previous, state.operator, state.current);
    const resultStr = String(result);

    if (typeof result === 'string' && result.startsWith('Error')) {
      $result.classList.add('error');
      $result.textContent = result;
      $expr.innerHTML = expr;
      state.current = '0';
      state.operator = null;
      state.previous = null;
      state.waitingForOperand = false;
      state.expression = '';
      state.justEvaluated = false;
      clearActiveOp();
      return;
    }

    $result.classList.remove('error');
    state.expression = `${expr} =`;
    pushHistory(`${expr} = ${formatNumber(resultStr)}`);

    state.current  = resultStr;
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = true;

    clearActiveOp();
    updateDisplay(true);
  },

  'clear-all'() {
    state.current   = '0';
    state.previous  = null;
    state.operator  = null;
    state.waitingForOperand = false;
    state.expression = '';
    state.justEvaluated = false;
    $result.classList.remove('error');
    clearActiveOp();
    updateDisplay();
  },

  'toggle-sign'() {
    if (state.current === '0') return;
    state.current = state.current.startsWith('-')
      ? state.current.slice(1)
      : '-' + state.current;
    updateDisplay();
  },

  percent() {
    const val = parseFloat(state.current);
    if (isNaN(val)) return;
    state.current = String(val / 100);
    updateDisplay();
  },
};

// ─── Event: Buttons ──────────────────────────────────────────
document.getElementById('calculator').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  ripple(btn, e);

  const { action, value } = btn.dataset;
  if (!action) return;

  if (action === 'number' || action === 'operator') {
    actions[action](value);
  } else if (actions[action]) {
    actions[action]();
  }
});

// ─── Event: Keyboard ─────────────────────────────────────────
const KEY_MAP = {
  '0':'0','1':'1','2':'2','3':'3','4':'4',
  '5':'5','6':'6','7':'7','8':'8','9':'9',
  '.': 'decimal',
  ',': 'decimal',
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
  'Enter':      'equals',
  '=':          'equals',
  'Backspace':  'backspace',
  'Escape':     'clear-all',
  'Delete':     'clear-all',
  '%':          'percent',
};

document.addEventListener('keydown', e => {
  const mapped = KEY_MAP[e.key];
  if (!mapped) return;
  e.preventDefault();

  if ('0123456789'.includes(mapped)) {
    actions.number(mapped);
    flashBtn(`[data-value="${mapped}"]`);
  } else if (['+','−','×','÷'].includes(mapped)) {
    actions.operator(mapped);
    flashBtn(`[data-value="${mapped}"]`);
  } else if (mapped === 'decimal') {
    actions.decimal();
    flashBtn('[data-action="decimal"]');
  } else if (mapped === 'equals') {
    actions.equals();
    flashBtn('[data-action="equals"]');
  } else if (mapped === 'clear-all') {
    actions['clear-all']();
    flashBtn('[data-action="clear-all"]');
  } else if (mapped === 'percent') {
    actions.percent();
    flashBtn('[data-action="percent"]');
  } else if (mapped === 'backspace') {
    if (state.waitingForOperand || state.justEvaluated) return;
    if (state.current.length > 1) {
      state.current = state.current.slice(0, -1);
    } else {
      state.current = '0';
    }
    updateDisplay();
    flashBtn('[data-action="clear-all"]');
  }
});

function flashBtn(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add('active');
  setTimeout(() => btn.classList.remove('active'), 120);
}

// ─── Init ────────────────────────────────────────────────────
updateDisplay();