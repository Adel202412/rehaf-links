// src/js/analytics-admin.js
// Private owner dashboard for REHAF Visitor Analytics (/analytics)
// - Protected by Firebase Google Sign-In (signInWithPopup) + strict Firestore rules
// - Uses quota-efficient getCountFromServer() aggregations + single bounded getDocs() for today
// - Never logs or tracks /analytics itself as a visit

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  query,
  where,
  limit,
  getDocFromServer,
  getDocs,
  getCountFromServer,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const IGNORE_KEY = 'rehaf_analytics_ignore';
const LANG_KEY = 'rehaf_analytics_lang';
const SECTIONS = ['home', 'store', 'setup', 'games'];

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

const COPY = {
  en: {
    brand: 'REHAF Analytics',
    privateTag: 'Private · Owner Only',
    backHome: '← Back to Site',
    signInTitle: 'Owner Sign-In Required',
    signInDesc: 'Sign in with your authorized Google account to view private visitor totals across all sections of your website.',
    signInBtn: 'Sign in with Google',
    signOutBtn: 'Sign Out',
    refreshBtn: 'Refresh',
    loadingText: 'Checking access…',
    loadingData: 'Loading visitor counts…',
    deniedTitle: 'Access Restricted',
    deniedDesc: 'This Google account does not have permission to view REHAF visitor analytics. Please sign out and use the authorized owner account.',
    totalLabel: 'Total Visits',
    totalSub: 'All sections · all time',
    uniqueLabel: 'Unique Daily Visits',
    uniqueSub: 'Deduplicated per browser/day',
    todayLabel: "Today's Visits",
    todaySubPrefix: 'UTC',
    todayUniqueLabel: 'Unique Today',
    todayUniqueSub: 'Distinct browsers today',
    sectionsHeading: 'Visits by Section',
    sectionsSub: 'All-time totals and today’s count for each page.',
    chartHeading: 'Last 7 Days',
    chartSub: 'Daily total visits across all sections.',
    todayBadge: 'today',
    ignoreLabel: 'Ignore my browser',
    ignoreHint: 'When enabled, your own visits on this browser won’t be counted.',
    updatedPrefix: 'Updated',
    privacyNote: 'Privacy-first: stores only anonymous section & date counts — no names, emails, IP addresses, or tracking cookies.',
    emptyChart: 'No visits recorded in the last 7 days yet.',
    truncatedNote: 'Showing today’s breakdown based on the latest 500 visits.',
    errTitle: 'Could not load counts',
    errGeneric: 'Please try refreshing in a moment.',
    errQuota: 'Daily Firestore read quota was reached. Quota resets tomorrow (midnight Pacific).',
    sectionNames: {
      home: { name: 'Home Portal', path: '/' },
      store: { name: 'REHAF Store', path: '/store' },
      setup: { name: 'Business Setup Guide', path: '/setup-business' },
      games: { name: 'Games Arcade (Private)', path: '/games' },
    },
  },
  ar: {
    brand: 'إحصائيات رهف',
    privateTag: 'خاص · للمالك فقط',
    backHome: '← العودة للموقع',
    signInTitle: 'تسجيل دخول المالك مطلوب',
    signInDesc: 'سجّل الدخول بحساب Google المصرّح به لعرض إجمالي الزيارات في جميع أقسام موقعك.',
    signInBtn: 'تسجيل الدخول عبر Google',
    signOutBtn: 'تسجيل الخروج',
    refreshBtn: 'تحديث',
    loadingText: 'جارٍ التحقق من الصلاحية…',
    loadingData: 'جارٍ تحميل إحصائيات الزوار…',
    deniedTitle: 'الوصول مقيّد',
    deniedDesc: 'هذا الحساب غير مصرّح له بعرض إحصائيات رهف. يرجى تسجيل الخروج والدخول بحساب المالك المعتمد.',
    totalLabel: 'إجمالي الزيارات',
    totalSub: 'جميع الأقسام · منذ البدء',
    uniqueLabel: 'الزيارات اليومية الفريدة',
    uniqueSub: 'بدون تكرار لنفس المتصفح يومياً',
    todayLabel: 'زيارات اليوم',
    todaySubPrefix: 'UTC',
    todayUniqueLabel: 'فريد اليوم',
    todayUniqueSub: 'متصفحات مختلفة اليوم',
    sectionsHeading: 'الزيارات حسب القسم',
    sectionsSub: 'الإجمالي الكلي وعدد زيارات اليوم لكل صفحة.',
    chartHeading: 'آخر 7 أيام',
    chartSub: 'إجمالي الزيارات اليومية عبر جميع الأقسام.',
    todayBadge: 'اليوم',
    ignoreLabel: 'تجاهل متصفحي',
    ignoreHint: 'عند التفعيل لن تُحسب زياراتك من هذا المتصفح ضمن الإحصائيات.',
    updatedPrefix: 'آخر تحديث',
    privacyNote: 'خصوصية كاملة: تُحفظ فقط أرقام مجهولة للقسم والتاريخ — دون أسماء أو إيميلات أو عناوين IP أو ملفات تتبّع.',
    emptyChart: 'لا توجد زيارات مسجّلة خلال آخر 7 أيام بعد.',
    truncatedNote: 'تم احتساب تفصيل اليوم من أحدث 500 زيارة.',
    errTitle: 'تعذّر تحميل الإحصائيات',
    errGeneric: 'يرجى المحاولة مرة أخرى بعد قليل.',
    errQuota: 'تم بلوغ الحد المجاني اليومي للقراءات في Firestore. يُعاد الضبط غداً.',
    sectionNames: {
      home: { name: 'الصفحة الرئيسية', path: '/' },
      store: { name: 'متجر رهف', path: '/store' },
      setup: { name: 'دليل تأسيس الشركات', path: '/setup-business' },
      games: { name: 'الألعاب (سري)', path: '/games' },
    },
  },
};

