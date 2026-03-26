/**
 * main.js - App entry point.
 * Detects current page and bootstraps the appropriate flow.
 */

import { loadState } from './state.js';
import { connectWallet, disconnectWallet } from './wallet.js';
import { createCommitment, resolveCommitment, withdrawCommitment } from './commitment.js';
import { bindLandingEvents, bindDashboardEvents, renderDashboard } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // Load preserved state from localStorage first
  loadState();

  const path = window.location.pathname;

  // ── Landing page ──────────────────────────────────────────────────────────
  if (path === '/' || path.endsWith('/') || path.endsWith('index.html') || path === '') {
    bindLandingEvents({
      onStartStaking: () => { window.location.href = '/dashboard.html'; },
      onLaunchApp:    () => { window.location.href = '/dashboard.html'; },
    });
  }

  // ── Dashboard page ────────────────────────────────────────────────────────
  if (path.includes('dashboard')) {
    bindDashboardEvents({
      onConnectWallet:    connectWallet,
      onCreateCommitment: createCommitment,
      onResolve:          resolveCommitment,
      onWithdraw:         withdrawCommitment,
    });
    renderDashboard();
  }
});
