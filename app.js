// =====================================================================
//  CẤU HÌNH: sửa 3 dòng dưới đây (xem README.md)
// =====================================================================
const SUPABASE_URL = 'https://fssriugwrecttiwwgcyn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_W99efhmQHXVUpsytaSn65Q_gCH4qg8Z';
const ADMIN_EMAILS = ['trinhtankhang6@gmail.com']; // Gmail được xem trang quản trị (phải trùng với hàm is_admin() trong schema.sql)
const PROOF_BUCKET = 'screen-time-proofs';
// =====================================================================

import {
  TITLE, INTRO, PART0, PART1, APPS, PROOF_REASONS, GUIDE, SCALE_LEGEND, SCALES, PART3, ENV,
  READING, READING_QS, DG, THANKS,
} from './form-data.js';
import { renderAdmin } from './admin.js';

const CONFIGURED = !SUPABASE_URL.includes('YOUR-PROJECT-REF') && !SUPABASE_ANON_KEY.startsWith('YOUR-');
let supabase = null;

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const sec = (ms) => Math.round(ms / 100) / 10; // làm tròn 0,1 giây

// ---------------------------------------------------------------- Supabase
async function initSupabase() {
  if (!CONFIGURED) return;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
}
async function getUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.user || null;
}
function isAdminUser(user) {
  if (!user || user.is_anonymous || !user.email) return false;
  return ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(user.email.toLowerCase());
}
async function loginGoogle(next) {
  if (!supabase) { toast('Chưa cấu hình Supabase nên chưa thể đăng nhập.'); return; }
  try { sessionStorage.setItem('svs_next', next || ''); } catch (_) { /* bỏ qua */ }
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
  if (error) toast('Không đăng nhập được: ' + error.message);
}
async function logout() {
  if (supabase) await supabase.auth.signOut();
  location.hash = '';
  location.reload();
}
async function ensureSession() {
  if (!supabase) return null;
  let user = await getUser();
  if (!user) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw new Error('Không tạo được phiên ẩn danh: ' + error.message);
    user = data.user;
  }
  return user;
}

// ---------------------------------------------------------------- Trạng thái
const SCREENS = [
  { id: 'intro', kind: 'intro' },
  { id: 'p0', kind: 'questions', title: 'Thông tin chung', lead: 'Chỉ một câu hỏi này, khảo sát vẫn hoàn toàn ẩn danh.', questions: PART0 },
  { id: 'p1', kind: 'questions', title: 'Phần 1. Thói quen sử dụng điện thoại và video ngắn', questions: PART1 },
  { id: 'p2', kind: 'scales', title: 'Phần 2. Tự đánh giá' },
  { id: 'p3', kind: 'questions', title: 'Phần 3. Nhận thức và mong muốn', questions: PART3 },
  { id: 'p4a', kind: 'questions', title: 'Phần 4. Bài đọc hiểu', sub: '4A. Môi trường làm bài đọc',
    lead: 'Hãy cho biết hoàn cảnh hiện tại của bạn khi làm phần đọc này (không có đáp án đúng/sai).', questions: ENV },
  { id: 'p4b', kind: 'reading', title: 'Phần 4. Bài đọc hiểu', sub: '4B. Đoạn văn' },
  ...READING_QS.map((q, i) => ({ id: 'c' + (i + 1), kind: 'rq', qi: i, title: 'Phần 4. Bài đọc hiểu', sub: '4C. Câu hỏi đọc hiểu' })),
  { id: 'p4d', kind: 'questions', title: 'Phần 4. Bài đọc hiểu', sub: '4D. Tự đánh giá sau bài đọc', questions: DG, last: true },
];
const IDX_P4A = SCREENS.findIndex((s) => s.id === 'p4a');
const IDX_P4B = SCREENS.findIndex((s) => s.id === 'p4b');

const state = {
  idx: 0,
  answers: {},
  apps: { mode: '', rows: APPS.map(() => ({ h: '', m: '' })), otherName: '' },
  proof: { status: '', reason: '', detail: '', files: [] },
  guideTab: 'ios',
  timings: {},
  screenStart: 0,
  formStart: 0,
  tab: 0, blur: 0, tab4: 0, blur4: 0,
  preReading: null,
  readingStart: 0,
  readingSec: null,
  readingPhase: 'gate', // gate | reading | done
  started: false,
  done: false,
  submitting: false,
  uploadedPaths: null,
  demoRow: null,
};