let auth = null;
let db = null;
let currentUser = null;
let lastStats = null;
let lang = 'en';
try {
  const saved = window.localStorage.getItem(LANG_KEY);
  if (saved === 'ar' || saved === 'en') lang = saved;
} catch {
  // ignore
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function t() {
  return COPY[lang];
}

function utcDayOffset(daysAgo) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function formatNum(n) {
  return Number(n || 0).toLocaleString(lang === 'ar' ? 'ar-AE' : 'en-US');
}

function formatShortDay(isoDay) {
  const [y, m, d] = isoDay.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function setView(mode) {
  const map = {
    loading: 'viewLoading',
    signin: 'viewSignIn',
    denied: 'viewDenied',
    dash: 'viewDashboard',
  };
  Object.entries(map).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (el) el.hidden = k !== mode;
  });
  const refreshBtn = document.getElementById('refreshBtn');
  const signOutBtn = document.getElementById('signOutBtn');
  const userPill = document.getElementById('userEmailPill');
  if (refreshBtn) refreshBtn.hidden = mode !== 'dash';
  if (signOutBtn) signOutBtn.hidden = !(mode === 'dash' || mode === 'denied');
  if (userPill) {
    userPill.hidden = !currentUser;
    userPill.textContent = currentUser?.email || '';
  }
}

function applyStaticCopy() {
  const c = t();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('brandTitle', c.brand);
  setText('privateBadge', c.privateTag);
  setText('backHomeLink', c.backHome);
  setText('langBtn', lang === 'ar' ? 'EN' : 'AR');
  setText('refreshLabel', c.refreshBtn);
  setText('signOutBtn', c.signOutBtn);
  setText('loadingText', c.loadingText);
  setText('signInTitle', c.signInTitle);
  setText('signInDesc', c.signInDesc);
  setText('signInBtnLabel', c.signInBtn);
  setText('deniedTitle', c.deniedTitle);
  setText('deniedDesc', c.deniedDesc);
  setText('deniedSignOutBtn', c.signOutBtn);
  setText('kpiTotalLabel', c.totalLabel);
  setText('kpiTotalSub', c.totalSub);
  setText('kpiUniqueLabel', c.uniqueLabel);
  setText('kpiUniqueSub', c.uniqueSub);
  setText('kpiTodayLabel', c.todayLabel);
  setText('kpiTodaySub', `${c.todaySubPrefix} ${utcDayOffset(0)}`);
  setText('kpiTodayUniqueLabel', c.todayUniqueLabel);
  setText('kpiTodayUniqueSub', c.todayUniqueSub);
  setText('sectionsHeading', c.sectionsHeading);
  setText('sectionsSub', c.sectionsSub);
  setText('chartHeading', c.chartHeading);
  setText('chartSub', c.chartSub);
  setText('ignoreLabel', c.ignoreLabel);
  setText('ignoreHint', c.ignoreHint);
  setText('privacyNote', c.privacyNote);

  if (lastStats) renderStats(lastStats);
}

