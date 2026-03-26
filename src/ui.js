/**
 * ui.js - All DOM rendering and event binding for the dashboard
 */

import { state } from './state.js';
import { getRemainingTime } from './commitment.js';

let timerInterval = null;

// ─── Error messages (single source of truth) ──────────────────────────────

const ERROR_MESSAGES = {
  walletNotConnected: '⚠️ Please connect your wallet first.',
  emptyGoal: '⚠️ Goal cannot be empty.',
  invalidAmount: '⚠️ Please enter a valid stake amount (> 0).',
  missingDeadline: '⚠️ Please select a deadline.',
  pastDeadline: '⚠️ Deadline must be in the future.',
  alreadyActive: '⚠️ You already have an active commitment.',
  alreadyResolved: '⚠️ This commitment has already been resolved.',
  noCommitment: '⚠️ No active commitment found.',
  withdrawNotAllowed: '⚠️ You can only withdraw from a successful commitment.',
};

export function showInlineError(errorKey) {
  const msg = ERROR_MESSAGES[errorKey] || errorKey;
  const el = document.getElementById('inline-error');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

export function clearInlineError() {
  const el = document.getElementById('inline-error');
  if (el) el.classList.add('hidden');
}

// ─── Toast for action feedback ───────────────────────────────────────────────

export function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-bold shadow-2xl transition-all duration-300
    ${type === 'success' ? 'bg-primary text-on-primary' : 'bg-error text-on-error'}`;
  toast.classList.remove('opacity-0', 'translate-y-4');
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
  }, 3000);
}

// ─── Wallet UI ───────────────────────────────────────────────────────────────

export function renderWallet() {
  const btn = document.getElementById('connect-wallet-btn');
  if (!btn) return;
  if (state.wallet) {
    btn.textContent = state.wallet;
    btn.title = 'Click to disconnect';
    btn.style.fontSize = '0.75rem';
  } else {
    btn.textContent = 'Connect Wallet';
    btn.style.fontSize = '';
    btn.title = '';
  }
}

// ─── Transaction status ──────────────────────────────────────────────────────

export function showTxPending() {
  const tx = document.getElementById('tx-status');
  if (!tx) return;
  tx.innerHTML = `
    <div class="flex items-center gap-3">
      <div class="relative w-8 h-8 flex-shrink-0">
        <div class="absolute inset-0 border-2 border-primary/20 rounded-full"></div>
        <div class="absolute inset-0 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
      <div>
        <p class="text-sm font-bold">Confirming Stake...</p>
        <p class="text-xs text-on-surface-variant">Simulating blockchain confirmation</p>
      </div>
    </div>
    <span class="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full flex-shrink-0">Pending</span>
  `;
  tx.classList.remove('hidden');
  tx.classList.add('flex');
}

export function showTxSuccess(message) {
  const tx = document.getElementById('tx-status');
  if (!tx) return;
  tx.innerHTML = `
    <div class="flex items-center gap-3">
      <span class="material-symbols-outlined text-primary" style="font-variation-settings:'FILL' 1">verified</span>
      <div>
        <p class="text-sm font-bold">${message}</p>
        <p class="text-xs text-on-surface-variant">The chain has been updated.</p>
      </div>
    </div>
    <span class="text-xs font-bold text-secondary bg-secondary/10 px-3 py-1 rounded-full flex-shrink-0">Confirmed</span>
  `;
  tx.classList.remove('hidden');
  tx.classList.add('flex');
  setTimeout(() => {
    tx.classList.add('hidden');
    tx.classList.remove('flex');
  }, 4000);
}

export function hideTx() {
  const tx = document.getElementById('tx-status');
  if (tx) { tx.classList.add('hidden'); tx.classList.remove('flex'); }
}

// ─── Pressure meter ──────────────────────────────────────────────────────────

function renderPressureMeter(amount) {
  const fill = document.getElementById('pressure-meter-fill');
  const label = document.getElementById('pressure-meter-level');
  if (!fill || !label) return;

  let width, levelText, color;
  if (amount >= 50) {
    width = '92%'; levelText = 'Intense 🔥'; color = 'from-error to-yellow-500';
  } else if (amount >= 10) {
    width = '52%'; levelText = 'Warning ⚡'; color = 'from-yellow-400 to-primary';
  } else {
    width = '18%'; levelText = 'Calm 🌊'; color = 'from-secondary to-primary';
  }

  fill.style.width = width;
  fill.className = `h-full bg-gradient-to-r ${color} rounded-full shadow-[0_0_12px_rgba(208,188,255,0.4)] transition-all duration-700`;
  label.textContent = levelText;
}

// ─── Countdown timer ─────────────────────────────────────────────────────────

function updateTimer() {
  if (!state.commitment || state.commitment.status !== 'ACTIVE') return;
  const t = getRemainingTime(state.commitment.deadline);
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val).padStart(2, '0');
  };
  set('timer-d', t.days);
  set('timer-h', t.hours);
  set('timer-m', t.minutes);
  set('timer-s', t.seconds);
}

// ─── Activity feed ───────────────────────────────────────────────────────────

function renderActivityFeed() {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;

  if (!state.activityLog || state.activityLog.length === 0) {
    feed.innerHTML = `<p class="text-on-surface-variant/50 text-sm text-center py-4">No activity yet.</p>`;
    return;
  }

  feed.innerHTML = state.activityLog.map(entry => {
    const time = new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `
      <div class="flex items-start gap-3 py-2 border-b border-outline-variant/10 last:border-0">
        <span class="material-symbols-outlined text-primary text-base mt-0.5">fiber_manual_record</span>
        <div>
          <p class="text-sm text-on-surface">${entry.message}</p>
          <p class="text-xs text-on-surface-variant/60">${time}</p>
        </div>
      </div>
    `;
  }).join('');
}

// ─── Status badge helper ─────────────────────────────────────────────────────

function renderStatusBadge(status) {
  const badge = document.getElementById('status-badge');
  if (!badge) return;

  const configs = {
    ACTIVE:  { text: 'ACTIVE',   cls: 'bg-primary/20 text-primary' },
    SUCCESS: { text: 'SUCCESS',  cls: 'bg-secondary/20 text-secondary' },
    FAILED:  { text: 'FAILED',   cls: 'bg-error/20 text-error' },
  };
  const cfg = configs[status] || configs.ACTIVE;
  badge.textContent = cfg.text;
  badge.className = `text-xs font-bold px-3 py-1 rounded-full tracking-widest uppercase ${cfg.cls}`;
}

// ─── Main dashboard render ───────────────────────────────────────────────────

export function renderDashboard() {
  renderWallet();
  renderActivityFeed();

  const emptyWallet = document.getElementById('empty-wallet');
  const dashContent = document.getElementById('dashboard-content');

  // Show "connect wallet" gate if no wallet
  if (!state.wallet) {
    if (emptyWallet) emptyWallet.classList.remove('hidden');
    if (dashContent) dashContent.classList.add('hidden');
    return;
  }

  if (emptyWallet) emptyWallet.classList.add('hidden');
  if (dashContent) dashContent.classList.remove('hidden');

  const emptyState = document.getElementById('empty-state');
  const activeCard = document.getElementById('active-commitment-card');

  if (!state.commitment) {
    if (emptyState) { emptyState.classList.remove('hidden'); emptyState.classList.add('flex'); }
    if (activeCard) activeCard.classList.add('hidden');

    // Reset pressure
    const fill = document.getElementById('pressure-meter-fill');
    const label = document.getElementById('pressure-meter-level');
    if (fill) fill.style.width = '0%';
    if (label) label.textContent = 'No stake yet';

    // Clear timer
    ['timer-d','timer-h','timer-m','timer-s'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '--';
    });
    return;
  }

  // Has commitment
  if (emptyState) { emptyState.classList.add('hidden'); emptyState.classList.remove('flex'); }
  if (activeCard) activeCard.classList.remove('hidden');

  // Populate fields
  const goalEl = document.getElementById('active-goal-text');
  if (goalEl) goalEl.textContent = state.commitment.text;

  const amountEl = document.getElementById('active-stake-amount');
  if (amountEl) amountEl.innerHTML = `${state.commitment.amount.toFixed(2)} <span class="text-sm text-secondary">XLM</span>`;

  renderStatusBadge(state.commitment.status);
  renderPressureMeter(state.commitment.amount);

  // Action buttons
  const btnSuccess  = document.getElementById('btn-success');
  const btnFailed   = document.getElementById('btn-failed');
  const btnWithdraw = document.getElementById('btn-withdraw');

  const isActive  = state.commitment.status === 'ACTIVE';
  const isSuccess = state.commitment.status === 'SUCCESS';

  if (btnSuccess)  { btnSuccess.disabled  = !isActive; renderBtnDisabled(btnSuccess, !isActive); }
  if (btnFailed)   { btnFailed.disabled   = !isActive; renderBtnDisabled(btnFailed, !isActive); }
  if (btnWithdraw) { btnWithdraw.disabled = !isSuccess; renderBtnDisabled(btnWithdraw, !isSuccess); }

  // Timer
  if (timerInterval) clearInterval(timerInterval);
  updateTimer();
  if (isActive) timerInterval = setInterval(updateTimer, 1000);
}

function renderBtnDisabled(btn, isDisabled) {
  if (isDisabled) {
    btn.classList.add('opacity-40', 'cursor-not-allowed');
    btn.classList.remove('hover:bg-surface-bright');
  } else {
    btn.classList.remove('opacity-40', 'cursor-not-allowed');
    btn.classList.add('hover:bg-surface-bright');
  }
}

// ─── Event binding ───────────────────────────────────────────────────────────

export function bindLandingEvents(callbacks) {
  const { onStartStaking, onLaunchApp } = callbacks;

  document.getElementById('start-staking-btn')?.addEventListener('click', onStartStaking);
  document.getElementById('launch-app-btn')?.addEventListener('click', onLaunchApp);
}

export function bindDashboardEvents(callbacks) {
  const { onConnectWallet, onCreateCommitment, onResolve, onWithdraw } = callbacks;

  // Wallet button
  document.getElementById('connect-wallet-btn')?.addEventListener('click', () => {
    onConnectWallet();
    renderDashboard();
  });

  // Stake form
  document.getElementById('stake-btn')?.addEventListener('click', () => {
    clearInlineError();
    const text     = document.getElementById('goal-input')?.value ?? '';
    const amount   = document.getElementById('stake-input')?.value ?? '';
    const deadline = document.getElementById('deadline-input')?.value ?? '';

    const result = onCreateCommitment(text, amount, deadline);

    if (!result.ok) {
      showInlineError(result.error);
      return;
    }

    // Clear form on success
    const clear = id => { const el = document.getElementById(id); if (el) el.value = ''; };
    clear('goal-input'); clear('stake-input'); clear('deadline-input');

    // Simulate async tx
    showTxPending();
    setTimeout(() => {
      showTxSuccess('Commitment Staked Successfully');
      renderDashboard();
    }, 2000);
  });

  // Mark success / failed
  document.getElementById('btn-success')?.addEventListener('click', () => {
    const result = onResolve(true);
    if (!result.ok) { showToast(ERROR_MESSAGES[result.error] || result.error, 'error'); return; }
    showToast('Marked as Success! 🎉');
    renderDashboard();
  });

  document.getElementById('btn-failed')?.addEventListener('click', () => {
    const result = onResolve(false);
    if (!result.ok) { showToast(ERROR_MESSAGES[result.error] || result.error, 'error'); return; }
    showToast('Marked as Failed. Better luck next time.', 'error');
    renderDashboard();
  });

  // Withdraw
  document.getElementById('btn-withdraw')?.addEventListener('click', () => {
    const result = onWithdraw();
    if (!result.ok) { showToast(ERROR_MESSAGES[result.error] || result.error, 'error'); return; }
    showToast('Funds withdrawn successfully! 💸');
    renderDashboard();
    hideTx();
  });
}


