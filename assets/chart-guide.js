/* chart-guide.js — 图表公共配置（严格取自《持仓可视化风格指南》第 1、5 节）
   ════════════════════════════════════════════════════════════════════════════
   · 颜色从 CSS token 读，深色模式自动跟着 prefers-color-scheme 走；
   · 折线：线宽 2、点 r=3、monotone；
   · 柱状：圆角 [4,4,0,0]；
   · 网格：只有横向虚线；X 轴刻度 11px 次要色、无刻度线；Y 轴隐藏；
   · 提示框：白面 + 1px 分割线 + 8px 圆角 + 12px 字。
   ⚠ 所有图表都用 `GUIDE_C()` 取色，不要在图里再写死十六进制。
   ════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function read() {
    /* ⚠ 校验器（check_page.js）的 stub DOM 没有 `getComputedStyle().getPropertyValue`，
       这里必须容错：取不到 token 就用指南里的浅色默认值，不能让整页渲染中断。 */
    var cs = null;
    try {
      if (typeof getComputedStyle === 'function' && document && document.documentElement) {
        cs = getComputedStyle(document.documentElement);
      }
    } catch (e) { cs = null; }
    function v(name, fallback) {
      try {
        if (cs && typeof cs.getPropertyValue === 'function') {
          var x = (cs.getPropertyValue(name) || '').trim();
          if (x) return x;
        }
      } catch (e) {}
      return fallback;
    }
    return {
      up: v('--up', '#d92d20'),
      down: v('--down', '#1e8e5a'),
      accent: v('--accent', '#b97a1e'),
      text: v('--text', '#16191d'),
      dim: v('--dim', '#5f6b7a'),
      border: v('--border', '#d8dde3'),
      surface: v('--surface', '#ffffff'),
      surfaceAlt: v('--surface-alt', '#f4f5f7'),
      pnl: '#4f8ff0',
      bar: v('--chart-bar', '#d8dde3'),
      barLast: v('--chart-bar-last', '#5f6b7a'),
      pie: ['#e8a33d', '#f0564f', '#4f8ff0', '#34b37a', '#9a6ff0', '#f07fb0', '#4fc3c7', '#8d9aab']
    };
  }

  window.GUIDE_C = read;

  /* 提示框：背景 surface、1px border、圆角 8px、12px 字 */
  window.GUIDE_TOOLTIP = function (C) {
    return {
      backgroundColor: C.surface,
      borderColor: C.border,
      borderWidth: 1,
      borderRadius: 8,
      padding: [6, 8],
      textStyle: { color: C.text, fontSize: 12, fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif' },
      extraCssText: 'box-shadow:none;'
    };
  };

  /* 横向虚线网格 + 隐藏的 Y 轴 + 无刻度线的 X 轴 */
  window.GUIDE_AXIS = function (C, dates) {
    return {
      grid: { left: 8, right: 12, top: 12, bottom: 22, containLabel: true },
      xAxis: {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: C.border } },
        axisTick: { show: false },
        axisLabel: {
          color: C.dim,
          fontSize: 11,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
          formatter: function (v) { return String(v == null ? '' : v).slice(5); }
        }
      },
      /* 指南第 5 节：Y 轴隐藏，但**横向虚线网格要留着**。
         ⚠ ECharts 的 `show:false` 会把 splitLine 一起藏掉 —— 要的是「轴不显示、网格显示」，
         所以分别关掉 axisLine / axisTick / axisLabel，保留 splitLine。 */
      yAxis: {
        type: 'value',
        show: true,
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: {
          show: true,
          lineStyle: { color: C.border, type: [3, 3] }   /* 只有横向虚线 */
        }
      }
    };
  };

  /* 金额：千分位 + 2 位小数 */
  window.GUIDE_MONEY = function (n) {
    return Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  window.GUIDE_SIGNED = function (n, digits) {
    var d = digits == null ? 2 : digits;
    var x = Number(n || 0);
    return (x > 0 ? '+' : '') + x.toLocaleString('zh-CN', {
      minimumFractionDigits: d, maximumFractionDigits: d
    });
  };

  /* 深色 / 浅色切换时重画：把 redraw 回调登记进来 */
  var listeners = [];
  window.GUIDE_ON_SCHEME = function (fn) { if (typeof fn === 'function') listeners.push(fn); };
  try {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var fire = function () { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); };
    if (mq.addEventListener) mq.addEventListener('change', fire);
    else if (mq.addListener) mq.addListener(fire);
  } catch (e) {}
})();
