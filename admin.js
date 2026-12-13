// Trang quản trị thống kê: bảng số liệu + biểu đồ Chart.js + phân tích hiện trạng.
import {
  PART0, GRADES, PART1, APPS, SCALES, LEGACY_PART3, LEGACY_Q6, LEGACY_ENV, LEGACY_LIKERT, LEGACY_DG2, READING_QS, READING_WORDS, DG, OPT_DURATION,
} from './form-data.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (x, d = 2) => (x == null || Number.isNaN(x) ? '–' : Number(x).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
const pct = (a, b) => (b ? (a / b) * 100 : null);
const fmtPct = (x) => (x == null ? '–' : fmt(x, 1) + '%');

// ------------------------------------------------------------ Thống kê cơ bản
const nums = (arr) => arr.filter((x) => typeof x === 'number' && Number.isFinite(x));
const mean = (a) => { a = nums(a); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
const median = (a) => { a = nums(a).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const sd = (a) => { a = nums(a); if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const min = (a) => { a = nums(a); return a.length ? Math.min(...a) : null; };
const max = (a) => { a = nums(a); return a.length ? Math.max(...a) : null; };

function pearson(xs, ys) {
  const p = [];
  for (let i = 0; i < xs.length; i++) if (Number.isFinite(xs[i]) && Number.isFinite(ys[i])) p.push([xs[i], ys[i]]);
  const n = p.length;
  if (n < 3) return { r: null, n, p: null };
  const mx = mean(p.map((q) => q[0])), my = mean(p.map((q) => q[1]));
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of p) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  if (!sxx || !syy) return { r: null, n, p: null };
  const r = sxy / Math.sqrt(sxx * syy);
  const df = n - 2;
  if (Math.abs(r) >= 1) return { r, n, p: 0 };
  const t = r * Math.sqrt(df / (1 - r * r));
  return { r, n, p: ibeta(df / (df + t * t), df / 2, 0.5) };
}
function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015; for (let j = 0; j < 6; j++) ser += c[j] / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}
function betacf(a, b, x) {
  const FP = 1e-300; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 200; m++) {
    const m2 = 2 * m; let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
  }
  return h;
}
function ibeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}
function anova(groups) {
  const g = groups.map(nums).filter((a) => a.length > 1);
  const k = g.length, N = g.reduce((t, a) => t + a.length, 0);
  if (k < 2 || N - k < 1) return null;
  const gm = mean(g.flat());
  let ssb = 0, ssw = 0;
  g.forEach((a) => { const m = mean(a); ssb += a.length * (m - gm) ** 2; a.forEach((x) => { ssw += (x - m) ** 2; }); });
  if (!ssw) return null;
  const df1 = k - 1, df2 = N - k, F = ssb / df1 / (ssw / df2);
  return { F, df1, df2, p: ibeta(df2 / (df2 + df1 * F), df2 / 2, df1 / 2) };
}
const fmtP = (p) => (p == null ? '–' : p < 0.001 ? '< 0,001' : fmt(p, 3));
const strength = (r) => (r == null ? '–' : Math.abs(r) < 0.1 ? 'rất yếu' : Math.abs(r) < 0.3 ? 'yếu' : Math.abs(r) < 0.5 ? 'vừa' : 'mạnh');
const direction = (r) => (r == null ? '' : r > 0 ? 'thuận chiều' : 'ngược chiều');

// ------------------------------------------------------------ Dữ liệu
const REVERSE = new Set(SCALES.flatMap((g) => g.items.filter((i) => i.reverse).map((i) => i.id)));
function composite(row) {
  const out = {};
  for (const g of SCALES) {
    const v = g.items.map((it) => (row[it.id] == null ? null : REVERSE.has(it.id) ? 6 - row[it.id] : row[it.id]));
    out[g.code] = v.every((x) => x != null) ? mean(v) : null;
  }
  return out;
}
const isNoisy = (r) => r.dg4_prior_knowledge === 'Có' || (r.reading_duration_sec != null && (r.reading_duration_sec < 15 || r.reading_duration_sec > 900));

async function fetchAll(supabase) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('survey_responses').select('*').order('created_at', { ascending: false }).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

