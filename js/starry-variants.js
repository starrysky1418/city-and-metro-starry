'use strict';
// Starry 社区版同城多年代剧本：复用 v3.4 高精度底图（通过 geoKey 共享按需加载），补齐经典版 28 项完整剧本。
(function (CM) {
  const list = CM.MAP_LIST || [];
  function cloneVariant(baseId, newId, year, scenario, sub, descSuffix) {
    const base = list.find(function (m) { return m.id === baseId; });
    if (!base || list.some(function (m) { return m.id === newId; })) return;
    const geo = Object.assign({}, base.geo, { geoKey: base.geo.geoKey || baseId });
    CM.GEOS[newId] = geo;
    const cfg = Object.assign({}, base.cfg, { START: Object.assign({}, base.cfg.START, { y: year, m: 1, d: 1 }) });
    const facts = (base.facts || []).map(function (row) { return row[0] === '起始' ? ['起始', year + ' 年'] : row; });
    list.push(Object.assign({}, base, {
      id: newId,
      scenario: scenario,
      title: base.name + ' · ' + year,
      sub: sub,
      desc: descSuffix ? base.desc + ' ' + descSuffix : base.desc,
      facts: facts,
      geo: geo,
      data: Object.assign({}, base.data),
      cfg: cfg,
    }));
  }
  cloneVariant('cd', 'cd2010', 2010, 'cd-2010', '社区年代剧本 · 2010 年起 · 人民币', '本剧本直接从 2010 年成都首线开通前夕起步。');
  cloneVariant('sg', 'sg1985', 1985, 'sg-1985', '社区年代剧本 · 1985 年起 · 新加坡元', '本剧本从 1985 年地铁首期建设阶段起步。');
  cloneVariant('ny', 'ny1990', 1990, 'ny-1990', '社区年代剧本 · 1990 年起 · 美元', '本剧本从 1990 年现代纽约都市圈起步。');
})(window.CM);