const isLocked = () => state.started && !state.done && (state.readingPhase !== 'gate' || state.idx > IDX_P4B);

// ---------------------------------------------------------------- Giao diện chung
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 4200);
}

function setProgress() {
  const bar = $('#progress-bar');
  const wrap = $('#progress');
  if (state.done || state.idx === 0) { wrap.hidden = true; return; }
  wrap.hidden = false;
  const pct = Math.round((state.idx / (SCREENS.length - 1)) * 100);
  bar.style.width = pct + '%';
  wrap.setAttribute('aria-valuenow', String(pct));
  $('#progress-label').textContent = pct + '%';
}

// ---------------------------------------------------------------- Dựng câu hỏi
function renderQuestion(q) {
  const a = state.answers;
  let body = '';
  if (q.type === 'single') {
    body = `<div class="opts">${q.options.map((o) =>
      `<label class="opt"><input type="radio" name="${q.id}" value="${esc(o)}" ${a[q.id] === o ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  } else if (q.type === 'multi') {
    const cur = a[q.id] || [];
    body = `<div class="opts">${q.options.map((o) =>
      `<label class="opt"><input type="checkbox" name="${q.id}" value="${esc(o)}" data-max="${q.max || ''}" ${cur.includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  } else if (q.type === 'scale5') {
    body = `<div class="likert" role="radiogroup">${[1, 2, 3, 4, 5].map((n) =>
      `<label><input type="radio" name="${q.id}" value="${n}" ${a[q.id] === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
      <div class="likert-ends"><span>1 = ${esc(q.low)}</span><span>5 = ${esc(q.high)}</span></div>`;
  } else if (q.type === 'text') {
    body = `<textarea name="${q.id}" rows="4" maxlength="1500" placeholder="Bạn có thể bỏ trống câu này">${esc(a[q.id] || '')}</textarea>`;
  } else if (q.type === 'apps') {
    body = renderApps();
  } else if (q.type === 'proof') {
    body = renderProof();
  }
  return `<section class="q" data-qid="${q.id}">
    <h3>${q.no ? `<span class="qno">${esc(q.no)}</span>` : ''}${esc(q.text)}</h3>
    ${q.hint ? `<p class="hint">${q.hint}</p>` : ''}${body}<p class="err" role="alert"></p></section>`;
}

function renderApps() {
  const s = state.apps;
  const g = GUIDE[state.guideTab];
  const guide = `<div class="guide">
    <div class="tabs" role="tablist">${['ios', 'android'].map((k) =>
      `<button type="button" role="tab" class="tab ${state.guideTab === k ? 'on' : ''}" data-act="guide-tab" data-tab="${k}" aria-selected="${state.guideTab === k}">${GUIDE[k].label}</button>`).join('')}</div>
    <div class="guide-body">
      <ol>${g.steps.map((x) => `<li>${x}</li>`).join('')}</ol>
      <img src="${g.img}" alt="${esc(g.alt)}" loading="lazy">
    </div>
    <ul class="guide-notes">${GUIDE.notes.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
  const mode = `<fieldset class="mode"><legend>Số bạn nhập bên dưới là:</legend>
    <label class="opt"><input type="radio" name="q9_mode" value="daily" ${s.mode === 'daily' ? 'checked' : ''}><span>Trung bình mỗi ngày</span></label>
    <label class="opt"><input type="radio" name="q9_mode" value="week" ${s.mode === 'week' ? 'checked' : ''}><span>Tổng thời gian cả tuần (hệ thống sẽ tự chia cho 7)</span></label></fieldset>`;
  const rows = APPS.map((name, i) => {
    const r = s.rows[i];
    const label = i === 4
      ? `<span>${esc(name)}</span><input type="text" class="other-name" data-act="app-name" maxlength="60" placeholder="Tên ứng dụng (nếu có)" value="${esc(s.otherName)}">`
      : `<span>${esc(name)}</span>`;
    return `<tr><th scope="row">${label}</th>
      <td><input type="number" inputmode="numeric" min="0" max="168" step="1" data-act="app" data-i="${i}" data-f="h" value="${esc(r.h)}" aria-label="${esc(name)} - giờ"></td>
      <td><input type="number" inputmode="numeric" min="0" max="59" step="1" data-act="app" data-i="${i}" data-f="m" value="${esc(r.m)}" aria-label="${esc(name)} - phút"></td></tr>`;
  }).join('');
  return `${guide}${mode}<div class="table-wrap"><table class="apps"><thead><tr><th>Ứng dụng</th><th>Giờ</th><th>Phút</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderProof() {
  const p = state.proof;
  const previews = p.files.map((f, i) => `<figure><img src="${f.url}" alt="Ảnh ${i + 1}"><button type="button" class="x" data-act="proof-remove" data-i="${i}" aria-label="Xóa ảnh ${i + 1}">×</button></figure>`).join('');
  return `<p class="hint">Hãy chụp màn hình trang thống kê theo hướng dẫn ở Câu 9 và tải lên <b>từ 1 đến 3 ảnh</b>. Chọn chế độ xem <b>"7 ngày"/Tuần</b>, không chọn "Hôm nay". <b>Che hoặc cắt</b> tên bạn, tên thiết bị và mọi thông tin cá nhân. Nhóm nghiên cứu sẽ xóa ảnh sau khi nhập số liệu.</p>
  <div class="opts">
    <label class="opt"><input type="radio" name="q10_status" value="uploaded" ${p.status === 'uploaded' ? 'checked' : ''}><span>Tôi đã tải ảnh</span></label>
    <label class="opt"><input type="radio" name="q10_status" value="none" ${p.status === 'none' ? 'checked' : ''}><span>Tôi không thể/không muốn tải ảnh</span></label></div>
  <div class="proof-up" ${p.status === 'uploaded' ? '' : 'hidden'}>
    <label class="filebtn"><input type="file" accept="image/*" multiple data-act="proof-files"><span>Chọn ảnh (tối đa 3)</span></label>
    <div class="previews">${previews}</div></div>
  <div class="proof-none" ${p.status === 'none' ? '' : 'hidden'}>
    <div class="opts">${PROOF_REASONS.map((r) => `<label class="opt"><input type="radio" name="q10_reason" value="${esc(r)}" ${p.reason === r ? 'checked' : ''}><span>${esc(r)}</span></label>`).join('')}</div>
    <textarea data-act="proof-detail" rows="2" maxlength="300" placeholder="Ghi rõ lý do (bắt buộc nếu chọn Khác)">${esc(p.detail)}</textarea></div>`;
}

function renderScales() {
  const legend = `<div class="legend"><b>Thang 1–5:</b> ${SCALE_LEGEND.map((t, i) => `<span>${i + 1} = ${esc(t)}</span>`).join('')}</div>`;
  const groups = SCALES.map((g) => `<div class="group"><h3 class="group-title">${esc(g.title)}</h3>${g.items.map((it) =>
    `<section class="q item" data-qid="${it.id}"><p class="stmt">${esc(it.text)}</p>
      <div class="likert" role="radiogroup" aria-label="${esc(it.text)}">${[1, 2, 3, 4, 5].map((n) =>
        `<label><input type="radio" name="${it.id}" value="${n}" ${state.answers[it.id] === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
      <p class="err" role="alert"></p></section>`).join('')}</div>`).join('');
  return legend + groups;
}

// ---------------------------------------------------------------- Dựng màn hình
function render() {
  const root = $('#view-survey');
  const s = SCREENS[state.idx];
  setProgress();
  $('#nav-survey').disabled = false;
  $('#nav-admin').disabled = isLocked();

  if (state.done) { root.innerHTML = renderThanks(); return; }

  let html = `<article class="card" data-screen="${s.id}">`;
  if (s.kind === 'intro') {
    html += renderIntro();
  } else {
    html += `<header class="card-head"><p class="eyebrow">${esc(s.sub || '')}</p><h2>${esc(s.title)}</h2>${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}</header>`;
    if (s.kind === 'questions') html += s.questions.map(renderQuestion).join('');
    else if (s.kind === 'scales') html += renderScales();
    else if (s.kind === 'reading') html += renderReading();
    else if (s.kind === 'rq') html += renderRQ(s);
    html += renderNav(s);
  }
  html += '</article>';
  root.innerHTML = html;
}

function renderIntro() {
  const done = (() => { try { return localStorage.getItem('svs_submitted') === '1'; } catch (_) { return false; } })();
  return `<header class="card-head"><p class="eyebrow">Nhóm 4 lớp 10 Địa</p><h1>${esc(TITLE)}</h1></header>
    ${CONFIGURED ? '' : '<p class="banner">Chế độ xem thử: chưa cấu hình Supabase nên câu trả lời sẽ không được lưu. Xem README.md để kết nối.</p>'}
    ${done ? '<p class="banner info">Thiết bị này đã gửi một phiếu. Mỗi bạn chỉ cần làm khảo sát một lần.</p>' : ''}
    <p class="lead">${esc(INTRO.greeting)}</p>
    <ul class="pledges">${INTRO.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    <label class="opt consent"><input type="checkbox" id="consent"><span>${esc(INTRO.consent)}</span></label>
    <p class="err" id="consent-err" role="alert"></p>
    <div class="nav"><button type="button" class="btn primary" data-act="start" id="btn-start" disabled>Bắt đầu</button></div>
    ${CONFIGURED ? '<p class="small-link">Bạn muốn đăng nhập bằng Google? <button type="button" class="link" data-act="login-google">Đăng nhập (không bắt buộc)</button></p>' : ''}`;
}

function renderReading() {
  if (state.readingPhase === 'gate') {
    return `<section class="reading-gate"><p class="lead">${esc(READING.intro)}</p>
      <p class="hint">Khi bấm <b>Bắt đầu đọc</b>, đoạn văn sẽ hiện ra. Sau khi bấm <b>Đã đọc xong</b>, đoạn văn sẽ ẩn đi và bạn không thể xem lại.</p>
      <div class="nav">${state.idx > 0 ? '<button type="button" class="btn" data-act="back">Quay lại</button>' : ''}
      <button type="button" class="btn primary" data-act="start-reading">Bắt đầu đọc</button></div></section>`;
  }
  return `<section class="passage"><h3>${esc(READING.title)}</h3>
    ${READING.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="nav"><button type="button" class="btn primary" data-act="finish-reading">Đã đọc xong</button></div></section>`;
}

function renderRQ(s) {
  const q = READING_QS[s.qi];
  const letters = ['A', 'B', 'C', 'D'];
  const cur = state.answers[q.id];
  return `<section class="q" data-qid="${q.id}"><h3><span class="qno">${esc(q.no)}/4</span>${esc(q.text)}</h3>
    <div class="opts">${q.options.map((o, i) => `<label class="opt"><input type="radio" name="${q.id}" value="${letters[i]}" ${cur === letters[i] ? 'checked' : ''}><span><b>${letters[i]}.</b> ${esc(o)}</span></label>`).join('')}</div>
    <p class="err" role="alert"></p></section>
    <div class="nav"><button type="button" class="btn primary" data-act="next">${s.qi === READING_QS.length - 1 ? 'Tiếp tục' : 'Câu tiếp theo'}</button></div>`;
}

function renderNav(s) {
  if (s.kind === 'reading' || s.kind === 'rq') return '';
  const canBack = state.idx > 1 && !(state.idx > IDX_P4B);
  return `<div class="nav">${canBack ? '<button type="button" class="btn" data-act="back">Quay lại</button>' : '<span></span>'}
    <button type="button" class="btn primary" data-act="next" id="btn-next">${s.last ? 'Nộp bài' : 'Tiếp tục'}</button></div>`;
}

function renderThanks() {
  const user = state.lastUser;
  const admin = isAdminUser(user);
  return `<article class="card thanks"><h2>Hoàn thành</h2><p class="lead">${esc(THANKS)}</p>
    ${CONFIGURED ? '' : '<p class="banner">Chế độ xem thử: dữ liệu chưa được lưu. Bản ghi sẽ gửi lên Supabase sau khi bạn cấu hình.</p>'}
    ${admin ? '<div class="nav"><a class="btn primary" href="#admin">Mở trang thống kê</a></div>' : ''}
    ${state.demoRow ? `<details class="demo-json"><summary>Xem dữ liệu sẽ được lưu (chế độ xem thử)</summary><pre>${esc(JSON.stringify(state.demoRow, null, 2))}</pre></details>` : ''}</article>`;
}

// ---------------------------------------------------------------- Điều hướng
function go(i) {
  const prev = SCREENS[state.idx];
  state.timings[prev.id] = sec((state.timings[prev.id] || 0) * 1000 + (now() - state.screenStart));
  state.idx = i;
  state.screenStart = now();
  render();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function validate(s) {
  const errs = [];
  const a = state.answers;
  const need = (id, msg) => errs.push({ id, msg });
  if (s.kind === 'questions') {
    for (const q of s.questions) {
      if (q.type === 'single' && !a[q.id]) need(q.id, 'Vui lòng chọn một đáp án.');
      else if (q.type === 'scale5' && !a[q.id]) need(q.id, 'Vui lòng chọn một mức từ 1 đến 5.');
      else if (q.type === 'multi') {
        const v = a[q.id] || [];
        if (!v.length) need(q.id, 'Vui lòng chọn ít nhất một đáp án.');
        else if (q.max && v.length > q.max) need(q.id, `Chỉ được chọn tối đa ${q.max} đáp án.`);
      } else if (q.type === 'apps') {
        const m = validateApps();
        if (m) need(q.id, m);
      } else if (q.type === 'proof') {
        const m = validateProof();
        if (m) need(q.id, m);
      }
    }
  } else if (s.kind === 'scales') {
    for (const g of SCALES) for (const it of g.items) if (!a[it.id]) need(it.id, 'Vui lòng chọn một mức từ 1 đến 5.');
  } else if (s.kind === 'rq') {
    const q = READING_QS[s.qi];
    if (!a[q.id]) need(q.id, 'Vui lòng chọn một đáp án.');
  }
  return errs;
}

function appMinutes() {
  // Trả về mảng phút/ngày cho 5 dòng (đã chia 7 nếu nhập tổng tuần)
  const div = state.apps.mode === 'week' ? 7 : 1;
  return state.apps.rows.map((r) => Math.round((((+r.h || 0) * 60 + (+r.m || 0)) / div) * 10) / 10);
}
function validateApps() {
  const s = state.apps;
  if (!s.mode) return 'Hãy chọn số bạn nhập là trung bình mỗi ngày hay tổng cả tuần.';
  const maxH = s.mode === 'week' ? 168 : 24;
  for (let i = 0; i < s.rows.length; i++) {
    const { h, m } = s.rows[i];
    if (h === '' || m === '') return `Hãy nhập giờ và phút cho "${APPS[i]}" (nhập 0 nếu không dùng).`;
    if (!Number.isInteger(+h) || +h < 0 || +h > maxH) return `Số giờ của "${APPS[i]}" phải từ 0 đến ${maxH}.`;
    if (!Number.isInteger(+m) || +m < 0 || +m > 59) return `Số phút của "${APPS[i]}" phải từ 0 đến 59.`;
  }
  if (appMinutes().some((x) => x > 1440)) return 'Có ứng dụng vượt quá 24 giờ mỗi ngày. Hãy kiểm tra lại số liệu hoặc ô trung bình/tổng tuần.';
  const o = state.apps.rows[4];
  if ((+o.h > 0 || +o.m > 0) && !state.apps.otherName.trim()) return 'Hãy ghi tên ứng dụng ở dòng "Ứng dụng có video ngắn khác".';
  return '';
}
function validateProof() {
  const p = state.proof;
  if (!p.status) return 'Hãy chọn một trong hai lựa chọn.';
  if (p.status === 'uploaded' && p.files.length < 1) return 'Hãy tải lên ít nhất 1 ảnh (tối đa 3).';
  if (p.status === 'none') {
    if (!p.reason) return 'Hãy chọn lý do không tải ảnh.';
    if (p.reason === 'Khác' && !p.detail.trim()) return 'Hãy ghi rõ lý do.';
  }
  return '';
}

function showErrors(errs) {
  document.querySelectorAll('.q.invalid').forEach((el) => { el.classList.remove('invalid'); $('.err', el).textContent = ''; });
  errs.forEach((e) => {
    const el = document.querySelector(`.q[data-qid="${e.id}"]`);
    if (el) { el.classList.add('invalid'); $('.err', el).textContent = e.msg; }
  });
  const first = document.querySelector('.q.invalid');
  if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast(`Còn ${errs.length} câu chưa hoàn thành.`);
}

async function next() {
  const s = SCREENS[state.idx];
  const errs = validate(s);
  if (errs.length) { showErrors(errs); return; }
  if (s.last) { await submit(); return; }
  go(state.idx + 1);
}

async function start() {
  if (!$('#consent').checked) { $('#consent-err').textContent = 'Bạn cần đồng ý để tiếp tục.'; return; }
  const btn = $('#btn-start');
  btn.disabled = true; btn.textContent = 'Đang chuẩn bị…';
  try {
    state.lastUser = await ensureSession();
  } catch (e) {
    toast(e.message); btn.disabled = false; btn.textContent = 'Bắt đầu'; return;
  }
  state.started = true;
  state.formStart = now();
  window.addEventListener('beforeunload', onBeforeUnload);
  go(1);
}
function onBeforeUnload(e) {
  if (state.started && !state.done) { e.preventDefault(); e.returnValue = ''; }
}

function startReading() {
  state.preReading = sec(now() - state.formStart);
  state.readingPhase = 'reading';
  state.readingStart = now();
  render();
  window.scrollTo({ top: 0 });
}
function finishReading() {
  state.readingSec = sec(now() - state.readingStart);
  state.readingPhase = 'done'; // đoạn văn bị xóa khỏi trang, không cho quay lại
  go(state.idx + 1);
}

// ---------------------------------------------------------------- Sự kiện
function bindEvents() {
  const root = $('#view-survey');

  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'consent') { $('#btn-start').disabled = !t.checked; $('#consent-err').textContent = ''; return; }
    if (t.dataset.act === 'proof-files') { addProofFiles(t); return; }
    if (t.name === 'q9_mode') { state.apps.mode = t.value; return; }
    if (t.name === 'q10_status') { state.proof.status = t.value; render(); return; }
    if (t.name === 'q10_reason') { state.proof.reason = t.value; return; }
    if (t.type === 'radio' && t.name) {
      state.answers[t.name] = /^(tt|lv|gn|cx)\d$|^dg[13]_/.test(t.name) ? Number(t.value) : t.value;
    } else if (t.type === 'checkbox' && t.name) {
      const max = Number(t.dataset.max) || 0;
      const checked = [...root.querySelectorAll(`input[name="${t.name}"]:checked`)].map((x) => x.value);
      if (max && checked.length > max) {
        t.checked = false;
        toast(`Chỉ được chọn tối đa ${max} đáp án.`);
        return;
      }
      state.answers[t.name] = checked;
    }
    const q = t.closest('.q');
    if (q && q.classList.contains('invalid')) { q.classList.remove('invalid'); $('.err', q).textContent = ''; }
  });

  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.act === 'app') { state.apps.rows[+t.dataset.i][t.dataset.f] = t.value; }
    else if (t.dataset.act === 'app-name') { state.apps.otherName = t.value; }
    else if (t.dataset.act === 'proof-detail') { state.proof.detail = t.value; }
    else if (t.tagName === 'TEXTAREA' && t.name) { state.answers[t.name] = t.value; }
  });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'INPUT') return;
    const act = b.dataset.act;
    if (act === 'start') start();
    else if (act === 'next') next();
    else if (act === 'back') { if (state.idx > 1) go(state.idx - 1); }
    else if (act === 'start-reading') startReading();
    else if (act === 'finish-reading') finishReading();
    else if (act === 'guide-tab') { state.guideTab = b.dataset.tab; render(); keepQ('q9_app_durations_json'); }
    else if (act === 'proof-remove') { const f = state.proof.files.splice(+b.dataset.i, 1)[0]; if (f) URL.revokeObjectURL(f.url); state.uploadedPaths = null; render(); keepQ('q10_proof'); }
    else if (act === 'login-google') loginGoogle('');
  });

  // Telemetry: chuyển tab / mất focus
  document.addEventListener('visibilitychange', () => {
    if (!state.started || state.done || document.visibilityState !== 'hidden') return;
    state.tab++; if (state.idx >= IDX_P4A) state.tab4++;
  });
  window.addEventListener('blur', () => {
    if (!state.started || state.done) return;
    state.blur++; if (state.idx >= IDX_P4A) state.blur4++;
  });

  $('#nav-survey').addEventListener('click', () => { location.hash = ''; });
  $('#nav-admin').addEventListener('click', () => { location.hash = '#admin'; });
  window.addEventListener('hashchange', route);
}
function keepQ(id) {
  const el = document.querySelector(`.q[data-qid="${id}"]`);
  if (el) el.scrollIntoView({ block: 'start' });
}

