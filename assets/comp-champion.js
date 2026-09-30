/* comp-champion.js — 冠军策略页渲染（数据：window.CHAMPION） */
(function () {
  'use strict';
  var C = window.CHAMPION || {};
  function el(id) { return document.getElementById(id); }
  function set(id, html) { var e = el(id); if (e) e.innerHTML = html; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pct(x, d) { var n = Number(x); return isNaN(n) ? '—' : n.toFixed(d == null ? 2 : d) + '%'; }
  function num(x, d) { var n = Number(x); return isNaN(n) ? '—' : n.toFixed(d == null ? 2 : d); }
  function badge(action, buy) {
    var cls = buy ? 'buy' : (/持有/.test(action) ? 'hold' : 'empty');
    return '<span class="badge ' + cls + '">' + esc(action || '—') + '</span>';
  }

  set('chDate', C.generated ? '数据日 ' + esc(C.generated) : '');
  if (!C.available) {
    var w = el('chWarn');
    if (w) { w.style.display = 'block'; w.textContent = C.reason || '冠军数据未生成'; }
    set('chName', '—');
    set('chCagr', '—'); set('chSharpe', '—'); set('chDd', '—'); set('chTarget', '—');
    ['chTargetCard','chLegsH','chLegsWrap','chDailyH','chDailyWrap'].forEach(function (id) {
      var e = el(id); if (e) e.style.display = 'none';
    });
    return;
  }
  set('chName', esc(C.champion || '—'));
  set('chCagr', pct(C.cagr, 1));
  set('chSharpe', num(C.sharpe, 3));
  var dd = Number(C.maxdd);
  var ddEl = el('chDd');
  if (ddEl) {
    ddEl.textContent = pct(dd, 2);
    ddEl.className = 'v' + (dd < 0 ? ' down' : '');
  }
  set('chTarget', pct(C.target, 1));
  set('chMeta', '样本 ' + (C.months || '—') + ' 个月 / ' + (C.n_folds || '—') +
    ' 折 · DSR ' + num(C.dsr, 3) + ' · 数据日 ' + esc(C.generated || '—'));

  var rows = '';
  (C.legs || []).forEach(function (x) {
    rows += '<tr>' +
      '<td class="leg">' + esc(x.name) + '<div class="rule">' + esc(x.rule || '') + '</div></td>' +
      '<td>' + esc(x.instrument || '—') + '</td>' +
      '<td>' + esc(x.signal || '—') + '</td>' +
      '<td class="num">' + num(x.position, 2) + '</td>' +
      '<td class="num">' + pct(x.weight, 1) + '</td>' +
      '<td class="num">' + pct(x.target, 1) + '</td>' +
      '<td>' + badge(x.action, x.buy_point) + '</td></tr>';
  });
  set('chRows', rows || '<tr><td colspan="7" class="rule">无数据</td></tr>');

  var buy = (C.legs || []).filter(function (x) { return x.buy_point; });
  set('chBuy', buy.length ? buy.map(function (x) { return x.name + '：' + x.action; }).join('　｜　')
    : '今天没有触发买入点；按规则空仓/持有。');

  /* 历史：长表按日期聚合 */
  var hist = C.history || [];
  var byDate = {};
  hist.forEach(function (r) {
    var d = r.date || '';
    if (!d) return;
    byDate[d] = byDate[d] || { date: d, legs: {} };
    byDate[d].legs[r.leg] = r;
  });
  var dates = Object.keys(byDate).sort().slice(-20).reverse();
  var h = '';
  dates.forEach(function (d) {
    var x = byDate[d], t = 0;
    ['R1', 'R2', 'CAL', 'GOLD'].forEach(function (k) { t += Number((x.legs[k] || {}).target || 0); });
    h += '<tr><td>' + esc(d) + '</td>';
    ['R1', 'R2', 'CAL', 'GOLD'].forEach(function (k) {
      var r = x.legs[k] || {};
      h += '<td>' + num(r.position, 2) + ' <span class="rule">' + pct(r.target, 1) + '</span></td>';
    });
    h += '<td class="num">' + pct(t, 1) + '</td></tr>';
  });
  set('chHist', h || '<tr><td colspan="6" class="rule">还没有历史记录；每天跑一次导出就会累积。</td></tr>');
})();
