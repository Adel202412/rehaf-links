// src/js/analytics.js
// Privacy-first, zero-PII anonymous section visit recorder backed by Firestore.
// - Stores only { section, day, isUniqueDay, createdAt } (no IPs, names, emails, or cookies)
// - Deduplicates per (section, tab session) via sessionStorage to conserve quota
// - Tracks unique-day flag locally via localStorage
// - Skips obvious bots/crawlers and respects owner "Ignore my browser" toggle

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const ALLOWED_SECTIONS = new Set(['home', 'store', 'setup', 'games']);
const IGNORE_KEY = 'rehaf_analytics_ignore';
const UNIQUE_DAY_KEY = 'rehaf_analytics_last_day';
const SESSION_PREFIX = 'rehaf_analytics_seen_';

function isBot() {
  try {
    if (navigator.webdriver) return true;
    const ua = String(navigator.userAgent || '');
    return /bot|crawler|spider|slurp|lighthouse|headless|bingpreview|facebookexternalhit|whatsapp/i.test(ua);
  } catch {
    return false;
  }
}

function getSection() {
  const scriptEl = document.currentScript || document.querySelector('script[data-rehaf-section]');
  const attr = scriptEl ? String(scriptEl.getAttribute('data-rehaf-section') || '').trim().toLowerCase() : '';
  if (ALLOWED_SECTIONS.has(attr)) return attr;

  const p = window.location.pathname.toLowerCase();
  if (p === '/' || p === '/index.html') return 'home';
  if (p.startsWith('/store') || p.startsWith('/supplies')) return 'store';
  if (p.startsWith('/setup-business') || p.startsWith('/setup_business')) return 'setup';
  if (p.startsWith('/games')) return 'games';
  return '';
}

function getUtcDay() {
  return new Date().toISOString().slice(0, 10);
}

function makeVisitId() {
  const rand = new Uint8Array(12);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(rand);
  } else {
    for (let i = 0; i < rand.length; i += 1) rand[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `v_${Date.now().toString(36)}_${hex}`;
}

async function recordVisit() {
  if (isBot()) return;

  try {
    if (window.localStorage && window.localStorage.getItem(IGNORE_KEY) === '1') return;
  } catch {
    // ignore storage errors
  }

  const section = getSection();
  if (!section || !ALLOWED_SECTIONS.has(section)) return;

  const day = getUtcDay();
  const sessionKey = `${SESSION_PREFIX}${section}_${day}`;
  try {
    if (window.sessionStorage && window.sessionStorage.getItem(sessionKey) === '1') return;
  } catch {
    // ignore storage errors
  }

  let isUniqueDay = true;
  try {
    if (window.localStorage && window.localStorage.getItem(UNIQUE_DAY_KEY) === day) {
      isUniqueDay = false;
    }
  } catch {
    isUniqueDay = false;
  }

  const cfgRes = await fetch('/firebase-applet-config.json', { cache: 'default' });
  if (!cfgRes.ok) return;
  const cfg = await cfgRes.json();
  if (!cfg || !cfg.projectId || !cfg.firestoreDatabaseId) return;

  const app = getApps().length ? getApp() : initializeApp(cfg);
  const db = getFirestore(app, cfg.firestoreDatabaseId);
  const visitId = makeVisitId();

  // Strictly match firebase-blueprint.json Visit schema
  await setDoc(doc(db, 'visits', visitId), {
    section,
    day,
    isUniqueDay: Boolean(isUniqueDay),
    createdAt: serverTimestamp(),
  });

  try {
    if (window.sessionStorage) window.sessionStorage.setItem(sessionKey, '1');
    if (isUniqueDay && window.localStorage) window.localStorage.setItem(UNIQUE_DAY_KEY, day);
  } catch {
    // ignore storage errors
  }
}

// Delay slightly so page rendering and interactivity always come first
if (document.readyState === 'complete') {
  setTimeout(() => { recordVisit().catch(() => {}); }, 600);
} else {
  window.addEventListener('load', () => {
    setTimeout(() => { recordVisit().catch(() => {}); }, 600);
  }, { once: true });
}