// ------------------------------------------------------------ Dữ liệu mẫu (chế độ xem thử)
function demoRows(n = 120) {
  let seed = 42; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rows = [];
  const P1 = (id) => PART1.find((q) => q.id === id);
  for (let i = 0; i < n; i++) {
    const heavy = rnd(); // 0..1: mức xem nhiều
    const minutes = Math.round(30 + heavy * 330 + rnd() * 40);
    const lik = (base, rev) => { const v = clamp(Math.round(base + (rnd() - 0.5) * 2.2), 1, 5); return rev ? v : v; };
    const r = {
      id: 'demo-' + i, grade: pick(GRADES), created_at: new Date(Date.now() - rnd() * 6e8).toISOString(), auth_mode: 'anonymous', consent: true,
      q1_platform: pick(['TikTok', 'TikTok', 'YouTube Shorts', 'Facebook Reels', 'Instagram Reels', 'Khác']),
      q2_weekday_hours: OPT_DURATION[clamp(Math.floor(heavy * 5.5 + rnd() * 0.8), 0, 5)],
      q3_weekend_hours: OPT_DURATION[clamp(Math.floor(heavy * 5.5 + 1 + rnd() * 0.8), 0, 5)],
      q4_time_slots: [pick(P1('q4_time_slots').options), pick(P1('q4_time_slots').options)],
      q5_during_study: P1('q5_during_study').options[clamp(Math.floor(heavy * 4 + rnd()), 0, 4)],
      q7_overtime: P1('q7_overtime').options[clamp(Math.floor(heavy * 3 + rnd()), 0, 3)],
      q8_purposes: [pick(P1('q8_purposes').options)],
      q9_input_mode: 'week', q9_app_durations_json: APPS.map((a) => ({ app: a, minutes_per_day: Math.round(minutes / 5) })),
      q9_total_minutes_per_day: minutes,
      q10_proof_status: rnd() < 0.6 ? 'Tôi đã tải ảnh' : 'Tôi không thể/không muốn tải ảnh',
      reading_duration_sec: Math.round(120 + rnd() * 160 - heavy * 40), reading_score: clamp(Math.round(3.6 - heavy * 1.6 + (rnd() - 0.5) * 2), 0, 4),
      dg4_prior_knowledge: rnd() < 0.04 ? 'Có' : 'Không', tab_switch_count: Math.floor(rnd() * 3 + heavy * 3), blur_count: Math.floor(rnd() * 4),
      tab_switch_count_part4: Math.floor(rnd() * 2 + heavy * 2), blur_count_part4: Math.floor(rnd() * 2),
      pre_reading_duration_sec: Math.round(400 + rnd() * 300), total_form_duration_sec: Math.round(700 + rnd() * 500),
      exclude_from_reading_analysis: false,
    };
    r.q10_proof_urls = r.q10_proof_status === 'Tôi đã tải ảnh' ? ['demo/a.jpg'] : null;
    if (!r.q10_proof_urls) r.q10_no_upload_reason = pick(['Không có tính năng này', 'Đã tắt', 'Quên thiết bị', 'Khác']);
    if (r.q10_proof_urls && rnd() < 0.7) r.proof_actual_minutes_per_day = Math.max(10, Math.round(minutes * (0.7 + rnd() * 0.5)));
    SCALES.forEach((g) => g.items.forEach((it) => {
      const base = g.code === 'LV' ? 1.8 + heavy * 2.4 : g.code === 'TT' ? 4 - heavy * 1.6 : g.code === 'GN' ? 1.8 + heavy * 1.8 : 3;
      r[it.id] = REVERSE.has(it.id) ? 6 - clamp(Math.round(base + (rnd() - 0.5) * 2), 1, 5) : clamp(Math.round(base + (rnd() - 0.5) * 2), 1, 5);
    }));
    if (i < 40) { // mô phỏng phiếu cũ còn các câu đã bỏ khỏi form
      r[LEGACY_Q6.id] = pick(LEGACY_Q6.options);
      LEGACY_ENV.forEach((q) => { r[q.id] = pick(q.options); });
      r[LEGACY_DG2.id] = pick(LEGACY_DG2.options);
  LEGACY_PART3.forEach((q) => { if (q.type === 'single') r[q.id] = pick(q.options); else if (q.type === 'multi') r[q.id] = [pick(q.options)]; else r[q.id] = rnd() < 0.15 ? 'Mong thầy cô tổ chức buổi nói chuyện về quản lý thời gian.' : null; });
      LEGACY_LIKERT.forEach((q) => { r[q.id] = clamp(Math.round(3 + (rnd() - 0.5) * 3), 1, 5); });
    }
    READING_QS.forEach((q) => { r[q.id] = 'ABCD'[rnd() < 0.55 - heavy * 0.2 ? q.correct : Math.floor(rnd() * 4)]; });
    rows.push(r);
  }
  return rows;
}

// ------------------------------------------------------------ Biểu đồ
let charts = [];
let pending = [];
let cid = 0;
const killCharts = () => { charts.forEach((c) => c.destroy()); charts = []; pending = []; };
function chartBox(config, height = 260) {
  const id = 'ch' + ++cid;
  pending.push({ id, config });
  return `<div class="chart" style="height:${height}px"><canvas id="${id}"></canvas></div>`;
}
function drawCharts() {
  if (!window.Chart) return;
  const css = getComputedStyle(document.documentElement);
  window.Chart.defaults.color = css.getPropertyValue('--ink-2').trim() || '#445';
  window.Chart.defaults.font.family = css.getPropertyValue('--font').trim() || 'sans-serif';
  window.Chart.defaults.borderColor = css.getPropertyValue('--line').trim() || '#ddd';
  pending.forEach(({ id, config }) => {
    const c = document.getElementById(id);
    if (c) charts.push(new window.Chart(c, config));
  });
  pending = [];
}
const COLORS = ['#0f766e', '#c2410c', '#2563eb', '#a21caf', '#65a30d', '#b45309', '#475569'];
const barCfg = (labels, datasets, o = {}) => ({
  type: 'bar',
  data: { labels, datasets: datasets.map((d, i) => ({ backgroundColor: COLORS[i % COLORS.length], borderRadius: 3, ...d })) },
  options: {
    indexAxis: o.horizontal ? 'y' : 'x', responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: datasets.length > 1 }, tooltip: { callbacks: o.tip || {} } },
    scales: { [o.horizontal ? 'x' : 'y']: { beginAtZero: true, max: o.max, title: { display: !!o.axis, text: o.axis || '' } }, [o.horizontal ? 'y' : 'x']: { grid: { display: false } } },
  },
});