// ---------------------------------------------------------------- Ảnh Screen Time
function addProofFiles(input) {
  const files = [...input.files];
  input.value = '';
  const room = 3 - state.proof.files.length;
  if (room <= 0) { toast('Chỉ tải tối đa 3 ảnh.'); return; }
  const ok = files.filter((f) => f.type.startsWith('image/') && f.size <= 15 * 1024 * 1024);
  if (ok.length < files.length) toast('Chỉ nhận file ảnh dưới 15 MB.');
  ok.slice(0, room).forEach((f) => state.proof.files.push({ file: f, url: URL.createObjectURL(f) }));
  if (ok.length > room) toast('Chỉ tải tối đa 3 ảnh.');
  state.uploadedPaths = null;
  render();
  keepQ('q10_proof');
}

async function compressImage(file, maxDim = 1600, quality = 0.82) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', quality));
    if (blob) return { blob, type: 'image/jpeg', ext: 'jpg' };
  } catch (_) { /* dùng ảnh gốc */ }
  return { blob: file, type: file.type || 'image/jpeg', ext: (file.name.split('.').pop() || 'jpg').toLowerCase() };
}

async function uploadProofs(user) {
  if (state.uploadedPaths) return state.uploadedPaths;
  const paths = [];
  for (let i = 0; i < state.proof.files.length; i++) {
    const { blob, type, ext } = await compressImage(state.proof.files[i].file);
    const path = `${user.id}/${Date.now()}_${i + 1}.${ext}`;
    const { error } = await supabase.storage.from(PROOF_BUCKET).upload(path, blob, { contentType: type, upsert: false });
    if (error) throw new Error('Tải ảnh thất bại: ' + error.message);
    paths.push(path);
  }
  state.uploadedPaths = paths;
  return paths;
}

