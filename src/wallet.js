/**
 * wallet.js - Mock wallet connection (no real blockchain)
 */

import { state, saveState, logActivity } from './state.js';

const STELLAR_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** Generate a fake bech32-style Stellar address */
function generateFakeAddress() {
  const mid = Array.from({ length: 6 }, () =>
    STELLAR_CHARS[Math.floor(Math.random() * STELLAR_CHARS.length)]
  ).join('');
  const suffix = Array.from({ length: 3 }, () =>
    STELLAR_CHARS[Math.floor(Math.random() * STELLAR_CHARS.length)]
  ).join('');
  return `GABC...${mid}${suffix}`;
}

/**
 * Connect wallet (mock) - generates a fake address, stores in state.
 * Returns the address on success.
 */
export function connectWallet() {
  if (state.wallet) return state.wallet; // already connected

  const address = generateFakeAddress();
  state.wallet = address;
  saveState();
  logActivity(`Wallet connected: ${address}`);
  return address;
}

/**
 * Disconnect wallet - resets wallet address in state.
 */
export function disconnectWallet() {
  state.wallet = null;
  saveState();
}