// ------------------------------------------------------------ Khối giao diện
const card = (title, inner, cls = '') => `<section class="stat ${cls}"><h4>${title}</h4>${inner}</section>`;
const table = (head, rows) => `<div class="table-wrap"><table class="data"><thead><tr>${head.map((h, i) => `<th${i ? ' class="num"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="num">${c}</td>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

function catCard(q, rows) {
  const labels = q.options;
  const counts = labels.map(() => 0);
  let n = 0;
  rows.forEach((r) => {
    const v = r[q.id]; if (v == null) return; n++;
    (Array.isArray(v) ? v : [v]).forEach((x) => { const i = labels.indexOf(x); if (i >= 0) counts[i]++; });
  });
  const multi = q.type === 'multi';
  const t = table(['Phương án', 'n', multi ? '% số phiếu' : '%'], labels.map((l, i) => [esc(l), counts[i], fmtPct(pct(counts[i], n))]));
  const ch = chartBox(barCfg(labels, [{ label: 'Số lượt chọn', data: counts }], { horizontal: true, tip: { label: (c) => `${c.raw} (${fmtPct(pct(c.raw, n))})` } }), Math.max(150, labels.length * 34 + 40));
  return card(`<span class="qno">${esc(q.no)}</span> ${esc(q.text)} <small>n = ${n}${multi ? ', chọn nhiều' : ''}</small>`, `<div class="split">${t}${ch}</div>`);
}

function numericCard(title, vals, bins, unit = '') {
  const v = nums(vals);
  const counts = bins.map(() => 0);
  v.forEach((x) => { const i = bins.findIndex((b) => x >= b[0] && x < b[1]); if (i >= 0) counts[i]++; });
  const t = table(['Chỉ số', 'Giá trị'], [
    ['n', v.length], ['Trung bình', fmt(mean(v)) + unit], ['Trung vị', fmt(median(v)) + unit], ['Độ lệch chuẩn', fmt(sd(v)) + unit],
    ['Nhỏ nhất', fmt(min(v)) + unit], ['Lớn nhất', fmt(max(v)) + unit],
  ]);
  const ch = chartBox(barCfg(bins.map((b) => b[2]), [{ label: 'Số phiếu', data: counts }]), 230);
  return card(esc(title), `<div class="split">${t}${ch}</div>`);
}

// ------------------------------------------------------------ Trang chính
export async function renderAdmin(el, ctx) {
  killCharts();
  el.innerHTML = '<article class="card"><p class="loading">Đang tải dữ liệu…</p></article>';
  let all;
  try { all = ctx.demo ? demoRows(120) : await fetchAll(ctx.supabase); }
  catch (e) { el.innerHTML = `<article class="card"><h2>Quản trị thống kê</h2><p class="banner">Không tải được dữ liệu: ${esc(e.message)}. Kiểm tra lại chính sách RLS và hàm is_admin() trong schema.sql.</p></article>`; return; }
  all.forEach((r) => { r._s = composite(r); });
  const st = { all, clean: true };

  function draw() {
    killCharts();
    const rows = st.clean ? all.filter((r) => !isNoisy(r)) : all;
    const noisy = all.filter(isNoisy).length;
    el.innerHTML = `<article class="card admin">
      <header class="admin-head"><div><p class="eyebrow">Quản trị thống kê</p><h2>Số liệu khảo sát</h2></div>
        <div class="admin-actions">${ctx.demo ? '' : '<button class="btn" data-a="refresh">Tải lại</button>'}<button class="btn" data-a="export">Xuất CSV</button>${ctx.logout ? '<button class="btn" data-a="logout">Đăng xuất</button>' : ''}</div></header>
      ${ctx.demo ? '<p class="banner">Chế độ xem thử: đây là <b>dữ liệu mẫu ngẫu nhiên</b> để bạn xem giao diện thống kê. Không phải kết quả thật.</p>' : ''}
      <div class="filter"><label class="opt"><input type="checkbox" data-a="clean" ${st.clean ? 'checked' : ''}><span>Loại phiếu nhiễu (DG4 = "Có", hoặc thời gian đọc &lt; 15 giây hoặc &gt; 900 giây)</span></label>
        <p class="hint">Tổng phiếu gốc: <b>${all.length}</b> · Phiếu nhiễu: <b>${noisy}</b> · Đang phân tích: <b>${rows.length}</b></p></div>
      ${rows.length ? sections(rows, all, ctx) : '<p class="lead">Chưa có phiếu nào để thống kê.</p>'}
    </article>`;
    drawCharts();
  }

  el.onchange = (e) => { if (e.target.dataset.a === 'clean') { st.clean = e.target.checked; draw(); } };
  el.onclick = async (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.a;
    if (a === 'export') exportCsv(all);
    else if (a === 'logout') ctx.logout();
    else if (a === 'refresh') { b.disabled = true; try { st.all = all.splice(0, all.length, ...(await fetchAll(ctx.supabase))); all.forEach((r) => { r._s = composite(r); }); draw(); } catch (err) { alert('Không tải lại được: ' + err.message); } }
    else if (a === 'view-proof') viewProof(ctx, all, b.dataset.id, b);
    else if (a === 'save-actual') saveActual(ctx, all, b.dataset.id, el, draw);
    else if (a === 'delete-proof') deleteProof(ctx, all, b.dataset.id, draw);
  };
  draw();
}

// ------------------------------------------------------------ Các phần thống kê
function sections(rows, all, ctx) {
  return [
    overview(rows), gradeCompare(rows), groupCompare(rows), correlations(rows), proofSection(rows, ctx),
    '<h3 class="sec">Thống kê từng câu hỏi</h3>',
    part1(rows), part2(rows), part3(rows), legacy(rows),
  ].join('');
}

function overview(rows) {
  const n = rows.length;
  const cnt = (f) => rows.filter(f).length;
  const often = cnt((r) => ['Thường xuyên', 'Luôn luôn'].includes(r.q5_during_study));
  const bed = cnt((r) => (r.q4_time_slots || []).some((x) => ['Ngay trước khi ngủ', 'Sau khi đã nằm trên giường'].includes(x)));
  const heavyWd = cnt((r) => ['2–3 giờ', '3–4 giờ', 'Trên 4 giờ'].includes(r.q2_weekday_hours));
  const heavyWe = cnt((r) => ['2–3 giờ', '3–4 giờ', 'Trên 4 giờ'].includes(r.q3_weekend_hours));
  const sc = (c) => mean(rows.map((r) => r._s[c]));
  const rs = rows.filter((r) => r.reading_score != null);
  const tiles = [
    ['Số phiếu phân tích', n], ['Xem ≥ 2 giờ/ngày (ngày đi học)', fmtPct(pct(heavyWd, n))], ['Xem ≥ 2 giờ/ngày (cuối tuần)', fmtPct(pct(heavyWe, n))],
    ['Xem khi đang học (thường xuyên/luôn luôn)', fmtPct(pct(often, n))], ['Xem trước khi ngủ hoặc trên giường', fmtPct(pct(bed, n))],
    ['Điểm đọc hiểu TB (/4)', fmt(mean(rs.map((r) => r.reading_score)))],
  ].map(([k, v]) => `<div class="tile"><b>${v}</b><span>${k}</span></div>`).join('');
  const wd = barCfg(OPT_DURATION, ['q2_weekday_hours', 'q3_weekend_hours'].map((f, i) => ({
    label: i ? 'Cuối tuần/nghỉ' : 'Ngày đi học',
    data: OPT_DURATION.map((o) => Math.round(pct(rows.filter((r) => r[f] === o).length, n) * 10) / 10),
  })), { axis: '% số phiếu' });
  const comp = barCfg(['Tập trung học (TT)', 'Lướt vô thức (LV)', 'Giấc ngủ (GN)'],
    [{ label: 'Điểm trung bình (1–5)', data: ['TT', 'LV', 'GN'].map((c) => Math.round(sc(c) * 100) / 100) }], { max: 5 });
  const rq = barCfg(READING_QS.map((q) => q.no), [{ label: '% trả lời đúng', data: READING_QS.map((q, i) => Math.round(pct(rows.filter((r) => r[q.id] === 'ABCD'[q.correct]).length, rows.filter((r) => r[q.id]).length) * 10) / 10) }], { max: 100 });
  return `<h3 class="sec">Tổng quan hiện trạng</h3><div class="tiles">${tiles}</div>
    <div class="grid2">${card('Thời gian xem video ngắn: ngày đi học so với cuối tuần', chartBox(wd, 280))}
    ${card('Điểm trung bình các thang đo (câu đảo chiều đã quy đổi 6 − điểm)', table(['Thang đo', 'TB', 'Trung vị', 'SD'], ['TT', 'LV', 'GN'].map((c) => [c, fmt(sc(c)), fmt(median(rows.map((r) => r._s[c]))), fmt(sd(rows.map((r) => r._s[c])))])) + chartBox(comp, 200))}</div>
    ${card('Tỷ lệ trả lời đúng từng câu đọc hiểu', chartBox(rq, 220))}`;
}

function gradeCompare(rows) {
  const g = GRADES.map((n) => rows.filter((r) => r.grade === n));
  const metrics = [
    ['Tổng phút xem/ngày (Câu 8)', (r) => r.q9_total_minutes_per_day, 1],
    ['Điểm đọc hiểu (/4)', (r) => r.reading_score, 2],
    ['Tập trung học (TT)', (r) => r._s.TT, 2],
    ['Lướt vô thức (LV)', (r) => r._s.LV, 2],
    ['Giấc ngủ, sức khỏe (GN)', (r) => r._s.GN, 2],
    ['Thời gian đọc (giây)', (r) => r.reading_duration_sec, 0],
  ];
  const t = table(['Chỉ số (trung bình)', ...GRADES.map((n, i) => `${n} (n=${g[i].length})`), 'F', 'p (ANOVA)'],
    metrics.map(([name, f, d]) => { const a = anova(g.map((arr) => arr.map(f))); return [esc(name), ...g.map((arr) => fmt(mean(arr.map(f)), d)), a ? fmt(a.F, 2) : '–', a ? fmtP(a.p) + (a.p < 0.05 ? ' *' : '') : '–']; }));
  const share = (f) => g.map((arr) => fmtPct(pct(arr.filter(f).length, arr.length)));
  const t2 = table(['Tỷ lệ theo khối', ...GRADES],
    [['Xem ≥ 2 giờ/ngày (ngày đi học)', ...share((r) => ['2–3 giờ', '3–4 giờ', 'Trên 4 giờ'].includes(r.q2_weekday_hours))],
      ['Xem khi đang học (thường xuyên/luôn luôn)', ...share((r) => ['Thường xuyên', 'Luôn luôn'].includes(r.q5_during_study))],
      ['Xem trước khi ngủ hoặc trên giường', ...share((r) => (r.q4_time_slots || []).some((x) => ['Ngay trước khi ngủ', 'Sau khi đã nằm trên giường'].includes(x)))]]);
  const sc = metrics.slice(1, 5);
  const ch = chartBox(barCfg(sc.map((m) => m[0]), GRADES.map((n, i) => ({ label: n, data: sc.map(([, f]) => Math.round((mean(g[i].map(f)) || 0) * 100) / 100) })), { max: 5 }), 280);
  return `<h3 class="sec">So sánh theo khối lớp</h3>${card('Khác biệt giữa lớp 10, 11, 12', t + t2 + ch + '<p class="hint">Dấu * là khác biệt có ý nghĩa thống kê (p &lt; 0,05) theo kiểm định ANOVA một yếu tố. Khối có n nhỏ (&lt; 10) chỉ nên xem tham khảo. Biểu đồ dùng thang 0–5 (điểm đọc hiểu là /4).</p>')}`;
}

function groupOf(m) { return m < 60 ? 0 : m <= 180 ? 1 : 2; }
const GROUPS = ['< 1 giờ/ngày', '1–3 giờ/ngày', '> 3 giờ/ngày'];
function groupCompare(rows) {
  const g = [[], [], []];
  rows.forEach((r) => { if (Number.isFinite(r.q9_total_minutes_per_day)) g[groupOf(r.q9_total_minutes_per_day)].push(r); });
  const m = (arr, f) => mean(arr.map(f));
  const metrics = [
    ['Điểm đọc hiểu (/4)', (r) => r.reading_score],
    ['Lướt vô thức (LV)', (r) => r._s.LV], ['Tập trung học (TT)', (r) => r._s.TT],
  ];
  const t = table(['Nhóm (theo tổng thời gian Câu 8)', 'n', ...metrics.map((x) => x[0])],
    g.map((arr, i) => [GROUPS[i], arr.length, ...metrics.map(([, f]) => fmt(m(arr, f)))]));
  const ch = chartBox(barCfg(GROUPS, metrics.map(([label, f]) => ({ label, data: g.map((arr) => Math.round((m(arr, f) || 0) * 100) / 100) })), { max: 5 }), 280);
  return `<h3 class="sec">So sánh theo nhóm thời lượng xem video ngắn</h3>
    ${card('Điểm trung bình theo nhóm', t + ch + '<p class="hint">Thời lượng lấy từ tổng phút/ngày ở Câu 8 (tự khai). Mọi chỉ số quy về thang 0–5 để cùng một trục. Nhóm nhỏ (n &lt; 10) chỉ nên xem tham khảo.</p>')}`;
}

function correlations(rows) {
  const x = rows.map((r) => r.q9_total_minutes_per_day);
  const pairs = [
    ['Điểm đọc hiểu (/4)', rows.map((r) => r.reading_score)],
    ['Lướt vô thức (LV)', rows.map((r) => r._s.LV)], ['Tập trung học (TT)', rows.map((r) => r._s.TT)], ['Giấc ngủ (GN)', rows.map((r) => r._s.GN)],
  ];
  const body = pairs.map(([name, y]) => { const c = pearson(x, y); return [esc(name), c.n, c.r == null ? '–' : fmt(c.r, 3), c.p == null ? '–' : c.p < 0.001 ? '< 0,001' : fmt(c.p, 3), c.r == null ? '–' : `${strength(c.r)}, ${direction(c.r)}${c.p < 0.05 ? ', có ý nghĩa (p &lt; 0,05)' : ', chưa có ý nghĩa'}`]; });
  const sc = chartBox({
    type: 'scatter',
    data: { datasets: [{ label: 'Mỗi chấm là một phiếu', data: rows.filter((r) => Number.isFinite(r.q9_total_minutes_per_day) && r.reading_score != null).map((r) => ({ x: r.q9_total_minutes_per_day, y: r.reading_score + (Math.random() - 0.5) * 0.3 })), backgroundColor: COLORS[0] + 'aa' }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: 'Tổng phút xem mỗi ngày (Câu 8)' } }, y: { min: -0.5, max: 4.5, title: { display: true, text: 'Điểm đọc hiểu (nhiễu nhẹ để các chấm không chồng nhau)' } } } },
  }, 280);
  return `<h3 class="sec">Tương quan Pearson</h3>${card('Thời lượng xem video (Câu 8) với từng chỉ số', table(['Chỉ số', 'n', 'r', 'p', 'Nhận xét'], body) + sc + '<p class="hint">Chỉ đo mối liên hệ, chưa chứng minh nguyên nhân. Khi viết báo cáo hãy nêu rõ mẫu tự báo cáo và chỉ một trường.</p>')}`;
}