// ---------------------------------------------------------------- Nộp bài
function buildRow(user, proofPaths) {
  const a = state.answers;
  const mins = appMinutes();
  const apps = APPS.map((name, i) => ({
    app: i === 4 ? (state.apps.otherName.trim() || name) : name,
    hours: +state.apps.rows[i].h, minutes: +state.apps.rows[i].m, minutes_per_day: mins[i],
  }));
  const letters = ['A', 'B', 'C', 'D'];
  let score = 0;
  const row = {
    auth_mode: user && !user.is_anonymous ? 'google' : 'anonymous',
    consent: true,
  };
  if (user) row.user_id = user.id;
  row.grade = a.grade;
  for (const q of PART1) if (['single', 'multi'].includes(q.type)) row[q.id] = a[q.id];
  row.q9_input_mode = state.apps.mode;
  row.q9_app_durations_json = apps;
  row.q9_total_minutes_per_day = Math.round(mins.reduce((x, y) => x + y, 0) * 10) / 10;
  row.q10_proof_status = state.proof.status === 'uploaded' ? 'Tôi đã tải ảnh' : 'Tôi không thể/không muốn tải ảnh';
  row.q10_no_upload_reason = state.proof.status === 'none' ? state.proof.reason : null;
  row.q10_no_upload_reason_detail = state.proof.status === 'none' ? (state.proof.detail.trim() || null) : null;
  row.q10_proof_urls = proofPaths && proofPaths.length ? proofPaths : null;
  for (const g of SCALES) for (const it of g.items) row[it.id] = a[it.id];
  for (const q of PART3) row[q.id] = q.type === 'text' ? (a[q.id] || '').trim() || null : a[q.id];
  for (const q of ENV) row[q.id] = a[q.id];
  READING_QS.forEach((q) => { row[q.id] = a[q.id]; if (a[q.id] === letters[q.correct]) score++; });
  row.reading_score = score;
  row.reading_duration_sec = state.readingSec;
  for (const q of DG) row[q.id] = a[q.id];
  row.exclude_from_reading_analysis = a.dg4_prior_knowledge === 'Có';
  row.pre_reading_duration_sec = state.preReading;
  row.question_timings_json = state.timings;
  row.tab_switch_count = state.tab; row.blur_count = state.blur;
  row.tab_switch_count_part4 = state.tab4; row.blur_count_part4 = state.blur4;
  row.total_form_duration_sec = sec(now() - state.formStart);
  return row;
}

