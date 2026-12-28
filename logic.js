/* Pure logic, no DOM, so it can be tested in Node. */
(function (root) {
  const D = root.PlanData || (typeof require !== 'undefined' && require('./data.js'));
  const DAY = 86400000;
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const clock = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${h % 12 || 12}:${pad(m % 60)} ${h < 12 ? 'AM' : 'PM'}`; };

  const fresh = () => ({
    v: 1,
    settings: { onboarded: false, startDate: '2027-01-01', plan: 'quit', stepFrom: 6, stepDays: 14, wake: '06:45', school: '08:30', bed: '22:00', place: 'home', people: 1, contactName: '', contactPhone: '' },
    days: {}, custom: [], uses: [], clockStart: null, cravings: [], workouts: [], weights: {}, groceries: {}
  });
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  /* Accepts saved or imported data, keeps only known shapes, throws if it is not ours. */
  function normalize(raw) {
    if (!isObj(raw) || raw.v !== 1 || !isObj(raw.settings) || !isObj(raw.days)) throw new Error('not a Reset backup');
    const s = fresh(), st = raw.settings, isTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t), isKey = k => /^\d{4}-\d\d-\d\d$/.test(k);
    for (const k of Object.keys(s.settings)) if (typeof st[k] === typeof s.settings[k]) s.settings[k] = st[k];
    for (const k of ['wake', 'school', 'bed']) if (!isTime(s.settings[k])) s.settings[k] = fresh().settings[k];
    if (!isKey(s.settings.startDate)) s.settings.startDate = '2027-01-01';
    if (!['quit', 'step'].includes(s.settings.plan)) s.settings.plan = 'quit';
    if (!['home', 'gym'].includes(s.settings.place)) s.settings.place = 'home';
    s.settings.stepFrom = Math.min(30, Math.max(1, Math.round(s.settings.stepFrom) || 6));
    s.settings.stepDays = Math.min(60, Math.max(7, Math.round(s.settings.stepDays) || 14));
    s.settings.people = Math.min(8, Math.max(1, Math.round(s.settings.people) || 1));
    for (const [k, d] of Object.entries(raw.days)) if (isKey(k) && isObj(d)) s.days[k] = d;
    const num = Number.isFinite;
    const arr = (a, ok) => Array.isArray(a) ? a.filter(x => isObj(x) && ok(x)) : [];
    s.custom = arr(raw.custom, c => typeof c.title === 'string' && /^c\w+$/.test(c.id) && isTime(c.time));
    s.uses = arr(raw.uses, u => num(u.ts) && /^u\w+$/.test(u.id));
    s.cravings = arr(raw.cravings, c => num(c.ts));
    s.workouts = arr(raw.workouts, w => isKey(w.date));
    s.clockStart = num(raw.clockStart) ? raw.clockStart : null;
    if (isObj(raw.weights)) s.weights = raw.weights;
    if (isObj(raw.groceries)) s.groceries = raw.groceries;
    return s;
  }

  const workoutIndex = k => ({ 1: 0, 3: 1, 5: 2 })[parse(k).getDay()] ?? -1;
  const isSchoolDay = (s, k) => { const w = parse(k).getDay(); return w > 0 && w < 6 && !(s.days[k] || {}).noSchool; };

  function tasksFor(s, k) {
    const c = s.settings, wd = parse(k).getDay(), school = isSchoolDay(s, k), out = [];
    const add = (id, time, title, note, part) => out.push({ id, time, title, note, part });
    const wake = mins(c.wake) + (school ? 0 : 105), bed = mins(c.bed), sch = mins(c.school);
    add('wake', wake, 'Get up and make your bed', 'Curtains open, glass of water', 'Morning');
    add('wash', wake + 10, 'Shower, teeth, get dressed', '', 'Morning');
    add('breakfast', wake + 35, 'Eat breakfast', 'meal:breakfast', 'Morning');
    if (school) {
      add('leave', sch - 45, 'Out the door', 'Bag, water bottle, keys', 'Morning');
      add('ontime', sch, 'At school on time', '', 'School');
      add('class', sch + 5, 'Go to every class', 'Stay away from places people smoke', 'School');
      add('lunch', 720, 'Eat lunch', 'meal:lunch', 'School');
    } else {
      add('goal', 660, wd === 0 ? 'Reset your room for 30 minutes' : 'Spend 30 minutes on a goal or skill', wd === 0 ? 'Laundry, trash, desk, floor' : '', 'Daytime');
      add('lunch', 765, 'Eat lunch', 'meal:lunch', 'Daytime');
    }
    const a = school ? 'After school' : 'Daytime';
    if (school) add('snack', 930, 'Eat a snack and take a break', 'meal:snack', a);
    if (workoutIndex(k) >= 0) add('workout', 960, 'Do your workout', '30 to 45 minutes', a);
    else add('workout', 960, 'Move for 20 minutes', 'A walk counts', a);
    add('dinner', 1035, 'Shower and eat dinner', 'meal:dinner', a);
    if (school || wd === 0) add('homework', 1080, wd === 0 ? 'Check schoolwork for the week' : 'Homework', '', 'Evening');
    add('room', bed - 60, 'Clean your room for 10 minutes', 'Clothes, trash, desk', 'Evening');
    add('pack', bed - 50, 'Set out clothes and pack your bag', '', 'Evening');
    add('top3', bed - 40, 'Write tomorrow\u2019s top 3', 'action:top3', 'Evening');
    add('phone', bed - 30, 'Put your phone away', 'Read, stretch or journal', 'Evening');
    add('sleep', bed, 'In bed', '', 'Evening');
    for (const t of s.custom) if (t.repeat === 'daily' ? k >= t.date : t.date === k) {
      const m = mins(t.time);
      out.push({ id: t.id, time: m, title: t.title, note: '', part: m < 720 ? 'Morning' : m < 1020 ? a : 'Evening', custom: true });
    }
    return out;
  }
  function progress(s, k) {
    const t = tasksFor(s, k), done = (s.days[k] || {}).done || {};
    const n = t.filter(x => done[x.id]).length;
    return { done: n, total: t.length, pct: t.length ? n / t.length : 0 };
  }
  function nextTask(s, k, nowMin) {
    const done = (s.days[k] || {}).done || {};
    const open = tasksFor(s, k).filter(t => !done[t.id]).sort((a, b) => a.time - b.time);
    return open.filter(t => t.time <= nowMin && nowMin - t.time < 60).pop() || open.find(t => t.time > nowMin) || open[0] || null;
  }

  /* Recovery */
  const usesOn = (s, k) => s.uses.filter(u => key(new Date(u.ts)) === k);
  const clockBase = s => { const l = [s.clockStart, ...s.uses.map(u => u.ts)].filter(Number.isFinite); return l.length ? Math.max(...l) : null; };
  function bestStreak(s, now) {
    const l = [s.clockStart, ...s.uses.map(u => u.ts)].filter(Number.isFinite).sort((a, b) => a - b);
    let best = 0; l.forEach((t, i) => { best = Math.max(best, (l[i + 1] ?? now) - t); });
    return Math.max(0, best);
  }
  /* Highest number of times for the day; always reaches 0. null before the plan starts. */
  function useGoal(s, k) {
    const c = s.settings, i = diffDays(c.startDate, k);
    if (i < 0) return null;
    if (c.plan === 'quit') return 0;
    return i >= c.stepDays - 1 ? 0 : Math.max(1, Math.ceil(c.stepFrom * (1 - (i + 1) / c.stepDays)));
  }
  const split = ms => { const t = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: t % 60 }; };
  const stage = ms => [...D.STAGES].reverse().find(x => ms / DAY >= x.from) || D.STAGES[0];

  /* Meals */
  /* Every Monday moves to the next block of seven meals. After a full lap the days shift, so repeats land elsewhere.
     Swapping walks through the same weekday of the other weeks first, so it does not hand you tomorrow's meal. */
  function mealFor(s, k, slot) {
    const day = s.days[k] || {}, easy = !!day.easy, pool = (easy ? D.EASY : D.MEALS)[slot], n = pool.length;
    const swap = Math.max(0, Math.floor(Number((day.swap || {})[(easy ? 'easy-' : '') + slot])) || 0), days = diffDays('2026-12-28', k);
    const mod = (a, b) => ((a % b) + b) % b;
    if (easy) return pool[mod(days + swap, n)];
    const week = Math.floor(days / 7), weeks = n / 7, lap = Math.floor(week / weeks);
    const d = mod(mod(days, 7) + lap * 3 + Math.floor(swap / weeks), 7);
    return pool[mod(week + swap, weeks) * 7 + d];
  }
  const proteinFor = (s, k) => Object.keys(D.MEALS).reduce((t, sl) => t + mealFor(s, k, sl).protein, 0);
  const weekStart = k => addDays(k, -((parse(k).getDay() + 6) % 7));
  /* Everything the week's meals need, with amounts: [aisle, [{ name, amount }]] */
  function groceries(s, k) {
    const uses = {}, w = weekStart(k), people = s.settings.people;
    for (let i = 0; i < 7; i++) for (const sl of Object.keys(D.MEALS)) mealFor(s, addDays(w, i), sl).need.forEach(n => { uses[n] = (uses[n] || 0) + 1; });
    const amount = n => { const [per, one, many] = D.AMOUNTS[n], q = Math.max(1, Math.ceil(per * uses[n] * people - 1e-9)); return `${q} ${q === 1 ? one : many}`.trim(); };
    return Object.entries(D.AISLES).map(([a, l]) => [a, l.filter(x => uses[x]).map(name => ({ name, amount: amount(name) }))]).filter(([, l]) => l.length);
  }
  /* The app picks the workout: whatever comes after the last one done, so a missed day never skips one. */
  function workoutFor(s, k) {
    const idx = w => 'ABC'.indexOf(String(w.plan).slice(-1)), valid = s.workouts.filter(w => idx(w) >= 0), at = valid.filter(w => w.date === k).pop();
    if (at) return idx(at);
    const last = valid.filter(w => w.date < k).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0)).pop();
    return last ? (idx(last) + 1) % 3 : Math.max(0, workoutIndex(k));
  }
  const nextTraining = k => { let d = addDays(k, 1); while (workoutIndex(d) < 0) d = addDays(d, 1); return d; };

  /* Reminder list for the next days: skips finished tasks and "go to class", which has no moment of its own. */
  const KEY_TASKS = ['wake', 'leave', 'workout', 'homework', 'room', 'phone'];
  function reminders(s, now, mode, days = 14) {
    const out = [], from = key(new Date(now));
    for (let i = 0; i < days; i++) {
      const k = addDays(from, i), done = (s.days[k] || {}).done || {};
      for (const t of tasksFor(s, k)) {
        if (done[t.id] || t.id === 'class' || (mode === 'key' && !t.custom && !KEY_TASKS.includes(t.id))) continue;
        const d = parse(k); d.setHours(Math.floor(t.time / 60), t.time % 60, 0, 0);
        if (d.getTime() > now) out.push({ at: d.getTime(), title: t.title });
      }
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 500);
  }

  /* Calendar reminders. Titles stay neutral because calendars are often shared. */
  function ics(s, today) {
    const c = s.settings, from = today > c.startDate ? today : c.startDate, WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const ev = [['wake', mins(c.wake), 'Get up', [1, 2, 3, 4, 5]], ['leave', mins(c.school) - 45, 'Leave for school', [1, 2, 3, 4, 5]], ['workout', 960, 'Workout', [1, 3, 5]], ['evening', mins(c.bed) - 60, 'Evening reset', [0, 1, 2, 3, 4, 5, 6]]];
    const stamp = from.replace(/-/g, '') + 'T000000Z';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Reset//Beta//EN', 'CALSCALE:GREGORIAN'];
    for (const [id, m, title, days] of ev) {
      let d = from; while (!days.includes(parse(d).getDay())) d = addDays(d, 1);
      const dt = d.replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00';
      L.push('BEGIN:VEVENT', `UID:reset-${id}@reset.app`, `DTSTAMP:${stamp}`, `DTSTART:${dt}`, 'DURATION:PT15M', `RRULE:FREQ=WEEKLY;BYDAY=${days.map(x => WD[x]).join(',')}`, `SUMMARY:${title}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    }
    return L.concat('END:VCALENDAR', '').join('\r\n');
  }
  const api = { DAY, key, parse, addDays, diffDays, mins, hhmm, clock, fresh, normalize, workoutIndex, isSchoolDay, tasksFor, progress, nextTask, usesOn, clockBase, bestStreak, useGoal, split, stage, mealFor, weekStart, proteinFor, groceries, workoutFor, nextTraining, reminders, ics };
  root.Logic = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