function proofSection(rows, ctx) {
  const withActual = rows.filter((r) => Number.isFinite(r.proof_actual_minutes_per_day) && Number.isFinite(r.q9_total_minutes_per_day));
  let cmp = '<p class="hint">Chưa có phiếu nào được nhập số liệu thực tế từ ảnh. Nhập ở bảng bên dưới.</p>';
  if (withActual.length) {
    const d = withActual.map((r) => r.q9_total_minutes_per_day - r.proof_actual_minutes_per_day);
    const c = pearson(withActual.map((r) => r.q9_total_minutes_per_day), withActual.map((r) => r.proof_actual_minutes_per_day));
    const maxV = Math.max(...withActual.map((r) => Math.max(r.q9_total_minutes_per_day, r.proof_actual_minutes_per_day)), 60);
    cmp = table(['Chỉ số', 'Giá trị'], [
      ['Số phiếu đối chiếu', withActual.length], ['Tự khai trung bình (phút/ngày)', fmt(mean(withActual.map((r) => r.q9_total_minutes_per_day)), 1)],
      ['Thực tế từ ảnh trung bình (phút/ngày)', fmt(mean(withActual.map((r) => r.proof_actual_minutes_per_day)), 1)],
      ['Chênh lệch TB (tự khai − thực tế)', fmt(mean(d), 1)], ['Sai số tuyệt đối TB', fmt(mean(d.map(Math.abs)), 1)],
      ['Tỷ lệ khai thấp hơn thực tế', fmtPct(pct(d.filter((x) => x < 0).length, d.length))], ['Tương quan r (tự khai, thực tế)', c.r == null ? '–' : fmt(c.r, 3)],
    ]) + chartBox({
      type: 'scatter',
      data: { datasets: [
        { label: 'Phiếu', data: withActual.map((r) => ({ x: r.proof_actual_minutes_per_day, y: r.q9_total_minutes_per_day })), backgroundColor: COLORS[0] + 'cc' },
        { label: 'Đường khai đúng (y = x)', type: 'line', data: [{ x: 0, y: 0 }, { x: maxV, y: maxV }], borderColor: COLORS[1], borderDash: [6, 4], pointRadius: 0 },
      ] },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: 'Thực tế từ ảnh (phút/ngày)' }, min: 0 }, y: { title: { display: true, text: 'Tự khai Câu 8 (phút/ngày)' }, min: 0 } } },
    }, 300);
  }
  const ups = rows.filter((r) => r.q10_proof_status === 'Tôi đã tải ảnh');
  const noUp = rows.filter((r) => r.q10_proof_status !== 'Tôi đã tải ảnh' && r.q10_proof_status);
  const reasons = ['Không có tính năng này', 'Đã tắt', 'Quên thiết bị', 'Khác'].map((x) => noUp.filter((r) => r.q10_no_upload_reason === x).length);
  const status = card(`<span class="qno">Câu 9</span> Tỷ lệ tải ảnh và lý do không tải <small>n = ${ups.length + noUp.length}</small>`,
    `<div class="split">${table(['Nội dung', 'n', '%'], [['Đã tải ảnh', ups.length, fmtPct(pct(ups.length, ups.length + noUp.length))], ['Không tải ảnh', noUp.length, fmtPct(pct(noUp.length, ups.length + noUp.length))], ...['Không có tính năng này', 'Đã tắt', 'Quên thiết bị', 'Khác'].map((l, i) => ['&nbsp;&nbsp;Lý do: ' + l, reasons[i], fmtPct(pct(reasons[i], noUp.length))])])}
    ${chartBox({ type: 'doughnut', data: { labels: ['Đã tải ảnh', 'Không tải ảnh'], datasets: [{ data: [ups.length, noUp.length], backgroundColor: [COLORS[0], COLORS[1]] }] }, options: { responsive: true, maintainAspectRatio: false } }, 220)}</div>`);
  const manage = rows.filter((r) => (r.q10_proof_urls || []).length && !r.proof_deleted);
  const list = manage.length ? `<div class="table-wrap"><table class="data proofs"><thead><tr><th>Phiếu</th><th class="num">Tự khai (phút/ngày)</th><th>Xem ảnh</th><th>Số liệu thực tế từ ảnh</th><th></th></tr></thead><tbody>${manage.map((r) => `<tr>
      <td>${esc(String(r.id).slice(0, 8))}<br><small>${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</small></td>
      <td class="num">${fmt(r.q9_total_minutes_per_day, 1)}</td>
      <td><button class="btn sm" data-a="view-proof" data-id="${esc(r.id)}">Xem ${r.q10_proof_urls.length} ảnh</button><div class="proof-thumbs" id="pt-${esc(r.id)}"></div></td>
      <td><div class="actual" id="ac-${esc(r.id)}"><input type="number" min="0" max="168" placeholder="giờ" aria-label="giờ"> giờ <input type="number" min="0" max="59" placeholder="phút" aria-label="phút"> phút
        <select aria-label="kiểu số liệu"><option value="day">trung bình ngày</option><option value="week">tổng cả tuần</option></select></div>
        ${Number.isFinite(r.proof_actual_minutes_per_day) ? `<small>Đã lưu: ${fmt(r.proof_actual_minutes_per_day, 1)} phút/ngày</small>` : ''}</td>
      <td><button class="btn sm primary" data-a="save-actual" data-id="${esc(r.id)}">Lưu</button> <button class="btn sm danger" data-a="delete-proof" data-id="${esc(r.id)}">Xóa ảnh</button></td></tr>`).join('')}</tbody></table></div>
    <p class="hint">Nhập tổng thời gian của đúng các ứng dụng học sinh đã khai (TikTok, YouTube, Facebook, Instagram và ứng dụng khác) theo ảnh. Sau khi nhập xong hãy bấm "Xóa ảnh" để giữ lời cam kết với học sinh.</p>`
    : '<p class="hint">Không có phiếu nào còn ảnh cần xử lý.</p>';
  return `<h3 class="sec">Đối chiếu tự khai và Screen Time</h3>${card('Chênh lệch giữa số liệu tự khai (Câu 8) và ảnh (Câu 9)', cmp)}${status}${card('Nhập số liệu từ ảnh và xóa ảnh', list)}`;
}

