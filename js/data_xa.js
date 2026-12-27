'use strict';
// OpenStreetMap geography © contributors, ODbL 1.0. Scenario population, demand and finance are gameplay estimates.
(function (CM) {
  const geo = CM.GEOS.xa;
  const year = 2006;
  const { lon0, lat0, kx, ky } = geo.proj;
  const point = (lon, lat) => [(lon - lon0) * kx, (lat0 - lat) * ky];
  const box = ([w, s, e, n]) => [[w, n], [e, n], [e, s], [w, s]].map(([lon, lat]) => point(lon, lat));
  // Key interchange pins use actual station locations in the OSM snapshot.
  const interchangePins = {"咸阳西站":[24.913,82.005],"沣河森林公园":[57.909,88.012],"奥体中心":[155.992,64.497],"纺织城":[173.784,106.35],"机场T5":[69.521,28.559]};
  const sites = [
    ["钟楼",108.947,34.259,48,94,"cbd",2006,0.058],
    ["北大街",108.947,34.273,62,63],
    ["永宁门",108.947,34.248,58,52,"scenic",2006,0.023],
    ["小寨",108.945,34.222,62,83,"shop",2006,0.044],
    ["西安站",108.962,34.281,35,60,"rail",2006,[[2006,9],[2025,8]]],
    ["西安北站",108.938,34.377,39,67,"rail",2011,[[2011,5],[2025,17]]],
    ["行政中心",108.943,34.343,67,51],
    ["大明宫",108.967,34.3,40,37,"scenic",2010,0.026],
    ["大雁塔",108.965,34.219,35,43,"scenic",2006,0.033],
    ["曲江新区",109.013,34.191,66,46],
    ["高新区",108.879,34.2,54,94],
    ["三桥",108.833,34.29,61,38],
    ["沣河森林公园",108.759,34.298,28,21],
    ["咸阳西站",108.668,34.32,36,49,"rail",2021,[[2021,1.5],[2035,4]]],
    ["咸阳人民广场",108.708,34.33,70,67],
    ["咸阳湖",108.728,34.322,28,24,"scenic",2006,0.017],
    ["咸阳机场",108.756,34.439,11,59,"air",2006,[[2006,2],[2019,10],[2040,17]]],
    ["机场T5",108.775,34.451,4,30,"air",[2025,2],[[2025,4],[2040,8]]],
    ["韦曲南",108.954,34.145,71,36],
    ["纺织城",109.098,34.273,57,40],
    ["浐灞",109.041,34.328,38,40],
    ["奥体中心",109.052,34.371,17,28,"venue",2021,0.027],
    ["临潼",109.174,34.37,41,28],
    ["西安电子科技大学南校区",108.838,34.124,38,21,"uni",2006,0.026],
  ].map(([name, lon, lat, pop, jobs, kind, open, demand, close]) => {
    const [x, y] = interchangePins[name] || point(lon, lat);
    return { name, x, y, pop, jobs, kind, open, demand, close };
  });
  const byName = new Map(sites.map(site => [site.name, site]));
  const anchor = name => {
    const { x, y } = byName.get(name);
    return { name, x, y, r: 3.2 };
  };
  const regions = [
    ["walled","西安城墙内","oldmix",520,2006,[108.914,34.25,108.974,34.281]],
    ["north","未央与经开","mix",900,2006,[108.88,34.281,109,34.38]],
    ["west","莲湖西部与三桥","mix",810,2006,[108.79,34.22,108.914,34.32]],
    ["south","雁塔与高新区","cbd",1490,2006,[108.82,34.14,109.015,34.25]],
    ["east","新城与灞桥","mix",970,2006,[108.975,34.22,109.18,34.33]],
    ["xianyang","咸阳主城","mix",780,2011,[108.59,34.28,108.79,34.39]],
    ["fengdong","西咸新区与沣东","newtown",500,2012,[108.65,34.16,108.82,34.28]],
    ["airport","空港新城与咸阳机场","ind",235,2006,[108.68,34.39,108.865,34.48]],
    ["chanba","浐灞与国际港务区","newtown",460,2012,[109,34.325,109.13,34.45]],
    ["changan","长安与韦曲","res",700,2009,[108.795,34.075,109.025,34.16]],
    ["qinling","秦岭北麓","res",0,null,[108.59,34.068,108.86,34.115],380],
  ].map(([id, name, plan, pop, open, bounds, relief]) => ({
    id, name, plan, pop: pop * 1000, open, poly: box(bounds), scenic: open === null, relief, ...(id === 'walled' && { heritage: true }),
  }));
  const hubs = sites.filter(s => s.kind);
  const terminal = open => Array.isArray(open) ? open[0] + (open[1] - 1) / 12 : open;
  // Approximate runway endpoints, joined across tile boundaries and staged by scenario year.
  const runways = [
    { a: [53.29, 34.55], b: [64.17, 24.98], from: year, airfieldWidth: 0.7 },
    { a: [58.95, 43.97], b: [70.33, 33.96], from: 2012, airfieldWidth: 0.7 },
    { a: [54.87, 36.37], b: [65.90, 26.69], from: terminal([2025, 2]), airfieldWidth: 0.7 },
  ];
  const events = [
    [2006,9,"史实背景：2 号线试验段动工","西安首条地铁沿明城墙南北中轴动工，下穿钟楼等历史遗迹。本局线路由你规划，真实线路不会自动出现。"],
    [2010,10,"大明宫国家遗址公园开放","城北遗址公园建成开放，带动太华路与城北片区更新和文旅观光客流。"],
    [2011,1,"西安北站启用","郑西与徐兰高铁枢纽投入运营，未央与经开北向通勤及跨城客流迅速增长。"],
    [2011,4,"西安世界园艺博览会开幕","浐灞生态区借世园会加速成型，城东新区进入快速开发期。"],
    [2011,9,"史实背景：西安进入地铁时代","现实中的 2 号线开始载客，形成穿越古城的南北骨干。","https://www.sse.com.cn/disclosure/bond/announcement/corporate/c/new/2025-05-29/184359_20250529_EFQ2.pdf"],
    [2013,9,"史实背景：1 号线东西贯通","现实中的 1 号线串联三桥、北大街、西安站与纺织城，搭起十字骨架。"],
    [2014,1,"西咸新区获批国家级新区","跨过沣河的西咸一体化提速，西安与咸阳之间的双城通勤走廊初具规模。"],
    [2015,12,"获得第十四届全运会承办权","2021 年全运会主场馆落户浐灞国际港务区，城市轨道交通建设进入加速期。"],
    [2016,11,"史实背景：3 号线斜穿西南至东北","现实中的 3 号线连接高新区、小寨、大雁塔与浐灞，缓解西南就业核心拥堵。"],
    [2018,12,"史实背景：4 号线贯通南北","现实中的 4 号线串联西安北站、大明宫、西安站、大雁塔与曲江新区。"],
    [2019,9,"史实背景：机场城际开通","现实中的机场城际连接西安北站和咸阳机场。","https://www.camet.org.cn/sy/xydt/8120.shtml"],
    [2021,6,"史实背景：14 号线贯通运营","机场城际向东延伸至奥体中心与国际港务区贯通。","https://www.camet.org.cn/sy/xydt/8120.shtml"],
    [2021,9,"第十四届全运会开幕","全运会在奥体中心隆重开幕，浐灞、大雁塔与空港枢纽迎来集中客流高峰。"],
    [2023,9,"史实背景：西安、咸阳主城通地铁","现实中的 1 号线三期延伸至咸阳西站，西咸双城实现轨交直连。","https://www.xa.gov.cn/xw/xayw/650c08f9f8fd1c1a703968c0.html"],
    [2025,2,"咸阳机场 T5 航站楼启用","T5 航站楼投运，同时主城外围环线成网，西安迈入多中心高速轨交时代。"],
  ].map(([y, m, title, desc, src]) => ({ y, m, title, desc, ...(src ? { src } : {}), tag: '史实' }));
  events.unshift({ y: year, m: 1, tag: '模拟', title: '西安开局', desc: '先沿明城墙南北或东西轴线搭起骨干，再向高新、北站、西咸与空港延伸。' });
  const histTasks = [
    [2006,2014,"古城南北骨干",["北大街","钟楼","永宁门","小寨"]],
    [2011,2019,"高铁北站接入",["西安北站","行政中心","北大街"]],
    [2012,2024,"东部居住走廊",["纺织城","西安站","北大街"]],
    [2014,2025,"高新与曲江走廊",["高新区","小寨","大雁塔","曲江新区"]],
    [2017,2027,"空港快线",["西安北站","咸阳机场"]],
    [2019,2031,"西咸双城",["三桥","沣河森林公园","咸阳人民广场","咸阳西站"]],
    [2021,2032,"轨道接入奥体",["奥体中心","西安北站","浐灞"]],
    [2025,2035,"T5 航站楼快线",["西安北站","咸阳机场","机场T5"]],
  ].map(([open, end, title, names], i) => ({
    id: 'xa-' + (i + 1), appear: [open, 1], deadline: [end, 12], type: 'connect', title,
    desc: '用运营中的地铁连接' + names.join('、') + '。', anchors: names.map(anchor), reward: 58000 + i * 9000,
  }));
  const data = {
    city: "西安", riverName: "渭河", hsrYear: 2011,
    lineColorsNice: CM.DATA.lineColorsNice, plans: CM.DATA.plans,
    places: geo.places.filter(p => p[3] !== 4).concat(sites.map(({ name, x, y }) => [name, x, y, 2])),
    stationPlaces: geo.places.concat(sites.filter(s => !s.kind || s.kind !== "rail").map(({ name, x, y }) => [name, x, y, 2])),
    rural: { pop: 180, jobs: 75 },
    regions, defaultRegion: { id: 'outer', name: '外围镇区', plan: 'res', open: 2020, pop: 240000 },
    centers: sites.map(({ name, x, y, pop, jobs }) => ({ name, x, y, pop: pop * 1000, jobs: jobs * 1000, r: 5 })),
    landmarks: hubs.map(({ name, x, y, kind, open }, i) => ({
      id: 'xa-hub-' + i, name, x, y, year: terminal(open),
      kind: kind === 'air' ? 'airport' : kind, w: kind === 'air' ? 250 : 175, d: 90, h: 16,
    })),
    facilities: hubs.map(({ name, kind, open, demand, close }, i) => ({
      id: 'xa-hub-' + i, lm: 'xa-hub-' + i, n: name, t: kind, y0: Array.isArray(open) ? open : [open, 1], y1: close,
      ...(kind === 'air' || kind === 'rail' ? { pax: demand } : { w: demand }),
    })),
    runways, roadYears: {}, bridgeYears: {}, simRoads: [], events, histTasks,
    traits: [
      { use: 'finance', flavor: 'cn' },
      { use: 'newDistrict', star: true, icon: 'building', label: '高新、曲江与西咸新区', text: '高新区、曲江、浐灞与西咸新区接力扩张，提前把地铁铺过去能带动新区更快聚人聚岗。',
        why: '2006 年以后西安在明城墙外向西南高新、东南曲江、东北浐灞及西侧西咸新区多点扩张，就业中心从钟楼逐步外移。' },
      { use: 'megaEvent', level: 'mid', star: true, icon: 'stadium', label: '2021 年第十四届全运会', text: '2015 年底获承办权后获得阶段性基建拨款加持，2021 年赛事期间奥体中心与全城枢纽客流迎来高峰。',
        bid: { y: 2015, m: 12, title: '陕西获得第十四届全运会承办权', desc: '2021 年全国运动会定在西安举办，奥体中心与配套地铁、机场快线建设大幅提速。' }, open: [2021, 9],
        why: '2015 年底国务院批复陕西承办 2021 年第十四届全运会，推动西安 14 号线与奥体中心枢纽建设。' },
      { use: 'foresight', level: 'light', label: '西安北站提前布局', id: 'xa-north-early', pos: point(108.938, 34.377), ym: [2011, 1], before: 2011, r: 5, region: 'north', title: '西安北站高铁枢纽启用',
        hit: '西安北站启用时，早已通车的{st}站让高铁旅客出站就能换乘地铁进城。', miss: '西安北站已经启用，周边还没有地铁接驳，进城通道压力骤增。',
        why: '2011 年 1 月西安北站投运，成为西北最大的铁路客运枢纽。' },
      { use: 'foresight', level: 'light', label: '奥体中心提前布局', id: 'xa-olympic-early', pos: interchangePins['奥体中心'], ym: [2021, 9], before: 2021, r: 5, region: 'chanba', title: '十四运在奥体中心开幕',
        hit: '十四运开幕时，早已通车的{st}站顺畅承接了奥体中心与浐灞的大客流。', miss: '十四运开幕在即，但奥体中心仍缺少地铁直达。',
        why: '2021 年 9 月第十四届全运会在浐灞国际港务区奥体中心举办。' },
      { use: 'foresight', level: 'light', label: '机场 T5 提前布局', id: 'xa-t5-early', pos: interchangePins['机场T5'], ym: [2025, 2], before: 2025, r: 5, region: 'airport', title: '咸阳机场 T5 航站楼启用',
        hit: '咸阳机场 T5 航站楼启用时，早已接通的{st}站让西北航空门户实现空铁无缝换乘。', miss: '咸阳机场 T5 航站楼已经启用，但仍需摆渡接驳，缺少直达快线。',
        why: '2025 年 2 月西安咸阳国际机场 T5 航站楼正式投入使用。' },
      { use: 'crossing', label: '渭河与沣灞水系', why: '跨渭河通往咸阳机场、跨沣河进入西咸新区和跨灞河连接浐灞均涉及跨河桥隧造价。' },
    ],
    heritage: { regions: ['walled'], guards: [{ lm: 'xa-hub-0', r: 1.1, name: '钟楼' }] },
    stages: [[2011, '古城骨干'], [2019, '空港城际'], [2030, '西咸成网']],
    briefing: { lead: "沿古城南北轴起步，向西穿过西咸新区接入咸阳，向北连接机场和高铁。", modes: [['metro', '地铁', '从零铺设地铁线网。']] },
  };
  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'xa', name: "西安", title: '西安 · 2006', sub: '社区地图 · 2006 年起 · 人民币',
    kind: 'real', region: '中国内地', mapVersion: 1, scenario: 'xa-2006', difficulty: 3,
    modes: ['challenge', 'free'], desc: data.briefing.lead, intro: '2006 年的西安以方正的明城墙为中心铺开，城墙内古迹密集、钟楼周边受严苛的文保区约束，而城外南北向的城市轴线已初具规模。北侧有即将启用的西安北站与行政中心，南侧小寨、高新与曲江聚集了大量高校、商圈与就业岗位，东侧纺织城则是密集的居住走廊。越过西侧沣河进入西咸新区，轨道还能一路西进接入咸阳主城；向西北跨过渭河则是咸阳国际机场，后期 T5 航站楼启用后空港客流将进一步攀升。',
    tagline: '从古城到西咸双城',
    tags: ['无地铁开局', '古城保护', '渭河', '西咸双城'],
    facts: [['范围', geo.w / 4 + ' km × ' + geo.h / 4 + ' km'], ['起始', year + ' 年'], ['人口', '约 550 万'], ['货币', '人民币']],
    features: [['building', '明城墙与古迹保护', '城墙内与钟楼周边受历史遗迹约束，规划南北与东西骨干时需兼顾文保避让与老城高密度客流。'], ['map', '西咸双城跨河联通', '向西穿过三桥与沣河森林公园即可进入西咸新区并直通咸阳主城，打造关中东西向双城通勤走廊。'], ['plane', '西安北站与咸阳机场', '2011 年高铁北站启用后北向客流激增，向西北延伸空港快线可顺接咸阳机场及后期 T5 航站楼。'], ['wave', '浐灞奥体与科教南城', '小寨、高新与曲江高校就业密集，东北侧浐灞与奥体中心逐步成型，线网需兼顾多方向放射布局。']],
    highlights: events.slice(1).map(({ y, title }) => [y, title]),
    geo, data,
    cam: { cx: point(108.95, 34.275)[0], cy: point(108.95, 34.275)[1], zoom: 15 },
    cfg: {
      W: geo.w, H: geo.h, START: { y: year, m: 1, d: 1, minute: 360 }, econBase: year,
      growth: { ...CM.CFG.growth, histEnd: 2030, popCurve: [[2006,5500000],[2020,9600000],[2040,12700000]], jobsRatio: [[year, 0.50], [2030, 0.56]] },
      economy: { ...CM.CFG.economy, startFunds: 1080000, grantBase: [[year, 54000], [2015, 72000], [2025, 92000], [2050, 125000]], debtLimit: -280000, rewardScale: 1.25 },
      macro: { area: '地图范围（西安主城、西咸新区与咸阳主城）', region: '中国内地',
        gdp0: 15500000, revRatio: [[2006, 0.15], [2015, 0.18], [2025, 0.19], [2040, 0.18]], revElastic: 1.35,
        prod: [[2006, 0.075], [2012, 0.065], [2018, 0.05], [2025, 0.036], [2050, 0.018]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2026, ref: 'cn',
        struct: { trade: 0.45, fin: 0.5, ind: 0.7, tour: 0.85, prop: 0.7 },
        events: [{ id: 'gfc2008', y: 2008, m: 9, scale: 0.7 }, { id: 'stim2008', y: 2008, m: 11 }, { id: 'cnstock2015', y: 2015, m: 6 }, { id: 'trade2018', y: 2018, m: 7, scale: 0.7 }, { id: 'covid2020', y: 2020, m: 1 }, { id: 'prop2021', y: 2021, m: 9 }, { id: 'cn2022', y: 2022, m: 4 }],
        note: '2006 年地图范围 GDP 按西安主城及咸阳主城约 1550 亿元估算。' },
    },
  });
})(window.CM);
