'use strict';
// Starry 社区版轻量钩子总线（CM.Hooks）：
// 集中承接社区独立模块（线路命名、噪声、城市发展、柏林分治、铁路经营权等）的生命周期回调，
// 降低对上游核心引擎文件的侵入，方便后续升级上游新版时一键核对与移植。
(function (CM) {
  const listeners = new Map();
  const H = CM.Hooks = {};

  H.on = function (name, fn, id) {
    if (!listeners.has(name)) listeners.set(name, []);
    const arr = listeners.get(name);
    if (id && arr.some(function (x) { return x.id === id; })) return;
    arr.push({ id: id || ('hook_' + arr.length), fn: fn });
  };

  H.run = function (name, ctx) {
    const arr = listeners.get(name);
    if (!arr || !arr.length) return [];
    const out = [];
    for (const item of arr) {
      try {
        const r = item.fn(ctx);
        if (r !== undefined) out.push(r);
      } catch (e) {
        console.error('[CM.Hooks:' + name + ':' + item.id + ']', e);
      }
    }
    return out;
  };

  H.reduce = function (name, init, ctx) {
    const arr = listeners.get(name);
    if (!arr || !arr.length) return init;
    let val = init;
    for (const item of arr) {
      try { val = item.fn(val, ctx); }
      catch (e) { console.error('[CM.Hooks:' + name + ':' + item.id + ']', e); }
    }
    return val;
  };

  H.list = function () {
    const out = {};
    listeners.forEach(function (arr, k) { out[k] = arr.map(function (x) { return x.id; }); });
    return out;
  };
})(window.CM);