function renderChart(daily) {
  const container = document.getElementById('dailyChart');
  if (!container) return;
  const c = t();
  const maxVal = Math.max(1, ...daily.map((d) => d.count));
  const total7 = daily.reduce((sum, d) => sum + d.count, 0);

  if (total7 === 0) {
    container.innerHTML = '';
    const empty = document.createElement('p');
    empty.className = 'an-chart-empty';
    empty.textContent = c.emptyChart;
    container.appendChild(empty);
    return;
  }

  container.innerHTML = '';
  const bars = document.createElement('div');
  bars.className = 'an-bars';
  bars.setAttribute('dir', 'ltr');

  daily.forEach((d, idx) => {
    const col = document.createElement('div');
    col.className = idx === daily.length - 1 ? 'an-bar-col is-today' : 'an-bar-col';

    const val = document.createElement('span');
    val.className = 'an-bar-val font-mono';
    val.textContent = formatNum(d.count);

    const track = document.createElement('div');
    track.className = 'an-bar-track';

    const fill = document.createElement('div');
    fill.className = 'an-bar-fill';
    const pct = d.count === 0 ? 0 : Math.max(6, Math.round((d.count / maxVal) * 100));
    fill.style.height = `${pct}%`;
    track.appendChild(fill);

    const lbl = document.createElement('span');
    lbl.className = 'an-bar-lbl';
    lbl.textContent = formatShortDay(d.day);

    col.appendChild(val);
    col.appendChild(track);
    col.appendChild(lbl);
    bars.appendChild(col);
  });

  container.appendChild(bars);
}

function renderStats(stats) {
  const c = t();
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('kpiTotalVal', formatNum(stats.total));
  setText('kpiUniqueVal', formatNum(stats.uniqueTotal));
  setText('kpiTodayVal', formatNum(stats.todayTotal));
  setText('kpiTodayUniqueVal', formatNum(stats.todayUnique));
  setText('lastUpdated', `${c.updatedPrefix}: ${stats.updatedAt}`);

  const truncEl = document.getElementById('truncatedNotice');
  if (truncEl) {
    truncEl.hidden = !stats.todayTruncated;
    truncEl.textContent = c.truncatedNote;
  }

  const grid = document.getElementById('sectionsGrid');
  if (grid) {
    grid.innerHTML = '';
    const maxSec = Math.max(1, ...SECTIONS.map((s) => stats.bySection[s] || 0));

    SECTIONS.forEach((sec) => {
      const meta = c.sectionNames[sec];
      const count = stats.bySection[sec] || 0;
      const todayCount = stats.todayBySection[sec] || 0;
      const sharePct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

      const row = document.createElement('div');
      row.className = 'an-sec-row';

      const top = document.createElement('div');
      top.className = 'an-sec-top';

      const left = document.createElement('div');
      left.className = 'an-sec-info';
      const title = document.createElement('span');
      title.className = 'an-sec-name';
      title.textContent = meta.name;
      const pathSpan = document.createElement('code');
      pathSpan.className = 'an-sec-path font-mono';
      pathSpan.setAttribute('dir', 'ltr');
      pathSpan.textContent = meta.path;
      left.appendChild(title);
      left.appendChild(pathSpan);

      const right = document.createElement('div');
      right.className = 'an-sec-nums';
      const totalNum = document.createElement('strong');
      totalNum.className = 'an-sec-total font-mono';
      totalNum.textContent = formatNum(count);
      const todaySpan = document.createElement('span');
      todaySpan.className = 'an-sec-today font-mono';
      todaySpan.textContent = `+${formatNum(todayCount)} ${c.todayBadge} · ${sharePct}%`;
      right.appendChild(totalNum);
      right.appendChild(todaySpan);

      top.appendChild(left);
      top.appendChild(right);

      const barTrack = document.createElement('div');
      barTrack.className = 'an-sec-track';
      const barFill = document.createElement('div');
      barFill.className = `an-sec-fill an-sec-fill--${sec}`;
      barFill.style.width = `${count === 0 ? 0 : Math.max(3, Math.round((count / maxSec) * 100))}%`;
      barTrack.appendChild(barFill);

      row.appendChild(top);
      row.appendChild(barTrack);
      grid.appendChild(row);
    });
  }

  renderChart(stats.daily);
}

function showError(msg) {
  const box = document.getElementById('dashError');
  if (!box) return;
  if (!msg) {
    box.hidden = true;
    box.textContent = '';
    return;
  }
  box.hidden = false;
  box.textContent = msg;
}

function isPermissionError(err) {
  const s = String(err?.message || err || '');
  return /permission|insufficient|PERMISSION_DENIED/i.test(s);
}

function isQuotaError(err) {
  const s = String(err?.message || err || '');
  return /quota|RESOURCE_EXHAUSTED/i.test(s);
}