async function submit() {
  if (state.submitting) return;
  state.submitting = true;
  const btn = $('#btn-next');
  btn.disabled = true; btn.textContent = 'Đang gửi…';
  // ghi nhận thời gian của màn hình cuối
  const last = SCREENS[state.idx];
  state.timings[last.id] = sec((state.timings[last.id] || 0) * 1000 + (now() - state.screenStart));
  try {
    if (!supabase) {
      state.demoRow = buildRow(null, state.proof.files.map((f, i) => `(xem thử) anh_${i + 1}`));
    } else {
      const user = await ensureSession();
      state.lastUser = user;
      const paths = state.proof.status === 'uploaded' ? await uploadProofs(user) : [];
      const row = buildRow(user, paths);
      const { error } = await supabase.from('survey_responses').insert(row);
      if (error) throw new Error(error.message);
    }
    state.done = true;
    try { localStorage.setItem('svs_submitted', '1'); } catch (_) { /* bỏ qua */ }
    window.removeEventListener('beforeunload', onBeforeUnload);
    state.proof.files.forEach((f) => URL.revokeObjectURL(f.url));
    render();
    window.scrollTo({ top: 0 });
  } catch (e) {
    toast('Gửi không thành công: ' + e.message + '. Hãy kiểm tra mạng rồi bấm Nộp bài lần nữa, câu trả lời vẫn được giữ.');
  } finally {
    state.submitting = false;
    const b = $('#btn-next');
    if (b) { b.disabled = false; b.textContent = 'Nộp bài'; }
  }
}

