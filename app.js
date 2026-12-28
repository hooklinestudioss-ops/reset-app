(function () {
  'use strict';
  const L = window.Logic, D = window.PlanData, KEY = 'reset2027.v1';
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
  const P = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>', leaf: '<path d="M12 21s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.4-8 11-8 11z"/>', gym: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>', meal: '<path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3c-2 1.5-3 4-3 7v3h3zM17 3v18"/>', chart: '<path d="M5 21v-7M12 21V4M19 21V10"/>', check: '<path d="m5 12.5 4.5 4.5L19 7"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>' };
  const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- storage ---------- */
  let S, saveOk = true;
  try { const raw = localStorage.getItem(KEY); S = raw ? L.normalize(JSON.parse(raw)) : L.fresh(); }
  catch (e) { try { localStorage.setItem(KEY + '.broken', localStorage.getItem(KEY) || ''); } catch (_) {} S = L.fresh(); }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; }
    catch (e) { if (saveOk) toast('Could not save on this phone. Free up space or leave private browsing.'); saveOk = false; }
    syncSoon();
  }

  /* ---------- notifications ---------- */
  const PUSH = { url: 'https://reset-push.reset-push.workers.dev', key: 'BMAg1rMGubFElQBftY4LbJfFJTBRoQW7pJXbCCVgIln9qBGbwI6rXlkyUDt2DYAdIalPmfZDw78wVJ7Hb3hXYec' }, NKEY = 'reset2027.notify';
  let N = { id: '', mode: 'off', synced: 0 }, syncT = null, lastSent = '';
  try { const n = JSON.parse(localStorage.getItem(NKEY)); if (n && /^[0-9a-f]{32}$/.test(n.id) && ['off', 'all', 'key'].includes(n.mode)) N = n; } catch (_) {}
  const saveN = () => { try { localStorage.setItem(NKEY, JSON.stringify(N)); } catch (_) {} };
  const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const api = (method, path = '', body) => fetch(`${PUSH.url}/device/${N.id}${path}`, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) }).then(r => { if (!r.ok) throw Object.assign(new Error('sender ' + r.status), { status: r.status }); });
  const putList = async l => (await caches.open('notify-data')).put('list', new Response(JSON.stringify(l)));
  async function getSub(create) {
    const reg = await navigator.serviceWorker.ready, old = await reg.pushManager.getSubscription();
    if (old || !create) return old;
    const raw = atob(PUSH.key.replace(/-/g, '+').replace(/_/g, '/'));
    return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
  }
  function syncSoon() { if (N.mode === 'off') return; clearTimeout(syncT); syncT = setTimeout(() => sync().catch(() => {}), 1200); }
  async function sync(force) {
    if (N.mode === 'off' || !canPush() || Notification.permission !== 'granted') return;
    const now = Date.now(), list = L.reminders(S, now, N.mode);
    await putList([...list, ...L.reminders(S, now - 40 * 60000, N.mode, 1).filter(x => x.at <= now)]);
    const sub = await getSub(true), body = { endpoint: sub.endpoint, times: [...new Set(list.map(x => x.at))] }, sig = JSON.stringify(body);
    if (!force && sig === lastSent) return;
    await api('PUT', '', body); lastSent = sig; N.synced = now; saveN();
  }
  async function notifyOff() {
    clearTimeout(syncT); const had = N.id; N.mode = 'off'; lastSent = ''; saveN();
    if (had) await api('DELETE').catch(() => {});
    try { const s = await getSub(false); if (s) await s.unsubscribe(); await caches.delete('notify-data'); } catch (_) {}
  }
  function notifySheet(msg = '') {
    const ios = /iPhone|iPad/i.test(navigator.userAgent), blocked = canPush() && Notification.permission === 'denied', on = N.mode !== 'off' && !blocked;
    const opt = (v, t, d) => `<button class="opt" data-a="notify-mode" data-v="${v}" aria-pressed="${(on ? N.mode : 'off') === v}"><b>${t}</b><span class="mute">${d}</span></button>`;
    open('Notifications', !canPush() ? `<p>${ios && !standalone() ? 'Notifications only work from the home screen app. Tap Share, then Add to Home Screen, and open Reset from there.' : 'This phone or browser can\u2019t show them. On iPhone you need iOS 16.4 or newer.'}</p>`
      : blocked ? `<p>Notifications are turned off for Reset. Open your phone\u2019s Settings, tap Notifications, then Reset, and allow them. Then come back here.</p>`
      : `<div role="group" aria-label="Notifications">${opt('all', 'Every task', 'A nudge at each time on your list.')}${opt('key', 'Main ones only', 'Waking up, leaving, workout, homework, room, phone away and tasks you added.')}${opt('off', 'Off', 'No notifications.')}</div>
        <p id="nmsg" role="status" style="margin-top:14px">${esc(msg)}</p>${on ? '<button class="btn soft" style="margin-top:12px" data-a="notify-test">Send me a test</button>' : ''}
        <p class="small mute" style="margin-top:16px">Tasks you already checked off stay quiet. Open Reset at least once every two weeks to keep reminders coming. The sender only gets the times. Your tasks and recovery log stay on this phone, but task names do show on your lock screen.</p>`);
  }
  const today = () => L.key(new Date()), nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const day = k => (S.days[k] = S.days[k] || {}), peek = k => S.days[k] || {};
  const isDone = (k, id) => !!(peek(k).done || {})[id];
  function setDone(k, id, on) { const d = day(k); d.done = d.done || {}; if (on) d.done[id] = Date.now(); else delete d.done[id]; }
  const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const fmt = (k, o) => L.parse(k).toLocaleDateString('en-US', o);
  const longDay = k => fmt(k, { weekday: 'long', month: 'long', day: 'numeric' });

  let tab = 'today', sel = today(), lastToday = today(), slide = 0, mTab = 'meals', gWeek = 0, month = today().slice(0, 7), intro = 0, craveTimer = null, undo = null, toastT;

  function toast(msg, onUndo) {
    clearTimeout(toastT); undo = onUndo || null;
    toastEl.innerHTML = `<span>${esc(msg)}</span>${onUndo ? '<button data-a="undo">Undo</button>' : ''}`;
    toastEl.classList.add('on'); toastT = setTimeout(() => toastEl.classList.remove('on'), onUndo ? 6000 : 3500);
  }

  /* ---------- shared pieces ---------- */
  function sky(top, body) {
    const m = nowMin(), W = L.mins(S.settings.wake), B = L.mins(S.settings.bed);
    const tone = m < W - 60 || m >= Math.min(B - 60, 1260) ? 'night' : m < W + 120 ? 'dawn' : m < 1020 ? 'day' : 'dusk';
    const night = tone === 'night', t = night ? .78 : Math.min(1, Math.max(0, (m - W) / (B - W)));
    const x = 34 + 322 * t, y = 112 - 84 * Math.sin(Math.PI * t);
    return `<header class="sky t-${tone}">${top}${body}
      <svg class="arc" viewBox="0 0 390 124" aria-hidden="true">
      ${night ? '<g fill="#fff" opacity=".7"><circle cx="60" cy="30" r="1.5"/><circle cx="130" cy="58" r="1.2"/><circle cx="205" cy="22" r="1.7"/><circle cx="345" cy="28" r="1.3"/><circle cx="250" cy="66" r="1.1"/></g>' : '<path d="M34 112Q195 -56 356 112" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="1 8" stroke-linecap="round"/>'}
      <circle cx="${x}" cy="${y}" r="26" fill="${night ? '#DCE5FF' : '#FFD982'}" opacity=".25"/><circle cx="${x}" cy="${y}" r="16" fill="${night ? '#E8EEFF' : '#FFD064'}"/>
      <path d="M0 96C70 70 130 82 200 96S330 104 390 78V124H0Z" fill="#16234F" opacity=".55"/>
      <path d="M0 116C90 94 170 118 250 110S350 100 390 108V125H0Z" style="fill:var(--bg)"/></svg></header>`;
  }
  const topRow = (h, sub, btn = '') => `<div class="sky-top"><div><h1>${h}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${btn}</div>`;
  const gear = `<button class="icon-btn" data-a="settings" aria-label="Settings">${ico('gear')}</button>`;
  function dayStrip() {
    const w = L.weekStart(sel);
    return `<div class="days">${[0, 1, 2, 3, 4, 5, 6].map(i => {
      const k = L.addDays(w, i), p = k > today() ? 0 : Math.round(L.progress(S, k).pct * 100);
      return `<button class="day" data-a="day" data-k="${k}" aria-pressed="${k === sel}" aria-label="${longDay(k)}, ${p}% done">${fmt(k, { weekday: 'short' })}<span class="ring ${p === 100 ? 'full' : ''}" style="--p:${p}"><span>${L.parse(k).getDate()}</span></span></button>`;
    }).join('')}</div>`;
  }
  const mealName = (k, s) => L.mealFor(S, k, s).name;

  /* ---------- Today ---------- */
  function vToday() {
    const k = sel, isT = k === today(), p = L.progress(S, k), next = isT ? L.nextTask(S, k, nowMin()) : null, d = peek(k), wait = L.diffDays(today(), S.settings.startDate);
    const goal = L.useGoal(S, k);
    const now = p.done === p.total ? '<b>Everything is done. Enjoy your night.</b>' : next ? `<p>${next.time <= nowMin() ? 'Now' : 'Next at ' + L.clock(next.time)}</p><b>${esc(next.title)}</b>` : `<b>${k < today() ? 'You can still fix this day.' : 'A look ahead'}</b>`;
    const tasks = L.tasksFor(S, k), parts = [...new Set(tasks.map(t => t.part))];
    const top3 = (d.top3 || []).filter(x => x && x.t);
    return sky(topRow(isT ? fmt(k, { weekday: 'long' }) : fmt(k, { weekday: 'long' }), fmt(k, { month: 'long', day: 'numeric' }) + (isT && wait > 0 ? `. Reset starts in ${wait} ${wait === 1 ? 'day' : 'days'}` : ''), gear),
      `<div class="now">${now}<p style="margin-top:8px"><span class="num" id="count">${p.done} of ${p.total}</span> done</p></div>`)
      + dayStrip() + `<div class="pad">
      ${top3.length ? `<section class="sec"><h2>Top 3</h2><div class="list">${d.top3.map((x, i) => x && x.t ? `<div class="item"><button class="task" role="checkbox" aria-checked="${!!x.d}" data-a="top3-done" data-i="${i}"><span class="dot">${ico('check')}</span><span class="tx tt">${esc(x.t)}</span></button></div>` : '').join('')}</div></section>` : ''}
      ${goal !== null ? `<section class="sec"><button class="card" style="width:100%;display:block" data-a="tab" data-t="recovery"><b>${goal === 0 ? 'Today\u2019s goal: stay clear' : `Today\u2019s limit: ${goal}`}</b><span class="mute small" style="display:block">${goalLine(k, goal)}</span></button></section>` : ''}
      ${parts.map(pt => `<section class="sec"><h2>${pt}</h2><div class="list">${tasks.filter(t => t.part === pt).sort((a, b) => a.time - b.time).map(t => taskRow(k, t)).join('')}</div></section>`).join('')}
      ${PUSH.url && isT && N.mode === 'off' ? '<section class="sec"><button class="card" style="width:100%;display:block" data-a="notify"><b>Turn on notifications</b><span class="mute small" style="display:block">Get a nudge when it\u2019s time for each task.</span></button></section>' : ''}
      <section class="sec stack"><button class="btn soft" data-a="add-task">Add your own task</button>
      ${[0, 6].includes(L.parse(k).getDay()) ? '' : `<button class="btn soft" data-a="no-school">${d.noSchool ? 'This is a school day' : 'No school this day'}</button>`}</section></div>`;
  }
  const goalLine = (k, g) => { const n = L.usesOn(S, k).length; return n === 0 ? 'Nothing logged so far.' : g === 0 ? `Logged ${n}. The next choice still counts.` : n <= g ? `Logged ${n}. Fewer is always better.` : `Logged ${n}, over the limit. Start again from here.`; };
  function taskRow(k, t) {
    let note = t.note, sideB = '';
    if (note.startsWith('meal:')) note = mealName(k, note.slice(5));
    if (note === 'action:top3') { note = ((peek(L.addDays(k, 1)).top3) || []).filter(x => x && x.t).map(x => x.t).join(', ') || 'One for school, one for health, one for home'; sideB = `<button class="side" data-a="top3" aria-label="Write top 3">${ico('right')}</button>`; }
    if (t.id === 'workout' && L.workoutIndex(k) >= 0 && k === today()) note = `${curWorkout().w.title}, ${note}`;
    if (t.id === 'workout' && L.workoutIndex(k) >= 0) sideB = `<button class="side" data-a="tab" data-t="workout" aria-label="Open workout">${ico('right')}</button>`;
    if (t.custom) sideB = `<button class="side" data-a="edit-task" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">${ico('gear')}</button>`;
    return `<div class="item"><button class="task" role="checkbox" aria-checked="${isDone(k, t.id)}" data-a="task" data-id="${esc(t.id)}"><span class="dot">${ico('check')}</span><span class="tx"><span class="tt">${esc(t.title)}</span>${note ? `<span class="mute small" style="display:block">${esc(note)}</span>` : ''}</span><span class="t num">${L.clock(t.time)}</span></button>${sideB}</div>`;
  }

  /* ---------- Recovery ---------- */
  /* Four slanted bars. Days fill toward the next milestone; the rest fill like a clock. */
  function timerParts() {
    const el = Math.max(0, Date.now() - L.clockBase(S)), t = L.split(el), goal = D.MILESTONES.find(m => m * L.DAY > el) || Math.max(365, t.d + 1);
    const w = (n, l) => n === 1 ? l : l + 's';
    return [['d', t.d, w(t.d, 'day'), t.d / goal], ['h', t.h, w(t.h, 'hour'), t.h / 24], ['m', t.m, w(t.m, 'minute'), t.m / 60], ['s', t.s, w(t.s, 'second'), t.s / 60]];
  }
  const barW = (n, p) => (n ? Math.max(4, p * 100) : 0) + '%';
  const timerHTML = () => timerParts().map(([k, n, l, p]) => `<div class="tb ${k}"><i class="${n ? '' : 'zero'}" style="--w:${barW(n, p)}"></i><p><b>${n}</b> <span>${l}</span></p></div>`).join('');
  function tick(el) {
    timerParts().forEach(([, n, l, p], i) => {
      const r = el.children[i], b = $('b', r), f = $('i', r);
      if (b.textContent !== String(n)) { b.textContent = n; $('span', r).textContent = l; f.style.setProperty('--w', barW(n, p)); f.classList.toggle('zero', !n); }
    });
  }
  function vRecovery() {
    const b = L.clockBase(S), el = b === null ? 0 : Date.now() - b, k = today(), goal = L.useGoal(S, k), uses = L.usesOn(S, k);
    const next = D.MILESTONES.find(m => m * L.DAY > el) || 365, prev = [...D.MILESTONES].reverse().find(m => m * L.DAY <= el) || 0;
    const st = L.stage(el), m = peek(k).mood || {}, won = S.cravings.filter(c => c.result === 'passed').length;
    const wait = L.diffDays(k, S.settings.startDate), c = S.settings;
    const scale = (id, l, lo, hi) => `<div style="margin-top:16px"><b>${l}</b><div class="scale" role="group" aria-label="${l}">${[1, 2, 3, 4, 5].map(n => `<button class="chip num" data-a="mood" data-id="${id}" data-n="${n}" aria-pressed="${m[id] === n}">${n}</button>`).join('')}</div><div class="row-h small mute" style="margin:4px 2px 0"><span>${lo}</span><span>${hi}</span></div></div>`;
    const last = [...Array(14)].map((_, i) => L.addDays(k, i - 13)), hasTrend = last.some(d => (peek(d).mood || {}).crave);
    return sky(topRow(b === null ? 'Your clock is ready' : 'I\u2019ve been clear for', b === null ? 'Start it after the last time you used.' : ''), b === null ? '<button class="btn sun" style="margin-top:20px" data-a="start-clock">Start my clock</button>' : `<div class="bars" id="timer" role="timer">${timerHTML()}</div>`)
      + `<div class="pad stack" style="padding-top:8px">
      <button class="btn" data-a="crave">I have a craving</button>
      <button class="btn soft" data-a="log-use">Log a use</button>
      <section class="sec"><h2>Daily goal</h2><div class="card">
        ${goal === null ? `<b>Starts ${fmt(c.startDate, { month: 'long', day: 'numeric' })}</b><p class="mute">${c.plan === 'quit' ? 'Until then, log each use so you learn your pattern.' : `Until then, log each use. Your first limit will be ${L.useGoal(S, c.startDate)}.`}</p>` : `<b>${goal === 0 ? 'Stay clear today' : `No more than ${goal} today`}</b><p class="mute">${goalLine(k, goal)}</p>`}
        ${c.plan === 'step' && wait <= 0 && goal > 0 ? `<p class="mute">You reach zero on ${fmt(L.addDays(c.startDate, c.stepDays - 1), { month: 'long', day: 'numeric' })}.</p>` : ''}
        <button class="link" data-a="plan">Change my plan</button>
        ${uses.length ? `<ul class="week">${uses.map(u => `<li><span>${new Date(u.ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}${u.trigger ? `<span class="mute">, ${esc(u.trigger)}</span>` : ''}</span><button class="link" style="min-height:24px" data-a="del-use" data-id="${esc(u.id)}">Remove</button></li>`).join('')}</ul>` : ''}</div></section>
      ${b !== null ? `<section class="sec"><h2>Next milestone</h2><div class="card"><div class="row-h" style="margin:0"><b>${next} ${next === 1 ? 'day' : 'days'}</b><span class="mute num">${Math.floor(100 * (el / L.DAY - prev) / (next - prev))}%</span></div><div class="bar"><i style="width:${Math.min(100, 100 * (el / L.DAY - prev) / (next - prev))}%"></i></div></div></section>
      <section class="sec"><h2>What to expect</h2><div class="card"><p class="mute small">${st.name}</p><b>${st.title}</b><p>${st.text}</p></div></section>` : ''}
      <section class="sec"><h2>Check in</h2><div class="card" style="padding-top:2px">${scale('crave', 'Cravings', 'None', 'Strong')}${scale('mood', 'Mood', 'Rough', 'Good')}${scale('appetite', 'Appetite', 'Can\u2019t eat', 'Normal')}${scale('sleep', 'Last night\u2019s sleep', 'Bad', 'Good')}</div>
      ${m.appetite && m.appetite <= 2 ? `<div class="card"><b>Go small and often</b><p>Try a smoothie, toast, soup or yogurt every couple of hours. If you can\u2019t eat or keep fluids down, see a doctor today.</p><button class="link" data-a="easy-on">Switch today to easy meals</button></div>` : ''}
      ${m.mood === 1 ? '<div class="card"><b>That sounds like a hard day</b><p>Tell someone you trust today. You can call or text 988 at any hour to talk, about anything.</p><a class="link" href="tel:988">Call 988</a></div>' : ''}</section>
      ${hasTrend ? `<section class="sec"><h2>Cravings, last 14 days</h2><div class="card"><div class="trend" role="img" aria-label="Craving level per day">${last.map(d => { const v = (peek(d).mood || {}).crave; return `<i class="${v ? '' : 'none'}" style="height:${v ? v * 20 : 3}%"></i>`; }).join('')}</div><div class="row-h small mute" style="margin:6px 0 0"><span>${fmt(last[0], { month: 'short', day: 'numeric' })}</span><span>Today</span></div></div></section>` : ''}
      <section class="sec"><h2>People who can help</h2><div class="card">
        ${c.contactPhone ? `<b>${esc(c.contactName || 'My person')}</b><div class="btns"><a class="btn" href="sms:${tel(c.contactPhone)}">Text</a><a class="btn soft" href="tel:${tel(c.contactPhone)}">Call</a></div><button class="link" data-a="contact">Change</button>` : '<b>Add someone you trust</b><p class="mute">A parent, relative, coach or school counselor. One tap to reach them.</p><button class="link" data-a="contact">Add a person</button>'}</div>
        <div class="card"><b>SAMHSA helpline</b><p class="mute">Free, private help with finding treatment, day or night.</p><a class="link" href="tel:18006624357">Call 1-800-662-4357</a></div>
        <div class="card"><b>988 Lifeline</b><p class="mute">If you feel unsafe or overwhelmed.</p><a class="link" href="tel:988">Call 988</a> &nbsp; <a class="link" href="sms:988">Text 988</a></div>
        <p class="small mute" style="margin:12px 4px 0">This app does not replace a doctor. After heavy daily use, a doctor or counselor can make stopping much easier.${won ? ` Cravings you have outlasted: ${won}.` : ''}</p></section></div>`;
  }
  const tel = p => esc(String(p).replace(/[^\d+]/g, ''));

  /* ---------- Workout ---------- */
  const curWorkout = () => { const i = L.workoutFor(S, today()); return { i, w: D.WORKOUTS[S.settings.place][i] }; };
  const placeSeg = () => `<div class="seg" style="margin:10px 0 16px" role="group" aria-label="Place">${[['home', 'Home, no gear'], ['gym', 'Gym']].map(([v, l]) => `<button class="chip" data-a="place" data-v="${v}" aria-pressed="${S.settings.place === v}">${l}</button>`).join('')}</div>`;
  function vRest() {
    const k = today(), nk = L.nextTraining(k), nx = D.WORKOUTS[S.settings.place][L.workoutFor(S, k)], done = isDone(k, 'workout');
    return sky(topRow('Light day', 'Your muscles grow while you rest.', gear), '') + `<div class="pad" style="padding-top:8px">
      <article class="xcard" style="min-height:0"><div class="pic">${Figures.draw('warmup')}</div><p class="mute">Today</p><h3>Move for 20 minutes</h3><p style="margin:8px 0 18px">A walk, a bike ride or shooting hoops all count.</p><button class="btn ${done ? 'soft' : 'sun'}" data-a="walk">${done ? 'Done for today' : 'I moved for 20 minutes'}</button></article>
      <section class="sec"><h2>Next workout</h2><div class="card"><b>${fmt(nk, { weekday: 'long' })}: ${nx.title}</b><p class="mute">${nx.items.map(x => x.name).join(', ')}</p><button class="link" data-a="train-now">Do it today instead</button></div></section></div>`;
  }
  function vWorkout() {
    const k = today(), logged = S.workouts.some(x => x.date === k), rest = L.workoutIndex(k) < 0;
    if (rest && !logged && !peek(k).train) return vRest();
    const { w } = curWorkout(), sets = (peek(k).sets || {}), pre = S.settings.place + w.id;
    const n = w.items.length + 2, gym = S.settings.place === 'gym'; slide = Math.min(slide, n - 1);
    const cards = [`<article class="xcard"><div class="pic">${Figures.draw('warmup')}</div><p class="mute">Warm-up</p><h3>Loosen up first</h3><p class="num">5 minutes</p><ol><li>March on the spot for 1 minute.</li><li>Circle your arms, 10 each way.</li><li>10 slow squats with no weight.</li><li>10 leg swings on each side.</li></ol><p class="mute end">Swipe left when you feel warm.</p></article>`,
      ...w.items.map((x, j) => { const v = S.weights[x.id]; return `<article class="xcard"><div class="pic">${Figures.draw(x.id)}</div><p class="mute">Exercise ${j + 1} of ${w.items.length}</p><h3>${x.name}</h3><p class="num">${x.sets} sets of ${x.reps} ${x.unit}</p><ol>${x.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="mute">${x.tip}</p>
        ${gym && !/seconds/.test(x.unit) && x.id !== 'deadbug' ? `<label class="f">Weight used (lb)<input type="number" inputmode="decimal" min="0" max="999" data-weight="${x.id}" value="${Number(v) || ''}" placeholder="0"></label>` : ''}
        <div class="end"><div class="sets">${[...Array(x.sets)].map((_, q) => `<button class="set" data-a="set" data-id="${pre}-${x.id}-${q}" aria-pressed="${!!sets[`${pre}-${x.id}-${q}`]}">Set ${q + 1}</button>`).join('')}</div>${/seconds/.test(x.unit) ? `<button class="btn soft" style="margin-top:10px" data-a="count" data-s="${x.reps}">Start ${x.reps} second timer</button>` : ''}</div></article>`; }),
      `<article class="xcard"><div class="pic">${Figures.draw('cooldown')}</div><p class="mute">Finish</p><h3>Cool down and log it</h3><ol><li>Walk slowly for 2 minutes.</li><li>Stretch your legs and chest, 30 seconds each.</li><li>Drink water, then eat something with protein.</li></ol><p class="mute">When every set feels easy, add 2 reps next time.</p><div class="end"><button class="btn sun" data-a="finish">${S.workouts.some(x => x.date === k && x.plan === pre) ? 'Logged for today' : 'Finish workout'}</button></div></article>`];
    return sky(topRow(w.title, logged ? 'Logged for today. Nice work.' : `Picked for ${fmt(k, { weekday: 'long' })}. About 30 to 45 minutes.`, gear), '')
      + `<div class="pad">${placeSeg()}${rest && !logged ? '<button class="link" style="margin:-10px 4px 6px" data-a="train-later">Go back to a light day</button>' : ''}</div>
      <div class="swipe" id="swipe" tabindex="0" aria-label="Exercises, swipe sideways">${cards.join('')}</div>
      <div class="pad"><div class="pips" aria-hidden="true">${cards.map((_, j) => `<i class="${j === slide ? 'on' : ''}"></i>`).join('')}</div>
      <div class="btns"><button class="btn soft" data-a="slide" data-d="-1">Back</button><button class="btn" data-a="slide" data-d="1">Next</button></div>
      <p class="small mute" style="margin:18px 4px">Stop if you feel sharp pain, dizzy or faint. If you barely ate today, have a snack first and take it easy.</p></div>`;
  }

  /* ---------- Meals ---------- */
  const gKey = () => L.addDays(L.weekStart(today()), gWeek * 7);
  const mealSeg = () => `<div class="pad" style="padding-top:8px"><div class="seg" role="group" aria-label="Meals or groceries">${[['meals', 'Meals'], ['groceries', 'Groceries']].map(([v, l]) => `<button class="chip" data-a="meal-tab" data-v="${v}" aria-pressed="${mTab === v}">${l}</button>`).join('')}</div></div>`;
  function vGroceries() {
    const w = gKey(), g = S.groceries[w] || {}, aisles = L.groceries(S, w), own = Object.keys(g).filter(x => x[0] === '+'), all = [...aisles.flatMap(([, l]) => l.map(x => x.name)), ...own], got = all.filter(x => g[x]).length, n = S.settings.people;
    const row = (x, label, amt, del) => `<div class="item"><button class="task" role="checkbox" aria-checked="${!!g[x]}" data-a="buy" data-x="${esc(x)}"><span class="dot">${ico('check')}</span><span class="tx tt">${esc(label)}</span>${amt ? `<span class="t num">${amt}</span>` : ''}</button>${del ? `<button class="side" data-a="del-item" data-x="${esc(x)}" aria-label="Remove ${esc(label)}">${ico('x')}</button>` : ''}</div>`;
    const d = { month: 'short', day: 'numeric' };
    return sky(topRow('Groceries', `${fmt(w, d)} to ${fmt(L.addDays(w, 6), d)}. <span class="num">${got} of ${all.length}</span> in the cart`), '') + mealSeg()
      + `<div class="pad" style="padding-top:10px"><div class="seg" role="group" aria-label="Week">${[[0, 'This week'], [1, 'Next week']].map(([v, l]) => `<button class="chip" data-a="week" data-v="${v}" aria-pressed="${gWeek === v}">${l}</button>`).join('')}</div>
      <div class="card" style="margin-top:12px;display:flex;align-items:center;gap:6px"><div style="flex:1"><b>Cooking for ${n} ${n === 1 ? 'person' : 'people'}</b><p class="mute small">Amounts are a good guess, rounded up.</p></div><button class="icon-btn step" data-a="people" data-d="-1" aria-label="Fewer people" ${n <= 1 ? 'disabled' : ''}>\u2212</button><button class="icon-btn step" data-a="people" data-d="1" aria-label="More people" ${n >= 8 ? 'disabled' : ''}>+</button></div>
      ${aisles.map(([a, l]) => `<section class="sec"><h2>${a}</h2><div class="list">${l.map(x => row(x.name, x.name, x.amount)).join('')}</div></section>`).join('')}
      <section class="sec"><h2>Extras</h2>${own.length ? `<div class="list" style="margin-bottom:12px">${own.map(x => row(x, x.slice(1), '', true)).join('')}</div>` : ''}<form id="itemform" class="add"><input name="item" maxlength="60" placeholder="Add something else" aria-label="Add something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form></section>
      <section class="sec"><button class="btn soft" data-a="send-list">Send the list to someone</button><p class="small mute" style="margin:12px 4px">Covers breakfast, lunch, snack and dinner for all seven days. Swapping a meal updates the list. Check what you already have at home first.</p></section></div>`;
  }
  function vMeals() {
    if (mTab === 'groceries') return vGroceries();
    const k = sel, d = peek(k), future = k > today();
    const card = (s, l) => { const m = L.mealFor(S, k, s), on = isDone(k, s); return `<article class="card meal"><button class="pic" data-a="recipe" data-id="${s}" aria-label="How to make ${m.name}">${Food.draw(m.name, s)}</button><div class="top"><div><p class="mute small">${l}</p><h3>${m.name}</h3><p class="mute small">${m.note}</p><p class="prot ${m.protein >= D.HIGH[s] && !d.easy ? 'hi' : ''}">${m.protein >= D.HIGH[s] && !d.easy ? 'High protein, about ' : 'About '}${m.protein} g${m.protein >= D.HIGH[s] && !d.easy ? '' : ' protein'}</p></div><button class="eat" role="checkbox" aria-checked="${on}" aria-label="${l} eaten" data-a="ate" data-id="${s}" ${future ? 'disabled' : ''}><span class="dot">${ico('check')}</span></button></div><div class="acts"><button class="link" data-a="recipe" data-id="${s}">How to make it</button><button class="link" data-a="swap" data-id="${s}">Swap</button></div></article>`; };
    return sky(topRow(k === today() ? 'What you\u2019re eating today' : 'Meals for ' + fmt(k, { weekday: 'long' }), `${fmt(k, { month: 'long', day: 'numeric' })}. About <span class="num">${L.proteinFor(S, k)} g</span> of protein`), '') + mealSeg() + dayStrip()
      + `<div class="pad"><section class="sec">${card('breakfast', 'Breakfast')}${card('lunch', 'Lunch')}${card('snack', 'Snack')}${card('dinner', 'Dinner')}</section>
      <section class="sec"><h2>${L.weekStart(k) > L.weekStart(today()) ? 'That week\u2019s dinners' : 'Dinners this week'}</h2><div class="list">${[0, 1, 2, 3, 4, 5, 6].map(i => { const q = L.addDays(L.weekStart(k), i); return `<div class="item"><button class="task" data-a="day" data-k="${q}"><span class="t num" style="width:38px">${fmt(q, { weekday: 'short' })}</span><span class="tx">${mealName(q, 'dinner')}</span></button></div>`; }).join('')}</div><button class="link" style="margin:0 4px" data-a="peek-week" data-d="${L.weekStart(k) > L.weekStart(today()) ? 0 : 1}">${L.weekStart(k) > L.weekStart(today()) ? 'Back to this week' : 'See next week\u2019s menu'}</button><p class="small mute" style="margin:0 4px">The whole menu changes by itself every Monday.</p></section>
      <section class="sec"><div class="card"><b>${d.easy ? 'Easy meals are on' : 'No appetite?'}</b><p class="mute">${d.easy ? 'Small, gentle food for this day. Eat again in a couple of hours.' : 'Switch this day to small, gentle food.'}</p><button class="link" data-a="easy">${d.easy ? 'Go back to full meals' : 'Use easy meals'}</button></div></section>
      <section class="sec"><h2>Water</h2><div class="card"><b>${d.water || 0} of 8 glasses</b><div class="cups">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="cup" data-a="water" data-n="${n}" aria-pressed="${(d.water || 0) >= n}" aria-label="${n} ${n === 1 ? 'glass' : 'glasses'}" ${future ? 'disabled' : ''}></button>`).join('')}</div></div></section>
      <section class="sec"><p class="small mute" style="margin:12px 4px">Swap anything you are allergic to. Fast food or sweets sometimes is fine.</p></section></div>`;
  }

  /* ---------- Progress ---------- */
  function vProgress() {
    const t = today(), [y, mo] = month.split('-').map(Number), first = `${month}-01`, count = new Date(y, mo, 0).getDate(), off = (L.parse(first).getDay() + 6) % 7;
    const w = L.weekStart(t), wk = [0, 1, 2, 3, 4, 5, 6].map(i => L.addDays(w, i)), hits = id => wk.filter(k => isDone(k, id)).length;
    const school = wk.filter(k => L.isSchoolDay(S, k)).length;
    let run = 0; for (let k = L.progress(S, t).pct >= .5 ? t : L.addDays(t, -1); L.progress(S, k).pct >= .5; k = L.addDays(k, -1)) run++;
    const best = L.split(L.bestStreak(S, Date.now()));
    const rows = [['Up on time', hits('wake'), 7], ['At school on time', wk.filter(k => L.isSchoolDay(S, k) && isDone(k, 'ontime')).length, school], ['Breakfast eaten', hits('breakfast'), 7], ['Moved or trained', hits('workout'), 7], ['Room cleaned', hits('room'), 7], ['In bed on time', hits('sleep'), 7]];
    return sky(topRow('Progress', 'One rough day does not undo the good ones.', gear), '')
      + `<div class="pad"><section class="sec" style="margin-top:10px"><div class="card stats"><div><p class="num">${best.d}d ${best.h}h</p><p class="mute small">Longest time clear</p></div><div><p class="num">${run}</p><p class="mute small">Days in a row, half or more done</p></div><div><p class="num">${new Set(S.workouts.map(x => x.date)).size}</p><p class="mute small">Days trained</p></div><div><p class="num">${S.cravings.filter(c => c.result === 'passed').length}</p><p class="mute small">Cravings outlasted</p></div></div></section>
      <section class="sec"><div class="row-h"><button class="icon-btn" data-a="month" data-d="-1" aria-label="Previous month">${ico('left')}</button><h2>${fmt(first, { month: 'long', year: 'numeric' })}</h2><button class="icon-btn" data-a="month" data-d="1" aria-label="Next month">${ico('right')}</button></div>
      <div class="card"><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="wd">${x}</span>`).join('')}${'<span></span>'.repeat(off)}${[...Array(count)].map((_, i) => { const k = `${month}-${String(i + 1).padStart(2, '0')}`, p = k > t ? 0 : L.progress(S, k).pct, l = p >= .8 ? 3 : p >= .5 ? 2 : p > 0 ? 1 : 0; return `<button class="c l${l} ${k === t ? 'today' : ''}" data-a="open-day" data-k="${k}" ${k > t ? 'disabled' : ''} aria-label="${longDay(k)}, ${Math.round(p * 100)}% done">${i + 1}</button>`; }).join('')}</div><p class="small mute" style="margin-top:12px">Brighter means more done. Tap a day to open it.</p></div></section>
      <section class="sec"><h2>This week</h2><ul class="card week">${rows.map(([l, a, b]) => `<li><span>${l}</span><span class="num">${b ? `${a} of ${b}` : 'No school'}</span></li>`).join('')}</ul></section>
      <section class="sec stack"><h2>Reminders and backup</h2>${PUSH.url ? `<button class="btn soft" data-a="notify">Notifications: ${N.mode === 'off' ? 'off' : N.mode === 'all' ? 'every task' : 'main ones'}</button>` : ''}<button class="btn soft" data-a="ics">Add reminders to my calendar</button><button class="btn soft" data-a="export">Save a backup</button><button class="btn soft" data-a="import">Restore a backup</button><input type="file" id="file" accept=".json,application/json" hidden><p class="small mute" style="margin:12px 4px">Everything stays on this phone. A backup includes your recovery log, so keep it somewhere private.</p></section></div>`;
  }

  /* ---------- First run ---------- */
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function vIntro() {
    const c = S.settings, phone = /iPhone|iPad|Android/i.test(navigator.userAgent), needInstall = phone && !standalone();
    if (intro === 0) return `<div class="intro on">${sky(topRow('Reset', 'A plan for today, every day.'), '')}<div class="body"><h2 class="h2" style="margin-left:0">${needInstall ? 'Put it on your home screen first' : 'Let\u2019s set up your days'}</h2>
      ${needInstall ? (/Android/i.test(navigator.userAgent) ? `<ol class="install"><li><span class="num">1</span><span>Open the Chrome menu.</span></li><li><span class="num">2</span><span>Tap Add to Home screen, then Install.</span></li><li><span class="num">3</span><span>Open Reset from your home screen.</span></li></ol>` : `<ol class="install"><li><span class="num">1</span><span>In Safari, tap Share</span>${ico('share')}</li><li><span class="num">2</span><span>Tap Add to Home Screen</span>${ico('plus')}</li><li><span class="num">3</span><span>Open Reset from your home screen.</span></li></ol>`) + '<p class="mute">Do this before you set up. The home screen app keeps its own data.</p>' : '<p>You will see what to do now, a clear-time clock, workouts and meals. What you enter stays on this device.</p>'}
      <div class="end">${needInstall ? '<button class="btn soft" data-a="intro" data-n="1">Set up in the browser instead</button>' : '<button class="btn" data-a="intro" data-n="1">Start</button>'}</div></div></div>`;
    if (intro === 1) return `<div class="intro on"><div class="body" style="padding-top:calc(var(--sat) + 28px)"><h1 style="font-size:1.75rem;letter-spacing:-.02em">Your day</h1><form id="times">${timeFields()}<p class="err" id="err" role="alert"></p></form><div class="end"><button class="btn" data-a="intro-times">Next</button></div></div></div>`;
    return `<div class="intro on"><div class="body" style="padding-top:calc(var(--sat) + 28px)"><h1 style="font-size:1.75rem;letter-spacing:-.02em">Your quitting plan</h1>${planFields()}<div class="end"><button class="btn" data-a="intro-done">Open my plan</button></div></div></div>`;
  }
  const timeFields = () => `<label class="f">Wake up on school days<input type="time" name="wake" value="${S.settings.wake}" required></label><label class="f">School starts<input type="time" name="school" value="${S.settings.school}" required></label><label class="f">In bed by<input type="time" name="bed" value="${S.settings.bed}" required></label>`;
  const planFields = () => { const c = S.settings; return `<form id="planform"><div role="group" aria-label="Plan">
    <button type="button" class="opt" data-a="plan-pick" data-v="quit" aria-pressed="${c.plan === 'quit'}"><b>Stop on one day</b><span class="mute">The goal is zero from your start date.</span></button>
    <button type="button" class="opt" data-a="plan-pick" data-v="step" aria-pressed="${c.plan === 'step'}"><b>Step down to zero</b><span class="mute">A limit that shrinks until it hits zero.</span></button></div>
    <label class="f">Start date<input type="date" name="startDate" value="${c.startDate}" required></label>
    <div id="stepf" ${c.plan === 'step' ? '' : 'hidden'}><label class="f">Times you use on a usual day<input type="number" inputmode="numeric" name="stepFrom" min="1" max="30" value="${c.stepFrom}"></label><label class="f">Get to zero in<select name="stepDays">${[7, 14, 21, 28].map(n => `<option value="${n}" ${c.stepDays === n ? 'selected' : ''}>${n / 7} ${n === 7 ? 'week' : 'weeks'}</option>`).join('')}</select></label></div>
    <p class="mute small" style="margin-top:16px">Not sure which fits? A doctor or school counselor can help you choose. You can change this later.</p><p class="err" id="err" role="alert"></p></form>`; };
  function readTimes() {
    const f = new FormData($('#times')), w = f.get('wake'), s = f.get('school'), b = f.get('bed'), e = $('#err');
    if (!w || !s || !b) { e.textContent = 'Fill in all three times.'; return false; }
    if (L.mins(s) - L.mins(w) < 90) { e.textContent = 'Wake up at least 90 minutes before school so you are not rushing.'; return false; }
    if (L.mins(b) < 1200) { e.textContent = 'Pick a bedtime between 8:00 PM and 11:59 PM.'; return false; }
    Object.assign(S.settings, { wake: w, school: s, bed: b }); return true;
  }
  function readPlan() {
    const f = new FormData($('#planform')), n = Number(f.get('stepFrom')), step = S.settings.plan === 'step';
    if (!f.get('startDate')) { $('#err').textContent = 'Pick a start date.'; return false; }
    if (step && !(Number.isInteger(n) && n >= 1 && n <= 30)) { $('#err').textContent = 'Enter a whole number from 1 to 30.'; return false; }
    S.settings.startDate = f.get('startDate'); if (step) { S.settings.stepFrom = n; S.settings.stepDays = Number(f.get('stepDays')); } return true;
  }

  /* ---------- sheets ---------- */
  function open(title, html) {
    sheet.innerHTML = `<div class="sh"><div class="sh-top"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-a="close" aria-label="Close">${ico('x')}</button></div>${html}</div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
  }
  const close = () => { if (sheet.open) sheet.close(); };
  sheet.addEventListener('close', () => { if (sheet.open) return; clearInterval(craveTimer); craveTimer = null; });
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  const localDT = d => `${L.key(d)}T${L.hhmm(d.getHours() * 60 + d.getMinutes())}`;
  function taskSheet(c) {
    open(c ? 'Edit task' : 'Add a task', `<form id="taskform" data-id="${c ? esc(c.id) : ''}"><label class="f">What<input name="title" maxlength="80" value="${esc(c ? c.title : '')}" autocomplete="off"></label><label class="f">Time<input type="time" name="time" value="${c ? c.time : '17:00'}"></label><label class="f">Repeat<select name="repeat"><option value="once">Only ${fmt(c && c.repeat !== 'daily' ? c.date : sel, { weekday: 'long' })}</option><option value="daily" ${c && c.repeat === 'daily' ? 'selected' : ''}>Every day</option></select></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save task</button>${c ? '<button type="button" class="btn danger" data-a="del-task">Delete task</button>' : ''}</form>`);
  }
  function countdown(total, onTick, onEnd) {
    clearInterval(craveTimer); const end = Date.now() + total * 1000;
    const f = () => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); onTick(r); if (!r) { clearInterval(craveTimer); onEnd(); } };
    f(); craveTimer = setInterval(f, 250);
  }
  const ms = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function craveSheet() {
    const c = S.settings;
    open('Ride it out', `<div class="crave"><p>Cravings rise, then fall. Give this one 10 minutes.</p><div class="breath" id="breath">Breathe in</div><p class="num" id="left">10:00</p>
      <ol>${D.CRAVING_STEPS.map((s, i) => `<li><span class="num">${i + 1}</span><span><b>${s.t}</b><br><span class="mute">${s.d}</span></span></li>`).join('')}</ol>
      ${c.contactPhone ? `<a class="btn soft" href="sms:${tel(c.contactPhone)}">Text ${esc(c.contactName || 'my person')}</a>` : ''}
      <div class="btns"><button class="btn sun" data-a="crave-end" data-v="passed">It passed</button><button class="btn soft" data-a="crave-end" data-v="still">Still strong</button></div></div>`);
    countdown(600, r => { $('#left').textContent = ms(r); const out = Math.floor((600 - r) / 4) % 2 === 1, b = $('#breath'); b.classList.toggle('out', out); b.textContent = out ? 'Breathe out' : 'Breathe in'; }, () => { $('#breath').textContent = 'You made it'; });
  }
  async function shareFile(name, text, type) {
    const file = new File([text], name, { type });
    if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }

  /* ---------- actions ---------- */
  const A = {
    notify: () => notifySheet(),
    'notify-mode': async e => {
      const v = e.dataset.v, msg = t => { const m = $('#nmsg'); if (m) m.textContent = t; };
      if (v === 'off') { msg('Turning off\u2026'); await notifyOff(); render(); if ($('#nmsg')) notifySheet('Notifications are off.'); return; }
      const before = N.mode;
      try {
        if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') return notifySheet('Your phone did not allow notifications.');
        msg('Setting up\u2026');
        if (!N.id) N.id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
        N.mode = v; saveN(); await sync(true); render(); if ($('#nmsg')) notifySheet('Notifications are on.');
      } catch (err) { N.mode = before; saveN(); render(); if ($('#nmsg')) notifySheet('That didn\u2019t work. Check your internet and try again.'); }
    },
    'notify-test': async () => {
      const m = $('#nmsg'); m.textContent = 'Sending\u2026';
      try { await sync(true); const now = Date.now(); await putList([{ at: now, title: 'Notifications are working' }, ...L.reminders(S, now, N.mode)]); await api('POST', '/test'); m.textContent = 'Sent. It should show up in a few seconds.'; }
      catch (err) { m.textContent = err.status === 429 ? 'Wait a few seconds, then try again.' : 'The test did not send. Check your internet and try again.'; }
    },
    tab: e => { if (!undo) toastEl.classList.remove('on'); tab = e.dataset.t; sel = today(); slide = 0; mTab = 'meals'; gWeek = [0, 6].includes(new Date().getDay()) ? 1 : 0; render(true); },
    day: e => { sel = e.dataset.k; render(); },
    'open-day': e => { sel = e.dataset.k; tab = 'today'; render(true); },
    undo: () => { const u = undo; undo = null; toastEl.classList.remove('on'); if (u) { u(); save(); render(); } },
    close, settings: () => open('Settings', `<form id="times">${timeFields()}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:18px">Save times</button></form><div class="stack" style="margin-top:24px">${PUSH.url ? '<button class="btn soft" data-a="notify">Notifications</button>' : ''}<button class="btn soft" data-a="plan">Quitting plan</button><button class="btn soft" data-a="contact">Trusted person</button><button class="btn danger" data-a="wipe">Erase everything</button></div><p class="small mute" style="text-align:center;margin-top:12px">Reset beta 0.5</p>`),
    task: e => {
      if (sel > today()) return toast('That day has not started yet.');
      const on = !isDone(sel, e.dataset.id); setDone(sel, e.dataset.id, on); save();
      if (on && e.dataset.id === 'top3' && !((peek(L.addDays(sel, 1)).top3) || []).some(x => x && x.t)) A.top3();
      render(); if (on) { const b = $(`[data-a="task"][data-id="${e.dataset.id}"]`); if (b) b.classList.add('pop'); if (L.progress(S, sel).pct === 1) toast('Whole day done. Nice work.'); }
    },
    'top3-done': e => { if (sel > today()) return toast('That day has not started yet.'); const x = day(sel).top3[+e.dataset.i]; x.d = !x.d; save(); render(); },
    top3: () => { const k = L.addDays(sel, 1), v = peek(k).top3 || []; open(`Top 3 for ${fmt(k, { weekday: 'long' })}`, `<form id="top3form" data-k="${k}">${['For school', 'For your health', 'For home or a goal'].map((l, i) => `<label class="f">${l}<input name="t${i}" maxlength="80" autocomplete="off" value="${esc((v[i] || {}).t || '')}"></label>`).join('')}<button class="btn" style="margin-top:20px">Save top 3</button></form>`); },
    'no-school': () => { const d = day(sel); d.noSchool = !d.noSchool; save(); render(); },
    'add-task': () => taskSheet(), 'edit-task': e => { const c = S.custom.find(x => x.id === e.dataset.id); if (c) taskSheet(c); },
    'del-task': () => { const id = $('#taskform').dataset.id, c = S.custom.find(x => x.id === id); S.custom = S.custom.filter(x => x.id !== id); save(); close(); render(); toast('Task deleted.', () => S.custom.push(c)); },

    'start-clock': () => open('Start your clock', `<form id="clockform"><label class="f">Last time you used<input type="datetime-local" name="ts" max="${localDT(new Date())}" value="${localDT(new Date())}"></label><p class="mute small" style="margin-top:10px">Your best guess is fine.</p><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:18px">Start</button></form>`),
    'log-use': () => open('Log a use', `<p>Thanks for being honest. This is information, not a failure.</p><form id="useform"><label class="f">When<input type="datetime-local" name="ts" max="${localDT(new Date())}" value="${localDT(new Date())}"></label><p style="margin-top:16px;font-weight:600">What set it off?</p><div class="chips">${['Friends', 'Bored', 'Stressed', 'It was around', 'Couldn\u2019t sleep', 'Habit'].map(t => `<button type="button" class="chip" data-a="trig" aria-pressed="false">${t}</button>`).join('')}</div><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save and restart clock</button></form>`),
    trig: e => { const on = e.getAttribute('aria-pressed') !== 'true'; $$('[data-a="trig"]').forEach(b => b.setAttribute('aria-pressed', 'false')); e.setAttribute('aria-pressed', on); },
    'del-use': e => { const u = S.uses.find(x => x.id === e.dataset.id); S.uses = S.uses.filter(x => x !== u); save(); render(); toast('Entry removed.', () => S.uses.push(u)); },
    crave: craveSheet,
    'crave-end': e => { const r = e.dataset.v; S.cravings.push({ ts: Date.now(), result: r }); save(); if (r === 'passed') { close(); render(); toast('You outlasted it.'); } else { render(); open('Go another round', `<p>Some take longer. Change where you are and call or text someone now.</p><div class="stack" style="margin-top:18px">${S.settings.contactPhone ? `<a class="btn" href="tel:${tel(S.settings.contactPhone)}">Call ${esc(S.settings.contactName || 'my person')}</a>` : ''}<button class="btn ${S.settings.contactPhone ? 'soft' : ''}" data-a="crave">10 more minutes</button><a class="btn soft" href="tel:18006624357">Call the SAMHSA helpline</a></div>`); } },
    mood: e => { const d = day(today()); d.mood = d.mood || {}; const n = +e.dataset.n; if (d.mood[e.dataset.id] === n) delete d.mood[e.dataset.id]; else d.mood[e.dataset.id] = n; save(); render(); },
    'easy-on': () => { day(today()).easy = true; save(); tab = 'meals'; mTab = 'meals'; sel = today(); render(true); },
    plan: () => open('Quitting plan', planFields() + '<button class="btn" style="margin-top:20px" data-a="plan-save">Save plan</button>'),
    'plan-pick': e => { S.settings.plan = e.dataset.v; $$('[data-a="plan-pick"]').forEach(b => b.setAttribute('aria-pressed', b === e)); $('#stepf').hidden = e.dataset.v !== 'step'; },
    'plan-save': () => { if (readPlan()) { save(); close(); render(); toast('Plan saved.'); } },
    contact: () => open('Trusted person', `<form id="contactform"><label class="f">Name<input name="n" maxlength="40" value="${esc(S.settings.contactName)}" autocomplete="off"></label><label class="f">Phone number<input type="tel" name="p" maxlength="20" value="${esc(S.settings.contactPhone)}" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save person</button></form>`),

    'train-now': () => { day(today()).train = true; slide = 0; save(); render(true); }, 'train-later': () => { delete day(today()).train; save(); render(true); },
    place: e => { S.settings.place = e.dataset.v; slide = 0; save(); render(); },
    slide: e => { const w = $('#swipe'), n = w.children.length; goSlide(Math.min(n - 1, Math.max(0, slide + +e.dataset.d))); },
    set: e => { const d = day(today()), id = e.dataset.id, on = e.getAttribute('aria-pressed') !== 'true'; d.sets = d.sets || {}; if (on) d.sets[id] = 1; else delete d.sets[id]; save(); e.setAttribute('aria-pressed', on); if (on) { const all = $$('.set', e.parentNode).every(b => b.getAttribute('aria-pressed') === 'true'); toast(all ? 'Exercise done. Swipe to the next one.' : 'Rest for about a minute.'); } },
    count: e => { const s = +e.dataset.s; open('Hold', `<div class="crave"><p class="num" id="left">${s}</p><p id="msg">Keep breathing.</p><button class="btn" style="margin-top:20px" data-a="close">Done</button></div>`); countdown(s, r => { $('#left').textContent = r; }, () => { $('#msg').textContent = 'Time. Good hold.'; if (navigator.vibrate) navigator.vibrate(200); }); },
    finish: () => { const k = today(), plan = S.settings.place + curWorkout().w.id; if (S.workouts.some(x => x.date === k && x.plan === plan)) return toast('Already logged today.'); const was = isDone(k, 'workout'), w = { date: k, plan, ts: Date.now() }; S.workouts.push(w); setDone(k, 'workout', true); save(); render(); toast('Workout logged.', () => { S.workouts = S.workouts.filter(x => x !== w); setDone(k, 'workout', was); }); },
    walk: () => { setDone(today(), 'workout', !isDone(today(), 'workout')); save(); render(); },

    ate: e => { setDone(sel, e.dataset.id, !isDone(sel, e.dataset.id)); save(); render(); },
    swap: e => { const d = day(sel), id = (d.easy ? 'easy-' : '') + e.dataset.id; d.swap = d.swap || {}; d.swap[id] = (Number(d.swap[id]) || 0) + 1; save(); render(); },
    easy: () => { const d = day(sel); d.easy = !d.easy; save(); render(); },
    recipe: e => { const m = L.mealFor(S, sel, e.dataset.id); open(m.name, `<div class="pic" style="border-radius:18px;margin-top:8px">${Food.draw(m.name, e.dataset.id)}</div><p class="h2" style="margin:14px 0 6px">You need</p><p>${m.need.join(', ')}</p><p class="h2" style="margin:18px 0 6px">Steps</p><ol class="stack">${m.steps.map((s, i) => `<li>${i + 1}. ${s}</li>`).join('')}</ol>`); },
    water: e => { const d = day(sel), n = +e.dataset.n; d.water = d.water === n ? n - 1 : n; save(); render(); },
    'meal-tab': e => { mTab = e.dataset.v; render(true); },
    'peek-week': e => { sel = +e.dataset.d ? L.addDays(L.weekStart(today()), 7) : today(); render(true); },
    week: e => { gWeek = +e.dataset.v; render(); },
    people: e => { S.settings.people = Math.min(8, Math.max(1, S.settings.people + +e.dataset.d)); save(); render(); },
    buy: e => { const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}, x = e.dataset.x, on = !g[x]; if (on) g[x] = true; else if (x[0] === '+') g[x] = false; else delete g[x]; save(); render(); },
    'del-item': e => { const g = S.groceries[gKey()], x = e.dataset.x, was = g[x]; delete g[x]; save(); render(); toast('Item removed.', () => { g[x] = was; }); },
    'send-list': async () => {
      const g = S.groceries[gKey()] || {}, lines = [];
      for (const [a, l] of L.groceries(S, gKey())) { const left = l.filter(x => !g[x.name]); if (left.length) lines.push(a.toUpperCase(), ...left.map(x => `- ${x.name}: ${x.amount}`), ''); }
      const own = Object.keys(g).filter(x => x[0] === '+' && !g[x]); if (own.length) lines.push('EXTRAS', ...own.map(x => '- ' + x.slice(1)));
      const text = lines.join('\n').trim(); if (!text) return toast('Everything is already checked off.');
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text); toast('List copied. Paste it anywhere.'); } catch (_) { toast('This phone would not share the list.'); }
    },

    month: e => { const [y, m] = month.split('-').map(Number); month = L.key(new Date(y, m - 1 + +e.dataset.d, 1)).slice(0, 7); render(); },
    ics: () => shareFile('reset-reminders.ics', L.ics(S, today()), 'text/calendar'),
    export: () => shareFile(`reset-backup-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'),
    import: () => $('#file').click(),
    wipe: () => open('Erase everything?', '<p>This deletes your checklists, clock, logs and settings from this phone. It can\u2019t be undone. Save a backup first if you might want them.</p><div class="btns"><button class="btn soft" data-a="close">Keep my data</button><button class="btn" data-a="wipe-yes">Erase</button></div>'),
    'wipe-yes': () => { if (N.mode !== 'off') notifyOff(); localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.broken'); S = L.fresh(); intro = 0; tab = 'today'; close(); render(true); },
    intro: e => { intro = +e.dataset.n; render(true); }, 'intro-times': () => { if (readTimes()) { save(); intro = 2; render(true); } },
    'intro-done': () => { if (readPlan()) { S.settings.onboarded = true; save(); render(true); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), id = e.target.id, err = m => { $('#err').textContent = m; };
    const when = () => { const t = new Date(f.get('ts')).getTime(); if (!Number.isFinite(t)) { err('Pick a date and time.'); return null; } if (t > Date.now() + 60000) { err('That time is in the future.'); return null; } return Math.min(t, Date.now()); };
    if (id === 'times') { if (S.settings.onboarded) { if (readTimes()) { save(); close(); render(); toast('Times saved.'); } } else A['intro-times'](); }
    if (id === 'planform') A[S.settings.onboarded ? 'plan-save' : 'intro-done']();
    if (id === 'clockform') { const t = when(); if (t !== null) { S.clockStart = t; save(); close(); render(true); toast('Your clock is running.'); } }
    if (id === 'useform') { const t = when(); if (t !== null) { const tr = $('[data-a="trig"][aria-pressed="true"]'), u = { id: uid('u'), ts: t, trigger: tr ? tr.textContent : '' }; S.uses.push(u); save(); close(); render(); toast('Logged. You start again from here.', () => { S.uses = S.uses.filter(x => x !== u); }); } }
    if (id === 'top3form') { day(e.target.dataset.k).top3 = [0, 1, 2].map(i => ({ t: f.get('t' + i).trim(), d: false })); if ([0, 1, 2].some(i => f.get('t' + i).trim()) && sel <= today()) setDone(sel, 'top3', true); save(); close(); render(); }
    if (id === 'itemform') { const t = f.get('item').trim(); if (!t) return; const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}; if (!(('+' + t) in g)) g['+' + t] = false; save(); render(); $('#itemform input').focus(); }
    if (id === 'contactform') { const p = f.get('p').trim(); if (p && p.replace(/\D/g, '').length < 3) return err('Check the phone number.'); S.settings.contactName = f.get('n').trim(); S.settings.contactPhone = p; save(); close(); render(); toast('Saved.'); }
    if (id === 'taskform') { const t = f.get('title').trim(); if (!t) return err('Write what the task is.'); if (!f.get('time')) return err('Pick a time.'); const old = S.custom.find(x => x.id === e.target.dataset.id), v = { title: t, time: f.get('time'), repeat: f.get('repeat') }; if (old) Object.assign(old, v); else S.custom.push({ id: uid('c'), date: sel, ...v }); save(); close(); render(); }
  });
  document.addEventListener('change', async e => {
    if (e.target.dataset.weight) { S.weights[e.target.dataset.weight] = Math.max(0, Number(e.target.value) || 0); save(); }
    if (e.target.id === 'file' && e.target.files[0]) {
      const file = e.target.files[0]; e.target.value = '';
      try { const next = L.normalize(JSON.parse(await file.text())), old = S; S = next; save(); render(); toast('Backup restored.', () => { S = old; }); } catch (_) { toast('That file is not a Reset backup. Nothing changed.'); }
    }
  });

  /* ---------- render ---------- */
  const TABS = [['today', 'Today', 'sun'], ['recovery', 'Recovery', 'leaf'], ['workout', 'Workout', 'gym'], ['meals', 'Meals', 'meal'], ['progress', 'Progress', 'chart']];
  const V = { today: vToday, recovery: vRecovery, workout: vWorkout, meals: vMeals, progress: vProgress };
  function goSlide(n) { slide = n; const w = $('#swipe'), c = w.children[n]; w.scrollTo({ left: c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); pips(); }
  const pips = () => $$('.pips i').forEach((p, i) => p.classList.toggle('on', i === slide));
  function render(top) {
    const on = S.settings.onboarded, y = scrollY, f = document.activeElement, back = f && view.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"]` + ['id', 'k', 'n', 'i', 'v', 'd', 'x'].filter(x => f.dataset[x] !== undefined).map(x => `[data-${x}="${CSS.escape(f.dataset[x])}"]`).join('') : null;
    view.innerHTML = on ? V[tab]() : vIntro();
    $('#tabs').style.display = on ? '' : 'none';
    $('#tabs').innerHTML = on ? TABS.map(([t, l, i]) => `<button data-a="tab" data-t="${t}" ${t === tab ? 'aria-current="page"' : ''}>${ico(i)}${l}</button>`).join('') : '';
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) $$('.fig').forEach(f => f.pauseAnimations());
    const w = $('#swipe');
    if (w) { const c = w.children[slide]; w.scrollLeft = c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2; w.addEventListener('scroll', () => { const mid = w.scrollLeft + w.clientWidth / 2; let b = 0, bd = 1e9; [...w.children].forEach((x, i) => { const q = Math.abs(x.offsetLeft + x.offsetWidth / 2 - mid); if (q < bd) { bd = q; b = i; } }); if (b !== slide) { slide = b; pips(); } }, { passive: true }); }
    scrollTo(0, top ? 0 : y);
    if (back && !top && !sheet.open) { const n = $(back, view); if (n) n.focus({ preventScroll: true }); }
  }
  function roll() { const t = today(); if (t !== lastToday) { if (sel === lastToday) sel = t; if (month === lastToday.slice(0, 7)) month = t.slice(0, 7); lastToday = t; slide = 0; return true; } return false; }
  setInterval(() => { const el = $('#timer'); if (el) tick(el); if (!sheet.open && roll() && S.settings.onboarded) render(true); }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncSoon(); if (!document.hidden && S.settings.onboarded && !sheet.open) { roll(); render(); } });
  render(true);
  if ('serviceWorker' in navigator && isSecureContext && !/nosw/.test(location.search)) {
    const had = !!navigator.serviceWorker.controller; let fresh = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !fresh && !sheet.open) { fresh = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').catch(() => {});
    addEventListener('online', syncSoon); syncSoon();
  }
})();