function part1(rows) {
  const out = PART0.map((q) => catCard({ ...q, no: 'Thông tin' }, rows));
  out.push('<h3 class="sec">Phần 1. Thói quen sử dụng điện thoại và video ngắn</h3>');
  PART1.filter((q) => ['single', 'multi'].includes(q.type)).forEach((q) => out.push(catCard(q, rows)));
  // Câu 8
  const apps = APPS.map((name, i) => rows.map((r) => (r.q9_app_durations_json || [])[i]?.minutes_per_day));
  const totals = rows.map((r) => r.q9_total_minutes_per_day);
  const body = APPS.map((name, i) => [esc(name), nums(apps[i]).length, fmt(mean(apps[i]), 1), fmt(median(apps[i]), 1), fmtPct(pct(nums(apps[i]).filter((x) => x > 0).length, nums(apps[i]).length))]);
  body.push(['<b>Tổng mỗi ngày</b>', nums(totals).length, fmt(mean(totals), 1), fmt(median(totals), 1), '–']);
  const other = {};
  rows.forEach((r) => { const o = (r.q9_app_durations_json || [])[4]; if (o && o.minutes_per_day > 0 && o.app) { const k = o.app.trim().toLowerCase(); other[k] = (other[k] || 0) + 1; } });
  const otherList = Object.entries(other).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${esc(k)} (${v})`).join(', ');
  const ch = chartBox(barCfg(APPS.map((a) => a.replace(/ \(.*\)/, '')), [{ label: 'Trung bình (phút/ngày)', data: apps.map((a) => Math.round((mean(a) || 0) * 10) / 10) }], { axis: 'phút/ngày' }), 240);
  const bins = [[0, 30, '< 30'], [30, 60, '30–60'], [60, 120, '60–120'], [120, 180, '120–180'], [180, 240, '180–240'], [240, 1e9, '> 240']];
  out.push(card('<span class="qno">Câu 8</span> Thời gian dùng từng ứng dụng (phút/ngày, đã quy đổi nếu học sinh nhập tổng tuần)',
    `<div class="split">${table(['Ứng dụng', 'n', 'TB', 'Trung vị', '% có dùng'], body)}${ch}</div>${otherList ? `<p class="hint">Ứng dụng khác học sinh tự ghi: ${otherList}</p>` : ''}`));
  out.push(numericCard('Câu 8: phân bố tổng phút xem mỗi ngày', totals, bins, ' phút'));
  return out.join('');
}

function part2(rows) {
  const out = ['<h3 class="sec">Phần 2. Tự đánh giá (thang 1–5)</h3>'];
  for (const g of SCALES) {
    const items = g.items.map((it) => {
      const v = rows.map((r) => r[it.id]);
      const adj = REVERSE.has(it.id) ? v.map((x) => (x == null ? null : 6 - x)) : v;
      return { it, v: nums(v), adj, label: it.id.toUpperCase() + (REVERSE.has(it.id) ? ' (đảo)' : '') };
    });
    const comp = rows.map((r) => r._s[g.code]);
    const body = items.map((x) => [`<b>${x.label}</b> ${esc(x.it.text)}`, x.v.length, fmt(mean(x.v)), fmt(median(x.v)), fmt(sd(x.v)), fmtPct(pct(x.v.filter((y) => y >= 4).length, x.v.length))]);
    body.push([`<b>Điểm tổng ${g.code}</b> (sau quy đổi câu đảo)`, nums(comp).length, fmt(mean(comp)), fmt(median(comp)), fmt(sd(comp)), '–']);
    const dist = chartBox({
      type: 'bar',
      data: { labels: items.map((x) => x.it.id.toUpperCase()), datasets: [1, 2, 3, 4, 5].map((k, i) => ({ label: String(k), data: items.map((x) => Math.round(pct(x.v.filter((y) => y === k).length, x.v.length) * 10) / 10), backgroundColor: ['#b91c1c', '#ea580c', '#a3a3a3', '#65a30d', '#0f766e'][i] })) },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, max: 100, title: { display: true, text: '% số phiếu theo mức 1–5 (dữ liệu gốc, chưa đảo)' } } } },
    }, 260);
    out.push(card(esc(g.title) + ` <small>(${g.code})</small>`, table(['Câu', 'n', 'TB', 'Trung vị', 'SD', '% chọn 4–5'], body) + dist));
  }
  return out.join('');
}

function part3(rows) {
  const out = ['<h3 class="sec">Phần 3. Bài đọc hiểu</h3>'];
  const secs = rows.map((r) => r.reading_duration_sec);
  const speed = rows.map((r) => (r.reading_duration_sec > 0 ? READING_WORDS / (r.reading_duration_sec / 60) : null));
  out.push(numericCard('Thời gian đọc đoạn văn (giây)', secs, [[0, 60, '< 60'], [60, 120, '60–120'], [120, 180, '120–180'], [180, 240, '180–240'], [240, 360, '240–360'], [360, 1e9, '> 360']], ' giây'));
  out.push(numericCard(`Tốc độ đọc (chữ/phút, đoạn văn ${READING_WORDS} chữ)`, speed, [[0, 100, '< 100'], [100, 200, '100–200'], [200, 300, '200–300'], [300, 400, '300–400'], [400, 1e9, '> 400']], ' chữ/phút'));
  // 3B
  const L = 'ABCD';
  const rowsQ = READING_QS.map((q) => {
    const ans = rows.map((r) => r[q.id]).filter(Boolean);
    return [`<b>${esc(q.no)}</b> ${esc(q.text)}`, ans.length, fmtPct(pct(ans.filter((a) => a === L[q.correct]).length, ans.length)), ...L.split('').map((l) => fmtPct(pct(ans.filter((a) => a === l).length, ans.length)) + (l === L[q.correct] ? ' ✔' : ''))];
  });
  const sc = [0, 1, 2, 3, 4].map((k) => rows.filter((r) => r.reading_score === k).length);
  out.push(card('Câu hỏi đọc hiểu 3B: tỷ lệ đúng và phân bố đáp án', table(['Câu', 'n', '% đúng', 'A', 'B', 'C', 'D'], rowsQ)
    + `<div class="split">${table(['Điểm đọc hiểu', 'n', '%'], sc.map((c, k) => [k + '/4', c, fmtPct(pct(c, rows.length))]))}${chartBox(barCfg(['0', '1', '2', '3', '4'], [{ label: 'Số phiếu', data: sc }]), 200)}</div>`));
  DG.forEach((q) => {
    if (q.type === 'single') out.push(catCard(q, rows));
    else {
      const v = nums(rows.map((r) => r[q.id]));
      const counts = [1, 2, 3, 4, 5].map((k) => v.filter((x) => x === k).length);
      out.push(card(`<span class="qno">${q.no}</span> ${esc(q.text)} <small>n = ${v.length}</small>`, `<div class="split">${table(['Mức', 'n', '%'], counts.map((c, i) => [String(i + 1), c, fmtPct(pct(c, v.length))]).concat([['Trung bình', fmt(mean(v)), ''], ['Trung vị', fmt(median(v)), '']]))}${chartBox(barCfg(['1', '2', '3', '4', '5'], [{ label: 'Số phiếu', data: counts }]), 200)}</div>`));
    }
  });
  const tab = rows.map((r) => r.tab_switch_count), tab4 = rows.map((r) => r.tab_switch_count_part4), bl = rows.map((r) => r.blur_count), bl4 = rows.map((r) => r.blur_count_part4);
  const pos = (a) => fmtPct(pct(nums(a).filter((x) => x > 0).length, nums(a).length));
  out.push(card('Số lần chuyển tab / mất focus', table(['Chỉ số', 'Cả bài', 'Riêng bài đọc'], [
    ['Chuyển tab: trung bình', fmt(mean(tab)), fmt(mean(tab4))], ['Chuyển tab: trung vị', fmt(median(tab)), fmt(median(tab4))], ['Tỷ lệ có ít nhất 1 lần chuyển tab', pos(tab), pos(tab4)],
    ['Mất focus cửa sổ: trung bình', fmt(mean(bl)), fmt(mean(bl4))], ['Tỷ lệ có ít nhất 1 lần mất focus', pos(bl), pos(bl4)],
    ['Thời gian làm form trước bài đọc (giây): TB', fmt(mean(rows.map((r) => r.pre_reading_duration_sec)), 0), '–'], ['Tổng thời gian làm form (giây): TB', fmt(mean(rows.map((r) => r.total_form_duration_sec)), 0), '–'],
  ])));
  return out.join('');
}

// Các câu đã bỏ khỏi form: chỉ hiện khi còn phiếu cũ có trả lời, để dữ liệu cũ không bị mất khỏi thống kê.
function legacy(rows) {
  const qs = [LEGACY_Q6, ...LEGACY_ENV, LEGACY_DG2, ...LEGACY_PART3.filter((q) => q.type !== 'text')];
  const open = LEGACY_PART3.find((q) => q.type === 'text');
  const txt = rows.filter((r) => r[open.id] && String(r[open.id]).trim());
  const has = (q) => rows.some((r) => r[q.id] != null);
  const used = qs.filter(has);
  const lk = LEGACY_LIKERT.filter(has);
  if (!used.length && !lk.length && !txt.length) return '';
  const nOld = rows.filter((r) => [...qs, ...LEGACY_LIKERT, open].some((q) => r[q.id] != null)).length;
  const likertCard = lk.length ? card('Các câu thang 1–5 đã bỏ (giá trị gốc, chưa đảo chiều)', table(['Câu', 'n', 'TB', 'Trung vị', 'SD', '% chọn 4–5'], lk.map((q) => {
    const v = nums(rows.map((r) => r[q.id]));
    return [esc(q.text), v.length, fmt(mean(v)), fmt(median(v)), fmt(sd(v)), fmtPct(pct(v.filter((y) => y >= 4).length, v.length))];
  }))) : '';
  return `<h3 class="sec">Câu hỏi đã bỏ khỏi form (chỉ gồm phiếu cũ)</h3>
    <p class="hint">Các câu dưới đây không còn trong form. Số liệu lấy từ ${nOld} phiếu đã gửi trước khi bỏ, nên n nhỏ hơn tổng số phiếu.
    Gồm: Câu 6 cũ (số lần mở ứng dụng mỗi ngày), M1–M8 (phần 4A cũ về môi trường làm bài đọc), DG1–DG3 (tự đánh giá sau bài đọc), GN4, thang CX và toàn bộ Phần 3 cũ (N1–N5: nhận thức và mong muốn).</p>${used.map((q) => catCard(q, rows)).join('')}${likertCard}${txt.length ? card(`<span class="qno">${esc(open.no)}</span> Ý kiến mở <small>${txt.length} câu trả lời</small>`, `<div class="table-wrap open"><table class="data"><thead><tr><th>Ngày</th><th>Nội dung</th></tr></thead><tbody>${txt.map((r) => `<tr><td>${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</td><td>${esc(r[open.id])}</td></tr>`).join('')}</tbody></table></div>`) : ''}`;
}

// ------------------------------------------------------------ Ảnh, lưu số liệu, xóa ảnh
async function viewProof(ctx, all, id, btn) {
  const r = all.find((x) => String(x.id) === id);
  const box = document.getElementById('pt-' + id);
  if (ctx.demo) { box.textContent = 'Chế độ xem thử: không có ảnh thật.'; return; }
  btn.disabled = true;
  const { data, error } = await ctx.supabase.storage.from(ctx.bucket).createSignedUrls(r.q10_proof_urls, 600);
  btn.disabled = false;
  if (error) { box.textContent = 'Lỗi: ' + error.message; return; }
  box.innerHTML = data.map((d, i) => d.signedUrl ? `<a href="${esc(d.signedUrl)}" target="_blank" rel="noopener"><img src="${esc(d.signedUrl)}" alt="Ảnh ${i + 1}"></a>` : '').join('');
}
async function saveActual(ctx, all, id, el, redraw) {
  const box = el.querySelector('#ac-' + CSS.escape(id));
  const [h, m] = box.querySelectorAll('input');
  const mode = box.querySelector('select').value;
  const total = (+h.value || 0) * 60 + (+m.value || 0);
  if (!h.value && !m.value) { alert('Hãy nhập giờ và/hoặc phút.'); return; }
  const perDay = Math.round((mode === 'week' ? total / 7 : total) * 10) / 10;
  const r = all.find((x) => String(x.id) === id);
  if (!ctx.demo) {
    const { error } = await ctx.supabase.from('survey_responses').update({ proof_actual_minutes_per_day: perDay }).eq('id', id);
    if (error) { alert('Không lưu được: ' + error.message); return; }
  }
  r.proof_actual_minutes_per_day = perDay;
  redraw();
}
async function deleteProof(ctx, all, id, redraw) {
  const r = all.find((x) => String(x.id) === id);
  if (!confirm('Xóa vĩnh viễn ảnh của phiếu này? Không thể hoàn tác.')) return;
  if (!ctx.demo) {
    const { error: e1 } = await ctx.supabase.storage.from(ctx.bucket).remove(r.q10_proof_urls);
    if (e1) { alert('Không xóa được ảnh: ' + e1.message); return; }
    const { error: e2 } = await ctx.supabase.from('survey_responses').update({ proof_deleted: true, q10_proof_urls: null }).eq('id', id);
    if (e2) { alert('Đã xóa ảnh nhưng chưa cập nhật phiếu: ' + e2.message); return; }
  }
  r.proof_deleted = true; r.q10_proof_urls = null;
  redraw();
}

// ------------------------------------------------------------ Xuất CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt)
function exportCsv(all) {
  if (!all.length) { alert('Chưa có dữ liệu.'); return; }
  const base = [...new Set(all.flatMap((r) => Object.keys(r).filter((k) => k !== '_s')))];
  const extra = ['grade_num', 'is_excluded', 'score_TT', 'score_LV', 'score_GN', 'reading_words_per_min', 'q9_min_tiktok', 'q9_min_youtube', 'q9_min_facebook', 'q9_min_instagram', 'q9_min_other', 'q9_other_app_name'];
  const cell = (v) => {
    if (v == null) return '';
    const s = Array.isArray(v) ? (v.some((x) => x && typeof x === 'object') ? JSON.stringify(v) : v.join('; ')) : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [[...base, ...extra].join(',')];
  all.forEach((r) => {
    const ex = [({ 'Lớp 10': 10, 'Lớp 11': 11, 'Lớp 12': 12 })[r.grade] ?? '', isNoisy(r), ...['TT', 'LV', 'GN'].map((c) => (r._s[c] == null ? '' : r._s[c].toFixed(3))), r.reading_duration_sec > 0 ? (READING_WORDS / (r.reading_duration_sec / 60)).toFixed(1) : '',
      ...[0, 1, 2, 3, 4].map((i) => (r.q9_app_durations_json || [])[i]?.minutes_per_day ?? ''), (r.q9_app_durations_json || [])[4]?.app && (r.q9_app_durations_json[4].minutes_per_day > 0) ? r.q9_app_durations_json[4].app : ''];
    lines.push([...base.map((k) => cell(r[k])), ...ex.map(cell)].join(','));
  });
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `khao-sat-video-ngan_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
