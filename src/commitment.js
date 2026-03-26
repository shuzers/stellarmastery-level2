/**
 * commitment.js - Commitment creation, resolution, and countdown logic
 */

import { state, saveState, logActivity } from './state.js';

/**
 * Validate inputs and create a new commitment.
 * Returns { ok: true } or { ok: false, error: string }
 */
export function createCommitment(text, amount, deadline) {
  // Error: wallet not connected
  if (!state.wallet) {
    return { ok: false, error: 'walletNotConnected' };
  }
  // Error: empty goal
  if (!text || !text.trim()) {
    return { ok: false, error: 'emptyGoal' };
  }
  // Error: invalid amount
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return { ok: false, error: 'invalidAmount' };
  }
  // Error: missing/past deadline
  if (!deadline) {
    return { ok: false, error: 'missingDeadline' };
  }
  if (new Date(deadline) <= new Date()) {
    return { ok: false, error: 'pastDeadline' };
  }
  // Error: already has an active commitment
  if (state.commitment && state.commitment.status === 'ACTIVE') {
    return { ok: false, error: 'alreadyActive' };
  }

  state.commitment = {
    text: text.trim(),
    amount: parsedAmount,
    deadline: new Date(deadline).toISOString(),
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
  saveState();
  logActivity(`Created commitment: "${text.trim()}" with ${parsedAmount} XLM`);
  return { ok: true };
}

/**
 * Mark commitment as SUCCESS or FAILED.
 * Returns { ok: true } or { ok: false, error: string }
 */
export function resolveCommitment(success) {
  if (!state.commitment) {
    return { ok: false, error: 'noCommitment' };
  }
  if (state.commitment.status !== 'ACTIVE') {
    return { ok: false, error: 'alreadyResolved' };
  }

  state.commitment.status = success ? 'SUCCESS' : 'FAILED';
  saveState();
  logActivity(success ? 'Commitment marked as SUCCESS ✅' : 'Commitment marked as FAILED ❌');
  return { ok: true };
}

/**
 * Withdraw funds (mock) - resets commitment after SUCCESS
 */
export function withdrawCommitment() {
  if (!state.commitment || state.commitment.status !== 'SUCCESS') {
    return { ok: false, error: 'withdrawNotAllowed' };
  }
  const amount = state.commitment.amount;
  state.commitment = null;
  saveState();
  logActivity(`Withdrew ${amount} XLM — commitment cleared`);
  return { ok: true };
}

/**
 * Calculate time remaining from an ISO deadline string.
 */
export function getRemainingTime(deadlineISO) {
  const total = Date.parse(deadlineISO) - Date.now();
  if (total <= 0) return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  return { total, days, hours, minutes, seconds };
}
