'use strict';
// Starry 社区版城市特色开局目标（按 v3.7 CM.CityMissions 格式补充，不覆盖既有条目）。
// 覆盖：柏林（be）、莫斯科（ms）、西安（xa）、宁波（nb）、苏州 2010（su）。
// 需由 Codex 在 index.html 中紧随 js/v34-taskplans.js 之后加载。
(function (CM) {
  if (!CM) return;
  const mission = function (source, stops, title, desc) {
    return { source: source, stops: stops, title: title, desc: desc };
  };
  const extra = {
    be: [
      mission('be-first', ['科特布斯门', '波茨坦广场'], '施普雷南岸高架', '从科特布斯门向西延伸到波茨坦广场，连通老城南侧的高架走廊。'),
      mission('be-west-1901', ['动物园站南侧', '夏洛滕堡'], '西城地下延伸', '从动物园站南侧向西深入夏洛滕堡，分担西城商街的路面压力。'),
      mission('be-north', ['弗里德里希大街'], '弗里德里希大街换乘', '在市中心弗里德里希大街组织两条线路换乘，衔接东西与南北客流。'),
    ],
    ms: [
      mission('ms01', ['索科尔尼基', '猎人商行'], '红线首通', '从索科尔尼基经三站广场直抵克里姆林宫旁的猎人商行，开启莫斯科地铁首条干线。'),
      mission('ms02', ['猎人商行', '基辅站'], '阿尔巴特客路', '从市中心向西穿过阿尔巴特街区，把基辅火车站的旅客接进老城。'),
      mission('ms05', ['共青团三站广场'], '三站广场换乘', '在共青团三站广场交汇两条地铁线，疏导三大铁路枢纽的集中客流。'),
    ],
    xa: [
      mission('xa-1', ['北大街', '钟楼'], '古城中轴', '沿明城墙内的南北中轴布站，把北大街与钟楼商圈连成一体。'),
      mission('xa-1', ['钟楼', '小寨'], '出南门到小寨', '穿过永宁门向南延伸，服务小寨商圈与城南高校片区。'),
      mission('xa-2', ['北大街'], '北大街换乘门户', '在古城北大街组织两条线路交汇，提前为城北与东西方向留出换乘通道。'),
    ],
    nb: [
      mission('nb-1', ['鼓楼', '东门口'], '三江口老城', '在海曙老城串起鼓楼与东门口，为三江口核心商圈提供轨道接驳。'),
      mission('nb-1', ['东门口', '江厦桥东'], '跨过奉化江', '从东门口向东跨越三江口到江厦桥东，缓解过江桥梁的早晚高峰。'),
      mission('nb-2', ['鼓楼'], '鼓楼换乘枢纽', '让两条线路在鼓楼交汇，分流海曙老城与江东、城西方向的客流。'),
    ],
    su: [
      mission('su-first', ['狮山', '乐桥'], '狮山进古城', '从高新区狮山一路向东直达姑苏老城乐桥，打通城西进城通道。'),
      mission('su-first', ['乐桥', '金鸡湖西'], '老城连园区', '从乐桥向东进入工业园区金鸡湖西，服务跨区通勤上班族。'),
      mission('su-rail', ['乐桥'], '乐桥换乘中心', '在古城核心乐桥组织十字换乘，衔接东西骨干与苏州站南北客流。'),
    ],
  };

  CM.CityMissions = CM.CityMissions || {};
  for (const id of Object.keys(extra)) {
    const cur = Array.isArray(CM.CityMissions[id]) ? CM.CityMissions[id] : null;
    if (!cur) {
      CM.CityMissions[id] = extra[id].slice();
    } else {
      // 不覆盖已有条目：仅补充当前列表中尚未出现的 (source + stops) 组合
      for (const item of extra[id]) {
        const key = item.source + '|' + item.stops.join(',');
        const exists = cur.some(function (x) {
          return x && x.source === item.source && Array.isArray(x.stops) && x.stops.join(',') === item.stops.join(',');
        });
        if (!exists) cur.push(item);
      }
    }
  }
})(window.CM);
