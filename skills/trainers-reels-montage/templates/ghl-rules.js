/* ghl-rules v1 — شروط النشر لكل منصة داخل محرر الريل (عبر GoHighLevel Social Planner).
   يضمّنه a14_editor.py في كل محرر جديد، ويحقنه a15_ghl_rules.py في المحررات الأقدم.
   المرجع: مخطط Create Post في واجهة GHL، وصفحة حدود الفيديو في مساعدة GHL (راجعناهما 2026-12-05).
   ⛔ لا يحوي أي مفتاح أو معرّف: يقرأها من خانات المحرر أو من متصفحك. */
(function () {
  'use strict';
  var API = 'https://services.leadconnectorhq.com';
  var $ = function (id) { return document.getElementById(id) };
  var NAMES = { instagram: 'إنستغرام', facebook: 'فيسبوك', tiktok: 'تيك توك', youtube: 'يوتيوب', linkedin: 'لينكدإن', threads: 'ثريدز', twitter: 'X', bluesky: 'Bluesky', google: 'Google Business', gmb: 'Google Business', pinterest: 'بنترست', community: 'المجتمع' };
  var CAP = { instagram: 2200, facebook: 63206, tiktok: 2200, youtube: 5000, linkedin: 3000, threads: 500, twitter: 280, bluesky: 300 };
  var VIDEO = null, INFO = null, ACCS = {}, ACCS_FOR = '', BUSY = false, AUTO = null;

  function ls(k) { try { return localStorage.getItem(k) || '' } catch (e) { return '' } }
  function lsSet(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }
  function val(id) { var e = $(id); return e ? String(e.value || '').trim() : '' }
  function token() { return val('tok') || ls('ghl_tok') }
  function locId() { var a = val('loc'); if (a) return a; try { if (typeof LOC !== 'undefined' && LOC) return String(LOC).trim() } catch (e) { } return ls('ghl_loc').trim() }
  function head(t) { return { 'Authorization': 'Bearer ' + t, 'Version': '2021-07-28', 'Accept': 'application/json' } }
  function say(s) { var l = $('log'); if (l) { l.style.whiteSpace = 'pre-wrap'; l.appendChild(document.createTextNode('\n' + s)); l.scrollTop = l.scrollHeight } else console.log(s) }
  function videoSrc() { try { if (typeof VIDEO_URL !== 'undefined') return VIDEO_URL } catch (e) { } try { if (typeof FINAL_SRC !== 'undefined') return FINAL_SRC } catch (e) { } return '' }
  function coverSrc() { try { if (typeof COVER_URL !== 'undefined' && COVER_URL) return COVER_URL } catch (e) { } return window.GHLR_COVER || '' }

  /* ── الملف الذي سيُرفع: حجمه ومدته وأبعاده ── */
  async function getVideo() {
    if (VIDEO) return VIDEO;
    var src = videoSrc(); if (!src) throw new Error('هذا المحرر لا يضمّن الفيديو: اختر ملف الريل من المربع «شروط النشر»');
    return useVideo(await (await fetch(src)).blob());
  }
  async function useVideo(blob) {
    var b = new Blob([blob], { type: 'video/mp4' });
    var info = await new Promise(function (ok) {
      var v = document.createElement('video'), u = URL.createObjectURL(b), done = function (r) { URL.revokeObjectURL(u); ok(r) };
      v.preload = 'metadata'; v.muted = true;
      v.onloadedmetadata = function () { done({ dur: v.duration, w: v.videoWidth, h: v.videoHeight, mb: b.size / 1048576 }) };
      v.onerror = function () { done({ dur: 0, w: 0, h: 0, mb: b.size / 1048576 }) };
      v.src = u;
    });
    VIDEO = b; INFO = info; return VIDEO;
  }

  /* ── النص ── */
  function xLen(s) { var n = 0; Array.from(s).forEach(function (c) { var p = c.codePointAt(0); n += (p <= 4351 || (p >= 8192 && p <= 8205) || (p >= 8208 && p <= 8223) || (p >= 8242 && p <= 8247)) ? 1 : 2 }); return n }
  function size(pf, s) { return pf === 'twitter' ? xLen(s) : Array.from(s).length }
  function trim(pf, s) {
    var lim = CAP[pf]; if (!lim || size(pf, s) <= lim) return s;
    var a = Array.from(s), n = Math.min(a.length, lim - 1);
    while (n > 0 && size(pf, a.slice(0, n).join('')) > lim - 2) n--;
    var t = a.slice(0, n).join(''), cut = -1, re = /[\n.؟!…]/g, m;
    while ((m = re.exec(t))) cut = m.index + 1;
    if (cut < t.length * 0.45) cut = t.lastIndexOf(' ');
    return t.slice(0, cut > 0 ? cut : t.length).trim() + '…';
  }
  function defaultTitle(cap) {
    var l = (String(cap || '').split('\n').map(function (x) { return x.trim() }).filter(Boolean)[0] || '');
    l = l.replace(/#[^\s#]+/g, '').replace(/[<>]/g, '').replace(/[\p{Extended_Pictographic}️]/gu, '').replace(/\s+/g, ' ').trim();
    if (l.length <= 90) return l;
    var t = l.slice(0, 90), cut = -1, re = /[.؟!…:،]/g, m;
    while ((m = re.exec(t))) cut = m.index + 1;
    if (cut < 25) cut = t.lastIndexOf(' ');
    return t.slice(0, cut > 0 ? cut : 90).replace(/[،:]$/, '').trim();
  }
  var TKEY = 'ghl_yt_title_' + location.pathname;
  function title() { var e = $('ghlr-title'); return (e ? e.value : '').replace(/[<>]/g, '').trim() }

  /* ── قواعد كل منصة ── errors تمنع المنصة · notes للعلم */
  function plan(pf, cap) {
    var r = { pf: pf, errors: [], notes: [], body: {} }, d = INFO ? INFO.dur : 0, mb = INFO ? INFO.mb : 0;
    var vertical = !INFO || !INFO.w || INFO.h >= INFO.w;
    var between = function (a, b) { if (d && (d < a || d > b)) r.errors.push('مدة الفيديو ' + d.toFixed(0) + ' ث، والمقبول من ' + a + ' إلى ' + b + ' ث') };
    if (['instagram', 'facebook', 'tiktok', 'youtube', 'linkedin', 'threads', 'twitter', 'bluesky'].indexOf(pf) < 0) {
      r.errors.push(pf === 'pinterest' ? 'يحتاج اختيار لوحة (board): انشر إليه من GHL' : 'لا يُنشر إليه ريل من المحرر'); return r;
    }
    r.cap = trim(pf, cap);
    if (r.cap !== cap) r.notes.push('النص أطول من ' + CAP[pf] + ' حرفاً: سيُقصّ هنا فقط عند نهاية جملة');
    if (pf === 'instagram') {
      between(3, 900);
      var tags = (cap.match(/#[^\s#]+/g) || []).length;
      if (tags > 30) r.errors.push('عدد الوسوم ' + tags + ' والحد 30');
      var feed = $('feed'); r.body = { type: 'reel', instagramPostDetails: { type: 'reel', showOnFeed: feed ? !!feed.checked : true } };
      r.notes.push('ريل ويظهر في البروفايل');
    }
    if (pf === 'facebook') {
      if (d && d < 3) r.errors.push('الفيديو أقصر من 3 ثوانٍ');
      var reel = !d || d <= 90;
      r.body = { type: reel ? 'reel' : 'post', facebookPostDetails: { type: reel ? 'reel' : 'post' } };
      r.notes.push(reel ? 'ريل (الغلاف المخصص لا يدعمه ريلز فيسبوك)' : 'أطول من 90 ثانية: يُنشر فيديو عادياً لا ريلاً');
    }
    if (pf === 'tiktok') {
      between(3, 180);
      r.body = { type: 'reel', tiktokPostDetails: { privacyLevel: 'PUBLIC_TO_EVERYONE', enableComment: true, enableDuet: true, enableStitch: true, videoDisclosure: false, promoteYourBrand: false, promoteOtherBrand: false } };
      r.notes.push('للجميع · التعليقات والدويت والستيتش مفتوحة');
    }
    if (pf === 'youtube') {
      var short = vertical && (!d || d <= 180), t = title();
      if (!t) r.errors.push('اكتب عنوان يوتيوب');
      else if (t.length > 100) r.errors.push('العنوان أطول من 100 حرف');
      if (short && t && !/#shorts/i.test(t) && t.length + 8 <= 100) t += ' #Shorts';
      r.title = t;
      r.body = { type: short ? 'reel' : 'post', youtubePostDetails: { title: t, type: short ? 'short' : 'video', privacyLevel: 'public' } };
      r.notes.push((short ? 'Short' : 'فيديو عادي (' + (vertical ? 'أطول من 3 دقائق' : 'أفقي') + ')') + ' · عام · العنوان: ' + (t || '—'));
    }
    if (pf === 'linkedin') {
      between(3, 1800); if (mb > 200) r.errors.push('الملف ' + mb.toFixed(0) + ' م.ب والحد 200');
      r.body = { type: 'post', linkedinPostDetails: { postAsPdf: false } }; r.notes.push('فيديو في منشور');
    }
    if (pf === 'twitter') {
      between(0.5, 140); if (mb > 512) r.errors.push('الملف أكبر من 512 م.ب');
      r.body = { type: 'post' }; r.notes.push('فيديو في منشور');
    }
    if (pf === 'threads' || pf === 'bluesky') { r.body = { type: 'post' }; r.notes.push('فيديو في منشور') }
    return r;
  }

  /* ── الحسابات المختارة ومنصة كل واحد ── */
  function localAccounts() { try { if (typeof ACCOUNTS !== 'undefined' && ACCOUNTS) return ACCOUNTS } catch (e) { } return [] }
  function accOf(x) {
    var list = localAccounts(), i = x.getAttribute('data-i'), a = i != null ? list[+i] : null, id = a ? a.id : x.value;
    if (!a) a = list.filter(function (y) { return y.id === id })[0];
    var live = ACCS[id] || {};
    return { id: id, pf: String(live.pf || (a && (a.pf || a.platform || a.type)) || '').toLowerCase(), exp: !!(live.exp || (a && a.exp)) };
  }
  function selected() {
    return [].slice.call(document.querySelectorAll('#accs input:checked')).map(accOf).filter(function (a) { return a.id && a.id !== 'on' });
  }
  async function liveAccounts() {
    var t = token(), l = locId(); if (!t || !l) return;
    var r = await fetch(API + '/social-media-posting/' + l + '/accounts', { headers: head(t) });
    if (!r.ok) return;
    var j = await r.json();
    ((j.results && j.results.accounts) || j.accounts || []).forEach(function (a) { if (!a.deleted) ACCS[a.id] = { pf: String(a.platform || '').toLowerCase(), exp: !!a.isExpired || a.active === false, name: a.name || a.platform } });
    renderOldList();
  }
  /* المحررات القديمة تضمّن قائمة ناقصة: نعرض كل الحسابات المتصلة الآن */
  function renderOldList() {
    var box = $('accs'); if (!box || typeof loadAccounts === 'function' || !Object.keys(ACCS).length || box.getAttribute('data-ghlr')) return;
    var saved = null; try { saved = JSON.parse(ls('ghl_accsel') || 'null') } catch (e) { }
    box.textContent = ''; box.setAttribute('data-ghlr', '1');
    Object.keys(ACCS).forEach(function (id) {
      var a = ACCS[id], lab = make('label', 'display:flex;gap:8px;align-items:center;padding:4px 0'), c = document.createElement('input');
      c.type = 'checkbox'; c.value = id; c.disabled = a.exp; c.checked = !a.exp && (saved ? saved.indexOf(id) >= 0 : a.pf === 'instagram');
      c.onchange = function () { lsSet('ghl_accsel', JSON.stringify([].slice.call(box.querySelectorAll('input:checked')).map(function (x) { return x.value }))) };
      lab.appendChild(c); lab.appendChild(make('span', '', a.name + ' · ' + (NAMES[a.pf] || a.pf) + (a.exp ? ' — انتهى الربط' : '')));
      box.appendChild(lab);
    });
  }
  async function userId(t, l) {
    var u = val('usel') || val('uid') || ls('ghl_uid'); if (u) return u;
    var r = await fetch(API + '/users/?locationId=' + l, { headers: head(t) });
    if (!r.ok) throw new Error('تعذّر جلب المستخدم (' + r.status + '): المفتاح يحتاج صلاحية users.readonly');
    var j = await r.json(), us = j.users || j.data || []; if (!us.length) throw new Error('لا يوجد مستخدم في الحساب');
    lsSet('ghl_uid', us[0].id); return us[0].id;
  }

  /* ── لوحة الفحص ── */
  var PANEL, LIST, LAST = '';
  function make(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e }
  function buildPanel(anchor) {
    PANEL = make('div', 'border:1px solid #5a4a2a;border-radius:10px;padding:10px;margin:10px 0;text-align:right;direction:rtl;font-size:13px;line-height:1.7;width:100%;box-sizing:border-box');
    PANEL.id = 'ghlr';
    PANEL.appendChild(make('div', 'font-weight:800;margin-bottom:6px', 'شروط النشر لكل منصة'));
    var lab = make('label', 'display:block'); lab.appendChild(make('span', '', 'عنوان يوتيوب (إلزامي) ')); var cnt = make('span', 'opacity:.7'); lab.appendChild(cnt); PANEL.appendChild(lab);
    var inp = make('input', 'width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #555;background:#111;color:#fff;font:inherit;direction:rtl;margin-bottom:8px');
    inp.type = 'text'; inp.id = 'ghlr-title'; inp.maxLength = 100;
    var saved = ls(TKEY); inp.value = saved || defaultTitle(val('cap')); var touched = !!saved;
    var count = function () { cnt.textContent = inp.value.length + '/100' };
    inp.addEventListener('input', function () { touched = !!inp.value.trim(); lsSet(TKEY, inp.value); count(); paint() });
    var cap = $('cap'); if (cap) cap.addEventListener('input', function () { if (!touched) { inp.value = defaultTitle(cap.value); count() } paint() });
    PANEL.appendChild(inp); count();
    if (!videoSrc()) {
      var fl = make('label', 'display:block;margin-bottom:8px', 'ملف الريل (mp4) من مجلده: '), f = document.createElement('input');
      f.type = 'file'; f.accept = 'video/mp4'; f.id = 'ghlr-file';
      f.onchange = function () { if (f.files[0]) useVideo(f.files[0]).then(function () { LAST = ''; paint() }) };
      fl.appendChild(f); PANEL.appendChild(fl);
    }
    LIST = make('div'); PANEL.appendChild(LIST);
    PANEL.appendChild(make('div', 'opacity:.75;margin-top:8px;font-size:12px', 'التعليقات: تيك توك تُرسل مفتوحة. أما إنستغرام وفيسبوك ويوتيوب وبقية المنصات فواجهة GHL لا تتيح هذا الإعداد، وتتبع إعدادات الحساب نفسه: تأكّد مرة واحدة أنها مفتوحة فيها (وفي يوتيوب: الفيديو ليس «مخصصاً للأطفال»).'));
    anchor.parentNode.insertBefore(PANEL, anchor);
  }
  function paint() {
    if (!LIST) return;
    var cap = val('cap'), sel = selected(), seen = {}, rows = [];
    sel.forEach(function (a) {
      if (seen[a.pf]) return; seen[a.pf] = 1;
      if (!a.pf) { rows.push(['?', 'حساب لم تُعرف منصته: سيُحدَّد عند الرفع', '#E8C35A']); return }
      var p = plan(a.pf, cap), n = NAMES[a.pf] || a.pf;
      if (a.exp) p.errors.unshift('انتهى الربط: أعد ربط الحساب من Social Planner');
      if (p.errors.length) rows.push(['✗', n + ': ' + p.errors.join(' · ') + ' — لن يُنشر عليها', '#ff8d7a']);
      else rows.push(['✓', n + ': ' + p.notes.join(' · '), '#7fd6a4']);
    });
    if (!sel.length) rows.push(['•', 'اختر الحسابات لترى ما سيُرسل لكل منصة', '#aaa']);
    var key = JSON.stringify(rows); if (key === LAST) return; LAST = key;
    LIST.textContent = '';
    rows.forEach(function (r) { LIST.appendChild(make('div', 'color:' + r[2], r[0] + ' ' + r[1])) });
  }

  /* ── الرفع ── */
  async function upload(t, blob, name) {
    var fd = new FormData(); fd.append('file', blob, name); fd.append('hosted', 'false'); fd.append('name', name);
    var r = await fetch(API + '/medias/upload-file', { method: 'POST', headers: head(t), body: fd }), x = await r.text();
    if (!r.ok) throw new Error('فشل رفع ' + name + ' (' + r.status + '): ' + x.slice(0, 240));
    var j = JSON.parse(x), u = j.url || j.fileUrl || (j.data && (j.data.url || j.data.fileUrl));
    if (!u) throw new Error('لا يوجد رابط في رد رفع ' + name);
    return u;
  }
  async function publish() {
    if (BUSY) return false;
    var ok = false;
    var t = token(), l = locId(), btn = $('go') || $('up');
    if (!l) return say('✗ اكتب معرّف الموقع (Location ID) أولاً');
    if (!t) return say('✗ ألصق مفتاح الوصول أولاً');
    var rem = $('rem') || $('remember'); if (!rem || rem.checked) { lsSet('ghl_tok', t); lsSet('ghl_loc', l) }
    BUSY = true; var label = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = '… جارٍ الرفع' }
    try {
      try { await liveAccounts() } catch (e) { }
      var sel = selected(); if (!sel.length) throw new Error('اختر حساباً واحداً على الأقل');
      say('▶ فحص الفيديو وشروط المنصات…');
      await getVideo();
      var groups = {}, order = [];
      sel.forEach(function (a) {
        if (a.exp) return say('✗ ' + (NAMES[a.pf] || a.pf) + ': انتهى ربط الحساب — أعد ربطه من Social Planner. تُرك.');
        if (!a.pf) return say('✗ حساب لم تُعرف منصته (المفتاح يحتاج صلاحية socialplanner/account.readonly). تُرك.');
        if (!groups[a.pf]) { groups[a.pf] = []; order.push(a.pf) } groups[a.pf].push(a.id);
      });
      var cap = val('cap');
      if (groups.youtube && (!title() || title().length > 100)) { var ti = $('ghlr-title'); if (ti) ti.focus(); throw new Error('يوتيوب مختار والعنوان غير صالح: اكتب عنواناً من 1 إلى 100 حرف. لم يُرفع شيء.') }
      var plans = order.map(function (pf) { return plan(pf, cap) });
      plans.filter(function (p) { return p.errors.length }).forEach(function (p) { say('✗ ' + (NAMES[p.pf] || p.pf) + ': ' + p.errors.join(' · ') + ' — تُركت.') });
      plans = plans.filter(function (p) { return !p.errors.length });
      if (!plans.length) throw new Error('لا توجد منصة مستوفية للشروط. لم يُرفع شيء.');
      var mode = (AUTO && AUTO.mode) || val('st') || 'draft', status = 'draft', when = null;
      var iso = function (d) { d = new Date(d); d.setSeconds(0, 0); return d.toISOString() };
      if (mode === 'now' || mode === 'published') status = 'published';
      else if (mode === 'queue') { status = 'scheduled'; when = iso(Date.now() + 90000) }
      else if (mode === 'scheduled') {
        var w = (AUTO && AUTO.at) || val('when'); if (!w || isNaN(new Date(w))) throw new Error('حدّد وقت الجدولة قبل الرفع');
        if (new Date(w) - Date.now() < 180000) throw new Error('الموعد يجب أن يكون بعد ثلاث دقائق على الأقل');
        status = 'scheduled'; when = iso(w);
      }
      var uid = await userId(t, l);
      var cu = '', cs = coverSrc();
      if (cs) { say('▶ رفع الغلاف…'); cu = await upload(t, await (await fetch(cs)).blob(), 'reel-cover.jpg') }
      say('▶ رفع الريل (' + INFO.mb.toFixed(1) + ' م.ب)…');
      var vu = await upload(t, VIDEO, 'reel.mp4');
      var t0 = Date.now(), made = [];
      for (var i = 0; i < plans.length; i++) {
        var p = plans[i], ids = groups[p.pf], n = NAMES[p.pf] || p.pf;
        var body = Object.assign({ accountIds: ids, userId: uid, createdBy: uid, summary: p.cap, media: [{ url: vu, type: 'video/mp4', thumbnail: cu || undefined, caption: '' }], status: status }, p.body);
        if (when) { body.scheduleDate = when; body.scheduleTimeUpdated = true }
        say('▶ ' + n + ': ' + p.notes.join(' · '));
        var r = await fetch(API + '/social-media-posting/' + l + '/posts', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, head(t)), body: JSON.stringify(body) });
        var x = await r.text();
        if (!r.ok) { say('✗ ' + n + ': فشل ' + r.status + ': ' + x.slice(0, 400)); continue }
        var pid = ''; try { var pj = JSON.parse(x), rr = pj.results || pj; pid = (rr.post && (rr.post._id || rr.post.id)) || rr._id || rr.id || '' } catch (e) { }
        say('✓ ' + n + ': أُنشئ');
        made.push({ pf: p.pf, ids: ids, pid: pid, cap: p.cap });
      }
      if (!made.length) throw new Error('لم يُنشأ أي منشور');
      if (status === 'draft') say('✓ حُفظت المسودات في Social Planner.');
      else if (mode === 'scheduled') say('✓ جُدول. يظهر في تقويم Social Planner.');
      else await verify(t, l, made, t0);
      ok = true;
    } catch (e) { say('✗ ' + ((e && e.message) || e)) }
    BUSY = false; if (btn) { btn.disabled = false; btn.textContent = label }
    return ok;
  }
  async function verify(t, l, made, t0) {
    var want = {}; made.forEach(function (m) { m.ids.forEach(function (id) { want[id] = m }) });
    var left = Object.keys(want).length, done = {}, bad = 0;
    say('▶ التحقق من النشر الفعلي… (كل 15 ث حتى 5 دقائق)');
    for (var k = 0; k < 20 && left > 0; k++) {
      await new Promise(function (r) { setTimeout(r, window.GHLR_WAIT || 15000) });
      var r = await fetch(API + '/social-media-posting/' + l + '/posts/list', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, head(t)), body: JSON.stringify({ type: 'all', limit: '30', skip: '0', includeUsers: 'false', fromDate: new Date(t0 - 36e5).toISOString(), toDate: new Date(Date.now() + 36e5).toISOString() }) });
      if (!r.ok) return say('  (تعذّر التحقق ' + r.status + ': راجع Social Planner)');
      var j = await r.json();
      ((j.results && j.results.posts) || []).forEach(function (p) {
        var acc = p.accountId || (p.accountIds || [])[0], m = want[acc];
        if (!m || done[acc] || new Date(p.createdAt) < t0 - 120000) return;
        if (m.pid && p._id !== m.pid && p.parentPostId !== m.pid && p.summary !== m.cap) return;
        var n = NAMES[m.pf] || m.pf;
        if (p.error || p.status === 'failed') { done[acc] = 1; left--; bad++; say('✗ ' + n + ': فشل النشر — ' + String(typeof p.error === 'string' ? p.error : JSON.stringify(p.error || p.status)).slice(0, 300)) }
        else if (p.publishedAt || p.previewLink || p.postId) { done[acc] = 1; left--; say('✓ ' + n + ': نُشر فعلاً' + (p.previewLink ? ' — ' + p.previewLink : '')) }
      });
    }
    say(left > 0 ? '⚠ لم يتأكد النشر بعد على ' + left + ' حساب: تابعه في Social Planner.' : bad ? '⚠ انتهى مع ' + bad + ' فشل: السبب أعلاه.' : '✓✓ اكتمل النشر على كل الحسابات المختارة.');
  }

  /* ── أمر النشر من الرابط ──
     المحرر.html#ghl=scheduled&at=2026-12-11T17:00&pf=instagram,facebook&go=1
     ghl: draft | now | queue | scheduled · at: الموعد بتوقيت الجهاز (للمجدول) ·
     pf: المنصات المطلوبة فقط · go=1: ينفّذ وحده، وبدونه يملأ الخانات وينتظر الزر.
     يُمسح الأمر من الرابط فوراً، فإعادة تحميل الصفحة لا تنشر مرة ثانية.
     النتيجة في عنوان التبويب: «✓ نُشر» أو «✗ لم يكتمل». */
  function hashCmd() {
    var h = String(location.hash || '').replace(/^#/, ''), q = {};
    if (!/(^|&)ghl=/.test(h)) return null;
    h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) try { q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1)) } catch (e) { } });
    return q;
  }
  async function autoRun(q) {
    try { history.replaceState(null, '', location.pathname + location.search) } catch (e) { }
    var base = document.title, mode = q.ghl, mark = function (s) { document.title = s + ' ' + base };
    if (['draft', 'now', 'queue', 'scheduled'].indexOf(mode) < 0) { mark('✗'); return say('✗ أمر الرابط: ghl يكون draft أو now أو queue أو scheduled. لم يُرفع شيء.') }
    if (mode === 'scheduled') {
      var d = new Date(q.at || '');
      if (!q.at || isNaN(d)) { mark('✗'); return say('✗ أمر الرابط: الموعد at مطلوب بصيغة 2026-12-11T17:00. لم يُرفع شيء.') }
      if (d.getHours() >= 23 || d.getHours() < 9) { mark('✗'); return say('✗ أمر الرابط: ' + q.at + ' في ساعات الهدوء (23:00–09:00). لم يُرفع شيء.') }
    }
    AUTO = { mode: mode, at: mode === 'scheduled' ? q.at : '' };
    var st = $('st'); if (st) { st.value = mode; try { st.dispatchEvent(new Event('change', { bubbles: true })) } catch (e) { } }
    var w = $('when'); if (w && AUTO.at) w.value = AUTO.at.slice(0, 16);
    try { if (typeof loadAccounts === 'function') await loadAccounts(true) } catch (e) { }
    try { await liveAccounts() } catch (e) { }
    var want = String(q.pf || '').toLowerCase().split(',').map(function (x) { return x.trim() }).filter(Boolean);
    if (want.length) [].forEach.call(document.querySelectorAll('#accs input[type=checkbox]'), function (x) {
      var a = accOf(x); x.checked = !x.disabled && !a.exp && want.indexOf(a.pf) >= 0;
    });
    LAST = ''; paint();
    var names = selected().map(function (a) { return NAMES[a.pf] || a.pf });
    say('▶ أمر الرابط: ' + ({ draft: 'مسودة', now: 'نشر مباشر', queue: 'نشر خلال دقيقة', scheduled: 'مجدول ' + AUTO.at }[mode]) + ' · ' + (names.join('، ') || 'لا حساب مطابق'));
    want.forEach(function (pf) { if (!selected().some(function (a) { return a.pf === pf })) say('⚠ ' + (NAMES[pf] || pf) + ': لا حساب متصل منها، فلن يُنشر عليها.') });
    if (q.go !== '1') { mark('…'); return say('… الخانات جاهزة: راجع واضغط زر الرفع.') }
    var key = 'ghlr_cmd_' + [mode, AUTO.at, want.join(','), q.r || ''].join('|');
    if (ls(key)) { mark('⚠'); return say('⚠ نُفّذ هذا الأمر نفسه من قبل في هذا المتصفح، فلم يُرفع شيء مرة ثانية.') }
    lsSet(key, String(Date.now())); mark('…');
    var ok = await publish();
    mark(ok ? '✓ نُشر' : '✗ لم يكتمل');
  }

  /* ── التركيب ── */
  function start() {
    var up = $('up'), go = $('go'), legacy = !!(go && up && !up.getAttribute('onclick'));
    var anchor = legacy ? go : up; if (!anchor || $('ghlr')) return;
    buildPanel(anchor);
    /* النص القديم في المحرر يعد بتعليقات مفعّلة على كل المنصات: نصححه */
    [].forEach.call(document.querySelectorAll('p,small,div'), function (e) { if (!e.children.length && /^\s*ثابت في كل نشر/.test(e.textContent)) e.textContent = 'ثابت في كل نشر: عام للجميع · الإعدادات الدقيقة لكل منصة في المربع أدناه.' });
    window.publish = publish;
    anchor.removeAttribute('onclick');
    anchor.onclick = function (e) { if (e) e.preventDefault(); publish() };
    if (legacy) { up.style.display = 'none'; var cj = $('copyjs'); if (cj) cj.style.display = 'none' }
    if (!ls('ghl_loc') && locId()) lsSet('ghl_loc', locId());
    var tick = function () {
      paint();
      var t = token(); if (t.length > 8 && t !== ACCS_FOR && locId()) { ACCS_FOR = t; liveAccounts().then(paint).catch(function () { }) }
    };
    if (videoSrc()) getVideo().then(function () { LAST = ''; paint() }).catch(function (e) { say('✗ ' + e.message) });
    document.addEventListener('change', function () { setTimeout(paint, 50) });
    setInterval(tick, 1500); tick();
    var q = hashCmd(); if (q) setTimeout(function () { autoRun(q) }, 800);
  }
  if (document.readyState === 'complete') setTimeout(start, 0); else window.addEventListener('load', start);
})();
