(function () {
  'use strict';

  const GHANA_CAMPUSES = [
    'University of Ghana',
    'Kwame Nkrumah University of Science and Technology',
    'University of Cape Coast',
    'University of Education, Winneba',
    'University for Development Studies',
    'University of Mines and Technology',
    'University of Energy and Natural Resources',
    'University of Health and Allied Sciences',
    'Simon Diedeng Dombo University of Business and Integrated Development Studies',
    'C. K. Tedam University of Technology and Applied Sciences',
    'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development',
    'University of Media, Arts and Communication',
    'Accra Technical University',
    'Kumasi Technical University',
    'Takoradi Technical University',
    'Ho Technical University',
    'Koforidua Technical University',
    'Sunyani Technical University',
    'Tamale Technical University',
    'Bolgatanga Technical University',
    'Cape Coast Technical University',
    'Wa Technical University',
    'Ashesi University',
    'Central University',
    'Valley View University',
    'Presbyterian University, Ghana',
    'Methodist University Ghana',
    'Pentecost University',
    'Catholic University College of Ghana',
    'Wisconsin International University College, Ghana',
    'Academic City University College',
    'Lancaster University Ghana',
    'Nobel International Business School',
    'BlueCrest College Ghana',
    'Radford University College',
    'Islamic University College, Ghana',
    'Garden City University College',
    'All Nations University',
    'Knutsford University College',
    'Ensign Global College',
    'Ghana Baptist University College',
    'Spiritan University College',
    'Data Link Institute',
    'Webster University Ghana',
    'Accra College of Education',
    'Ada College of Education',
    'Mount Mary College of Education',
    'Presbyterian College of Education, Akropong',
    'Abetifi Presbyterian College of Education',
    'Wesley College of Education',
    'St. Louis College of Education',
    'Offinso College of Education',
    'Mampong Technical College of Education',
    'Akrokerri College of Education',
    'Fosu College of Education',
    'Komenda College of Education',
    'OLA College of Education',
    'E.P. College of Education, Bimbilla',
    'Bagabaga College of Education',
    'Tamale College of Education',
    'Tumu College of Education',
    'Gbewaa College of Education',
    'St. John Bosco’s College of Education',
    'Jasikan College of Education',
    'St. Teresa’s College of Education',
    'Peki College of Education',
    'Kibi Presbyterian College of Education'
  ];

  const KEYS = {
    STUDENT: 'cv_student',
    ACCOUNT: 'cv_single_account',
    EVENTS: 'cv_events',
    SAVED: 'cv_saved',
    LIKES: 'cv_likes',
    VIBES: 'cv_vibes',
    RIDES: 'cv_rides',
    UTILS: 'cv_utils',
    LF: 'cv_lf',
    SWAPS: 'cv_swaps',
    DROPS: 'cv_drops',
    NET: 'cv_net',
    CHAT: 'cv_chat',
    HIDDEN: 'cv_hidden',
    SYNC_QUEUE: 'cv_sync_queue'
  };

  const CATEGORIES = [
    'All',
    'Parties & Nightlife',
    'Tech & Hackathons',
    'Sports & Fitness',
    'Academic & Seminars',
    'Culture & Arts'
  ];
  
  const API_BASE = 'https://campusvibe-7w1j.onrender.com';
  

  const QUAL_MAP = {
    bsc: 'BSc.',
    'b.sc': 'BSc.',
    'b.sc.': 'BSc.',
    bachelorofscience: 'BSc.',
    ba: 'BA',
    'b.a': 'BA',
    'b.a.': 'BA',
    bed: 'BEd',
    'b.ed': 'BEd',
    'b.ed.': 'BEd',
    beng: 'BEng',
    'b.eng': 'BEng',
    'b.eng.': 'BEng',
    btech: 'BTech',
    'b.tech': 'BTech',
    'b.tech.': 'BTech',
    bba: 'BBA',
    'b.b.a': 'BBA',
    'b.b.a.': 'BBA',
    llb: 'LLB',
    'll.b': 'LLB',
    'll.b.': 'LLB',
    mbchb: 'MBChB',
    'mb.chb': 'MBChB',
    'mb.chb.': 'MBChB',
    msc: 'MSc.',
    'm.sc': 'MSc.',
    'm.sc.': 'MSc.',
    ma: 'MA',
    'm.a': 'MA',
    'm.a.': 'MA',
    med: 'MEd',
    'm.ed': 'MEd',
    'm.ed.': 'MEd',
    mba: 'MBA',
    'm.b.a': 'MBA',
    'm.b.a.': 'MBA',
    mphil: 'MPhil',
    'm.phil': 'MPhil',
    'm.phil.': 'MPhil',
    phd: 'PhD',
    'ph.d': 'PhD',
    'ph.d.': 'PhD',
    hnd: 'HND',
    diploma: 'Diploma'
  };

  const SMALL_WORDS = new Set(['of', 'and', 'in', 'for', 'the', 'to', 'with', 'on', 'at']);
  const UPPER_TOKENS = new Set(['ICT', 'AI', 'IT', 'GIS', 'HR', 'PR', 'UI', 'UX', 'STEM']);

  const HOUR = 3600 * 1000;
  const bytesOf = (s) => new TextEncoder().encode(String(s || '')).length;
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function formatHandle(rawInput, fallback = '@student') {
    const cleaned = String(rawInput || '')
      .trim()
      .replace(/^@+/, '')
      .replace(/\s+/g, '_')
      .replace(/[^A-Za-z0-9_.-]/g, '')
      .toLowerCase();
    return cleaned ? '@' + cleaned : fallback;
  }

  function inferQualification(subjectText) {
    const s = ` ${String(subjectText || '').toLowerCase()} `;
    if (/ (mba|business administration|finance|accounting|marketing|management) /.test(s) && !/ (bsc|b\.sc|ba|b\.a) /.test(s)) {
      return 'MBA';
    }
    if (/ (phd|doctor of philosophy|doctoral) /.test(s)) {
      return 'PhD';
    }
    if (/ (mphil) /.test(s)) {
      return 'MPhil';
    }
    if (/ (msc|master of science) /.test(s)) {
      return 'MSc.';
    }
    if (/ (med|education|teaching) /.test(s) && !/ (bsc|ba) /.test(s)) {
      return 'BEd';
    }
    if (/ (nursing|midwifery|allied health|biomedical|biochemistry|computer science|physics|chemistry|mathematics|actuarial|agriculture) /.test(s)) {
      return 'BSc.';
    }
    if (/ (engineering|mechanical|electrical|civil|chemical) /.test(s)) {
      return 'BEng';
    }
    if (/ (economics|sociology|political science|history|linguistics|english|psychology|geography|arts) /.test(s)) {
      return 'BA';
    }
    return 'BSc.';
  }

  function cleanSubjectName(rawSubject) {
    const stripped = ` ${String(rawSubject || '')} `
      .replace(/ (programme|program|course|degree|major|studies) /gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!stripped) return 'General Studies';

    return stripped
      .split(' ')
      .filter(Boolean)
      .map((word, idx) => {
        const lower = word.toLowerCase();
        const upper = word.toUpperCase();
        if (UPPER_TOKENS.has(upper)) return upper;
        if (idx > 0 && SMALL_WORDS.has(lower)) return lower;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      })
      .join(' ');
  }

  function normalizeProgramme(rawProg) {
    const raw = String(rawProg || '').trim().replace(/\s+/g, ' ');
    if (!raw) return '';

    const parts = raw.split(/\s+/);
    const firstKey = parts[0].toLowerCase().replace(/[^a-z.]/g, '');
    const secondKey = parts.length > 1 ? `${firstKey}${parts[1].toLowerCase().replace(/[^a-z.]/g, '')}` : '';

    let qual = '';
    let restTokens = parts;

    if (QUAL_MAP[firstKey]) {
      qual = QUAL_MAP[firstKey];
      restTokens = parts.slice(1);
    } else if (QUAL_MAP[secondKey]) {
      qual = QUAL_MAP[secondKey];
      restTokens = parts.slice(2);
    }

    const cleanedSubject = cleanSubjectName(restTokens.join(' '));
    if (!qual) {
      qual = inferQualification(cleanedSubject);
    }

    return `${qual} ${cleanedSubject}`.trim();
  }

  async function hashPin(pin, salt = 'cv_salt_gh') {
    const raw = String(pin || '');
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(`${salt}:${raw}`);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    const str = `${salt}:${raw}`;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fnv_${(h >>> 0).toString(16)}`;
  }

  function getData(k, fb) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fb;
    } catch (_) {
      return fb;
    }
  }

  function setData(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        try {
          const events = getData(KEYS.EVENTS, []);
          if (Array.isArray(events) && events.length > 10) {
            localStorage.setItem(KEYS.EVENTS, JSON.stringify(events.slice(0, 10)));
            localStorage.setItem(k, JSON.stringify(v));
            toast('Storage nearly full: trimmed older events.');
            return true;
          }
        } catch (_) {}
      }
      toast('Storage limit reached.');
      return false;
    }
  }

  function seedEvents() {
    return [];
  }

  const now = Date.now();
  const rawSaved = getData(KEYS.SAVED, []);
  const savedStudent = getData(KEYS.STUDENT, null);
  const savedAccount = getData(KEYS.ACCOUNT, null);

  const state = {
    student: savedStudent ? { ...savedStudent, prog: normalizeProgramme(savedStudent.prog) } : null,
    account: savedAccount ? { ...savedAccount, prog: normalizeProgramme(savedAccount.prog) } : null,
    events: Array.isArray(getData(KEYS.EVENTS, [])) ? getData(KEYS.EVENTS, []) : [],
    saved: Array.isArray(rawSaved) ? rawSaved : [],
    likes: getData(KEYS.LIKES, []),
    hidden: getData(KEYS.HIDDEN, []),
    syncQueue: getData(KEYS.SYNC_QUEUE, []),
    vibes: getData(KEYS.VIBES, [{ id: 'v1', author: '@ama', authorName: 'Ama Mensah', text: 'Quiet reading space open.', mood: '📚 Grinding', exp: now + 8 * HOUR }]),
    rides: getData(KEYS.RIDES, [{ id: 'r1', author: '@kojo', authorName: 'Kojo Boateng', from: 'Main Gate', to: 'Circle', seats: 2, fare: 'GHS 15', exp: now + 8 * HOUR }]),
    utils: getData(KEYS.UTILS, {
      'Halls & Hostels': { lights: 'On', water: 'Flowing' },
      'Lecture Blocks': { lights: 'On', water: 'Dry' }
    }),
    lf: getData(KEYS.LF, [{ id: 'l1', kind: 'F', item: 'Student ID', spot: 'Library Desk', author: '@kofi', authorName: 'Kofi Asante', exp: now + 20 * HOUR }]),
    swaps: getData(KEYS.SWAPS, [{ id: 's1', have: 'Casio 991ES', want: 'Lab Coat M', hall: 'Sarbah', author: '@esi', authorName: 'Esi Yankson', exp: now + 20 * HOUR }]),
    drops: getData(KEYS.DROPS, [{ id: 'd1', course: 'BCHM 301', item: '2024 IA Qs', spot: 'Dept Desk', author: '@kwame', authorName: 'Kwame Owusu', exp: now + 20 * HOUR }]),
    net: getData(KEYS.NET, { 'Campus Wi-Fi': 'Strong', 'Mobile Data': 'Moderate' }),
    chat: getData(KEYS.CHAT, [{ id: 'c1', author: '@campus_vibe', authorName: 'Campus Vibe', text: 'Welcome to Campus Vibe.', time: 'Now' }]),
    view: 'feed',
    cat: 'All',
    q: '',
    campus: 'All Campuses',
    activeOnly: true,
    freeOnly: false
  };

  function isEventExpired(ev) {
    return Boolean(ev.exp && Date.now() > Number(ev.exp));
  }

  function hasConflictWithSaved(targetEv) {
    if (!targetEv || !targetEv.slot) return false;
    const tSlot = String(targetEv.slot).trim().toLowerCase();
    if (!tSlot) return false;
    return state.saved.some((savedId) => {
      if (savedId === targetEv.id) return false;
      const other = state.events.find((x) => x.id === savedId);
      return other && other.slot && String(other.slot).trim().toLowerCase() === tSlot;
    });
  }

  function openPublicProfile(handle, fallbackName) {
    const normHandle = formatHandle(handle, '@student');
    const accMatch = state.account && formatHandle(state.account.handle) === normHandle ? state.account : null;
    const curMatch = state.student && formatHandle(state.student.handle) === normHandle ? state.student : null;
    const displayName =
      (curMatch && curMatch.name) ||
      (accMatch && accMatch.name) ||
      fallbackName ||
      normHandle.replace(/^@/, '');

    document.getElementById('public-profile-body').innerHTML = `
      <span class="profile-k">Name</span><span class="profile-v">${esc(displayName)}</span>
      <span class="profile-k">Handle</span><span class="profile-v">${esc(normHandle)}</span>`;
    document.getElementById('public-profile-modal').hidden = false;
  }

  function closePublicProfile() {
    document.getElementById('public-profile-modal').hidden = true;
  }

  function handleBtnHtml(handle, name) {
    const h = formatHandle(handle, '@student');
    return `<button type="button" class="handle-link-btn" data-view-handle="${esc(h)}" data-view-name="${esc(name || '')}">${esc(h)}</button>`;
  }

  function bindHandleButtons(container) {
    container.querySelectorAll('[data-view-handle]').forEach((btn) => {
      btn.onclick = () => openPublicProfile(btn.dataset.viewHandle, btn.dataset.viewName);
    });
  }

  function prune() {
    const t = Date.now();
    state.vibes = state.vibes.filter((x) => x.exp > t);
    state.rides = state.rides.filter((x) => x.exp > t);
    state.lf = state.lf.filter((x) => x.exp > t);
    state.swaps = state.swaps.filter((x) => x.exp > t);
    state.drops = state.drops.filter((x) => x.exp > t);
  }

  function toast(msg) {
    const el = document.getElementById('toast-banner');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function updateSyncStatus() {
    const lbl = document.getElementById('sync-status-label');
    const btn = document.getElementById('sync-queue-btn');
    const pending = state.syncQueue.length;
    const online = navigator.onLine;
    if (lbl) {
      lbl.textContent = `${online ? 'Online' : 'Offline'} • ${pending} queued`;
    }
    if (btn) {
      btn.textContent = `Sync Queue (${pending})`;
    }
  }

  async function flushSyncQueue() {
    updateSyncStatus();
    if (!state.syncQueue.length) {
      toast('Sync queue is empty');
      updateSyncStatus();
      return;
    }
    if (!navigator.onLine) {
      toast('Still offline; items stay queued');
      updateSyncStatus();
      return;
    }
    const remaining = [];
    for (const item of state.syncQueue) {
      try {
        const res = await fetch(`$https://campusvibe-7w1j.onrender.com/api/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
        if (!res.ok) remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }
    state.syncQueue = remaining;
    setData(KEYS.SYNC_QUEUE, state.syncQueue);
    updateSyncStatus();
    toast(remaining.length ? 'Some items could not sync' : 'All queued items synced');
  }


  function queueEventSync(ev) {
    state.syncQueue.push(ev);
    setData(KEYS.SYNC_QUEUE, state.syncQueue);
    updateSyncStatus();
    if (navigator.onLine) {
      flushSyncQueue();
    }
  }

  function fillSelects() {
    const su = document.getElementById('su-campus');
    const gl = document.getElementById('global-campus-select');
    const ev = document.getElementById('ev-campus');
    const yr = document.getElementById('su-adm-year');

    const opts = GHANA_CAMPUSES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    if (su) su.innerHTML = '<option value="">Select University or College...</option>' + opts;
    if (gl) {
      gl.innerHTML = '<option value="All Campuses">All Campuses</option>' + opts;
      gl.value = state.campus;
    }
    if (ev) {
      ev.innerHTML = opts;
      if (state.student?.campus) ev.value = state.student.campus;
    }
    if (yr) {
      yr.innerHTML = [2026, 2025, 2024, 2023, 2022, 2021, 2020].map((y) => `<option value="${y}">${y}</option>`).join('');
      yr.value = '2024';
    }
  }

  function setAuthView(mode) {
    const isSignIn = mode === 'signin';
    document.getElementById('signup-form').hidden = isSignIn;
    document.getElementById('signin-form').hidden = !isSignIn;
    document.getElementById('auth-error-box').hidden = true;
    document.getElementById('auth-switch-prompt').textContent = isSignIn
      ? 'Sign in with your single account on this device.'
      : 'New here? Create your single student account.';
    document.getElementById('auth-toggle-btn').textContent = isSignIn ? 'Create account' : 'Already registered? Sign in';
  }

  function syncGate() {
    const authed = Boolean(state.student?.email);
    document.getElementById('auth-gate-shell').hidden = authed;
    document.getElementById('app-shell').hidden = !authed;
    document.getElementById('bottom-nav').hidden = !authed;
    if (authed) {
      updateSyncStatus();
      renderAll();
    } else {
      setAuthView(state.account ? 'signin' : 'signup');
    }
  }

  function renderEventsTarget(targetId, list, isSavedList = false) {
    const el = document.getElementById(targetId);
    if (!list.length) {
      el.innerHTML = '<div class="panel-sub">No events to show.</div>';
      return;
    }
    el.innerHTML = list.map((ev) => {
      const saved = state.saved.includes(ev.id);
      const liked = state.likes.includes(ev.id);
      const expired = isEventExpired(ev);
      const conflict = hasConflictWithSaved(ev);
      return `
        <article class="event-card">
          <div class="event-meta-top">
            <span class="event-campus-tag">${esc(ev.campus)}</span>
            <div class="action-btn-group">
              ${expired ? '<span class="status-tag-expired">Ended</span>' : ''}
              ${conflict ? '<span class="status-tag-warn">Time Clash</span>' : ''}
              <span class="event-cat-tag">${esc(ev.cat)}</span>
            </div>
          </div>
          <h3>${esc(ev.title)}</h3>
          <p class="event-desc">${esc(ev.desc)}</p>
          <div class="event-details-line">
            <span>📍 ${esc(ev.venue)}</span>
            <span>🕒 ${esc(ev.when)}</span>
            ${ev.slot ? `<span>🗓️ ${esc(ev.slot)}</span>` : ''}
            <span>🎟️ ${esc(ev.entry)}</span>
            ${ev.author ? `<span>👤 ${handleBtnHtml(ev.author, ev.authorName)}</span>` : ''}
          </div>
          <div class="event-actions">
            <button type="button" class="btn-ghost ${liked ? 'active' : ''}" data-like="${ev.id}">🔥 ${ev.fires + (liked ? 1 : 0)}</button>
            <button type="button" class="btn-ghost ${saved ? 'active' : ''}" data-save="${ev.id}">${saved ? 'Saved' : 'Save Pass'}</button>
            ${!isSavedList ? `<button type="button" class="btn-ghost" data-hide="${ev.id}">Hide</button>` : ''}
          </div>
        </article>`;
    }).join('');

    bindHandleButtons(el);

    el.querySelectorAll('[data-like]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.like;
        const i = state.likes.indexOf(id);
        if (i >= 0) state.likes.splice(i, 1); else state.likes.push(id);
        setData(KEYS.LIKES, state.likes);
        renderEvents();
        renderSaved();
      };
    });

    el.querySelectorAll('[data-save]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.save;
        const i = state.saved.indexOf(id);
        if (i >= 0) {
          state.saved.splice(i, 1);
          toast('Pass removed');
        } else {
          state.saved.push(id);
          const evObj = state.events.find((x) => x.id === id);
          toast(hasConflictWithSaved(evObj) ? 'Saved (time slot clash with another saved pass)' : 'Pass saved offline');
        }
        setData(KEYS.SAVED, state.saved);
        renderEvents();
        renderSaved();
      };
    });

    el.querySelectorAll('[data-hide]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.hide;
        if (!state.hidden.includes(id)) {
          state.hidden.push(id);
          setData(KEYS.HIDDEN, state.hidden);
        }
        renderEvents();
        toast('Post hidden from your feed');
      };
    });
  }

  function renderEvents() {
    const q = state.q.trim().toLowerCase();
    const list = state.events.filter((ev) => {
      if (state.hidden.includes(ev.id)) return false;
      if (state.activeOnly && isEventExpired(ev)) return false;
      if (state.freeOnly && !/free/i.test(String(ev.entry || ''))) return false;
      return (
        (state.cat === 'All' || ev.cat === state.cat) &&
        (state.campus === 'All Campuses' || ev.campus === state.campus) &&
        (!q ||
          ev.title.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          ev.campus.toLowerCase().includes(q) ||
          String(ev.slot || '').toLowerCase().includes(q))
      );
    });
    document.getElementById('feed-count-pill').textContent = `${list.length} events`;
    renderEventsTarget('events-container', list, false);
  }

  function renderSaved() {
    const list = state.events.filter((ev) => state.saved.includes(ev.id));
    document.getElementById('saved-count-pill').textContent = `${list.length} saved`;
    renderEventsTarget('saved-events-container', list, true);
  }

  function renderVibeModules() {
    prune();

    const packLf = () => `${document.getElementById('lf-kind').value}|${document.getElementById('lf-item').value.trim()}|${document.getElementById('lf-spot').value.trim()}`;
    const bLf = bytesOf(packLf());
    const pLf = document.getElementById('lf-preview-bytes');
    pLf.textContent = `${bLf} / 60 B`;
    pLf.classList.toggle('over', bLf > 60);

    const lfEl = document.getElementById('lf-list');
    lfEl.innerHTML = state.lf.filter((x) => !state.hidden.includes(x.id)).map((x) => `
      <div class="status-row-item">
        <div><strong>[${x.kind === 'F' ? 'FOUND' : 'LOST'}] ${esc(x.item)}</strong> @ ${esc(x.spot)} ${x.author ? `• ${handleBtnHtml(x.author, x.authorName)}` : ''} <span class="byte-tag">${bytesOf(`${x.kind}|${x.item}|${x.spot}`)} B</span></div>
        <div class="action-btn-group">
          <button type="button" class="btn-ghost" data-hide-vibe="${x.id}">Hide</button>
          <button type="button" class="btn-ghost" data-del-lf="${x.id}">Clear</button>
        </div>
      </div>`).join('');
    bindHandleButtons(lfEl);
    lfEl.querySelectorAll('[data-del-lf]').forEach((b) => {
      b.onclick = () => { state.lf = state.lf.filter((x) => x.id !== b.dataset.delLf); setData(KEYS.LF, state.lf); renderVibeModules(); };
    });

    const vibeEl = document.getElementById('vibe-list');
    vibeEl.innerHTML = state.vibes.filter((x) => !state.hidden.includes(x.id)).map((x) => `
      <div class="status-row-item">
        <div><strong>${esc(x.mood)}</strong> ${esc(x.text)} ${x.author ? `<span class="panel-sub">${handleBtnHtml(x.author, x.authorName)}</span>` : ''}</div>
        <button type="button" class="btn-ghost" data-hide-vibe="${x.id}">Hide</button>
      </div>`).join('');
    bindHandleButtons(vibeEl);

    const rideEl = document.getElementById('ride-list');
    rideEl.innerHTML = state.rides.filter((x) => !state.hidden.includes(x.id)).map((x) => `
      <div class="status-row-item">
        <div><strong>${esc(x.from)} → ${esc(x.to)}</strong> (${x.seats} seats • ${esc(x.fare || 'Split')}) ${x.author ? `• ${handleBtnHtml(x.author, x.authorName)}` : ''}</div>
        <div class="action-btn-group">
          <button type="button" class="btn-ghost" data-hide-vibe="${x.id}">Hide</button>
          <button type="button" class="btn-ghost" data-del-ride="${x.id}">Done</button>
        </div>
      </div>`).join('');
    bindHandleButtons(rideEl);
    rideEl.querySelectorAll('[data-del-ride]').forEach((b) => {
      b.onclick = () => { state.rides = state.rides.filter((x) => x.id !== b.dataset.delRide); setData(KEYS.RIDES, state.rides); renderVibeModules(); };
    });

    document.getElementById('utilities-grid').innerHTML = Object.entries(state.utils).map(([zone, u]) => `
      <div class="utility-box">
        <div class="utility-name">${esc(zone)}</div>
        <div class="pill-btn-row" style="margin-bottom:6px;">
          ${['On', 'Off'].map((s) => `<button type="button" class="tiny-pill ${u.lights === s ? 'selected' : ''}" data-u="${esc(zone)}|lights|${s}">💡 ${s}</button>`).join('')}
        </div>
        <div class="pill-btn-row">
          ${['Flowing', 'Dry'].map((s) => `<button type="button" class="tiny-pill ${u.water === s ? 'selected' : ''}" data-u="${esc(zone)}|water|${s}">💧 ${s}</button>`).join('')}
        </div>
      </div>`).join('');
    document.querySelectorAll('[data-u]').forEach((b) => {
      b.onclick = () => {
        const [z, k, v] = b.dataset.u.split('|');
        state.utils[z][k] = v;
        setData(KEYS.UTILS, state.utils);
        renderVibeModules();
      };
    });

    document.getElementById('net-pulse-grid').innerHTML = Object.entries(state.net).map(([ch, cur]) => `
      <div class="utility-box">
        <div class="utility-name">${esc(ch)} <span class="byte-tag">${bytesOf(`${ch}:${cur}`)} B</span></div>
        <div class="pill-btn-row">
          ${['Strong', 'Moderate', 'Dead Zone'].map((s) => `<button type="button" class="tiny-pill ${cur === s ? 'selected' : ''}" data-n="${esc(ch)}|${s}">${s}</button>`).join('')}
        </div>
      </div>`).join('');
    document.querySelectorAll('[data-n]').forEach((b) => {
      b.onclick = () => {
        const [ch, v] = b.dataset.n.split('|');
        state.net[ch] = v;
        setData(KEYS.NET, state.net);
        renderVibeModules();
      };
    });

    const packSw = () => `${document.getElementById('swap-have').value.trim()}|${document.getElementById('swap-want').value.trim()}|${document.getElementById('swap-hall').value.trim()}`;
    const bSw = bytesOf(packSw());
    const pSw = document.getElementById('swap-preview-bytes');
    pSw.textContent = `${bSw} / 50 B`;
    pSw.classList.toggle('over', bSw > 50);

    const swapEl = document.getElementById('swap-list');
    swapEl.innerHTML = state.swaps.filter((x) => !state.hidden.includes(x.id)).map((x) => `
      <div class="status-row-item">
        <div><strong>${esc(x.have)}</strong> ↔ <strong>${esc(x.want)}</strong> (${esc(x.hall)}) ${x.author ? `• ${handleBtnHtml(x.author, x.authorName)}` : ''} <span class="byte-tag">${bytesOf(`${x.have}|${x.want}|${x.hall}`)} B</span></div>
        <div class="action-btn-group">
          <button type="button" class="btn-ghost" data-hide-vibe="${x.id}">Hide</button>
          <button type="button" class="btn-ghost" data-del-sw="${x.id}">Done</button>
        </div>
      </div>`).join('');
    bindHandleButtons(swapEl);
    swapEl.querySelectorAll('[data-del-sw]').forEach((b) => {
      b.onclick = () => { state.swaps = state.swaps.filter((x) => x.id !== b.dataset.delSw); setData(KEYS.SWAPS, state.swaps); renderVibeModules(); };
    });

    const packDr = () => `${document.getElementById('drop-course').value.trim()}|${document.getElementById('drop-item').value.trim()}|${document.getElementById('drop-spot').value.trim()}`;
    const bDr = bytesOf(packDr());
    const pDr = document.getElementById('drop-preview-bytes');
    pDr.textContent = `${bDr} / 45 B`;
    pDr.classList.toggle('over', bDr > 45);

    const dropEl = document.getElementById('drop-list');
    dropEl.innerHTML = state.drops.filter((x) => !state.hidden.includes(x.id)).map((x) => `
      <div class="status-row-item">
        <div><strong>${esc(x.course)}</strong> • ${esc(x.item)} @ ${esc(x.spot)} ${x.author ? `• ${handleBtnHtml(x.author, x.authorName)}` : ''} <span class="byte-tag">${bytesOf(`${x.course}|${x.item}|${x.spot}`)} B</span></div>
        <div class="action-btn-group">
          <button type="button" class="btn-ghost" data-hide-vibe="${x.id}">Hide</button>
          <button type="button" class="btn-ghost" data-del-dr="${x.id}">Got It</button>
        </div>
      </div>`).join('');
    bindHandleButtons(dropEl);
    dropEl.querySelectorAll('[data-del-dr]').forEach((b) => {
      b.onclick = () => { state.drops = state.drops.filter((x) => x.id !== b.dataset.delDr); setData(KEYS.DROPS, state.drops); renderVibeModules(); };
    });

    document.querySelectorAll('[data-hide-vibe]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.hideVibe;
        if (!state.hidden.includes(id)) {
          state.hidden.push(id);
          setData(KEYS.HIDDEN, state.hidden);
        }
        renderVibeModules();
        toast('Alert hidden');
      };
    });
  }

  function renderChat() {
    const box = document.getElementById('chat-messages');
    box.innerHTML = state.chat.map((m) => `
      <div class="chat-bubble">
        <div class="chat-meta"><strong>${handleBtnHtml(m.author, m.authorName)}</strong><span>${esc(m.time)}</span></div>
        <div>${esc(m.text)}</div>
      </div>`).join('');
    bindHandleButtons(box);
    box.scrollTop = box.scrollHeight;
  }

  function renderProfile() {
    const s = state.student;
    if (!s) return;
    const h = formatHandle(s.handle, '@student');
    const prog = normalizeProgramme(s.prog);
    document.getElementById('active-student-badge').textContent = h;
    document.getElementById('profile-details').innerHTML = `
      <span class="profile-k">Name</span><span class="profile-v">${esc(s.name)}</span>
      <span class="profile-k">Handle</span><span class="profile-v">${esc(h)}</span>
      <span class="profile-k">Email</span><span class="profile-v">${esc(s.email)}</span>
      <span class="profile-k">School</span><span class="profile-v">${esc(s.campus)}</span>
      <span class="profile-k">Programme</span><span class="profile-v">${esc(prog)}</span>
      <span class="profile-k">Hall</span><span class="profile-v">${esc(s.hall)}</span>
      <span class="profile-k">Cohort</span><span class="profile-v">${esc(s.admYear)} – ${esc(s.gradYear)}</span>
      <span class="profile-k">Phone</span><span class="profile-v">${esc(s.phone || '—')}</span>`;
  }

  function switchView(v) {
    state.view = v;
    document.querySelectorAll('.view-panel').forEach((sec) => { sec.hidden = sec.id !== `view-${v}`; });
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    const filterBar = document.getElementById('shared-filter-bar');
    if (filterBar) filterBar.hidden = v === 'profile';
  }

  function renderAll() {
    fillSelects();
    document.getElementById('category-chips').innerHTML = CATEGORIES.map((c) =>
      `<button type="button" class="cat-chip ${state.cat === c ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`
    ).join('');
    document.querySelectorAll('.cat-chip').forEach((b) => {
      b.onclick = () => { state.cat = b.dataset.cat; renderAll(); };
    });
    document.getElementById('filter-active-only-btn').classList.toggle('active', state.activeOnly);
    document.getElementById('filter-free-only-btn').classList.toggle('active', state.freeOnly);
    updateSyncStatus();
    renderProfile();
    renderEvents();
    renderSaved();
    renderVibeModules();
    renderChat();
    switchView(state.view);
  }

  function exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: state.account,
      student: state.student,
      events: state.events,
      saved: state.saved,
      likes: state.likes,
      hidden: state.hidden,
      syncQueue: state.syncQueue,
      vibes: state.vibes,
      rides: state.rides,
      utils: state.utils,
      lf: state.lf,
      swaps: state.swaps,
      drops: state.drops,
      net: state.net,
      chat: state.chat
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus-vibe-backup-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Backup JSON downloaded');
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (data.account) {
          state.account = { ...data.account, prog: normalizeProgramme(data.account.prog) };
          setData(KEYS.ACCOUNT, state.account);
        }
        if (data.student) {
          state.student = { ...data.student, prog: normalizeProgramme(data.student.prog) };
          setData(KEYS.STUDENT, state.student);
        }
        if (Array.isArray(data.events)) { state.events = data.events; setData(KEYS.EVENTS, state.events); }
        if (Array.isArray(data.saved)) { state.saved = data.saved; setData(KEYS.SAVED, state.saved); }
        if (Array.isArray(data.likes)) { state.likes = data.likes; setData(KEYS.LIKES, state.likes); }
        if (Array.isArray(data.hidden)) { state.hidden = data.hidden; setData(KEYS.HIDDEN, state.hidden); }
        if (Array.isArray(data.syncQueue)) { state.syncQueue = data.syncQueue; setData(KEYS.SYNC_QUEUE, state.syncQueue); }
        if (Array.isArray(data.vibes)) { state.vibes = data.vibes; setData(KEYS.VIBES, state.vibes); }
        if (Array.isArray(data.rides)) { state.rides = data.rides; setData(KEYS.RIDES, state.rides); }
        if (data.utils && typeof data.utils === 'object') { state.utils = data.utils; setData(KEYS.UTILS, state.utils); }
        if (Array.isArray(data.lf)) { state.lf = data.lf; setData(KEYS.LF, state.lf); }
        if (Array.isArray(data.swaps)) { state.swaps = data.swaps; setData(KEYS.SWAPS, state.swaps); }
        if (Array.isArray(data.drops)) { state.drops = data.drops; setData(KEYS.DROPS, state.drops); }
        if (data.net && typeof data.net === 'object') { state.net = data.net; setData(KEYS.NET, state.net); }
        if (Array.isArray(data.chat)) { state.chat = data.chat; setData(KEYS.CHAT, state.chat); }
        toast('Backup restored');
        syncGate();
      } catch (_) {
        toast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  }

  function bind() {
    window.addEventListener('online', () => {
      updateSyncStatus();
      flushSyncQueue();
    });
    window.addEventListener('offline', updateSyncStatus);

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    document.getElementById('close-pub-profile-btn').onclick = closePublicProfile;
    document.getElementById('public-profile-modal').onclick = (e) => {
      if (e.target.id === 'public-profile-modal') closePublicProfile();
    };

    document.getElementById('auth-toggle-btn').onclick = () => {
      const goingSignIn = !document.getElementById('signup-form').hidden;
      setAuthView(goingSignIn ? 'signin' : 'signup');
    };
    document.getElementById('auth-toggle-btn-bottom').onclick = () => setAuthView('signin');
    document.getElementById('auth-back-signup-btn').onclick = () => setAuthView('signup');

    document.getElementById('signup-form').onsubmit = async (e) => {
      e.preventDefault();
      const err = document.getElementById('auth-error-box');
      err.hidden = true;

      if (state.account) {
        err.textContent = `Only one account is allowed on this device (${state.account.handle}). Sign in instead.`;
        err.hidden = false;
        return;
      }

      const name = document.getElementById('su-name').value.trim();
      const email = document.getElementById('su-email').value.trim().toLowerCase();
      const campus = document.getElementById('su-campus').value;
      const prog = normalizeProgramme(document.getElementById('su-prog').value);
      const admYear = document.getElementById('su-adm-year').value;
      const gradYear = document.getElementById('su-grad-year').value;
      const hall = document.getElementById('su-hall').value.trim();
      const rawHandle = document.getElementById('su-handle').value.trim();
      const handle = formatHandle(rawHandle, '@student');
      const pin = document.getElementById('su-pin').value.trim();
      const phone = document.getElementById('su-phone').value.trim();

      if (!name || !email || !campus || !prog || !hall || pin.length < 4) {
        err.textContent = 'Fill all required fields and use a 4+ character PIN/password.';
        err.hidden = false;
        return;
      }

      const pinHash = await hashPin(pin);
      const rec = { name, email, campus, prog, admYear, gradYear, hall, handle, pinHash, phone };
      state.account = rec;
      state.student = rec;
      setData(KEYS.ACCOUNT, state.account);
      setData(KEYS.STUDENT, state.student);
      toast(`Welcome, ${handle}`);
      syncGate();
    };

    document.getElementById('signin-form').onsubmit = async (e) => {
      e.preventDefault();
      const err = document.getElementById('auth-error-box');
      err.hidden = true;

      const id = document.getElementById('si-email').value.trim().toLowerCase();
      const pin = document.getElementById('si-pin').value.trim();
      const acc = state.account;

      if (!acc) {
        err.textContent = 'No account exists on this device yet. Create your account first.';
        err.hidden = false;
        return;
      }

      const matchesUser = acc.email === id || formatHandle(acc.handle) === formatHandle(id, '');
      const enteredHash = await hashPin(pin);
      const pinValid = acc.pinHash ? acc.pinHash === enteredHash : acc.pin === pin;

      if (!matchesUser || !pinValid) {
        err.textContent = 'Account details or PIN mismatch.';
        err.hidden = false;
        return;
      }

      const cleaned = {
        ...acc,
        handle: formatHandle(acc.handle, '@student'),
        prog: normalizeProgramme(acc.prog),
        pinHash: acc.pinHash || enteredHash
      };
      delete cleaned.pin;
      state.account = cleaned;
      state.student = cleaned;
      setData(KEYS.ACCOUNT, cleaned);
      setData(KEYS.STUDENT, cleaned);
      toast(`Signed in as ${cleaned.handle}`);
      syncGate();
    };

    document.getElementById('global-search-input').oninput = (e) => { state.q = e.target.value; renderEvents(); };
    document.getElementById('global-campus-select').onchange = (e) => { state.campus = e.target.value; renderEvents(); };
    document.getElementById('filter-active-only-btn').onclick = () => {
      state.activeOnly = !state.activeOnly;
      renderEvents();
      document.getElementById('filter-active-only-btn').classList.toggle('active', state.activeOnly);
    };
    document.getElementById('filter-free-only-btn').onclick = () => {
      state.freeOnly = !state.freeOnly;
      renderEvents();
      document.getElementById('filter-free-only-btn').classList.toggle('active', state.freeOnly);
    };
    document.getElementById('sync-queue-btn').onclick = flushSyncQueue;

    document.querySelectorAll('.nav-btn').forEach((b) => { b.onclick = () => switchView(b.dataset.view); });

    const evForm = document.getElementById('new-event-form');
    document.getElementById('toggle-post-event-btn').onclick = () => { evForm.hidden = !evForm.hidden; };
    document.getElementById('close-post-event-btn').onclick = () => { evForm.hidden = true; };
    evForm.onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById('ev-title').value.trim();
      const venue = document.getElementById('ev-venue').value.trim();
      const when = document.getElementById('ev-date').value.trim();
      if (!title || !venue || !when) return;
      const ttlHours = Number(document.getElementById('ev-ttl').value || 24);
      const newEv = {
        id: 'ev_' + Date.now(),
        title,
        cat: document.getElementById('ev-cat').value,
        campus: document.getElementById('ev-campus').value,
        venue,
        when,
        slot: document.getElementById('ev-slot').value.trim(),
        exp: Date.now() + ttlHours * HOUR,
        entry: document.getElementById('ev-entry').value.trim() || 'Free',
        desc: document.getElementById('ev-desc').value.trim() || 'Campus event.',
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        fires: 1
      };
      state.events.unshift(newEv);
      setData(KEYS.EVENTS, state.events);
      queueEventSync(newEv);
      evForm.reset();
      evForm.hidden = true;
      renderEvents();
      toast('Event posted');
    };

    ['lf-kind', 'lf-item', 'lf-spot', 'swap-have', 'swap-want', 'swap-hall', 'drop-course', 'drop-item', 'drop-spot'].forEach((id) => {
      document.getElementById(id).oninput = renderVibeModules;
      document.getElementById(id).onchange = renderVibeModules;
    });

    document.getElementById('lf-add-btn').onclick = () => {
      const kind = document.getElementById('lf-kind').value;
      const item = document.getElementById('lf-item').value.trim();
      const spot = document.getElementById('lf-spot').value.trim();
      if (!item || !spot || bytesOf(`${kind}|${item}|${spot}`) > 60) return;
      state.lf.unshift({
        id: 'l_' + Date.now(),
        kind,
        item,
        spot,
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        exp: Date.now() + 24 * HOUR
      });
      setData(KEYS.LF, state.lf);
      document.getElementById('lf-item').value = '';
      document.getElementById('lf-spot').value = '';
      renderVibeModules();
    };

    document.getElementById('vibe-post-btn').onclick = () => {
      const text = document.getElementById('vibe-text').value.trim();
      if (!text) return;
      state.vibes.unshift({
        id: 'v_' + Date.now(),
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        text,
        mood: document.getElementById('vibe-mood').value,
        exp: Date.now() + 12 * HOUR
      });
      setData(KEYS.VIBES, state.vibes);
      document.getElementById('vibe-text').value = '';
      renderVibeModules();
    };

    document.getElementById('ride-add-btn').onclick = () => {
      const from = document.getElementById('ride-from').value.trim();
      const to = document.getElementById('ride-to').value.trim();
      if (!from || !to) return;
      state.rides.unshift({
        id: 'r_' + Date.now(),
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        from,
        to,
        seats: Number(document.getElementById('ride-seats').value || 1),
        fare: document.getElementById('ride-fare').value.trim(),
        exp: Date.now() + 12 * HOUR
      });
      setData(KEYS.RIDES, state.rides);
      document.getElementById('ride-from').value = '';
      document.getElementById('ride-to').value = '';
      document.getElementById('ride-seats').value = '';
      document.getElementById('ride-fare').value = '';
      renderVibeModules();
    };

    document.getElementById('swap-add-btn').onclick = () => {
      const have = document.getElementById('swap-have').value.trim();
      const want = document.getElementById('swap-want').value.trim();
      const hall = document.getElementById('swap-hall').value.trim();
      if (!have || !want || !hall || bytesOf(`${have}|${want}|${hall}`) > 50) return;
      state.swaps.unshift({
        id: 's_' + Date.now(),
        have,
        want,
        hall,
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        exp: Date.now() + 24 * HOUR
      });
      setData(KEYS.SWAPS, state.swaps);
      document.getElementById('swap-have').value = '';
      document.getElementById('swap-want').value = '';
      document.getElementById('swap-hall').value = '';
      renderVibeModules();
    };

    document.getElementById('drop-add-btn').onclick = () => {
      const course = document.getElementById('drop-course').value.trim();
      const item = document.getElementById('drop-item').value.trim();
      const spot = document.getElementById('drop-spot').value.trim();
      if (!course || !item || !spot || bytesOf(`${course}|${item}|${spot}`) > 45) return;
      state.drops.unshift({
        id: 'd_' + Date.now(),
        course,
        item,
        spot,
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        exp: Date.now() + 24 * HOUR
      });
      setData(KEYS.DROPS, state.drops);
      document.getElementById('drop-course').value = '';
      document.getElementById('drop-item').value = '';
      document.getElementById('drop-spot').value = '';
      renderVibeModules();
    };

    document.getElementById('chat-form').onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('chat-input');
      const text = inp.value.trim();
      if (!text) return;
      state.chat.push({
        id: 'c_' + Date.now(),
        author: state.student ? formatHandle(state.student.handle, '@student') : '@student',
        authorName: state.student ? state.student.name : '',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setData(KEYS.CHAT, state.chat);
      inp.value = '';
      renderChat();
    };

    document.getElementById('clear-chat-btn').onclick = () => {
      state.chat = [];
      setData(KEYS.CHAT, state.chat);
      renderChat();
    };

    const editForm = document.getElementById('edit-profile-form');
    document.getElementById('toggle-edit-profile-btn').onclick = () => {
      if (!state.student) return;
      document.getElementById('ep-prog').value = state.student.prog || '';
      document.getElementById('ep-hall').value = state.student.hall || '';
      document.getElementById('ep-grad').value = state.student.gradYear || '';
      document.getElementById('ep-phone').value = state.student.phone || '';
      editForm.hidden = !editForm.hidden;
    };
    document.getElementById('cancel-edit-profile-btn').onclick = () => {
      editForm.hidden = true;
    };
    editForm.onsubmit = (e) => {
      e.preventDefault();
      if (!state.student) return;
      const updated = {
        ...state.student,
        prog: normalizeProgramme(document.getElementById('ep-prog').value || state.student.prog),
        hall: document.getElementById('ep-hall').value.trim() || state.student.hall,
        gradYear: document.getElementById('ep-grad').value.trim() || state.student.gradYear,
        phone: document.getElementById('ep-phone').value.trim()
      };
      state.student = updated;
      state.account = updated;
      setData(KEYS.STUDENT, updated);
      setData(KEYS.ACCOUNT, updated);
      editForm.hidden = true;
      renderProfile();
      toast('Profile updated');
    };

    document.getElementById('export-backup-btn').onclick = exportBackupJson;
    const backupFileInput = document.getElementById('import-backup-file');
    document.getElementById('import-backup-btn').onclick = () => backupFileInput.click();
    backupFileInput.onchange = (e) => {
      if (e.target.files && e.target.files[0]) {
        importBackupJson(e.target.files[0]);
        e.target.value = '';
      }
    };

    document.getElementById('sign-out-btn').onclick = () => {
      state.student = null;
      try { localStorage.removeItem(KEYS.STUDENT); } catch (_) {}
      syncGate();
    };

    document.getElementById('reset-demo-btn').onclick = () => {
      state.events = seedEvents();
      setData(KEYS.EVENTS, state.events);
      renderEvents();
      renderSaved();
      toast('Events reset');
    };

    document.getElementById('clear-saved-btn').onclick = () => {
      state.saved = [];
      setData(KEYS.SAVED, state.saved);
      renderEvents();
      renderSaved();
      toast('Saved passes cleared');
    };

    document.getElementById('unhide-posts-btn').onclick = () => {
      state.hidden = [];
      setData(KEYS.HIDDEN, state.hidden);
      renderEvents();
      renderVibeModules();
      toast('Hidden posts restored');
    };
  }
  
  async function syncGate() {
    if (!navigator.onLine) return;
      try {
        const [evRes, vbRes, chRes] = await Promise.all([
          fetch(`$https://campusvibe-7w1j.onrender.com/api/events`),
          fetch(`$https://campusvibe-7w1j.onrender.com/api/vibes`),
          fetch(`$https://campusvibe-7w1j.onrender.com/api/chat`)
        ]);
      if (evRes.ok) {
        const data = await evRes.json();
      if (Array.isArray(data.events) && data.events.length) {
        state.events = data.events;
        setData(KEYS.EVENTS, state.events);
      }
      }
      if (vbRes.ok) {
        const data = await vbRes.json();
          if (data.vibes) {
            state.vibes =       { ...state.vibes, ...data.vibes };
            setData(KEYS.VIBES, state.vibes);
          }
      }
      if (chRes.ok) {
        const data = await chRes.json();
        if (Array.isArray(data.chat) && data.chat.length) {
          state.chat = data.chat;
          setData(KEYS.CHAT, state.chat);
        }
      }
      renderEvents();
      renderVibeModules();
      renderChat();
      } catch {
    // Keep offline/local state if request fails
    }
  }

  
  
  fillSelects();
  bind();
  syncGate();
})();