async function fetchDashboardStats() {
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) refreshBtn.disabled = true;
  showError('');

  const visitsCol = collection(db, 'visits');
  const today = utcDayOffset(0);
  const last7Days = [];
  for (let i = 6; i >= 0; i -= 1) last7Days.push(utcDayOffset(i));

  try {
    // All single-field queries (zero composite indexes required) + quota-efficient aggregations
    const [totalSnap, uniqueSnap, todaySnap, ...restSnaps] = await Promise.all([
      getCountFromServer(visitsCol).catch((e) => handleFirestoreError(e, OperationType.LIST, 'visits')),
      getCountFromServer(query(visitsCol, where('isUniqueDay', '==', true))).catch((e) => handleFirestoreError(e, OperationType.LIST, 'visits')),
      getDocs(query(visitsCol, where('day', '==', today), limit(500))).catch((e) => handleFirestoreError(e, OperationType.LIST, 'visits')),
      ...SECTIONS.map((s) =>
        getCountFromServer(query(visitsCol, where('section', '==', s))).catch((e) => handleFirestoreError(e, OperationType.LIST, 'visits'))
      ),
      ...last7Days.map((d) =>
        getCountFromServer(query(visitsCol, where('day', '==', d))).catch((e) => handleFirestoreError(e, OperationType.LIST, 'visits'))
      ),
    ]);

    const sectionSnaps = restSnaps.slice(0, SECTIONS.length);
    const daySnaps = restSnaps.slice(SECTIONS.length);

    const bySection = {};
    SECTIONS.forEach((s, i) => {
      bySection[s] = sectionSnaps[i].data().count;
    });

    const todayBySection = { home: 0, store: 0, setup: 0, games: 0 };
    let todayUnique = 0;
    todaySnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (SECTIONS.includes(data.section)) todayBySection[data.section] += 1;
      if (data.isUniqueDay === true) todayUnique += 1;
    });

    const daily = last7Days.map((d, i) => ({
      day: d,
      count: daySnaps[i].data().count,
    }));

    const stats = {
      total: totalSnap.data().count,
      uniqueTotal: uniqueSnap.data().count,
      todayTotal: daily[daily.length - 1]?.count ?? todaySnap.size,
      todayUnique,
      todayTruncated: todaySnap.size >= 500,
      bySection,
      todayBySection,
      daily,
      updatedAt: new Date().toLocaleTimeString(lang === 'ar' ? 'ar-AE' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    lastStats = stats;
    setView('dash');
    renderStats(stats);
  } catch (err) {
    if (isPermissionError(err)) {
      setView('denied');
    } else if (isQuotaError(err)) {
      setView('dash');
      showError(t().errQuota);
    } else {
      setView('dash');
      showError(`${t().errTitle}: ${t().errGeneric}`);
    }
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

async function init() {
  applyStaticCopy();
  setView('loading');

  const ignoreToggle = document.getElementById('ignoreMeToggle');
  if (ignoreToggle) {
    try {
      ignoreToggle.checked = window.localStorage.getItem(IGNORE_KEY) === '1';
    } catch {
      ignoreToggle.checked = false;
    }
    ignoreToggle.addEventListener('change', () => {
      try {
        if (ignoreToggle.checked) window.localStorage.setItem(IGNORE_KEY, '1');
        else window.localStorage.removeItem(IGNORE_KEY);
      } catch {
        // ignore
      }
    });
  }

  document.getElementById('langBtn')?.addEventListener('click', () => {
    lang = lang === 'en' ? 'ar' : 'en';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    applyStaticCopy();
  });

  let cfg;
  try {
    const res = await fetch('/firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('config_fetch_failed');
    cfg = await res.json();
  } catch {
    setView('signin');
    showError('Firebase configuration could not be loaded.');
    return;
  }

  const app = getApps().length ? getApp() : initializeApp(cfg);
  db = getFirestore(app, cfg.firestoreDatabaseId);
  auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  testConnection();

  document.getElementById('signInBtn')?.addEventListener('click', async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code = String(err?.code || '');
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        showError(`${t().errTitle}: ${code || t().errGeneric}`);
      }
    }
  });

  const doSignOut = async () => {
    lastStats = null;
    await signOut(auth);
  };
  document.getElementById('signOutBtn')?.addEventListener('click', doSignOut);
  document.getElementById('deniedSignOutBtn')?.addEventListener('click', doSignOut);
  document.getElementById('refreshBtn')?.addEventListener('click', () => {
    if (currentUser) fetchDashboardStats();
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (!user) {
      lastStats = null;
      setView('signin');
      return;
    }
    setView('loading');
    const loadEl = document.getElementById('loadingText');
    if (loadEl) loadEl.textContent = t().loadingData;
    fetchDashboardStats();
  });
}

init();
