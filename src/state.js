/**
 * state.js - Global state management with localStorage persistence
 */

export const state = {
  wallet: null,         // null | string (fake address)
  commitment: null,     // null | { text, amount, deadline, status, createdAt }
  activityLog: [],      // Array of { message, timestamp }
};

const STORAGE_KEY = 'proof_of_self_v2';

/** Persist current state to localStorage */
export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      wallet: state.wallet,
      commitment: state.commitment,
      activityLog: state.activityLog,
    }));
  } catch (e) {
    console.error('[State] Failed to save:', e);
  }
}

/** Load persisted state from localStorage */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.wallet = parsed.wallet ?? null;
    state.commitment = parsed.commitment ?? null;
    state.activityLog = parsed.activityLog ?? [];
  } catch (e) {
    console.error('[State] Failed to load:', e);
  }
}

/** Reset all state and clear localStorage */
export function resetState() {
  state.wallet = null;
  state.commitment = null;
  state.activityLog = [];
  localStorage.removeItem(STORAGE_KEY);
}

/** Add a log entry to the activity log */
export function logActivity(message) {
  state.activityLog.unshift({ message, timestamp: new Date().toISOString() });
  if (state.activityLog.length > 10) state.activityLog.length = 10; // cap at 10
  saveState();
}
