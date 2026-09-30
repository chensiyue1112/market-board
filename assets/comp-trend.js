/* comp-trend.js — 趋势研判页（2026-11-14 v2）
   ════════════════════════════════════════════════════════════════════════
   这一版的页面**不列榜**：指数只留今日、主线只留研判过的 ≤3 个、
   影响因素 ≤2 条、长线位置已删除（每日页已有）。
   所有判断在 `pipeline/tools/export_trend.py` 里算完，这里只排版。
   ════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = window.TREND || {};

  function T(id) { return document.getElementById(id); }
  function set(id, html) { var el = T(id); if (el) el.innerHTML = html; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sign(v, d) {
    if (v == null || isNaN(v)) return '—';
    var n = Number(v);
    return (n > 0 ? '+' : '') + n.toFixed(d == null ? 2 : d) + '%';
  }
  function cls(v) { return v == null ? 'flat' : (v > 0 ? 'up' : (v < 0 ? 'down' : 'flat')); }

  /* ── 日期 ─────────────────────────────────────────────────────────── */
  set('tDate', esc(D.generated || ''));

  /* ── ① 定性（权重/成长分化 + 量能）────────────────────────────────── */
  (function verdict() {
    var v = (D.verdict || []).slice();
    var amt = D.amount_total_yi ? (D.amount_total_yi / 1e4).toFixed(2) + ' 万亿' : null;
    var line = '<div class="vline main">' + (v.length ? esc(v[0]) : '—') + '</div>';
    var sub = [];
    if (v.length > 1) sub.push(esc(v[1]));
    sub.push('两市成交 ' + (amt || '—'));
    line += '<div class="vline sub">' + sub.join('　｜　') + '</div>';
    set('tVerdict', line);
  })();

  /* ── ② 指数（今日 only）───────────────────────────────────────────── */
  (function indices() {
    var arr = D.indices || [];
    if (!arr.length) { set('tIdxRows', '<tr><td colspan="3" class="empty">无数据</td></tr>'); return; }
    set('tIdxRows', arr.map(function (x) {
      return '<tr><td class="l"><b>' + esc(x.name) + '</b>' +
        '<span class="grp">' + esc(x.group) + '</span></td>' +
        '<td class="num ' + cls(x.pct) + '"><b>' + sign(x.pct) + '</b></td>' +
        '<td class="num dim">' + (x.amount_share == null ? '—' : x.amount_share.toFixed(1) + '%') + '</td></tr>';
    }).join(''));
  })();

  /* ── ③ 板块归因 ───────────────────────────────────────────────────── */
  function boardLine(arr) {
    if (!arr || !arr.length) return '<span class="dim">—</span>';
    return arr.map(function (b) {
      return '<span class="bchip ' + (b.pct > 0 ? 'up' : 'down') + '">' + esc(b.name) +
        '<i>' + sign(b.pct) + '</i></span>';
    }).join('');
  }
  set('tUpB', boardLine(D.up_boards));
  set('tDnB', boardLine(D.dn_boards));

  /* ④ 短线主线 / ⑤ 隐性聚集 已于 2026-12-09 从长线版删除 */

  /* ── ⑥ 影响因素（≤2 条）───────────────────────────────────────────── */
  (function events() {
    var arr = D.events || [];
    if (!arr.length) {
      set('tEvent', '<div class="evnone">今天没有能解释走势的重大事件</div>');
      return;
    }
    set('tEvent', arr.map(function (e) {
      var tag = e.same_dir === true ? '<span class="evtag on">与今日走势同向</span>'
        : (e.same_dir === false ? '<span class="evtag off">方向上不构成解释</span>' : '');
      return '<div class="ev"><div class="evh"><span class="evk">' + esc(e.kind) + '</span>' +
        esc(e.title) + '</div>' +
        '<div class="evf"><span class="evt">' + esc(e.t) + '</span>' +
        '<span class="evs">' + esc(e.src || '') + '</span>' + tag + '</div></div>';
    }).join(''));
  })();

  /* ⑦ 股评原帖 已于 2026-12-09 从每日页删除；股吧页暂留供下一轮评估。 */
})();