// ---------------------------------------------------------------- Định tuyến
async function route() {
  const wantAdmin = location.hash === '#admin';
  if (wantAdmin && isLocked()) { history.replaceState(null, '', location.pathname + location.search); toast('Hãy hoàn thành phần đọc hiểu trước khi rời trang.'); return; }
  $('#view-survey').hidden = wantAdmin;
  $('#view-admin').hidden = !wantAdmin;
  $('#nav-survey').classList.toggle('on', !wantAdmin);
  $('#nav-admin').classList.toggle('on', wantAdmin);
  if (wantAdmin) { $('#progress').hidden = true; await showAdmin(); } else { setProgress(); }
}

async function showAdmin() {
  const el = $('#view-admin');
  if (!CONFIGURED) {
    renderAdmin(el, { demo: true, bucket: PROOF_BUCKET });
    return;
  }
  const user = await getUser();
  if (isAdminUser(user)) {
    renderAdmin(el, { supabase, demo: false, bucket: PROOF_BUCKET, user, logout });
    return;
  }
  const who = user && !user.is_anonymous && user.email
    ? `<p class="banner">Tài khoản <b>${esc(user.email)}</b> không có quyền xem thống kê. Hãy đăng nhập bằng Gmail quản trị.</p>`
    : '<p class="lead">Khu vực này chỉ dành cho quản trị viên. Hãy đăng nhập bằng Gmail quản trị để xem số liệu.</p>';
  el.innerHTML = `<article class="card"><h2>Quản trị thống kê</h2>${who}
    <div class="nav"><button type="button" class="btn primary" id="admin-login">Đăng nhập bằng Google</button></div></article>`;
  $('#admin-login').addEventListener('click', () => loginGoogle('admin'));
}

// ---------------------------------------------------------------- Khởi động
async function main() {
  document.title = TITLE;
  bindEvents();
  try { await initSupabase(); } catch (e) { toast('Không tải được Supabase: ' + e.message); }
  const user = await getUser();
  state.lastUser = user;
  let next = '';
  try { next = sessionStorage.getItem('svs_next') || ''; } catch (_) { /* bỏ qua */ }
  if (user && next === 'admin') { try { sessionStorage.removeItem('svs_next'); } catch (_) { /* bỏ qua */ } location.hash = '#admin'; }
  state.screenStart = now();
  render();
  await route();
}
main();
