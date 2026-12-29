'use strict';
// 列车采购与运营（v2.5）：玩家按车型与编组购买整列列车，分配给线路的各个运营交路（支线单独、环线分两个方向），
// 每个时段（早高峰、平峰、晚高峰、夜间）投入的列车数决定发车频率。智能调度只调度已有列车，不够时低运力运行并提示购买；
// 手动模式由玩家设定每个时段投入几列。新线与延长按最低服务水平随线配车（计入建设费）；列车可调往其他线路，出售按残值回收。
// 车型按城市与年代开放：各城市有代表性的真实车型（参数为游戏化的近似值），另有各城市通用的虚构车型
(function (CM) {
  const U = CM.U, CFG = CM.CFG, h = U.h;
  const F = CM.Fleet = {};
  const PN = ['早高峰', '平峰', '晚高峰', '夜间'];
  F.PERIODS = PN;
  // ---------------- 车型 ----------------
  // cap：每节定员（人）；price：每节价格（万元，1990 年价格、按本城造价水平折算，购买时再乘当年造价指数）；
  // ops：车厢公里运营成本系数（同一年代常见的车型约 1.0，新车型更省）；life：设计寿命（年，超龄后运营成本 ×1.25）；max：最长编组；kmh：最高速度（只作说明）；
  // look：外观（年代式样、车身、色带、车顶、窗；'line' 表示用线路色）；maps：只在这些城市出售（空为通用车型）
  const LOOK = {
    wood: { era: 'early', body: '#5a2e24', band: 'line', roof: '#3a3634', win: '#f4d9a2' },
    green: { era: 'early', body: '#355e3b', band: '#9b2335', roof: '#2e3033', win: '#f4d9a2' },
    classicLine: { era: 'classic', body: 'line', band: '#efe6cc', roof: '#4d5257', win: '#fff3d6' },
    steel: { era: 'modern', body: '#c4ccd4', band: 'line', roof: '#9aa3ad', win: '#ffffff' },
    white: { era: 'modern', body: '#eef0ee', band: 'line', roof: '#b8c0c8', win: '#ffffff' },
    paint: { era: 'current', body: 'line', band: '#26303b', roof: 'line', win: '#ffffff' },
    whiteNew: { era: 'current', body: '#f2f4f6', band: 'line', roof: '#d5dbe2', win: '#ffffff' },
    future: { era: 'future', body: '#f1f4f7', band: 'line', roof: '#e3e8ee', win: '#d8f2ff' },
  };
  const M = function (o) { return Object.assign({ maps: null, max: 8, life: 30, kmh: 80 }, o, { look: Object.assign({}, LOOK[o.look] || LOOK.steel, o.lookX || {}) }); };
  const MODELS = F.MODELS = [
    M({ id: 'be-a1', maps: ['be'], name: '柏林小断面木质电车', short: '小断面电车', from: 1900, to: 1930, cap: 130, price: 85, ops: 1.04, life: 30, max: 6, kmh: 50, look: 'wood', desc: '1902 年柏林首批小断面木质电车，适用于高架与浅埋小断面线路' }),
    M({ id: 'be-small-steel', maps: ['be'], name: '小断面钢制电车', short: '小断面钢制车', from: 1924, to: 9999, cap: 150, price: 110, ops: 0.98, life: 40, max: 8, kmh: 70, look: 'classicLine', desc: '小断面线路主力钢制电车，与大断面轨道不通用' }),
    M({ id: 'be-aik', maps: ['be'], sys: 'be-large', name: '大断面适配小断面电车', short: '适配电车', from: 1923, to: 1926, cap: 130, price: 95, ops: 1.08, life: 30, max: 6, kmh: 50, look: 'wood', desc: '1923 年大断面开通初期加装木质踏板临时上线的小断面适配车' }),
    M({ id: 'be-large-steel', maps: ['be'], sys: 'be-large', name: '大断面钢制电车', short: '大断面钢制车', from: 1924, to: 9999, cap: 195, price: 145, ops: 1.04, life: 40, max: 8, kmh: 80, look: 'classicLine', desc: '柏林大断面主力宽体钢制电车，运量更高' }),
    M({ id: 'mi-budd', maps: ['mi'], name: '迈阿密地铁不锈钢列车（巴德）', short: '巴德车', from: 1983, to: 2017, cap: 260, price: 330, ops: 0.98, life: 35, max: 6, look: 'steel', lookX: { band: '#f37021' }, desc: '高架地铁开通时的不锈钢车厢，车身两侧是橙绿色带，两节一组编组' }),
    M({ id: 'mi-hitachi', maps: ['mi'], name: '迈阿密地铁新一代列车（日立）', short: '日立车', from: 2017, to: 9999, cap: 270, price: 420, ops: 0.86, max: 6, look: 'whiteNew', lookX: { band: '#00a651' }, desc: '2017 年起替换旧车的新一代列车，有空调和车厢内的动态线路图' }),
    M({ id: 'nj-a1', maps: ['nj'], name: '南京地铁 A 型（阿尔斯通·浦镇）', short: '一号线 A 型', from: 2005, to: 2014, cap: 310, price: 540, ops: 0.96, max: 6, look: 'white', lookX: { band: '#3a8dde' }, desc: '1 号线开通时的 A 型车，6 节编组，由阿尔斯通与南京浦镇合作生产' }),
    M({ id: 'nj-a2', maps: ['nj'], name: '南京地铁 A 型（国产化）', short: '国产 A 型', from: 2010, to: 9999, cap: 310, price: 420, ops: 0.89, look: 'whiteNew', desc: '南京浦镇生产的国产化 A 型车，2 号线、3 号线等主干线都在用' }),
    M({ id: 'nj-b', maps: ['nj'], fastStock: true, name: '南京地铁郊区线 B 型快车', short: '郊区快车', from: 2014, to: 9999, cap: 240, price: 400, ops: 0.88, kmh: 100, max: 6, look: 'paint', desc: '机场线等郊区线路用的 B 型车，最高时速 100 km' }),
    // 悉尼：城铁双层列车与全自动地铁
    M({ id: 'sy-millennium', maps: ['sy'], name: '千禧双层列车', short: '千禧列车', from: 2002, to: 2011, cap: 280, price: 430, ops: 1.02, life: 35, max: 8, kmh: 100, look: 'steel', lookX: { band: '#e8b400' }, desc: '城铁在 2000 年代初订造的双层车，座位多，但上下车慢' }),
    M({ id: 'sy-waratah', maps: ['sy'], name: '沃拉塔双层列车', short: '沃拉塔', from: 2011, to: 9999, cap: 290, price: 460, ops: 0.95, life: 35, max: 8, kmh: 115, look: 'whiteNew', lookX: { band: '#f2a900' }, desc: '有空调的新一代双层车，城铁的主力车型' }),
    M({ id: 'sy-metropolis', maps: ['sy'], name: '悉尼地铁 Metropolis（阿尔斯通）', short: 'Metropolis', from: 2018, to: 9999, cap: 200, price: 420, ops: 0.8, life: 35, max: 8, kmh: 100, look: 'future', lookX: { band: '#168388' }, desc: '单层车厢、全自动运行，座位少、车门宽，上下车快' }),
    M({ id: 'ny-gibbs', maps: ['ny','ny1990'], name: '吉布斯钢制车', short: '吉布斯车', from: 1900, to: 1916, cap: 150, price: 300, ops: 1.1, life: 35, max: 8, kmh: 50, look: 'wood', lookX: { body: '#6b3a2a' }, desc: '世界最早的全钢地铁车厢之一，1904 年起为纽约第一条地铁订造' }),
    M({ id: 'ny-hiv', maps: ['ny','ny1990'], name: '高压控制车（Hi-V）', short: 'Hi-V', from: 1909, to: 1925, cap: 170, price: 330, ops: 1.05, life: 40, max: 8, kmh: 55, look: 'classicLine', lookX: { body: '#6b3a2a', band: '#e7dcc4' }, desc: '1910 年前后加装中门，上下车更快，一直用到 1950 年代末' }),
    M({ id: 'ny-bmt', maps: ['ny','ny1990'], name: 'BMT 标准车', short: 'BMT 标准车', from: 1914, to: 1930, cap: 210, price: 380, ops: 1, life: 45, max: 8, kmh: 60, look: 'classicLine', lookX: { body: '#5a6b52', band: '#e7dcc4' }, desc: '车身宽大，每节 67 英尺，运量明显提高' }),
    M({ id: 'ny-r1', maps: ['ny','ny1990'], name: 'R1 型车', short: 'R1', from: 1930, to: 1948, cap: 220, price: 420, ops: 0.98, life: 45, max: 8, kmh: 65, look: 'classicLine', lookX: { body: '#3f5a42', band: '#d8d2bd' }, desc: '市营独立地铁的第一代车辆' }),
    M({ id: 'ny-r10', maps: ['ny','ny1990'], name: 'R10 型车', short: 'R10', from: 1948, to: 1964, cap: 230, price: 500, ops: 0.96, life: 40, max: 8, kmh: 70, look: 'steel', lookX: { band: '#4a6fa5' }, desc: '战后第一批新车，全焊接车身，配动力制动' }),
    M({ id: 'ny-r32', maps: ['ny','ny1990'], name: 'R32 型“亮车”', short: 'R32', from: 1964, to: 1975, cap: 240, price: 600, ops: 0.97, life: 55, max: 8, kmh: 75, look: 'steel', lookX: { band: '#2b6cb0' }, desc: '不锈钢车身，在线路上跑了将近 60 年' }),
    M({ id: 'ny-r46', maps: ['ny','ny1990'], name: 'R46 型车', short: 'R46', from: 1975, to: 1999, cap: 260, price: 750, ops: 0.95, life: 45, max: 8, kmh: 80, look: 'steel', lookX: { band: '#2b6cb0' }, desc: '75 英尺长的大型车厢，运量很大，但一度故障频发' }),
    M({ id: 'ny-r142', maps: ['ny','ny1990'], name: 'R142 型车', short: 'R142', from: 1999, to: 2010, cap: 270, price: 900, ops: 0.9, life: 40, max: 8, kmh: 90, look: 'whiteNew', desc: '新一代不锈钢车，有电子报站和交流电机' }),
    M({ id: 'ny-r160', maps: ['ny','ny1990'], name: 'R160 型车', short: 'R160', from: 2006, to: 2023, cap: 280, price: 950, ops: 0.87, life: 40, max: 8, kmh: 90, look: 'whiteNew', desc: '数量最多的现役车型之一，车内有动态线路图' }),
    M({ id: 'ny-r211', maps: ['ny','ny1990'], name: 'R211 型车', short: 'R211', from: 2023, to: 9999, cap: 300, price: 1000, ops: 0.84, life: 40, max: 8, kmh: 100, look: 'future', desc: '车门更宽，部分列车是贯通客室' }),
    M({ id: 'sg-c151', maps: ['sg','sg1985'], name: '新加坡地铁 C151（川崎重工）', short: 'C151', from: 1986, to: 2000, cap: 310, price: 520, ops: 1, life: 35, max: 6, look: 'steel', lookX: { band: '#d42e12' }, desc: '首期工程的不锈钢 6 节编组列车' }),
    M({ id: 'sg-c651', maps: ['sg','sg1985'], name: '新加坡地铁 C651（西门子）', short: 'C651', from: 1994, to: 2002, cap: 310, price: 520, ops: 0.97, max: 6, look: 'white', desc: '1990 年代增购的 6 节编组列车' }),
    M({ id: 'sg-c751a', maps: ['sg','sg1985'], name: '东北线 C751A（阿尔斯通）', short: 'C751A', from: 2002, to: 2012, cap: 310, price: 500, ops: 0.92, max: 6, look: 'whiteNew', desc: '东北线的全自动列车' }),
    M({ id: 'sg-c830', maps: ['sg','sg1985'], name: '环线 C830（阿尔斯通）', short: 'C830', from: 2008, to: 2018, cap: 290, price: 470, ops: 0.9, max: 4, look: 'whiteNew', desc: '环线的中运量全自动列车' }),
    M({ id: 'sg-c151a', maps: ['sg','sg1985'], name: '新加坡地铁 C151A（川崎重工·四方）', short: 'C151A', from: 2010, to: 2020, cap: 310, price: 470, ops: 0.88, max: 6, look: 'whiteNew', desc: '南北线和东西线增购的列车' }),
    M({ id: 'sg-r151', maps: ['sg','sg1985'], name: '新加坡地铁 R151（庞巴迪）', short: 'R151', from: 2018, to: 9999, cap: 310, price: 460, ops: 0.84, max: 6, look: 'future', desc: '替换首批车辆的新一代列车' }),
    M({ id: 'sg-t251', maps: ['sg','sg1985'], name: '汤申—东海岸线 T251（川崎重工·四方）', short: 'T251', from: 2019, to: 9999, cap: 300, price: 460, ops: 0.84, max: 4, look: 'future', desc: '汤申—东海岸线的 4 节全自动列车' }),
    // 通用车型（虚构）：各城市都能买，按年代更替
    M({ id: 'gen-early', name: '早期木质电动车', short: '木质车', from: 1900, to: 1938, cap: 170, price: 110, ops: 1.05, life: 35, max: 6, kmh: 50, look: 'wood', desc: '木质车身、通风顶，车厢小、运营费用高' }),
    M({ id: 'gen-classic', name: '战后钢制通勤车', short: '钢制车', from: 1936, to: 1974, cap: 220, price: 170, ops: 1.03, life: 32, max: 6, kmh: 70, look: 'classicLine', desc: '全钢车身、整车涂装' }),
    M({ id: 'gen-steel', name: '不锈钢 B 型车', short: 'B 型车', from: 1968, to: 2015, cap: 250, price: 300, ops: 1, kmh: 80, look: 'steel', desc: '车宽 2.8 m 的标准地铁车' }),
    M({ id: 'gen-a', name: '大运量 A 型车', short: 'A 型车', from: 1985, to: 9999, cap: 310, price: 420, ops: 0.96, kmh: 80, look: 'white', desc: '车宽 3 m、每节 5 对车门的大运量车' }),
    M({ id: 'gen-fast100', name: '郊区快线车（100 km/h）', short: '快线 100', from: 1975, to: 9999, cap: 280, price: 440, ops: 1.0, max: 8, kmh: 100, fastStock: true, look: 'steel', desc: '大站距通勤快线用的 100 km/h 电动车' }),
    M({ id: 'gen-fast120', name: '市域快线车（120 km/h）', short: '快线 120', from: 1982, to: 9999, cap: 270, price: 470, ops: 1.02, max: 8, kmh: 120, fastStock: true, look: 'paint', desc: '跨区快速干线用的 120 km/h 电动车，里程解锁提速后可提前购置' }),
    M({ id: 'gen-eco', name: '节能变频车', short: '节能车', from: 2008, to: 9999, cap: 300, price: 460, ops: 0.85, kmh: 100, look: 'paint', desc: '永磁电机与再生制动，运营费用低' }),
    // 市域快线（v4.1 玩家建议：各城都能修 160 km/h 的市域线）：只在线路运行速度高于 120 km/h 时推荐
    M({ id: 'gen-rapid140', name: '市域快线列车（140 km/h）', short: '市域 140', from: 1992, to: 9999, cap: 260, price: 470, ops: 0.95, max: 8, kmh: 140, fastStock: true, look: 'future', desc: '站距大的市域快线用，最高 140 km/h，里程解锁提速后可提前购置' }),
    M({ id: 'gen-rapid160', name: '市域 D 型车（160 km/h）', short: '市域 160', from: 2005, to: 9999, cap: 250, price: 500, ops: 0.92, max: 8, kmh: 160, fastStock: true, look: 'future', desc: '市域快线用的 D 型车，最高 160 km/h；站距大、弯道缓的区段才开得出速度' }),
    M({ id: 'gen-auto', name: '全自动无人驾驶车', short: '无人驾驶车', from: 2025, to: 9999, cap: 320, price: 540, ops: 0.75, kmh: 120, look: 'future', desc: '无人驾驶、贯通客室，运营费用最低' }),
    // 广州
    M({ id: 'gz-a1', maps: ['gz', 'gf'], name: '广州地铁 A1 型（西门子）', short: 'A1 型', from: 1995, to: 2004, cap: 310, price: 560, ops: 0.97, max: 6, look: 'white', desc: '1 号线引进车，白色车身配线路色带' }),
    M({ id: 'gz-l4', maps: ['gz', 'gf'], name: '广州地铁直线电机 L4 型', short: 'L4 型', from: 2005, to: 2016, cap: 240, price: 420, ops: 0.93, max: 6, kmh: 90, look: 'paint', desc: '4、5 号线直线电机车，爬坡与过弯能力强' }),
    M({ id: 'gz-a8', maps: ['gz', 'gf'], name: '广州地铁 A 型（国产 8 节）', short: '国产 A 型', from: 2010, to: 9999, cap: 310, price: 400, ops: 0.88, look: 'whiteNew', desc: '国产化 A 型车，可编 8 节' }),
    M({ id: 'fs-gf-b', maps: ['gz'], name: '广佛线 B 型车', short: '广佛 B 型', from: 2010, to: 9999, cap: 250, price: 360, ops: 0.9, max: 6, look: 'whiteNew', lookX: { band: '#b5bd00' }, desc: '广佛线开通时的 4 节 B 型车，车身是黄绿色带，跨城运营' }),
    M({ id: 'fs-a3', maps: ['gz'], name: '佛山地铁 A 型（3 号线）', short: '3 号线 A 型', from: 2021, to: 9999, cap: 310, price: 410, ops: 0.86, look: 'whiteNew', lookX: { band: '#0f7ac6' }, desc: '贯穿禅城、新城与顺德的 3 号线使用的 6 节 A 型车' }),
    // 杭州
    M({ id: 'hz-b1', maps: ['hz'], name: '杭州地铁 B 型（1 号线）', short: '1 号线 B 型', from: 2010, to: 9999, cap: 250, price: 380, ops: 0.92, max: 6, look: 'whiteNew', desc: '杭州首批地铁车' }),
    M({ id: 'hz-a', maps: ['hz'], name: '杭州地铁 A 型', short: '杭州 A 型', from: 2017, to: 9999, cap: 310, price: 420, ops: 0.86, look: 'paint', desc: '后期线路的大运量车' }),
    // 武汉
    M({ id: 'wh-b1', maps: ['wh'], name: '武汉轨道交通 1 号线 B 型', short: '1 号线 B 型', from: 2003, to: 2014, cap: 250, price: 360, ops: 0.98, max: 6, look: 'steel', desc: '高架轻轨线的首批车辆' }),
    M({ id: 'wh-a', maps: ['wh'], name: '武汉地铁 A 型', short: '武汉 A 型', from: 2012, to: 9999, cap: 310, price: 410, ops: 0.88, look: 'whiteNew', desc: '大运量线路车型' }),
    // 深圳
    M({ id: 'sz-a1', maps: ['sz'], name: '深圳地铁 A 型（一期引进）', short: '一期 A 型', from: 2004, to: 2014, cap: 310, price: 540, ops: 0.97, max: 6, look: 'white', desc: '一期工程引进的 A 型车，6 节编组' }),
    M({ id: 'sz-a8', maps: ['sz'], fastStock: true, name: '深圳地铁 11 号线 A 型（8 节）', short: '11 号线 A 型', from: 2016, to: 9999, cap: 310, price: 450, ops: 0.86, kmh: 120, look: 'whiteNew', desc: '机场快线用的 8 节编组快车，时速 120 km' }),
    // 网页版五城的轻轨、有轨电车，以及天津的地铁与市域快轨。
    M({ id: 'hk-lrv1', maps: ['hk'], sys: 'lrt', name: '香港轻铁一期车（康明）', short: '一期轻铁车', from: 1984, to: 1997, cap: 200, price: 300, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#d3a809' }, desc: '1988 年轻铁通车时的单节铰接车，白色车身配黄色腰带，可以两节连挂' }),
    M({ id: 'hk-lrv2', maps: ['hk'], sys: 'lrt', name: '香港轻铁二期车（川崎重工）', short: '二期轻铁车', from: 1992, to: 9999, cap: 200, price: 320, ops: 0.95, max: 2, kmh: 70, look: 'steel', lookX: { band: '#d3a809' }, desc: '1990 年代增购的轻铁车，用在天水围支线' }),
    M({ id: 'hk-lrv-new', maps: ['hk'], sys: 'lrt', name: '香港轻铁新一代车（中车）', short: '新轻铁车', from: 2021, to: 9999, cap: 210, price: 340, ops: 0.86, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#d3a809' }, desc: '替换一期车的新一代轻铁车，空调与乘客信息更好' }),
    M({ id: 'sy-variotram', maps: ['sy'], sys: 'lrt', name: 'Variotram 轻轨车（阿德特兰兹）', short: 'Variotram', from: 1997, to: 2015, cap: 200, price: 300, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#e4002b' }, desc: '1997 年轻轨通车时的低地板铰接车' }),
    M({ id: 'sy-urbos', maps: ['sy'], sys: 'lrt', name: 'Urbos 3 轻轨车（CAF）', short: 'Urbos 3', from: 2014, to: 9999, cap: 220, price: 330, ops: 0.9, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '内西轻轨换上的新车，后来也用在帕拉马塔' }),
    M({ id: 'sy-citadis', maps: ['sy'], sys: 'lrt', name: 'Citadis X05 轻轨车（阿尔斯通）', short: 'Citadis X05', from: 2019, to: 9999, cap: 225, price: 340, ops: 0.86, max: 2, kmh: 70, look: 'future', lookX: { band: '#e4002b' }, desc: '乔治街轻轨的车，两列连挂约 450 人，市中心一段用地面供电' }),
    // 一图两城的本地车型，开放直通时两地通用。
    M({ id: 'mz-apm1', maps: ['mz'], juris: ['mo'], name: '胶轮自动导轨车（第一代）', short: '胶轮车', from: 1985, to: 2004, cap: 105, price: 330, ops: 1.02, life: 30, max: 4, kmh: 70, look: 'white', desc: '1980 年代起在机场和新城使用的小型全自动胶轮车，车体窄、编组短（通用式样）' }),
    M({ id: 'mz-apm2', maps: ['mz'], juris: ['mo'], name: '胶轮自动导轨车（第二代）', short: '新胶轮车', from: 2000, to: 2018, cap: 110, price: 340, ops: 0.95, max: 4, kmh: 80, look: 'whiteNew', desc: '车厢加宽、改用变频驱动的胶轮全自动车（通用式样）' }),
    M({ id: 'mz-cm', maps: ['mz'], juris: ['mo'], name: '澳门轻轨 Crystal Mover（三菱重工）', short: 'Crystal Mover', from: 2016, to: 9999, cap: 115, price: 350, ops: 0.88, max: 4, look: 'future', lookX: { band: '#8dc63f' }, desc: '澳门轻轨氹仔线使用的胶轮全自动车，两节一组，站台按四节预留' }),
    M({ id: 'mz-tram', maps: ['mz'], juris: ['zh'], name: '珠海有轨电车（地面供电低地板车）', short: '有轨电车', from: 2014, to: 9999, cap: 75, price: 160, ops: 0.9, max: 4, kmh: 70, look: 'paint', desc: '珠海有轨电车 1 号线使用的低地板车，沿线不架接触网、由轨道地面供电；车厢小、造价低' }),
    M({ id: 'mz-zhb', maps: ['mz'], juris: ['zh'], name: '珠海地铁 B 型车（国产）', short: '珠海 B 型', from: 2005, to: 9999, cap: 250, price: 260, ops: 0.9, max: 6, look: 'whiteNew', desc: '国产化的 6 节编组 B 型车（珠海地铁的设想车型）' }),
    M({ id: 'sg-cx100', maps: ['sg','sg1985'], sys: 'lrt', name: '轻轨 C801（庞巴迪 CX-100）', short: 'C801', from: 1995, to: 9999, cap: 105, price: 250, ops: 0.95, life: 30, max: 2, kmh: 60, look: 'white', lookX: { band: '#748477' }, desc: '武吉班让轻轨的全自动胶轮车，车身小、转弯半径小' }),
    M({ id: 'sg-crystal', maps: ['sg','sg1985'], sys: 'lrt', name: '轻轨 C810（三菱 Crystal Mover）', short: 'C810', from: 2003, to: 9999, cap: 105, price: 260, ops: 0.9, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#748477' }, desc: '盛港、榜鹅轻轨的全自动胶轮车，2016 年起两节连挂' }),
    M({ id: 'pa-tfs', maps: ['pa'], sys: 'tram', name: 'TFS 标准有轨电车（阿尔斯通）', short: 'TFS', from: 1990, to: 2012, cap: 180, price: 280, ops: 1, life: 30, max: 2, kmh: 70, look: 'white', lookX: { band: '#5bb5e0' }, desc: '法国标准有轨电车，T1 通车时的车，中间段为低地板' }),
    M({ id: 'pa-citadis302', maps: ['pa'], sys: 'tram', name: 'Citadis 302 有轨电车（阿尔斯通）', short: 'Citadis 302', from: 2003, to: 9999, cap: 200, price: 300, ops: 0.92, max: 2, kmh: 70, look: 'steel', lookX: { band: '#5bb5e0' }, desc: '全低地板的五模块电车，用在 T2 等郊区线' }),
    M({ id: 'pa-citadis402', maps: ['pa'], sys: 'tram', name: 'Citadis 402 有轨电车（阿尔斯通）', short: 'Citadis 402', from: 2006, to: 9999, cap: 300, price: 380, ops: 0.88, max: 2, kmh: 70, look: 'whiteNew', lookX: { band: '#5bb5e0' }, desc: '元帅大道 T3 的长编组电车，约 43 m、300 人' }),
    M({ id: 'nb-b80', maps: ['nb'], name: '宁波地铁 B 型', short: '宁波 B 型', from: 2009, to: 9999, cap: 245, price: 420, ops: 0.92, max: 6, kmh: 80, look: 'steel', lookX: { band: '#167bbc' }, desc: '参考宁波轨道交通 1 号线六节 B 型车。游戏允许在开局提前采购。' }),
    M({ id: 'nb-s160', maps: ['nb'], fastStock: true, name: '宁波市域快车 S160', short: '宁波 S160', from: 2030, to: 9999, cap: 225, price: 660, ops: 1.21, max: 8, kmh: 160, look: 'future', lookX: { band: '#297c70' }, desc: '游戏虚构的市域快车，适合港区与奉化方向的长距离走廊。' }),
    M({ id: 'qd-b80', maps: ['qd','qd2010'], name: '青岛四方 B 型', short: '青岛 B 型', from: 2010, to: 2040, cap: 250, price: 425, ops: 0.92, max: 6, kmh: 80, look: 'steel', lookX: { band: '#2476ae' }, desc: '参考青岛 3 号线。游戏允许在开局提前采购。' }),
    M({ id: 'qd-b120', maps: ['qd','qd2010'], fastStock: true, name: '青岛机场快线 B 型', short: '青岛机场快线', from: 2020, to: 9999, cap: 260, price: 545, ops: 1.04, max: 6, kmh: 120, look: 'whiteNew', lookX: { band: '#bc2863' }, desc: '参考青岛 8 号线，用于机场和跨湾快线。' }),
    M({ id: 'qd-s160', maps: ['qd','qd2010'], fastStock: true, name: '青岛市域快车 S160', short: '青岛 S160', from: 2030, to: 9999, cap: 220, price: 685, ops: 1.24, max: 8, kmh: 160, look: 'future', lookX: { band: '#168aab' }, desc: '游戏虚构的市域动车组，为长距离跨湾走廊提供高速度。' }),
    M({ id: 'xa-b80', maps: ['xa'], name: '西安不锈钢 B 型', short: '西安 B 型', from: 2006, to: 2040, cap: 245, price: 405, ops: 0.9, max: 6, kmh: 80, look: 'steel', lookX: { band: '#c83937' }, desc: '参考西安早期六节 B 型。游戏允许在开局提前采购。' }),
    M({ id: 'xa-b100', maps: ['xa'], fastStock: true, name: '西安机场城际 B 型', short: '西安机场城际', from: 2019, to: 9999, cap: 250, price: 490, ops: 0.98, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#30a4aa' }, desc: '参考西安机场线的六节车，适合西安北站至咸阳机场。' }),
    M({ id: 'xa-s160', maps: ['xa'], fastStock: true, name: '西咸市域快车 S160', short: '西咸 S160', from: 2030, to: 9999, cap: 225, price: 650, ops: 1.20, max: 8, kmh: 160, look: 'future', lookX: { band: '#824d9c' }, desc: '游戏虚构的市域动车组，用于跨城和机场快线。' }),
    M({ id: 'gen-regional', fastStock: true, name: '160 km/h 市域快线车', short: '市域快线车', from: 2021, to: 9999, cap: 300, price: 680, ops: 1.05, kmh: 160, look: 'whiteNew', desc: '适合大站距的市域快线' }),
    M({ id: 'tj-jinbin', maps: ['tj','tj2004'], sys:'rapid', name: '津滨轻轨', short: '津滨轻轨', from: 2004, to: 9999, cap: 235, price: 390, ops: 0.95, max: 6, kmh: 80, look: 'steel', lookX: { band: '#2078b5' }, desc: '津滨轻轨接手剧本的初期列车，性能与经费为游戏设定。' }),
    M({ id: 'tj-dk', maps: ['tj','tj2004'], name: '天津地铁早期电动车（长春客车厂）', short: '早期车', from: 1980, to: 2001, cap: 220, price: 200, ops: 1.02, life: 30, max: 4, kmh: 80, look: 'classicLine', desc: '1984 年旧地铁全线通车时的国产电动车，4 节编组' }),
    M({ id: 'tj-b', maps: ['tj','tj2004'], name: '天津地铁 B 型车（1 号线）', short: '天津 B 型', from: 2005, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', desc: '2006 年 1 号线通车时的 B 型车，6 节编组' }),
    M({ id: 'tj-rapid100', maps: ['tj','tj2004'], sys: 'rapid', fastStock: true, name: '津滨快线 B 型车（长春客车厂）', short: '津滨快车', from: 2000, to: 2018, cap: 230, price: 380, ops: 1, life: 30, max: 6, kmh: 100, look: 'steel', lookX: { band: '#0f6eb6' }, desc: '津滨轻轨（今 9 号线）一类快线用的 B 型车，最高 100 km/h' }),
    M({ id: 'tj-rapid120', maps: ['tj','tj2004'], sys: 'rapid', fastStock: true, name: '津滨市域 Z4 线快车', short: '津滨 Z4 快车', from: 2010, to: 9999, cap: 235, price: 420, ops: 0.95, max: 8, kmh: 120, look: 'whiteNew', lookX: { band: '#0f6eb6' }, desc: '滨海新区南北干线 Z4 线一类市域快线车，最高 120 km/h' }),
    M({ id: 'tj-rapid160', maps: ['tj','tj2004'], sys: 'rapid', fastStock: true, name: '京津冀市域 D 型车', short: '京津冀 D 型', from: 2019, to: 9999, cap: 240, price: 480, ops: 0.9, max: 8, kmh: 160, look: 'future', lookX: { band: '#0f6eb6' }, desc: '为京津冀市域快线研制的 D 型车，最高 160 km/h，站距大的线路才开得出速度' }),
    M({ id: 'ld-dlr-p86', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 P86 型（约克）', short: 'P86', from: 1984, to: 1995, cap: 170, price: 240, ops: 1, life: 25, max: 3, kmh: 80, look: 'paint', lookX: { body: '#e21836', band: '#1d1d1b' }, desc: '1987 年通车时的第一批无人驾驶轻轨车，红色车身，单节运行' }),
    M({ id: 'ld-dlr-b90', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 B90 型（BN）', short: 'B90', from: 1991, to: 9999, cap: 180, price: 260, ops: 0.9, max: 3, kmh: 80, look: 'paint', lookX: { body: '#e21836', band: '#1d1d1b' }, desc: '延伸到银行与贝克顿时增购的车，2011 年起三节连挂' }),
    M({ id: 'ld-dlr-b07', maps: ['ld'], sys: 'lrt', name: '码头区轻轨 B2007 型（庞巴迪）', short: 'B2007', from: 2007, to: 9999, cap: 190, price: 280, ops: 0.85, max: 3, kmh: 80, look: 'whiteNew', lookX: { band: '#00a4a7' }, desc: '为奥运与三节编组增购的新车' }),
    // 香港
    M({ id: 'hk-eal-mlr', maps: ['hk'], fastStock: true, name: '九广铁路东铁电动车组（都城嘉慕）', short: '东铁电动车组', from: 1982, to: 2022, cap: 290, price: 520, ops: 1, life: 40, kmh: 120, look: 'classicLine', lookX: { body: '#e8d4a9', band: '#bc7627' }, desc: '1982 年起用于九广铁路电气化的交流电动车组' }),
    M({ id: 'hk-eal-r', maps: ['hk'], fastStock: true, name: '港铁东铁 R-Train（现代 Rotem）', short: '东铁 R-Train', from: 2021, to: 9999, cap: 315, price: 490, ops: 0.87, kmh: 120, look: 'whiteNew', lookX: { band: '#62a7cd' }, desc: '2021 年起在东铁投入运营的新一代通勤列车' }),
    M({ id: 'hk-m', maps: ['hk'], name: '港铁 M-Train（都城嘉慕）', short: 'M-Train', from: 1977, to: 1995, cap: 330, price: 520, ops: 1, life: 40, look: 'steel', lookX: { band: '#c8102e' }, desc: '修正早期系统的不锈钢车，红色色带' }),
    M({ id: 'hk-k', maps: ['hk'], name: '港铁 K-Stock（现代 Rotem）', short: 'K-Stock', from: 2001, to: 2012, cap: 330, price: 560, ops: 0.93, look: 'whiteNew', desc: '将军澳线与东涌线的新车' }),
    M({ id: 'hk-q', maps: ['hk'], name: '港铁 Q-Train（中车长客）', short: 'Q-Train', from: 2020, to: 9999, cap: 330, price: 520, ops: 0.84, look: 'paint', desc: '更新换代的新列车' }),
    // 台北
    M({ id: 'tp-c301', maps: ['tp'], name: '台北捷运 C301 型（川崎重工）', short: 'C301', from: 1994, to: 2004, cap: 290, price: 560, ops: 0.98, max: 6, look: 'steel', lookX: { band: '#1a5aa6' }, desc: '高运量系统首批车辆' }),
    M({ id: 'tp-c371', maps: ['tp'], name: '台北捷运 C371 型', short: 'C371', from: 2004, to: 2013, cap: 290, price: 520, ops: 0.92, max: 6, look: 'whiteNew', desc: '新庄线、芦洲线等的车辆' }),
    M({ id: 'tp-c381', maps: ['tp'], name: '台北捷运 C381 型', short: 'C381', from: 2012, to: 9999, cap: 290, price: 500, ops: 0.86, max: 6, look: 'paint', desc: '信义线、松山线的新车' }),
    // 巴黎
    M({ id: 'pa-m1', maps: ['pa'], name: '巴黎地铁 M1 木质车', short: 'M1', from: 1900, to: 1910, cap: 160, price: 100, ops: 1.05, life: 30, max: 6, kmh: 40, look: 'wood', desc: '1900 年开通时的木质车厢' }),
    M({ id: 'pa-st', maps: ['pa'], name: '巴黎地铁 Sprague-Thomson', short: 'Sprague', from: 1908, to: 1937, cap: 180, price: 120, ops: 1, life: 50, max: 6, kmh: 70, look: 'green', desc: '全钢车身，墨绿涂装，服役半个多世纪' }),
    M({ id: 'pa-mp59', maps: ['pa'], name: '巴黎地铁 MP 59（胶轮）', short: 'MP 59', from: 1956, to: 1966, cap: 210, price: 220, ops: 0.98, max: 6, look: 'classicLine', lookX: { body: '#2c5aa0', band: '#e9e5d6' }, desc: '胶轮车，加速快、噪声小' }),
    M({ id: 'pa-mf67', maps: ['pa'], name: '巴黎地铁 MF 67', short: 'MF 67', from: 1967, to: 1978, cap: 220, price: 220, ops: 0.97, max: 6, look: 'classicLine', lookX: { body: '#3c6fb4', band: '#f0eee6' }, desc: '钢轮车的大规模更新' }),
    M({ id: 'pa-mf77', maps: ['pa'], name: '巴黎地铁 MF 77', short: 'MF 77', from: 1978, to: 1990, cap: 230, price: 260, ops: 0.95, max: 6, look: 'white', desc: '白色车身，7、8、13 号线' }),
    M({ id: 'pa-mp89', maps: ['pa'], name: '巴黎地铁 MP 89（胶轮）', short: 'MP 89', from: 1995, to: 2007, cap: 230, price: 320, ops: 0.9, max: 6, look: 'whiteNew', desc: '贯通客室的胶轮车，14 号线无人驾驶' }),
    M({ id: 'pa-mf01', maps: ['pa'], name: '巴黎地铁 MF 01', short: 'MF 01', from: 2008, to: 2018, cap: 240, price: 340, ops: 0.86, max: 6, look: 'whiteNew', desc: '钢轮线路的新一代车' }),
    M({ id: 'pa-mp14', maps: ['pa'], name: '巴黎地铁 MP 14', short: 'MP 14', from: 2019, to: 9999, cap: 240, price: 380, ops: 0.78, max: 8, look: 'future', desc: '全自动运行的胶轮车' }),
    // 伦敦
    M({ id: 'ld-steam', maps: ['ld'], name: '大都会铁路蒸汽列车', short: '蒸汽列车', from: 1860, to: 1906, cap: 150, price: 90, ops: 1.25, life: 20, max: 6, kmh: 40, look: 'wood', lookX: { body: '#6b3a2a' }, desc: '煤烟弥漫的隧道里跑的木质车厢，1905 年起被电气列车取代' }),
    M({ id: 'ld-padded', maps: ['ld'], name: '深层地铁“软包车厢”', short: '软包车厢', from: 1890, to: 1910, cap: 110, price: 80, ops: 1.1, life: 25, max: 4, kmh: 40, look: 'wood', desc: '世界第一批深层地铁电动车，窗户极小，乘客戏称为软包病房' }),
    M({ id: 'ld-gate', maps: ['ld'], name: '门式车厢（1906 型）', short: '门式车厢', from: 1906, to: 1924, cap: 150, price: 100, ops: 1.05, life: 30, max: 6, kmh: 50, look: 'wood', lookX: { body: '#7a2e2a' }, desc: '车厢两端的铁栅门由专人开关，每站要花很长时间' }),
    M({ id: 'ld-std', maps: ['ld'], name: '标准型车（1923 型）', short: '标准型', from: 1923, to: 1938, cap: 170, price: 120, ops: 1, life: 35, max: 7, kmh: 60, look: 'classicLine', lookX: { body: '#a11e22', band: '#e7dcc4' }, desc: '气动车门的深红色车厢，服役到 1960 年代' }),
    M({ id: 'ld-38', maps: ['ld'], name: '1938 型车', short: '1938 型', from: 1938, to: 1959, cap: 190, price: 150, ops: 0.98, life: 40, max: 7, kmh: 70, look: 'classicLine', lookX: { body: '#a11e22', band: '#e7dcc4' }, desc: '流线型车头，电机藏在地板下，被视为深层地铁的经典' }),
    M({ id: 'ld-59', maps: ['ld'], name: '1959 / 1967 型铝合金车', short: '铝合金车', from: 1959, to: 1983, cap: 200, price: 230, ops: 0.96, life: 40, max: 8, kmh: 70, look: 'steel', lookX: { band: '#c8102e' }, desc: '银色车身；1967 型用于维多利亚线，是世界最早的自动驾驶地铁之一' }),
    M({ id: 'ld-s60', maps: ['ld'], name: '大都会线 A60 型', short: 'A60', from: 1960, to: 1990, cap: 240, price: 260, ops: 0.96, life: 50, max: 8, kmh: 80, look: 'steel', desc: '地下浅埋线路用的大断面车，车内可以站很多人' }),
    M({ id: 'ld-92', maps: ['ld'], name: '1992 / 1996 型车', short: '1996 型', from: 1992, to: 2008, cap: 220, price: 340, ops: 0.9, life: 35, max: 8, kmh: 90, look: 'whiteNew', lookX: { band: '#c8102e' }, desc: '红白蓝涂装，朱比利线延伸段用的是自动驾驶版本' }),
    M({ id: 'ld-dlr', maps: ['ld'], name: '码头区轻轨 B 型', short: '轻轨 B 型', from: 1991, to: 9999, cap: 180, price: 260, ops: 0.82, life: 30, max: 4, kmh: 80, look: 'paint', desc: '无人驾驶的小型轻轨车，便宜，但运力有限' }),
    M({ id: 'ld-s', maps: ['ld'], name: 'S 型车（S Stock）', short: 'S 型车', from: 2009, to: 9999, cap: 270, price: 420, ops: 0.84, life: 35, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#c8102e' }, desc: '贯通客室、空调，用于大都会线、区域线与内环线' }),
    M({ id: 'ld-345', maps: ['ld'], fastStock: true, name: '伊丽莎白线 345 型', short: '345 型', from: 2017, to: 9999, cap: 340, price: 520, ops: 0.84, life: 35, max: 8, kmh: 140, look: 'paint', lookX: { band: '#6950a1' }, desc: '200 米长的大容量列车，时速 140 公里' }),
    // 上海
    M({ id: 'sh-ac01', maps: ['sh'], name: '上海地铁 AC01 型（德国制造）', short: 'AC01', from: 1993, to: 1999, cap: 310, price: 600, ops: 0.98, look: 'white', lookX: { band: '#d52b1e' }, desc: '1 号线首批引进车' }),
    M({ id: 'sh-a', maps: ['sh'], name: '上海地铁 A 型（国产化）', short: '上海 A 型', from: 2003, to: 9999, cap: 310, price: 420, ops: 0.9, look: 'whiteNew', desc: '国产化后的大运量车' }),
    M({ id: 'sh-16', maps: ['sh'], fastStock: true, name: '上海地铁 16 号线快车型', short: '16 号线快车', from: 2013, to: 9999, cap: 300, price: 480, ops: 0.9, kmh: 120, look: 'paint', desc: '最高 120 km/h 的郊区快线车' }),
    // 北京
    M({ id: 'bj-dk', maps: ['bj'], name: '北京地铁 DK 系列（长春客车厂）', short: 'DK 系列', from: 1969, to: 2000, cap: 240, price: 200, ops: 1, max: 6, look: 'classicLine', desc: '1 号线、环线的早期国产车' }),
    M({ id: 'bj-sfm04', maps: ['bj'], name: '北京地铁 SFM04 型', short: 'SFM04', from: 2002, to: 2008, cap: 250, price: 340, ops: 0.96, max: 6, look: 'steel', desc: '13 号线、八通线的不锈钢车' }),
    M({ id: 'bj-b', maps: ['bj'], name: '北京地铁 B 型（4 号线等）', short: '北京 B 型', from: 2008, to: 9999, cap: 250, price: 360, ops: 0.9, look: 'whiteNew', desc: '奥运前后新线的车型' }),
    M({ id: 'bj-a', maps: ['bj'], name: '北京地铁 A 型（6 号线、14 号线）', short: '北京 A 型', from: 2012, to: 9999, cap: 310, price: 420, ops: 0.88, look: 'paint', desc: '大运量干线车' }),
    // 东京
    M({ id: 'tk-1000', maps: ['tk'], name: '东京地下铁道 1000 形', short: '1000 形', from: 1927, to: 1938, cap: 170, price: 120, ops: 1, life: 40, max: 6, kmh: 50, look: 'classicLine', lookX: { era: 'early', body: '#f2b100', band: '#3a3634' }, desc: '银座线开通时的黄色车' }),
    M({ id: 'tk-300', maps: ['tk'], name: '营团 300 形（丸之内线）', short: '300 形', from: 1953, to: 1962, cap: 210, price: 200, ops: 1, max: 6, look: 'classicLine', lookX: { body: '#d13a33', band: '#f2f0e6' }, desc: '红色车身配白带' }),
    M({ id: 'tk-2000', maps: ['tk'], name: '营团 2000 形（银座线）', short: '2000 形', from: 1958, to: 1968, cap: 200, price: 190, ops: 1, max: 6, look: 'classicLine', lookX: { body: '#f5b301', band: '#5a4a2c' }, desc: '银座线的黄色车' }),
    M({ id: 'tk-5000', maps: ['tk'], name: '营团 5000 系（不锈钢）', short: '5000 系', from: 1964, to: 1981, cap: 250, price: 260, ops: 0.97, look: 'steel', desc: '东西线等的不锈钢车' }),
    M({ id: 'tk-01', maps: ['tk'], name: '营团 01 系', short: '01 系', from: 1983, to: 1997, cap: 220, price: 300, ops: 0.94, max: 6, look: 'steel', desc: '银座线的新一代车' }),
    M({ id: 'tk-05', maps: ['tk'], name: '营团 05 系', short: '05 系', from: 1988, to: 2004, cap: 250, price: 320, ops: 0.92, look: 'steel', desc: '东西线的铝合金车' }),
    M({ id: 'tk-10000', maps: ['tk'], name: '东京地铁 10000 系', short: '10000 系', from: 2006, to: 2016, cap: 250, price: 380, ops: 0.88, look: 'whiteNew', desc: '有乐町线、副都心线' }),
    M({ id: 'tk-n1000', maps: ['tk'], name: '东京地铁 1000 系（复古涂装）', short: '新 1000 系', from: 2012, to: 2017, cap: 220, price: 360, ops: 0.86, max: 6, look: 'paint', lookX: { body: '#f2b100', band: '#3a3634' }, desc: '银座线的复古黄色新车' }),
    M({ id: 'tk-13000', maps: ['tk'], name: '东京地铁 13000 系', short: '13000 系', from: 2016, to: 9999, cap: 250, price: 400, ops: 0.84, look: 'paint', desc: '日比谷线的新车' }),
    // 首尔
    M({ id: 'se-1000', maps: ['se'], name: '首尔地铁 1000 型电动车', short: '1000 型', from: 1972, to: 1998, cap: 300, price: 480, ops: 1.03, life: 30, max: 10, look: 'paint', lookX: { body: '#b8352e', band: '#efe0c0', roof: '#8a8f94' }, desc: '1 号线通车时从日本引进的宽车体钢制电动车，红色车身配奶油色带，和国铁的直通线共用' }),
    M({ id: 'se-2000', maps: ['se'], name: '首尔地铁 2000 型不锈钢电动车', short: '2000 型', from: 1980, to: 2010, cap: 310, price: 470, ops: 1, life: 35, max: 10, kmh: 100, look: 'steel', lookX: { band: '#00a84d' }, desc: '2 号线开通时国产的不锈钢车，车身两侧一道线路色带，最高时速 100 km' }),
    M({ id: 'se-vvvf', maps: ['se'], name: '首尔地铁变频调速电动车', short: '变频车', from: 1993, to: 9999, cap: 310, price: 500, ops: 0.92, max: 10, kmh: 100, look: 'white', lookX: { band: '#996cac' }, desc: '第二期地铁（5–8 号线）使用的变频调速不锈钢车，更省电' }),
    M({ id: 'se-auto', maps: ['se'], name: '无人驾驶电动车（新盆唐线）', short: '无人驾驶', from: 2010, to: 9999, cap: 300, price: 520, ops: 0.86, max: 6, kmh: 110, look: 'future', lookX: { band: '#d4003b' }, desc: '2011 年新盆唐线开通时使用的无人驾驶列车，车头是整面玻璃' }),
    // 莫斯科
    M({ id: 'ms-a', maps: ['ms'], name: '莫斯科 А 型钢制电动车', short: 'А 型车', from: 1935, to: 1965, cap: 240, price: 320, ops: 1.08, life: 30, max: 6, look: 'paint', lookX: { body: '#b79f6b', band: '#8d2424', roof: '#5a5f66' }, desc: '1935 年莫斯科首条地铁通车时的经典米黄配酒红宽体车，车厢宽敞、车门多' }),
    M({ id: 'ms-ezh', maps: ['ms'], name: '81-717「号码车」电动车', short: '81-717 型', from: 1966, to: 2012, cap: 295, price: 380, ops: 0.98, life: 35, max: 8, look: 'paint', lookX: { body: '#2c6aa0', band: '#eef2f6', roof: '#6f7782' }, desc: '莫斯科地铁标志性的蓝色带白条「号码车」，极耐严寒、支撑全城高密度发车数十年' }),
    M({ id: 'ms-rusich', maps: ['ms'], name: '81-740「鲁西奇」铰接电动车', short: '鲁西奇', from: 2003, to: 2020, cap: 310, price: 450, ops: 0.90, max: 8, look: 'steel', lookX: { band: '#0078be' }, desc: '适应莫斯科严冬地面与高架段的铰接不锈钢列车，车厢保温与空调性能大幅提升' }),
    M({ id: 'ms-moskva', maps: ['ms'], name: '81-775「莫斯科-2020」宽体车', short: '莫斯科-2020', from: 2017, to: 9999, cap: 330, price: 510, ops: 0.84, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#ef161e' }, desc: '全贯通宽门静音列车，大环线与主干线主力车型，高峰上下客效率极高' }),
    // 苏州
    M({ id: 'su-b5', maps: ['su', 'su2000'], name: '苏州地铁 B 型车（1 号线，5 节）', short: '苏州 B 型 5 节', from: 2011, to: 9999, cap: 250, price: 360, ops: 0.92, max: 5, look: 'whiteNew', lookX: { band: '#84c341' }, desc: '2012 年 1 号线通车时的 B 型车，5 节编组，车体饰有苏州园林的花窗图案（车型数据为近似）' }),
    M({ id: 'su-b6', maps: ['su', 'su2000'], name: '苏州地铁 6 节 B 型车（3、4 号线）', short: '苏州 B 型 6 节', from: 2016, to: 9999, cap: 250, price: 380, ops: 0.9, max: 6, look: 'paint', lookX: { band: '#f39800' }, desc: '4 号线、3 号线以后的 6 节 B 型车，运量比 1 号线的 5 节车大（车型数据为近似）' }),
    // 成都：1、2 号线 B 型车，随后开放 A 型车、机场快车与全自动列车。
    M({ id: 'qd-b', maps: ['qd','qd2010'], name: '青岛地铁 B 型车（2、3 号线）', short: '青岛 B 型', from: 2014, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#0098d8' }, desc: '2015 年 3 号线通车时的 6 节 B 型车，2 号线也用同类车型' }),
    M({ id: 'qd-fast', maps: ['qd','qd2010'], fastStock: true, name: '120 km/h 快线列车（11、13 号线）', short: '青岛快线', from: 2017, to: 9999, cap: 250, price: 420, ops: 0.95, max: 4, kmh: 120, look: 'paint', lookX: { band: '#7ac143' }, desc: '通往鳌山卫和西海岸南部的 11、13 号线用的 4 节 B 型车，站距大、速度快' }),
    M({ id: 'qd-8', maps: ['qd','qd2010'], fastStock: true, name: '8 号线跨海快车', short: '8 号线快车', from: 2019, to: 9999, cap: 260, price: 480, ops: 0.9, max: 6, kmh: 120, look: 'future', lookX: { band: '#e5007f' }, desc: '2020 年从海底穿过胶州湾北部、通往胶东机场的 8 号线用的 6 节 B 型车（车型数据为近似）' }),
    M({ id: 'cd-b', maps: ['cd','cd2010'], name: '成都地铁 B 型车（1、2 号线）', short: '成都 B 型', from: 2008, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#2a66c2' }, desc: '2010 年 1 号线通车时的 6 节 B 型车，2 号线也用同一车型' }),
    M({ id: 'cd-a', maps: ['cd','cd2010'], name: '成都地铁 A 型车', short: '成都 A 型', from: 2014, to: 9999, cap: 310, price: 400, ops: 0.88, max: 8, look: 'whiteNew', lookX: { band: '#e4007f' }, desc: '3、4、7 号线以后的大运量 A 型车，7 号线环线为 8 节编组' }),
    M({ id: 'cd-a18', maps: ['cd','cd2010'], fastStock: true, name: '18 号线 A 型快车', short: '18 号线快车', from: 2019, to: 9999, cap: 300, price: 480, ops: 0.9, max: 8, kmh: 120, look: 'paint', lookX: { band: '#00578a' }, desc: '通往天府新区与天府国际机场的 18 号线用的 8 节 A 型车，站距大、速度快' }),
    M({ id: 'cd-auto', maps: ['cd','cd2010'], name: '全自动运行列车（9 号线）', short: '9 号线无人驾驶', from: 2019, to: 9999, cap: 310, price: 520, ops: 0.8, max: 8, look: 'future', lookX: { band: '#e0b74b' }, desc: '2020 年 9 号线通车时成都第一批全自动运行的 8 节 A 型车' }),
    // 重庆（v3.8，地铁与跨座式单轨）：地铁从 1 号线的 B 型车到 As 型车；跨座式单轨（sys 'mono'，2000 年起可建）有 2 号线引进日立技术的单轨车与 3 号线的国产化单轨车
    M({ id: 'cq-b', maps: ['cq','cq2004'], name: '重庆地铁 B 型车（1 号线）', short: '重庆 B 型', from: 2010, to: 9999, cap: 250, price: 360, ops: 0.92, max: 6, look: 'whiteNew', lookX: { band: '#e4002b' }, desc: '2011 年 1 号线通车时的 6 节 B 型车，6 号线早期也用 B 型车' }),
    M({ id: 'cq-as', maps: ['cq','cq2004'], fastStock: true, name: '重庆地铁 As 型车', short: '重庆 As 型', from: 2016, to: 9999, cap: 290, price: 420, ops: 0.88, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#7a4b9c' }, desc: '5、10 号线以后的 As 型车，车宽 3 m、车身比 A 型短，8 节编组，最高 100 km/h，适合坡大弯多的山城线路' }),
    M({ id: 'cq-mono2', maps: ['cq','cq2004'], sys: 'mono', name: '跨座式单轨车（2 号线，日立技术）', short: '2 号线单轨', from: 2000, to: 2018, cap: 150, price: 300, ops: 0.95, life: 30, max: 6, kmh: 75, look: 'paint', lookX: { body: '#e9eef0', band: '#00a651' }, desc: '2005 年 2 号线通车时的跨座式单轨车，长春客车厂引进日立技术制造，橡胶轮跨在轨道梁上行驶，爬坡和过弯能力强、噪声小；起初 4 节编组，后来加长到 6 节' }),
    M({ id: 'cq-mono3', maps: ['cq','cq2004'], sys: 'mono', name: '跨座式单轨车（3 号线，国产化）', short: '3 号线单轨', from: 2010, to: 9999, cap: 155, price: 320, ops: 0.9, max: 8, kmh: 75, look: 'whiteNew', lookX: { band: '#0072bc' }, desc: '2011 年 3 号线通车时的国产化单轨车，后来改为 8 节编组；3 号线是世界上运营里程最长的跨座式单轨线路之一' }),
    // ---------------- 各城特色快速与市域车型（100 / 120 / 140 / 160 km/h，贴合本地历史，里程解锁提速后同步开放） ----------------
    // 首尔：国铁 1000 系抵抗车 → Korail 311000 系广域电铁 → AREX 机场快线 → GTX 广域急行
    M({ id: 'se-korail100', maps: ['se'], fastStock: true, name: '韩国国铁 1000 系抵抗车', short: '国铁 1000 系', from: 1974, to: 9999, cap: 300, price: 470, ops: 1.01, life: 35, max: 10, kmh: 100, look: 'paint', lookX: { body: '#c4322b', band: '#efe2c6', roof: '#8c929a' }, desc: '1974 年首都圈电铁 1 号线京仁·京釜直通段配属的抵抗控制宽体车，最高 100 km/h' }),
    M({ id: 'se-korail311', maps: ['se'], fastStock: true, name: 'Korail 311000 系广域电铁', short: '311000 系', from: 1996, to: 9999, cap: 305, price: 495, ops: 0.93, life: 35, max: 10, kmh: 120, look: 'steel', lookX: { band: '#0052a4' }, desc: '首都圈广域电铁主力变频车，承担京仁线急行与跨市快速通勤，最高 120 km/h' }),
    M({ id: 'se-arex', maps: ['se'], fastStock: true, name: '仁川机场铁路 AREX 直通车', short: 'AREX 机场快线', from: 2007, to: 9999, cap: 265, price: 510, ops: 0.91, life: 35, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0090d2' }, desc: '串联首尔站、金浦机场与仁川机场的机场快线列车，大站距高速运行，最高 140 km/h' }),
    M({ id: 'se-gtx', maps: ['se'], fastStock: true, name: 'GTX 广域急行铁路 EMU-180', short: 'GTX 急行车', from: 2024, to: 9999, cap: 275, price: 550, ops: 0.88, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#9a6292' }, desc: '首都圈大深度广域急行铁路（GTX-A）高速通勤动车组，贯穿汉江南北大站距走廊' }),
    // 广州—佛山：2 号线提速 A 型 → 3 号线 120 快车 → 广佛肇城际 CRH6A → 18/22 号线市域 D 型
    M({ id: 'gz-a100', maps: ['gz', 'gf'], fastStock: true, name: '广州地铁 2/8 号线提速 A 型车', short: '广州提速 A 型', from: 2002, to: 9999, cap: 310, price: 440, ops: 0.92, max: 8, kmh: 100, look: 'white', lookX: { band: '#00629b' }, desc: '大运量 A 型快车，适合南北中轴与跨区快速干线，最高 100 km/h' }),
    M({ id: 'gz-b3', maps: ['gz', 'gf'], fastStock: true, name: '广州地铁 3 号线 B 型快车', short: '3 号线快车', from: 2005, to: 9999, cap: 255, price: 455, ops: 0.94, max: 6, kmh: 120, look: 'whiteNew', lookX: { band: '#eca154' }, desc: '国内首条 120 km/h 地铁快线（3 号线）使用的 B 型车，串联天河、番禺与白云机场' }),
    M({ id: 'gz-c140', maps: ['gz', 'gf'], fastStock: true, name: '广佛肇城际 CRH6A 动车组', short: '广佛城际车', from: 2016, to: 9999, cap: 265, price: 485, ops: 0.93, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#1e6bb8' }, desc: '珠三角城际公交化运营的 140 km/h 快速动车组，适合广佛跨城大站快线' }),
    M({ id: 'gz-d18', maps: ['gz', 'gf'], fastStock: true, name: '广州地铁 18/22 号线市域 D 型车', short: '18 号线 D 型', from: 2021, to: 9999, cap: 270, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#0047ba' }, desc: '粤港澳大湾区首款 160 km/h 全地下市域 D 型车，直通南沙万顷沙与广州南站' }),
    // 上海：11 号线 A 型 → 16 号线（已有）→ 金山铁路动车 → 机场联络线市域 C 型
    M({ id: 'sh-11', maps: ['sh'], fastStock: true, name: '上海地铁 11 号线 A 型快车', short: '11 号线 A 型', from: 2009, to: 9999, cap: 310, price: 450, ops: 0.91, max: 8, kmh: 100, look: 'whiteNew', lookX: { band: '#76232f' }, desc: '首条跨省通往昆山花桥的 100 km/h A 型干线列车，兼顾大运量与长距离通勤' }),
    M({ id: 'sh-js', maps: ['sh'], fastStock: true, name: '金山铁路 CRH6A 市域动车', short: '金山铁路动车', from: 2012, to: 9999, cap: 270, price: 490, ops: 0.93, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0068b7' }, desc: '上海南站至金山卫市域铁路公交化运营的 140 km/h 快速动车组' }),
    M({ id: 'sh-air', maps: ['sh'], fastStock: true, name: '上海机场联络线市域 C 型车', short: '机场联络线 C 型', from: 2024, to: 9999, cap: 265, price: 530, ops: 0.88, max: 8, kmh: 160, look: 'future', lookX: { band: '#2b5f8e' }, desc: '串联虹桥与浦东两大枢纽的 160 km/h 市域 C 型动车组' }),
    // 北京：首都机场线快轨 → 19 号线 A 型快车 → 北京市郊铁路动车 → 大兴机场线市域 D 型
    M({ id: 'bj-air1', maps: ['bj'], fastStock: true, name: '首都机场线 QKZ5 快轨车', short: '首都机场快轨', from: 2008, to: 9999, cap: 245, price: 430, ops: 0.93, max: 6, kmh: 100, look: 'steel', lookX: { band: '#a192b2' }, desc: '2008 年奥运前开通的首都机场直线电机快轨列车，最高 100 km/h' }),
    M({ id: 'bj-19', maps: ['bj'], fastStock: true, name: '北京地铁 19 号线 A 型快车', short: '19 号线快车', from: 2021, to: 9999, cap: 310, price: 470, ops: 0.88, max: 8, kmh: 120, look: 'paint', lookX: { band: '#d6abc1' }, desc: '贯穿中心城区的南北大站快线 8 节 A 型车，最高 120 km/h' }),
    M({ id: 'bj-s2', maps: ['bj'], fastStock: true, name: '北京市郊铁路 S2 / 怀密线动车', short: '市郊铁路动车', from: 2008, to: 9999, cap: 260, price: 480, ops: 0.94, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#00629b' }, desc: '用于长距离市郊通勤的 140 km/h 动车组，大站距走廊表现突出' }),
    M({ id: 'bj-dx', maps: ['bj'], fastStock: true, name: '大兴机场线市域 D 型车', short: '大兴机场 D 型', from: 2019, to: 9999, cap: 260, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#0049a5' }, desc: '国内首条 160 km/h 全自动市域机场快线列车，流线型车头，直通大兴国际机场' }),
    // 东京：国铁 103 系直通车 → JR E233 系快速 → 筑波快线 TX-2000 → 京成 Skyliner AE 形
    M({ id: 'tk-jnr103', maps: ['tk'], fastStock: true, name: '国铁 103 / 201 系直通通勤车', short: '国铁 103 系', from: 1964, to: 9999, cap: 285, price: 340, ops: 0.98, life: 35, max: 10, kmh: 100, look: 'paint', lookX: { body: '#f39800', band: '#ffffff' }, desc: '与营团东西线、千代田线直通运转的国铁主力通勤电车，最高 100 km/h' }),
    M({ id: 'tk-e231', maps: ['tk'], fastStock: true, name: 'JR 东日本 E231 / E233 系快车', short: 'E233 系快车', from: 2000, to: 9999, cap: 295, price: 420, ops: 0.89, life: 35, max: 10, kmh: 120, look: 'steel', lookX: { band: '#009944' }, desc: '首都圈湘南新宿线与中央线快速主力 120 km/h 宽体不锈钢通勤电车' }),
    M({ id: 'tk-tx', maps: ['tk'], fastStock: true, name: '筑波快线 TX-2000 系交直流快车', short: '筑波快线 TX', from: 2005, to: 9999, cap: 270, price: 460, ops: 0.91, life: 35, max: 8, kmh: 140, look: 'steel', lookX: { band: '#c8102e' }, desc: '秋叶原直通筑波的高速都市铁道列车，加速迅猛、最高 130–140 km/h' }),
    M({ id: 'tk-skyliner', maps: ['tk'], fastStock: true, name: '京成 AE 形 Skyliner 空港特急', short: 'Skyliner AE', from: 2010, to: 9999, cap: 250, price: 520, ops: 0.9, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#003087' }, desc: '成田天空接入线专用 160 km/h 空港特急列车，日本在来线最高商业时速' }),
    // 香港：九铁 SP1900 千九 → 东铁 MLR/R-Train（已有 120）→ 机场快线 CAF → 动感号高速市域车
    M({ id: 'hk-sp1900', maps: ['hk'], fastStock: true, name: '九铁 SP1900「千九」列车', short: '千九 SP1900', from: 2001, to: 9999, cap: 315, price: 520, ops: 0.91, max: 8, kmh: 100, look: 'steel', lookX: { band: '#9a3b26' }, desc: '西铁线与屯马线主力通勤列车，车厢宽敞，最高 100–120 km/h' }),
    M({ id: 'hk-caf', maps: ['hk'], fastStock: true, name: '机场快线 / 东涌线 CAF 列车', short: '机场快线 CAF', from: 1998, to: 9999, cap: 275, price: 550, ops: 0.92, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#00888a' }, desc: '1998 年赤鱲角机场启用时配属的 135–140 km/h 机场快线与东涌线高速列车' }),
    M({ id: 'hk-vibrant', maps: ['hk'], fastStock: true, name: '港铁「动感号」高速城际车', short: '动感号快车', from: 2018, to: 9999, cap: 260, price: 580, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#f15a24' }, desc: '银橙涂装高速城际动车组，适用于大站距跨境与机场高速走廊' }),
    // 伦敦：S 型车（已有 100）→ 英国铁路 315 型市郊车 → 伊丽莎白线 345 型（已有 140）→ 395 型标枪高速车
    M({ id: 'ld-313', maps: ['ld'], fastStock: true, name: '英国铁路 313 / 315 型市郊车', short: 'BR 315 市郊车', from: 1976, to: 9999, cap: 255, price: 360, ops: 0.95, life: 40, max: 8, kmh: 120, look: 'classicLine', lookX: { body: '#2a528a', band: '#e8e4d8' }, desc: '大伦敦近郊电气化通勤干线（Overground 前身）主力 120 km/h 列车' }),
    M({ id: 'ld-395', maps: ['ld'], fastStock: true, name: '东南铁路 395 型「标枪」快车', short: '395 型标枪', from: 2009, to: 9999, cap: 260, price: 530, ops: 0.88, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#003893' }, desc: '日立制造的伦敦奥运高速通勤列车，经 HS1 线高速穿梭圣潘克拉斯与肯特' }),
    // 巴黎：RER MS 61 → RER MI 79 → RER MI 2N 双层快车 → RER NG
    M({ id: 'pa-ms61', maps: ['pa'], fastStock: true, name: '巴黎 RER MS 61 郊区快车', short: 'RER MS 61', from: 1967, to: 9999, cap: 285, price: 320, ops: 0.97, life: 40, max: 8, kmh: 100, look: 'classicLine', lookX: { body: '#2b5ca8', band: '#d92b2b' }, desc: 'RER A 线首代专用大运量市郊快铁列车，最高 100 km/h' }),
    M({ id: 'pa-mi79', maps: ['pa'], fastStock: true, name: '巴黎 RER MI 79 互通快车', short: 'RER MI 79', from: 1980, to: 9999, cap: 290, price: 360, ops: 0.94, life: 40, max: 8, kmh: 120, look: 'white', lookX: { band: '#1e4a8d' }, desc: 'RATP 与 SNCF 联合开发的双电压 RER B 线快车，直通戴高乐机场，最高 120 km/h' }),
    M({ id: 'pa-mi2n', maps: ['pa'], fastStock: true, name: '巴黎 RER MI 2N 双层快车', short: 'RER MI 2N', from: 1996, to: 9999, cap: 325, price: 430, ops: 0.9, life: 40, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0055c8' }, desc: '双层三门大运量 RER A/E 线快速列车，最高 140 km/h，应对巴黎极高通勤客流' }),
    M({ id: 'pa-ng', maps: ['pa'], fastStock: true, name: '法兰西岛 RER NG 新一代快车', short: 'RER NG', from: 2023, to: 9999, cap: 315, price: 490, ops: 0.84, life: 40, max: 8, kmh: 160, look: 'future', lookX: { band: '#00a1de' }, desc: '阿尔斯通为 RER E/D 线及大巴黎快线打造的新一代高速贯通列车' }),
    // 纽约：R44 宽体快车 → LIRR M1/M3 市郊车 → LIRR M7/M9 → 东北走廊快铁
    M({ id: 'ny-r44', maps: ['ny', 'ny1990'], fastStock: true, name: '纽约地铁 R44 型高速快车', short: 'R44 快车', from: 1971, to: 9999, cap: 265, price: 760, ops: 0.96, life: 40, max: 8, kmh: 100, look: 'steel', lookX: { band: '#0039a6' }, desc: '曾创下纽约地铁速度纪录的 75 英尺宽体快车，适合长距离快慢车干线' }),
    M({ id: 'ny-m1', maps: ['ny', 'ny1990'], fastStock: true, name: '长岛铁路 M1 / M3「大都会」车', short: 'LIRR M1/M3', from: 1968, to: 9999, cap: 270, price: 820, ops: 0.95, life: 40, max: 8, kmh: 120, look: 'steel', lookX: { band: '#f7a600' }, desc: '巴德制造的长岛铁路与大都会北铁不锈钢市郊电车，最高 120–130 km/h' }),
    M({ id: 'ny-m7', maps: ['ny', 'ny1990'], fastStock: true, name: '长岛 / 大都会北铁 M7 / M9 市郊车', short: 'LIRR M7/M9', from: 2002, to: 9999, cap: 280, price: 920, ops: 0.89, life: 40, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0039a6' }, desc: '21 世纪纽约都市圈市郊快铁主力，最高 140 km/h' }),
    M({ id: 'ny-acela', maps: ['ny', 'ny1990'], fastStock: true, name: '东北走廊区域高速快铁', short: '东北走廊快铁', from: 2000, to: 9999, cap: 260, price: 980, ops: 0.9, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#c8102e' }, desc: '新泽西捷运与东北走廊干线高速市郊列车，最高 160 km/h' }),
    // 莫斯科：81-720 亚乌扎 → ЭР2 市郊电车 → ЭС2Г 燕子号 MCC → ЭГ2Тв 伊沃尔加 MCD
    M({ id: 'ms-yauza', maps: ['ms'], fastStock: true, name: '81-720「亚乌扎」快速地铁车', short: '亚乌扎 100', from: 1998, to: 9999, cap: 300, price: 460, ops: 0.93, max: 8, kmh: 100, look: 'steel', lookX: { band: '#e3a812' }, desc: '1990 年代末研制的 100 km/h 不锈钢流线型地铁车，适合远郊大站距线路' }),
    M({ id: 'ms-er2', maps: ['ms'], fastStock: true, name: 'ЭР2 / ЭД4М 莫斯科市郊电车', short: 'ЭР2 市郊车', from: 1962, to: 9999, cap: 285, price: 420, ops: 0.97, life: 40, max: 10, kmh: 120, look: 'green', lookX: { body: '#2f6b3f', band: '#d8c89c' }, desc: '苏联经典绿色宽体市郊电气化列车（Электричка），最高 120 km/h' }),
    M({ id: 'ms-lastochka', maps: ['ms'], fastStock: true, name: 'ЭС2Г「燕子号」中央环线快车', short: '燕子号 MCC', from: 2016, to: 9999, cap: 275, price: 510, ops: 0.89, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#e21a1a' }, desc: '莫斯科中央环线（MCC）专用高速市域动车组，最高 140–160 km/h' }),
    M({ id: 'ms-ivolga', maps: ['ms'], fastStock: true, name: 'ЭГ2Тв「伊沃尔加」MCD 快车', short: '伊沃尔加 MCD', from: 2019, to: 9999, cap: 290, price: 540, ops: 0.86, max: 8, kmh: 160, look: 'future', lookX: { band: '#ff6a00' }, desc: '莫斯科中央直径线（MCD）专用高速通勤动车组，宽门快启、最高 160 km/h' }),
    // 深圳：3 号线提速车 → 11 号线（已有 120）→ 14 号线东部快车 → 深大城际市域 D 型
    M({ id: 'sz-a100', maps: ['sz'], fastStock: true, name: '深圳地铁 3 / 6 号线 B 型提速车', short: '深圳提速 B 型', from: 2011, to: 9999, cap: 260, price: 420, ops: 0.91, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#00a9e0' }, desc: '关外长距离通勤干线用的 100 km/h 提速 B 型车' }),
    M({ id: 'sz-d140', maps: ['sz'], fastStock: true, name: '深圳地铁 14 号线东部快线车', short: '14 号线快车', from: 2022, to: 9999, cap: 300, price: 485, ops: 0.87, max: 8, kmh: 140, look: 'paint', lookX: { band: '#f2c75c' }, desc: '福田至坪山全自动快速干线 8 节 A 型车，大站距快跑' }),
    M({ id: 'sz-s160', maps: ['sz'], fastStock: true, name: '深大 / 穗莞深城际市域 D 型车', short: '深大城际 D 型', from: 2025, to: 9999, cap: 265, price: 520, ops: 0.88, max: 8, kmh: 160, look: 'future', lookX: { band: '#0055a5' }, desc: '串联前海、宝安机场与坪山的 160 km/h 粤港澳大湾区市域 D 型车' }),
    // 杭州：AH 型快车 → 16 号线临安快车 → 19 号线机场快线 → 杭海/杭德市域 D 型
    M({ id: 'hz-b100', maps: ['hz'], fastStock: true, name: '杭州地铁 6 号线 AH 型快车', short: '杭州 AH 型', from: 2017, to: 9999, cap: 285, price: 420, ops: 0.89, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#0082ca' }, desc: '富阳与滨江方向使用的 100 km/h 宽体 AH 型车' }),
    M({ id: 'hz-16', maps: ['hz'], fastStock: true, name: '杭州地铁 16 号线临安快线车', short: '16 号线快车', from: 2020, to: 9999, cap: 255, price: 445, ops: 0.9, max: 6, kmh: 120, look: 'paint', lookX: { band: '#ff9e1b' }, desc: '未来科技城至临安的 120 km/h 市域 B 型快车' }),
    M({ id: 'hz-19', maps: ['hz'], fastStock: true, name: '杭州地铁 19 号线机场轨道快线', short: '19 号线快线', from: 2022, to: 9999, cap: 300, price: 490, ops: 0.87, max: 6, kmh: 140, look: 'future', lookX: { band: '#00b2a9' }, desc: '串联杭州西站、杭州东站与萧山机场的快速干线列车' }),
    M({ id: 'hz-s160', maps: ['hz'], fastStock: true, name: '杭州都市圈市域 D 型车', short: '杭州都市圈 D 型', from: 2026, to: 9999, cap: 260, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#2b5b9e' }, desc: '面向杭海、杭德等都市圈市域走廊的 160 km/h 市域 D 型车' }),
    // 武汉：11 号线光谷快车 → 阳逻/16 号线快车 → 19 号线市域快车 → 武汉都市圈 D 型
    M({ id: 'wh-11', maps: ['wh'], fastStock: true, name: '武汉地铁 11 号线光谷快车', short: '11 号线快车', from: 2018, to: 9999, cap: 300, price: 430, ops: 0.89, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#f4d03f' }, desc: '光谷东西走廊 100 km/h A 型快车' }),
    M({ id: 'wh-21', maps: ['wh'], fastStock: true, name: '武汉地铁阳逻 / 16 号线快车', short: '阳逻线快车', from: 2017, to: 9999, cap: 290, price: 455, ops: 0.9, max: 6, kmh: 120, look: 'paint', lookX: { band: '#d81e6f' }, desc: '通往阳逻与汉南的 120 km/h 高架市域快线车' }),
    M({ id: 'wh-s140', maps: ['wh'], fastStock: true, name: '武汉地铁 19 号线市域快车', short: '19 号线快车', from: 2023, to: 9999, cap: 295, price: 490, ops: 0.88, max: 6, kmh: 140, look: 'future', lookX: { band: '#00a896' }, desc: '武汉站至光谷的 140 km/h 快速市域列车' }),
    M({ id: 'wh-s160', maps: ['wh'], fastStock: true, name: '武鄂黄黄市域铁路 D 型车', short: '武汉都市圈 D 型', from: 2026, to: 9999, cap: 260, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#1c5d99' }, desc: '武汉都市圈长距离跨江市域 160 km/h D 型车' }),
    // 南京：郊区快车（已有 100）→ S9 宁高快车 → 宁滁/宁扬市域车 → 南京都市圈 D 型
    M({ id: 'nj-s9', maps: ['nj'], fastStock: true, name: '南京地铁 S9 宁高线快车', short: 'S9 宁高快车', from: 2017, to: 9999, cap: 250, price: 435, ops: 0.9, max: 6, kmh: 120, look: 'paint', lookX: { band: '#ffb81c' }, desc: '跨石臼湖高速飞驰的 120 km/h 市域 B 型快车' }),
    M({ id: 'nj-s4', maps: ['nj'], fastStock: true, name: '宁滁 / 宁扬市域快线车', short: '宁滁市域车', from: 2023, to: 9999, cap: 260, price: 480, ops: 0.89, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0072ce' }, desc: '南京都市圈跨城 140 km/h 市域快速列车' }),
    M({ id: 'nj-s160', maps: ['nj'], fastStock: true, name: '南京都市圈 160 km/h 市域 D 型车', short: '南京市域 D 型', from: 2026, to: 9999, cap: 255, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#1a4f8a' }, desc: '禄口机场与江北新区大站距快线专用的 160 km/h D 型车' }),
    // 成都：10 号线双流机场快车 → 18 号线（已有 120）→ 19 号线双机场 140 快车 → 成资 S3 市域 D 型
    M({ id: 'cd-10', maps: ['cd', 'cd2010'], fastStock: true, name: '成都地铁 10 号线双流机场快车', short: '10 号线机场车', from: 2017, to: 9999, cap: 305, price: 430, ops: 0.89, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#0055a5' }, desc: '市区直通双流机场与新津的 100 km/h A 型快车' }),
    M({ id: 'cd-19', maps: ['cd', 'cd2010'], fastStock: true, name: '成都地铁 19 号线双机场快车', short: '19 号线 140 快车', from: 2023, to: 9999, cap: 290, price: 495, ops: 0.88, max: 8, kmh: 140, look: 'paint', lookX: { band: '#4a90e2' }, desc: '连接双流与天府两大国际机场的 140 km/h 市域 A 型快车' }),
    M({ id: 'cd-s3', maps: ['cd', 'cd2010'], fastStock: true, name: '成眉 / 成资 S 线市域 D 型车', short: '成资 S3 市域车', from: 2024, to: 9999, cap: 260, price: 520, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#1e6b52' }, desc: '成都都市圈跨市 S 线 160 km/h 市域 D 型动车组' }),
    // 重庆：As 型（已有 100）→ 江跳线双流制车 → 城轨快线 15/27 号线 → 成渝市域 D 型
    M({ id: 'cq-jt', maps: ['cq', 'cq2004'], fastStock: true, name: '重庆江跳线双流制市郊车', short: '江跳线双流车', from: 2022, to: 9999, cap: 275, price: 455, ops: 0.9, max: 6, kmh: 120, look: 'whiteNew', lookX: { band: '#0093d0' }, desc: '全国首款交直流双流制 120 km/h 市郊列车，兼顾山城爬坡与郊区高速' }),
    M({ id: 'cq-15', maps: ['cq', 'cq2004'], fastStock: true, name: '重庆城轨快线 15 / 27 号线车', short: '山城快线 15 号', from: 2025, to: 9999, cap: 285, price: 495, ops: 0.88, max: 6, kmh: 140, look: 'paint', lookX: { band: '#0066b3' }, desc: '穿山越岭横贯重庆主城都市区的 140 km/h 城轨快线车' }),
    M({ id: 'cq-s160', maps: ['cq', 'cq2004'], fastStock: true, name: '成渝都市圈市域 D 型车', short: '重庆市域 D 型', from: 2027, to: 9999, cap: 260, price: 525, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#5c2d91' }, desc: '面向壁山、江津与永川等远郊组团的 160 km/h 市域 D 型车' }),
    // 天津：津静市域快线 140（补齐 rapid 制式 140 档）
    M({ id: 'tj-rapid140', maps: ['tj', 'tj2004'], sys: 'rapid', fastStock: true, name: '津静市域快线车（140 km/h）', short: '津静快线', from: 2024, to: 9999, cap: 250, price: 455, ops: 0.91, max: 8, kmh: 140, look: 'paint', lookX: { band: '#1f8ac0' }, desc: '串联静海与中心城区的 140 km/h 市域快线车' }),
    // 青岛：1 号线跨海 100 → 11/13/8 号线（已有 120）→ 青荣市域 140 → 青岛 S160（已有 160）
    M({ id: 'qd-b100', maps: ['qd', 'qd2010'], fastStock: true, name: '青岛地铁 1 号线跨海 B 型车', short: '1 号线跨海车', from: 2020, to: 9999, cap: 255, price: 430, ops: 0.91, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#e6b422' }, desc: '穿胶州湾海底隧道连接黄岛与老城的 100 km/h B 型车' }),
    M({ id: 'qd-s140', maps: ['qd', 'qd2010'], fastStock: true, name: '胶东市域快线 140 动车组', short: '胶东市域 140', from: 2025, to: 9999, cap: 255, price: 510, ops: 0.92, max: 8, kmh: 140, look: 'paint', lookX: { band: '#0077b6' }, desc: '面向胶州临空区与西海岸长距离走廊的 140 km/h 市域快车' }),
    // 苏州：11 号线花桥快车 → 姑苏市域 120 → 水乡旅游线 140 → 如通苏湖 D 型 160
    M({ id: 'su-11', maps: ['su', 'su2000'], fastStock: true, name: '苏州地铁 11 号线沪苏快车', short: '11 号线花桥车', from: 2023, to: 9999, cap: 255, price: 425, ops: 0.89, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#d4a12a' }, desc: '连接苏州工业园区、昆山与上海花桥的 100 km/h 全自动 B 型车' }),
    M({ id: 'su-s120', maps: ['su', 'su2000'], fastStock: true, name: '苏州市域 120 快线车', short: '苏州市域 120', from: 2025, to: 9999, cap: 265, price: 460, ops: 0.9, max: 6, kmh: 120, look: 'paint', lookX: { band: '#0082ca' }, desc: '面向常熟、太仓与吴江等市域走廊的 120 km/h 快速列车' }),
    M({ id: 'su-s140', maps: ['su', 'su2000'], fastStock: true, name: '水乡旅游线市域动车组', short: '水乡市域 140', from: 2027, to: 9999, cap: 260, price: 495, ops: 0.89, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#2a9d8f' }, desc: '串联淀山湖与长三角示范区的 140 km/h 市域动车组' }),
    M({ id: 'su-s160', maps: ['su', 'su2000'], fastStock: true, name: '如通苏湖市域 D 型车', short: '如通苏湖 D 型', from: 2029, to: 9999, cap: 255, price: 525, ops: 0.88, max: 8, kmh: 160, look: 'future', lookX: { band: '#1d4e89' }, desc: '贯穿苏州南北的 160 km/h 城际市域 D 型动车组' }),
    // 宁波：奉化线 100 → 宁象市域 120 → 甬舟市域 140 → 宁波 S160（已有 160）
    M({ id: 'nb-3', maps: ['nb'], fastStock: true, name: '宁波地铁 3 号线奉化快车', short: '奉化线 B 型', from: 2020, to: 9999, cap: 250, price: 430, ops: 0.91, max: 6, kmh: 100, look: 'whiteNew', lookX: { band: '#f2a900' }, desc: '鄞州至奉化长距离高架走廊使用的 100 km/h B 型车' }),
    M({ id: 'nb-s120', maps: ['nb'], fastStock: true, name: '宁波市域宁慈 / 宁象快车', short: '宁象市域 120', from: 2025, to: 9999, cap: 255, price: 470, ops: 0.91, max: 6, kmh: 120, look: 'paint', lookX: { band: '#0077b6' }, desc: '面向慈溪、象山方向的 120 km/h 市域快线列车' }),
    M({ id: 'nb-s140', maps: ['nb'], fastStock: true, name: '甬舟市域快线动车组', short: '甬舟市域 140', from: 2027, to: 9999, cap: 250, price: 505, ops: 0.9, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#0096c7' }, desc: '面向北仑港区与跨海走廊的 140 km/h 市域动车组' }),
    // 西安：机场城际（已有 100）→ 14 号线全运快车 120 → 关中市域 140 → 西咸 S160（已有 160）
    M({ id: 'xa-14', maps: ['xa'], fastStock: true, name: '西安地铁 14 号线全运机场快车', short: '14 号线快车', from: 2021, to: 9999, cap: 255, price: 455, ops: 0.9, max: 6, kmh: 120, look: 'paint', lookX: { band: '#00a0e9' }, desc: '咸阳机场至西安北站与奥体中心的 120 km/h B 型快车' }),
    M({ id: 'xa-s140', maps: ['xa'], fastStock: true, name: '关中城际市域动车组', short: '关中市域 140', from: 2026, to: 9999, cap: 260, price: 495, ops: 0.9, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#7b4397' }, desc: '西咸新区与关中都市圈大站距走廊的 140 km/h 市域动车组' }),
    // 台北：桃园机场捷运 2000 型 → 台铁 EMU700/800 → EMU900 → EMU3000
    M({ id: 'tp-ty', maps: ['tp'], fastStock: true, name: '桃园机场捷运 2000 型直达车', short: '机捷直达车', from: 2017, to: 9999, cap: 260, price: 510, ops: 0.9, max: 6, kmh: 100, look: 'paint', lookX: { band: '#8246af' }, desc: '台北车站直达桃园机场的紫色涂装直达车，最高 100 km/h' }),
    M({ id: 'tp-emu700', maps: ['tp'], fastStock: true, name: '台铁 EMU700 / 800 区间快车', short: '台铁区间快车', from: 2007, to: 9999, cap: 275, price: 520, ops: 0.92, max: 8, kmh: 120, look: 'steel', lookX: { band: '#005bac' }, desc: '大台北都会区通勤主力区间快车，最高 120–130 km/h' }),
    M({ id: 'tp-emu900', maps: ['tp'], fastStock: true, name: '台铁 EMU900 新一代通勤快车', short: 'EMU900 快车', from: 2021, to: 9999, cap: 285, price: 540, ops: 0.88, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#009944' }, desc: '现代 Rotem 制造的新一代高速通勤电联车，外观简洁明快' }),
    M({ id: 'tp-emu3000', maps: ['tp'], fastStock: true, name: '台铁 EMU3000 城际快车', short: 'EMU3000', from: 2022, to: 9999, cap: 250, price: 560, ops: 0.89, max: 8, kmh: 160, look: 'future', lookX: { band: '#333333' }, desc: '日立制造的极简黑白涂装城际快车，适合大站距跨市走廊' }),
    // 新加坡：樟宜 C751B → 跨岛线 CRL → 新柔捷运 RTS → 星洲高速车
    M({ id: 'sg-c751b', maps: ['sg', 'sg1985'], fastStock: true, name: '樟宜机场支线 C751B（川崎）', short: '樟宜 C751B', from: 2000, to: 9999, cap: 310, price: 495, ops: 0.91, max: 6, kmh: 100, look: 'steel', lookX: { band: '#009645' }, desc: '樟宜机场支线与东西线提速使用的 6 节大运量列车，最高 100 km/h' }),
    M({ id: 'sg-crl', maps: ['sg', 'sg1985'], fastStock: true, name: '跨岛线 CRL 高速全自动车', short: '跨岛线 CRL', from: 2025, to: 9999, cap: 315, price: 510, ops: 0.85, max: 8, kmh: 120, look: 'future', lookX: { band: '#97c616' }, desc: '横贯新加坡全岛的跨岛线高速无人驾驶大运量列车，最高 120 km/h' }),
    M({ id: 'sg-rts', maps: ['sg', 'sg1985'], fastStock: true, name: '新柔捷运 RTS 跨境快车', short: '新柔 RTS', from: 2026, to: 9999, cap: 280, price: 520, ops: 0.87, max: 6, kmh: 140, look: 'whiteNew', lookX: { band: '#0055a5' }, desc: '连接兀兰北与新山的跨境快速捷运列车' }),
    M({ id: 'sg-hsr', maps: ['sg', 'sg1985'], fastStock: true, name: '新加坡市域高速动车组', short: '星洲高速车', from: 2030, to: 9999, cap: 260, price: 550, ops: 0.86, max: 8, kmh: 160, look: 'future', lookX: { band: '#d42e12' }, desc: '面向全岛大站距东西快线与机场直达的高速市域列车' }),
    // 悉尼：千禧/Metropolis（已有 100）→ OSCAR 双层快车 120 → Mariyung 140 → XPT 160
    M({ id: 'sy-oscar', maps: ['sy'], fastStock: true, name: 'OSCAR 城际双层快车（H 型）', short: 'OSCAR 双层车', from: 2006, to: 9999, cap: 285, price: 465, ops: 0.94, life: 35, max: 8, kmh: 120, look: 'steel', lookX: { band: '#f6891f' }, desc: '悉尼近郊与蓝山、中央海岸方向的 120 km/h 双层城际快车' }),
    M({ id: 'sy-mariyung', maps: ['sy'], fastStock: true, name: 'Mariyung 新一代城际双层车', short: 'Mariyung D 型', from: 2024, to: 9999, cap: 290, price: 495, ops: 0.89, life: 35, max: 8, kmh: 140, look: 'whiteNew', lookX: { band: '#009ed7' }, desc: '新一代宽体双层城际快车，最高 140 km/h，兼顾大运量与长距离速度' }),
    M({ id: 'sy-xpt', maps: ['sy'], fastStock: true, name: '新州城际高速快车（XPT）', short: 'XPT 快车', from: 1982, to: 9999, cap: 245, price: 510, ops: 0.95, life: 35, max: 8, kmh: 160, look: 'paint', lookX: { band: '#e4002b' }, desc: '源自英国 HST 技术的澳洲经典 160 km/h 高速城际列车' }),
    // 迈阿密：机场快线 100 → Tri-Rail 双层市郊车 120 → Brightline 140 / 160
    M({ id: 'mi-metrolink', maps: ['mi'], fastStock: true, name: '迈阿密机场快线不锈钢车', short: '迈阿密快线', from: 1995, to: 9999, cap: 265, price: 410, ops: 0.93, life: 35, max: 6, kmh: 100, look: 'steel', lookX: { band: '#f37021' }, desc: '面向迈阿密国际机场与高架南北走廊的 100 km/h 提速列车' }),
    M({ id: 'mi-trirail', maps: ['mi'], fastStock: true, name: '三县铁路 Tri-Rail 双层市郊车', short: 'Tri-Rail', from: 1989, to: 9999, cap: 275, price: 430, ops: 0.94, life: 35, max: 6, kmh: 120, look: 'white', lookX: { band: '#00a1de' }, desc: '串联迈阿密、劳德代尔堡与西棕榈滩的双层市郊通勤列车，最高 120 km/h' }),
    M({ id: 'mi-bright140', maps: ['mi'], fastStock: true, name: 'Brightline 光亮线城际快车', short: 'Brightline', from: 2018, to: 9999, cap: 255, price: 475, ops: 0.89, life: 35, max: 8, kmh: 140, look: 'paint', lookX: { body: '#f7d117', band: '#1e1e1e' }, desc: '亮黄色涂装的西门子城际快车，从迈阿密中心站高速北上，最高 140 km/h' }),
    M({ id: 'mi-bright160', maps: ['mi'], fastStock: true, name: 'Brightline 奥兰多高速快车', short: 'Brightline 160', from: 2023, to: 9999, cap: 255, price: 510, ops: 0.87, life: 35, max: 8, kmh: 160, look: 'future', lookX: { band: '#f7d117' }, desc: '佛罗里达东海岸 160 km/h 级高速城际动车组' }),
  ];
  // ---------------- 车体型式（v3.6） ----------------
  // 三维列车、应急平面视图与购车侧视图按型式画不同的车体；只是外观，运量、编组、速度、价格与能用的线路仍按车型参数和制式规则。
  // 车队的「一节」是一辆车：car 为这辆车的长度（米），sec 为铰接段数（各段沿轨道分别转弯），w 车宽、h 车身高、floor 车底离轨面的高度（米）；
  // doors 每段车门的位置（占段长的比例）；cab 车头：metro 平头司机室、slope 斜面大窗、round 圆弧大窗、glass 两端整面玻璃（无司机室）、steam 头一辆画成蒸汽机车；
  // panto 车顶受电弓（架空接触网供电），pods 车顶设备舱，rubber 胶轮，decks 双层车厢；tc 两条轨道中心到线路中线的距离（米，三维轨道、站台与列车位置共用）
  const FORM = F.FORM = {
    metro: { car: 20, sec: 1, w: 3.05, h: 3.5, floor: 0.2, doors: [0.3, 0.7], cab: 'metro', tc: 2.4 },   // 地铁电动车（默认）
    lrv: { car: 27, sec: 2, w: 2.65, h: 3.25, floor: 0.6, doors: [0.28, 0.72], cab: 'slope', panto: true, tc: 1.9 },   // 高地板铰接轻轨车：车底露出转向架
    tram: { car: 32, sec: 5, w: 2.55, h: 3.0, floor: 0.3, doors: [0.5], cab: 'round', panto: true, pods: true, tc: 1.65 },   // 低地板多模块有轨电车：车身贴近地面、落地大窗
    apm: { car: 12, sec: 1, w: 2.8, h: 3.0, floor: 0.6, doors: [0.3, 0.7], cab: 'glass', rubber: true, pods: true, tc: 2.1 },   // 胶轮全自动导轨车：短车厢、两端圆弧玻璃
    deck2: { car: 20, sec: 1, w: 3.0, h: 4.3, floor: 0.2, doors: [0.25, 0.75], cab: 'metro', panto: true, decks: 2, tc: 2.4 },   // 双层通勤车
    steam: { car: 14, sec: 1, w: 2.6, h: 3.1, floor: 0.3, doors: [0.5], cab: 'steam', tc: 2.4 },   // 蒸汽机车牵引的木质客车
    // 跨座式单轨（v3.8）：胶轮车骑在一根混凝土轨道梁上，车底的裙板 skirt（米，轨面以下）包住轨道梁两侧；车头为圆弧大窗
    mono: { car: 15, sec: 1, w: 2.9, h: 3.1, floor: 0.9, doors: [0.25, 0.75], cab: 'round', rubber: true, skirt: 0.95, tc: 1.85 },
  };
  for (const k in FORM) FORM[k].id = k;
  // 各车型的车体（按真实车辆，长度与段数为近似值）；没列出的按制式取：轻轨为高地板铰接车，有轨电车为低地板电车，其余为地铁电动车
  const SYS_FORM = { lrt: 'lrv', tram: 'tram', mono: 'mono' };
  const FORM_OF = {
    'hk-lrv1': ['lrv', { car: 20, sec: 1 }], 'hk-lrv2': ['lrv', { car: 20, sec: 1 }], 'hk-lrv-new': ['lrv', { car: 20, sec: 1 }],   // 香港轻铁：单节车身、高地板
    'ld-dlr-p86': ['lrv', { car: 28, panto: false }], 'ld-dlr-b90': ['lrv', { car: 28, panto: false }], 'ld-dlr-b07': ['lrv', { car: 28, panto: false }], 'ld-dlr': ['lrv', { car: 28, panto: false }],   // 码头区轻轨：第三轨供电
    'pa-tfs': ['tram', { car: 29, sec: 3, floor: 0.45, w: 2.3 }], 'pa-citadis302': ['tram', { car: 33, sec: 5, w: 2.4 }], 'pa-citadis402': ['tram', { car: 43, sec: 7, w: 2.4 }],
    'sy-variotram': ['tram', { car: 29, sec: 5 }], 'sy-urbos': ['tram', { car: 33, sec: 5 }], 'sy-citadis': ['tram', { car: 33, sec: 5 }],   // 悉尼轻轨实为低地板电车
    'mz-tram': ['tram', { car: 36, sec: 3, panto: false }],   // 珠海有轨电车：地面供电，没有受电弓
    'sg-cx100': ['apm', {}], 'sg-crystal': ['apm', {}],   // 新加坡轻轨：胶轮全自动车
    'sy-millennium': ['deck2', {}], 'sy-waratah': ['deck2', {}], 'sy-oscar': ['deck2', {}], 'sy-mariyung': ['deck2', {}],
    'pa-mi2n': ['deck2', {}], 'mi-trirail': ['deck2', {}],
    'ld-steam': ['steam', {}],
    'hk-eal-mlr': ['metro', { panto: true }], 'hk-eal-r': ['metro', { panto: true }], 'ld-345': ['metro', { panto: true }], 'ld-395': ['metro', { panto: true }],   // 架空接触网供电的通勤电动车
    'se-korail100': ['metro', { panto: true }], 'se-korail311': ['metro', { panto: true }], 'se-arex': ['metro', { panto: true }], 'se-gtx': ['metro', { panto: true }],
    'tk-jnr103': ['metro', { panto: true }], 'tk-e231': ['metro', { panto: true }], 'tk-tx': ['metro', { panto: true }], 'tk-skyliner': ['metro', { panto: true }],
    'pa-ms61': ['metro', { panto: true }], 'pa-mi79': ['metro', { panto: true }], 'pa-ng': ['metro', { panto: true }],
    'ms-er2': ['metro', { panto: true }], 'ms-lastochka': ['metro', { panto: true }], 'ms-ivolga': ['metro', { panto: true }],
    'gz-d18': ['metro', { panto: true }], 'sh-air': ['metro', { panto: true }], 'bj-dx': ['metro', { panto: true }],
    'pa-mp59': ['metro', { rubber: true }], 'pa-mp89': ['metro', { rubber: true }], 'pa-mp14': ['metro', { rubber: true }],   // 巴黎胶轮地铁
  };
  for (const m of MODELS) { const f = FORM_OF[m.id], id = f ? f[0] : SYS_FORM[m.sys] || 'metro'; m.fm = Object.assign({ id: id }, FORM[id], f && f[1]); }
  F.formOf = function (m) { return (m && m.fm) || FORM.metro; };
  // 各制式未配车时使用默认车体型式。
  F.sysForm = function (line) { const sys = CM.Metro && CM.Metro.sysId ? CM.Metro.sysId(line) : null; return FORM[SYS_FORM[sys]] || FORM.metro; };
  // 一条线路（或正在画的新线）的车体型式：有配属列车按 lineForms；还没配车时按这条线当年会配的本地制式推荐车型，
  // 如新加坡的轻轨新线在配车前就画成胶轮导轨。LF 为 lineForms 的结果（可选，批量查询时复用）
  F.formForLine = function (g, lid, line, LF) {
    if (lid && LF && LF.get(lid)) return LF.get(lid);
    if (!g) return F.sysForm(line);
    const sys = CM.Metro.sysId(line);
    const m = F.recommend(g.mapId, g.clock.y, 0, sys);
    return (m && m.fm) || F.sysForm(line);
  };
  // 建设音效的后缀（v3.6，sound.js）：有轨电车、轻轨、胶轮车各有一套落站、铺轨与通车的声音，地铁类沿用原来的
  F.sfxOf = function (fm) { return fm && (fm.id === 'tram' || fm.id === 'lrv' || fm.id === 'apm') ? '_' + fm.id : fm && fm.id === 'mono' ? '_apm' : ''; };   // 跨座式单轨（胶轮）沿用胶轮车的声音
  F.lineForms = function (g) {
    const cnt = new Map(), out = new Map(); if (!g || !g.fleet) return out;
    for (const t of g.fleet.trains) { let c = cnt.get(t.line); if (!c) cnt.set(t.line, c = new Map()); c.set(t.model, (c.get(t.model) || 0) + 1); }
    cnt.forEach(function (c, lid) { let best = null, bn = 0; c.forEach(function (n, id) { if (n > bn) { bn = n; best = id; } }); if (best) out.set(lid, F.model(best).fm); });
    return out;
  };
  // 始终保留原文，交给共享翻译层显示，切换语言后可恢复且不改存档。
  F.nameOf = function (m) { return m.name; };
  F.shortOf = function (m) { return m.short; };
  F.descOf = function (m) { return m.desc; };
  const BY = new Map(MODELS.map(function (m) { return [m.id, m]; }));
  F.model = function (id) { return BY.get(id) || BY.get('gen-a'); };
  const speedKm = { 100: 100, 120: 300, 140: 400, 160: 500 };
  const compactKm = { 100: 60, 120: 150, 140: 200, 160: 250 };
  const tutorialKm = { 100: 15, 120: 35, 140: 48, 160: 60 };
  F.speedProgress = function (g) {
    const C = g.compiled;
    if (g._speedProgress && g._speedProgress.compiled === C) return g._speedProgress;
    const tracks = new Set(), metro = CM.Metro;
    let metres = 0, existing = 80;
    for (const route of (C && C.routes) || []) {
      existing = Math.max(existing, route.kmh || 80);
      for (const leg of (route.legSegs || [])) for (const ref of leg) {
        const track = C.segs && C.segs.get(ref.id); if (!track) continue;
        const key = metro.trackKey ? metro.trackKey(track.seg) : ref.id;
        if (!tracks.has(key)) { tracks.add(key); metres += track.g.lenM; }
      }
    }
    g.speedPeakKm = Math.max(g.speedPeakKm || 0, metres / 1000);
    g.speedUnlocked = Math.max(g.speedUnlocked || 80, existing);
    return g._speedProgress = { compiled: C, km: metres / 1000 };
  };
  F.speedMileageOpen = function (g, kmh) {
    if (kmh <= 80 || (g.econ && g.econ.isFree())) return { ok: true, km: 0, required: 0 };
    const prog = F.speedProgress(g);
    const tiers = g.mapId === 'tutorial' ? tutorialKm : ['hk', 'sg', 'tp', 'sg1985'].includes(g.mapId) ? compactKm : speedKm;
    const required = tiers[kmh] || 0;
    return { ok: !required || g.speedUnlocked >= kmh || g.speedPeakKm >= required, km: prog.km, required: required };
  };
  const systemConfig = mapId => CM.MAPS?.[mapId]?.cfg.systems;
  F.sysOk = function (mapId, model, sys) {
    const S = systemConfig(mapId);
    return !S || sys == null || (model.sys || S.def) === sys;
  };
  const forMap = (m, mapId, sys) => (mapId === 'be' ? !!(m.maps && m.maps.includes('be')) : (!m.maps || m.maps.includes(mapId))) && F.sysOk(mapId, m, sys);
  // 若本城已有对应速度档的专属车型，隐藏同速度档的通用快线车（旧存档已买通用车仍可通过 BY 正常加载）
  const isGenFast = m => !m.maps && (m.fastStock || m.id === 'gen-regional');
  const hiddenByLocal = (m, mapId, y, sys) => isGenFast(m) && MODELS.some(x => x.maps && x.maps.includes(mapId) && F.sysOk(mapId, x, sys) && x.kmh === m.kmh && y <= x.to);
  // 车辆段显示同城全部车型，配属时按线路制式筛选；已通过运营里程解锁对应提速档时，本城及通用高速车型同步提前开放。
  const fastUnlocked = (m, mapId) => !!(m.fastStock && m.kmh >= 100 && CM.game && CM.game.mapId === mapId && F.speedMileageOpen(CM.game, m.kmh).ok);
  F.available = function (mapId, y, sys) {
    return MODELS.filter(m => (y >= m.from || fastUnlocked(m, mapId)) && y <= m.to && forMap(m, mapId, sys) && !hiddenByLocal(m, mapId, y, sys)).sort((a, b) => (a.maps ? 0 : 1) - (b.maps ? 0 : 1) || b.from - a.from);
  };
  F.upcoming = function (mapId, y, sys) {
    return MODELS.filter(m => m.from > y && !fastUnlocked(m, mapId) && forMap(m, mapId, sys) && !hiddenByLocal(m, mapId, y, sys)).sort((a, b) => a.from - b.from || (a.maps ? 0 : 1) - (b.maps ? 0 : 1));
  };
  F.recommend = function (mapId, y, need, sys) {
    sys ??= systemConfig(mapId)?.def;
    const a = F.available(mapId, y, sys);
    if (need > 80) {
      const fast = a.filter(m => m.kmh >= need).sort((x, z) => (x.maps ? 0 : 1) - (z.maps ? 0 : 1) || x.kmh - z.kmh || z.from - x.from)[0];
      if (fast) return fast;
    }
    return a.find(m => !m.fastStock) || F.eraModel(mapId, y, sys);
  };
  // 购车排序保存在车队内。同一存档的不同制式各有自己的顺序。
  function orderKey(sys) {
    return sys || CFG.systems?.def || 'metro';
  }
  F.BUY_STRATEGIES = [
    { id: 'balanced', label: '均衡默认', tip: '优先本地匹配速度档的新车型（80 线选普通车，快线选最接近速度档）' },
    { id: 'cap', label: '运力优先', tip: '哪怕贵或维护费高，也优先买每节定员最大的车型（大客流线强烈推荐）' },
    { id: 'lowOps', label: '低维护费', tip: '优先买运营成本系数最低的车型，长期省维护费' },
    { id: 'cheap', label: '省购车费', tip: '优先买单节购车价最低的车型，开局省现金' },
  ];
  F.buyStrategy = function (g) {
    const id = g && g.fleet && g.fleet.buyStrategy;
    return F.BUY_STRATEGIES.some(s => s.id === id) ? id : 'balanced';
  };
  F.setBuyStrategy = function (g, id) {
    if (!g || !g.fleet) return;
    g.fleet.buyStrategy = F.BUY_STRATEGIES.some(s => s.id === id) ? id : 'balanced';
    // 切换策略时清空手动拖拽排序，让新策略立即生效
    if (g.fleet.buyOrder) delete g.fleet.buyOrder;
    g.fleet.ver++;
    if (g.draft) g.invalidatePrediction();
    g.touch();
  };
  F.buyList = function (g, need, sys) {
    const y = g.clock.y;
    sys ??= CFG.systems?.def;
    if (sys && !CM.Metro.sysOpen(sys, y)) return [];
    const list = F.available(g.mapId, y, sys).filter(m => !(need > 80) || m.kmh >= need);
    const order = g.fleet?.buyOrder?.[orderKey(sys)];
    if (Array.isArray(order) && order.length) {
      const ranks = new Map(order.map((id, i) => [id, i]));
      return list.sort((a, b) => (ranks.get(a.id) ?? order.length) - (ranks.get(b.id) ?? order.length));
    }
    const strat = F.buyStrategy(g);
    if (strat === 'cap') {
      return list.sort((a, b) => b.cap - a.cap || a.ops - b.ops || (need > 80 ? a.kmh - b.kmh : (a.fastStock ? 1 : 0) - (b.fastStock ? 1 : 0)) || (a.maps ? 0 : 1) - (b.maps ? 0 : 1) || b.from - a.from);
    }
    if (strat === 'lowOps') {
      return list.sort((a, b) => a.ops - b.ops || b.cap - a.cap || a.price - b.price || (a.maps ? 0 : 1) - (b.maps ? 0 : 1));
    }
    if (strat === 'cheap') {
      return list.sort((a, b) => a.price - b.price || a.ops - b.ops || b.cap - a.cap || (a.maps ? 0 : 1) - (b.maps ? 0 : 1));
    }
    // 默认购车排序（balanced）：80 km/h 普线优先选普通地铁车型（不把里程提前解锁的 160 km/h 快车排在最前）；
    // 高于 80 km/h 的快线优先匹配最接近该速度档的本地车型（120 线买 120 车，160 线才买 160 车）。
    if (need > 80) {
      return list.sort((a, b) => (a.maps ? 0 : 1) - (b.maps ? 0 : 1) || a.kmh - b.kmh || b.from - a.from);
    }
    return list.sort((a, b) => (a.fastStock ? 1 : 0) - (b.fastStock ? 1 : 0) || (a.maps ? 0 : 1) - (b.maps ? 0 : 1) || a.kmh - b.kmh || b.from - a.from);
  };
  F.purchaseFor = function (g, rt) {
    const sys = rt.sys ?? CM.Metro.sysId(g.net.lines[rt.lineId]);
    return F.buyList(g, rt.kmh, sys)[0];
  };
  F.setBuyOrder = function (g, sys, jx, ids) {
    const fl = g.fleet, key = orderKey(sys);
    const choices = new Set(F.buyList(g, 0, sys).map(m => m.id));
    const sorted = [...new Set(ids)].filter(id => choices.has(id));
    if (!fl.buyOrder || typeof fl.buyOrder !== 'object' || Array.isArray(fl.buyOrder)) fl.buyOrder = {};
    if (sorted.length) fl.buyOrder[key] = sorted;
    else delete fl.buyOrder[key];
    fl.ver++;
    if (g.draft) g.invalidatePrediction();
    g.touch();
  };
  F.speedOpen = function (mapId, y, kmh, sys) {
    const S = systemConfig(mapId);
    sys ??= S?.def;
    const max = S?.[sys]?.maxKmh || 160;
    if (kmh > max) return { ok: false, year: null, hidden: true };
    if (kmh <= 80 || F.available(mapId, y, sys).some(m => m.kmh >= kmh)) return { ok: true };
    if (CM.game && CM.game.mapId === mapId && F.speedMileageOpen(CM.game, kmh).ok) return { ok: true };
    const later = F.upcoming(mapId, y, sys).find(m => m.kmh >= kmh);
    return { ok: false, year: later?.from ?? null };
  };
  F.eraModel = function (mapId, y, sys) {
    sys ??= systemConfig(mapId)?.def;
    const a = F.available(mapId, y, sys).find(m => !m.fastStock);
    if (a) return a;
    const own = MODELS.filter(m => !m.fastStock && forMap(m, mapId, sys)).sort((a, b) => b.from - a.from);
    return own.find(m => m.from <= y) || (sys && sys !== systemConfig(mapId)?.def ? own.at(-1) : null) || BY.get('gen-early');
  };
  const tooSlow = (t, rt) => rt.kmh > 80 && F.model(t.model).kmh < rt.kmh;
  const systemFit = (g, t, rt) => F.sysOk(g.mapId, F.model(t.model), rt.sys);
  // 价格：每节价格 × 节数 × 本城造价水平 × 当年造价指数
  const scale = function () { return (CFG.cost.station.underground.M || 25000) / 25000; };
  F.price = function (g, m, cars, y) { return m.price * cars * scale() * g.econ.costIndex(y || g.clock.y); };
  const ageY = function (g, t) { return Math.max(0, (g.ym() - (t.bought || g.ym())) / 12); };
  F.age = ageY;
  // 残值：买价的 75% 起，按设计寿命直线折旧，最低 8%（买了马上卖也要损失约四分之一）
  F.residual = function (g, t) { const m = F.model(t.model); return (t.cost || 0) * Math.max(0.08, 0.75 * (1 - ageY(g, t) / m.life)); };
  F.opsF = function (g, t) { const m = F.model(t.model); return m.ops * (ageY(g, t) > m.life ? 1.25 : 1); };
  F.capOf = function (t) { return F.model(t.model).cap * t.cars; };

  // ---------------- 交路（线路的运营方向）与车队计划 ----------------
  // 普通线路与支线：每条路线一个全程交路（以终点站标识）；环线：顺行 cw、逆行 ccw 两个交路；玩家加开的交路以 v 开头（环线另带方向）
  F.svcId = function (rt, d) { if (rt.svc) return rt.loop ? rt.svc + (d ? ':ccw' : ':cw') : rt.svc; return rt.loop ? (d ? 'ccw' : 'cw') : rt.stIds[rt.stIds.length - 1]; };
  F.svcName = function (rt, d) { return rt.loop ? rt.label + (d ? '（逆行）' : '（顺行）') : rt.label; };
  const routesOfLine = function (C) { const m = new Map(); C.routes.forEach(function (rt, r) { let a = m.get(rt.lineId); if (!a) m.set(rt.lineId, a = []); a.push(r); }); return m; };
  // 列车所在的交路：环线按方向；其他按终点站，终点改了（延长）就找经过原终点的路线，再找不到视为失去交路，退回车辆段
  const placeOf = function (C, rs, t, merges) {
    const r0 = C.routes[rs[0]];
    // 加开的交路：交路已取消时列车回到本线的全程交路
    if (t.svc && /^v\d/.test(t.svc)) {
      const key = t.svc.split(':')[0];
      for (const r of rs) if (C.routes[r].svc === key) return { r: r, d: t.svc.slice(-3) === 'ccw' ? 1 : 0 };
      return { r: rs[0], d: 0 };
    }
    if (r0.loop) return { r: rs[0], d: t.svc === 'ccw' ? 1 : 0 };
    if (t.svc) {
      const sid = merges?.[t.svc] || t.svc;
      for (const r of rs) { const s = C.routes[r].stIds; if (!C.routes[r].svc && s[s.length - 1] === sid) return { r: r, d: 0 }; }
      for (const r of rs) if (!C.routes[r].svc && C.routes[r].stIds.includes(sid)) return { r: r, d: 0 };
      return null;
    }
    return { r: rs[0], d: 0 };
  };
  // 手动时刻表属于交路，即使该交路未配车也要随终点变更。
  const remapSchedules = function (C, rs, schedules, merges) {
    if (!schedules || !rs) return schedules;
    const active = new Set();
    for (const r of rs) {
      const rt = C.routes[r];
      active.add(F.svcId(rt, 0));
      if (rt.loop) active.add(F.svcId(rt, 1));
    }
    const remapped = {};
    for (const svc of active) if (schedules[svc]) remapped[svc] = schedules[svc];
    for (const svc of Object.keys(schedules)) {
      if (active.has(svc) || /^v\d/.test(svc)) continue;
      const pos = placeOf(C, rs, { svc: svc }, merges);
      if (!pos) continue;
      const id = F.svcId(C.routes[pos.r], pos.d);
      if (!remapped[id]) remapped[id] = schedules[svc].slice();
    }
    return remapped;
  };
  const manualSchedules = function (C, byLine, ops, merges) {
    const schedules = new Map();
    for (const [lid, rs] of byLine) {
      const o = ops[lid];
      if (o && o.mode === 'manual') schedules.set(lid, remapSchedules(C, rs, o.n, merges) || {});
    }
    return schedules;
  };
  // 最低服务水平所需的列车（早高峰）：按周转时间
  F.floorNeed = function (rt) { return Math.max(1, Math.ceil(CM.Model.serviceFloor(rt, 0) * rt.cycleSec / 3600 - 1e-6)); };
  const cache = new WeakMap();
  // 线网 net 各路线的车队计划：avail 各方向可用列车数，cap / cars / opsF 平均定员、编组与成本系数，units 各方向的列车（画面用），
  // manual 手动模式各方向各时段投入数，blocked 编组超过站台长度、不能上线的列车数。草案线网（预测）按随线配车补足最低需要
  F.plan = function (g, net) {
    const fl = g.fleet; if (!fl || !net || !net.C) return null;
    const hit = cache.get(net); if (hit && hit.ver === fl.ver && hit.ym === g.ym()) return hit.plan;
    const C = net.C, merges = C.net.stationMerges, byLine = routesOfLine(C), manual = manualSchedules(C, byLine, fl.ops, merges);
    const draftAdds = g.draft && C.net === g.draft.net ? g.draftEval().fleetAdd : null;
    const extra = new Map();
    for (const a of draftAdds || []) extra.set(a.line + ':' + a.svc, a);
    const byId = draftAdds && draftAdds.length ? new Map(fl.trains.map(function (t) { return [t.id, t]; })) : null;
    const plan = C.routes.map(function (rt) { return { avail: [0, 0], units: [[], []], cap: rt.cap, cars: rt.cars, opsF: rt.opsK || 1, manual: null, blocked: 0, slow: 0, floor: F.floorNeed(rt) }; });
    for (const t of fl.trains) {
      if (!t.line) continue; const rs = byLine.get(t.line); if (!rs) continue;
      const pos = placeOf(C, rs, t, merges); if (!pos) continue;
      const rt = C.routes[pos.r], fp = plan[pos.r];
      if (t.cars > rt.cars || !systemFit(g, t, rt)) { fp.blocked++; continue; }
      if (tooSlow(t, rt)) { fp.slow++; continue; }
      fp.units[pos.d].push({ id: t.id, m: F.model(t.model), cars: t.cars, cap: Math.round(F.capOf(t) * CM.Metro.bizCapK(t.cars, rt.bizCars)), ops: F.opsF(g, t) });
    }
    C.routes.forEach(function (rt, r) {
      const fp = plan[r], nd = rt.loop ? 2 : 1;
      if ((rt.line.rail === 'suburban' || rt.line.rail === 'schoen')) {
        // 由柏林剧本铁路提供车辆。按周转时间换算等效车数，保留非整数以匹配时刻表。
        const units = rt.line.railFreq * Math.max(60, rt.cycleSec) / 3600;
        if (rt.line.rail === 'suburban' && !rt.line.railOwned) {
          // 背景运营按各时段需求增发，基础时刻表保底。接管后使用剧本固定班次。
          fp.railMin = rt.line.railFreq;
          fp.railMax = fp.railMin >= 6 ? 24 : 18;
          const peak = Math.ceil(fp.railMax * Math.max(60, rt.cycleSec) / 3600);
          fp.avail = [peak, peak];
          return;
        }
        fp.avail = [Math.ceil(units), Math.ceil(units)];
        fp.manual = [Array(4).fill(units), Array(4).fill(units)];
        return;
      }
      let n = 0, cap = 0, cars = 0, ops = 0;
      for (let d = 0; d < nd; d++) {
        fp.units[d].sort(function (a, b) { return b.cap - a.cap; });
        fp.avail[d] = fp.units[d].length;
        for (const u of fp.units[d]) { n++; cap += u.cap; cars += u.cars; ops += u.ops; }
        const a = extra.get(rt.lineId + ':' + F.svcId(rt, d));
        if (!a) continue;
        for (const id of a.use) {
          const t = byId.get(id);
          fp.avail[d]++; n++; cap += Math.round(F.capOf(t) * CM.Metro.bizCapK(t.cars, rt.bizCars)); cars += t.cars; ops += F.opsF(g, t);
        }
        if (a.buy) {
          const m = F.model(a.model);
          fp.avail[d] += a.buy; n += a.buy; cap += Math.round(a.buy * m.cap * a.cars * CM.Metro.bizCapK(a.cars, rt.bizCars)); cars += a.buy * a.cars; ops += a.buy * m.ops;
        }
      }
      if (nd === 1) { fp.avail[1] = fp.avail[0]; fp.units[1] = fp.units[0]; }
      if (n) { fp.cap = cap / n; fp.cars = cars / n; fp.opsF = ops / n * (rt.opsK || 1); }
      const schedules = manual.get(rt.lineId);
      if (schedules) {
        fp.manual = [0, 1].map(function (d) { const s = schedules[F.svcId(rt, rt.loop ? d : 0)]; return [0, 1, 2, 3].map(function (p) { return s && s[p] != null ? Math.min(s[p], fp.avail[d]) : fp.avail[d]; }); });
      }
    });
    cache.set(net, { ver: fl.ver, ym: g.ym(), plan: plan });
    return plan;
  };
  // 车队变化：版本加一、模拟立即按新的列车数重算频率与费用、界面刷新
  const changed = function (g) {
    g.fleet.ver++;
    g.model.applyFleet();
    if (g.draft) g.invalidatePrediction();
    g.touch();
    g.emit('fleet');
  };
  F.changed = changed;
  const newTrain = function (g, mdl, cars, cost, line, svc, bought) {
    const fl = g.fleet, t = { id: 'T' + (fl.seq++), model: mdl.id, cars: cars, bought: bought == null ? g.ym() : bought, cost: Math.round(cost), line: line || null, svc: svc || null };
    fl.trains.push(t); return t;
  };

  // ---------------- 建立车队（新局开局的既有线路、旧存档） ----------------
  // 按当前各时段实际发车所需的列车再留一成备用（至少 1 列），车型取线路开通年代的车型，视为已有资产（不扣钱）
  F.ensure = function (g, isNew = true) {
    if (!g || g.preview) return;
    const bootstrap = !g.fleet;
    if (bootstrap) {
      g.fleet = { v: 1, ver: 1, seq: 1, trains: [], ops: {}, note: {}, autoAlloc: !!isNew, autoBuy: !!isNew };
      const net = g.model.net, C = net && net.C, res = g.model.results || g.model.ctxs;
      if (C) C.routes.forEach(function (rt, r) {
        if ((rt.line.rail === 'suburban' || rt.line.rail === 'schoen')) return;
        const built = (CM.Agents && CM.Agents.lineBuiltYear(g.net, rt.lineId)) || CFG.START.y, by = Math.max(built, g.clock.y - 25), m0 = g.net.lines[rt.lineId] && g.net.lines[rt.lineId].model0, mdl = (m0 && MODELS.find(function (x) { return x.id === m0; })) || F.eraModel(g.mapId, by, rt.sys), cars = Math.min(rt.cars, mdl.max);
        for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
          let f = 0; for (const dt of ['wd', 'we']) for (const P of res[dt].per) if (P && P.freq && P.freq.length === C.routes.length) f = Math.max(f, P.freqDir && P.freqDir.length === 2 * C.routes.length ? P.freqDir[2 * r + d] : P.freq[r]);
          const need = Math.max(F.floorNeed(rt), Math.ceil(f * rt.cycleSec / 3600 - 1e-6)), n = need + Math.max(1, Math.round(need * 0.1));
          for (let i = 0; i < n; i++) newTrain(g, mdl, cars, F.price(g, mdl, cars, by), rt.lineId, F.svcId(rt, d), U.ymIndex(by, 1));
        }
      });
    }
    const beforeSync = g.fleet.ver;
    F.sync(g);
    g.model.fleetSource = function (net) { return F.plan(g, net); };
    if (bootstrap || g.fleet.ver !== beforeSync) g.model.applyFleet();
  };
  // 旧档接管时没有适配车型：只修正接管当月按旧推荐买入、导致整条线无车可跑的车队。
  F.repairTakeoverFleet = function (g) {
    const C = g.compiled, fl = g.fleet, taken = new Map();
    if (!fl || !C) return 0;
    for (const s of Object.values(g.net.segments)) {
      if (!s.tk || s.tk !== g.net.lines[s.line]?.tk || !s.built) continue;
      const at = U.ymIndex(s.built[0], s.built[1]);
      if (!taken.has(s.line) || at < taken.get(s.line)) taken.set(s.line, at);
    }
    let repaired = 0;
    for (const [lid, at] of taken) {
      const routes = C.routes.filter(function (rt) { return rt.lineId === lid; });
      if (!routes.length || routes[0].kmh <= 80) continue;
      const speed = routes[0].kmh, y = Math.floor(at / 12);
      const models = F.available(g.mapId, y, routes[0].sys), legacy = models.filter(function (m) { return !m.fastStock; });
      if (!legacy.length || legacy.some(function (m) { return m.kmh >= speed; })) continue;
      const replacement = models.find(function (m) { return m.fastStock && m.kmh >= speed; });
      if (!replacement) continue;
      const trains = fl.trains.filter(function (t) { return t.line === lid; });
      if (trains.some(function (t) { return F.model(t.model).kmh >= speed && routes.some(function (rt) { return rt.cars >= t.cars; }); })) continue;
      for (const t of trains) {
        if (t.bought !== at || t.model !== legacy[0].id || t.cars > replacement.max) continue;
        t.model = replacement.id;
        repaired++;
      }
    }
    if (repaired) fl.ver++;
    return repaired;
  };
  // 拆除线路后车队整理：线路已不存在的列车回到车辆段
  F.sync = function (g, merges) {
    const fl = g.fleet; if (!fl) return 0; let n = 0, remapped = false;
    const C = g.compiled, byLine = routesOfLine(C);
    for (const lid in fl.ops) {
      if (!g.net.lines[lid]) { delete fl.ops[lid]; continue; }
      const o = fl.ops[lid], prev = o.n, next = remapSchedules(C, byLine.get(lid), prev, merges);
      if (next && (Object.keys(next).length !== Object.keys(prev).length || Object.keys(next).some(function (svc) { return next[svc] !== prev[svc]; }))) {
        o.n = next;
        remapped = true;
      }
    }
    for (const t of fl.trains) {
      if (!t.line) continue;
      const rs = byLine.get(t.line), pos = rs && placeOf(C, rs, t, merges);
      if (!g.net.lines[t.line] || !pos || !systemFit(g, t, C.routes[pos.r])) { t.line = null; t.svc = null; n++; continue; }
      const svc = F.svcId(C.routes[pos.r], pos.d);
      if (svc !== t.svc) { t.svc = svc; remapped = true; }
    }
    if (n || remapped) fl.ver++;
    if (n) g.logEvent({ tag: '运营', title: n + ' 列列车回到车辆段', desc: '线路调整后没有归属的列车停入车辆段，可以调往其他线路或出售。' });
    return n;
  };

  // ---------------- 随线配车（草案） ----------------
  // 新线与延长后，各交路的列车补到早高峰最低服务水平所需：先用车辆段闲置（及因拆除、贯通而空出）的列车，不够再按推荐车型购买，费用计入建设
  F.draftExtra = function (g, ev, compiled) {
    const fl = g.fleet; if (!fl || !g.draft || !ev) return;
    const C = compiled || g.draftCompiled(); if (!C) return;
    const merges = C.net.stationMerges, byLine = routesOfLine(C), manual = manualSchedules(C, byLine, fl.ops, merges);
    const y = g.clock.y, have = C.routes.map(function () { return [0, 0]; }), before = new Map();
    for (const rt of g.compiled.routes) {
      if (rt.svc) continue;
      const svc = F.svcId(rt, 0), survivor = merges?.[svc] || svc, key = rt.lineId + ':' + survivor;
      if (svc === survivor || !before.has(key)) before.set(key, rt);
    }
    const idle = [], onSvc = new Set();   // onSvc：有列车跑在加开交路上的线路，全程交路可以不配车
    for (const t of fl.trains) {
      const rs = t.line && byLine.get(t.line);
      if (!rs) { idle.push(t); continue; }
      const pos = placeOf(C, rs, t, merges); if (!pos) { idle.push(t); continue; }
      const rt = C.routes[pos.r];
      if (t.cars <= rt.cars && systemFit(g, t, rt) && !tooSlow(t, rt)) { have[pos.r][pos.d]++; if (rt.svc) onSvc.add(t.line); }
    }
    const adds = []; let total = 0;
    C.routes.forEach(function (rt, r) {
      if ((rt.line.rail === 'suburban' || rt.line.rail === 'schoen') || rt.svc || onSvc.has(rt.lineId)) return;   // 随线配车只补全程交路
      const old = before.get(rt.lineId + ':' + F.svcId(rt, 0));
      const floor = F.floorNeed(rt);
      if (old && rt.cars === old.cars && rt.kmh === old.kmh && rt.sys === old.sys && floor === F.floorNeed(old) && rt.loop === old.loop
        && rt.stIds.length === old.stIds.length && rt.stIds.every(function (id, i) { return id === (merges?.[old.stIds[i]] || old.stIds[i]); })) return;
      const mdl = F.purchaseFor(g, rt);
      for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
        const svc = F.svcId(rt, d), schedules = manual.get(rt.lineId), periods = schedules && schedules[svc];
        if (periods && [0, 1, 2, 3].every(function (p) { return periods[p] === 0; })) continue;
        let short = floor - have[r][d]; if (short <= 0) continue;
        const use = [];
        for (let i = idle.length - 1; i >= 0 && short > 0; i--) if (idle[i].cars <= rt.cars && systemFit(g, idle[i], rt) && !tooSlow(idle[i], rt)) { use.push(idle[i].id); idle.splice(i, 1); short--; }
        if (short && !mdl) {
          ev.conflicts.push({ type: 'fleet', kind: 'line', ref: rt.lineId, msg: rt.label + ' · 本年没有满足要求的车型', how: '请调整线路速度或调入适用的闲车。', fixes: [] });
          continue;
        }
        const cars = Math.min(rt.cars, mdl?.max ?? rt.cars), cost = short > 0 ? F.price(g, mdl, cars, y) * short : 0;
        adds.push({ line: rt.lineId, svc: svc, name: F.svcName(rt, d), use: use, buy: short, model: mdl?.id, cars: cars, cost: cost });
        total += cost;
      }
    });
    ev.fleetAdd = adds;
    for (const a of adds) {
      if (a.cost > 0.5) { ev.items.push({ kind: 'construction', label: '随线配属列车 · ' + a.name + '：' + a.buy + ' 列（' + F.model(a.model).short + ' ' + a.cars + ' 节）', amount: a.cost, ref: a.line }); }
      if (a.use.length) ev.notes = (ev.notes || []).concat(['调用闲置列车 ' + a.use.length + ' 列给 ' + a.name]);
    }
    ev.total += total; ev.byKind.construction += total;
  };
  F.applyAdd = function (g, adds) {
    if (!g.fleet || !adds) return;
    for (const a of adds) {
      for (const id of a.use) { const t = g.fleet.trains.find(function (x) { return x.id === id; }); if (t) { t.line = a.line; t.svc = a.svc; } }
      const m = F.model(a.model), each = a.buy > 0 ? a.cost / a.buy : 0;
      for (let i = 0; i < a.buy; i++) newTrain(g, m, a.cars, each, a.line, a.svc);
    }
  };

  // ---------------- 玩家操作 ----------------
  F.buy = function (g, lid, svc, modelId, cars, n, quiet) {
    const m = F.model(modelId), y = g.clock.y;
    if ((y < m.from && !fastUnlocked(m, g.mapId)) || y > m.to || (m.maps && m.maps.indexOf(g.mapId) < 0)) return { error: F.nameOf(m) + ' 现在买不到' };
    if (lid && g.net.lines[lid] && !F.sysOk(g.mapId, m, CM.Metro.sysId(g.net.lines[lid]))) return { error: '列车与线路制式不兼容' };
    if (cars > m.max) return { error: F.shortOf(m) + ' 最长 ' + m.max + ' 节' };
    const cost = F.price(g, m, cars, y) * n;
    const budget = lid && CM.Berlin && CM.Berlin.dual(g) ? CM.Berlin.quote(g, g.net, { total: cost, items: [{ amount: cost, ref: lid, svc: svc }] }) : null;
    if (budget && budget.err) return { error: budget.err };
    if (!g.econ.isFree() && !g.econ.canAffordBuild(cost)) return { error: '资金不足：需要 ' + U.fmtMoney(cost) };
    g.econ.spendBuild({ construction: cost }, '购置列车：' + m.short + ' ' + cars + ' 节 × ' + n + ' 列', { y: y, m: g.clock.m, d: g.clock.d }, true);
    if (budget && g.beState) { g.beState.e -= budget.east; g.beState.last = g.econ.funds; }
    for (let i = 0; i < n; i++) {
      const tr = newTrain(g, m, cars, cost / n, lid, svc);
      if (tr && lid && CM.Berlin && CM.Berlin.dual(g) && g.net.lines[lid]) tr.beHome = CM.Berlin.home(g.net, lid, svc);
    }
    if (!quiet) g.logEvent({ tag: '运营', title: '购置列车：' + m.short + ' × ' + n, desc: (lid && g.net.lines[lid] ? '配属 ' + g.net.lines[lid].name + '，' : '停入车辆段，') + cars + ' 节编组，共 ' + U.fmtMoney(cost) + '。' });
    changed(g); return { ok: true, cost: cost };
  };
  F.queuePurchases = function (g, orders) {
    return g.edit(function (net) {
      const queue = net.trainOrders || (net.trainOrders = {});
      for (const order of orders) queue['train-order-' + net.nextId++] = order;
    });
  };
  F.quotePurchases = function (g, net, ev) {
    for (const [id, order] of Object.entries(net.trainOrders || {})) {
      const m = F.model(order.model), y = g.clock.y;
      const label = '购置列车 · ' + (m ? m.short : order.model) + ' ' + order.cars + ' 节 × ' + order.n + ' 列';
      if (!m || (m.from > y && !fastUnlocked(m, g.mapId)) || (order.lid && (!net.lines[order.lid] || !F.sysOk(g.mapId, m, CM.Metro.sysId(net.lines[order.lid]))))) {
        ev.conflicts.push({ kind: 'order', ref: id, n: ev.conflicts.length + 1, msg: label + '：车型当前不可购入或目标线路已移除' });
      }
      if (!m) continue;
      const amount = F.price(g, m, order.cars, y) * order.n;
      ev.items.push({ kind: 'construction', label: label, amount: amount, ref: id });
      ev.total += amount; ev.byKind.construction += amount;
      ev.changes.add.push(label); ev.changed = true;
    }
  };
  F.deliverPurchases = function (g, orders) {
    let any = false;
    for (const order of Object.values(orders || {})) {
      const m = F.model(order.model); if (!m) continue;
      const cost = F.price(g, m, order.cars, g.clock.y);
      for (let i = 0; i < order.n; i++) {
        const tr = newTrain(g, m, order.cars, cost, order.lid, order.svc);
        if (tr && order.lid && CM.Berlin && CM.Berlin.dual(g) && g.net.lines[order.lid]) tr.beHome = CM.Berlin.home(g.net, order.lid, order.svc);
        any = true;
      }
    }
    if (any) changed(g);
  };
  F.sell = function (g, ids) {
    let v = 0, n = 0;
    g.fleet.trains = g.fleet.trains.filter(function (t) { if (ids.indexOf(t.id) < 0) return true; v += F.residual(g, t); n++; return false; });
    if (!n) return { error: '没有可出售的列车' };
    if (!g.econ.isFree()) { g.econ.income('fleetSale', v); g.econ.log('fleetSale', v, 'gen', '出售旧列车 ' + n + ' 列（按残值）', { y: g.clock.y, m: g.clock.m, d: g.clock.d }); }
    g.logEvent({ tag: '运营', title: '出售列车 ' + n + ' 列', desc: '按残值回收 ' + U.fmtMoney(v) + '。' });
    changed(g); return { ok: true, value: v, n: n };
  };
  F.move = function (g, ids, lid, svc) {
    let n = 0;
    const sys = lid ? CM.Metro.sysId(g.net.lines[lid]) : null;
    for (const t of g.fleet.trains) if (ids.includes(t.id) && F.sysOk(g.mapId, F.model(t.model), sys)) { t.line = lid || null; t.svc = lid ? svc : null; n++; }
    if (n) changed(g); return n;
  };
  // 车辆段智能分配（v2.6.1 玩家反馈）：闲置列车一列一列分给高峰缺口比例最大的交路，只分站台放得下、速度够的车，优先运力大的车；
  // 智能分配方案：优先调配车辆段闲置列车，闲置不足时再从非手动线路抽调明显富余的列车（保留 高峰需要+1 列余量）补给缺口最大的线路。只返回方案，不改动车队
  F.allocPlan = function (g) {
    const needs = [], pool = [], surplusIds = [];
    const idle = g.fleet.trains.filter(function (t) { return !t.line; }).sort(function (a, b) { return F.capOf(b) - F.capOf(a); });
    for (const t of idle) pool.push({ t: t, surplus: false });
    for (const lid of CM.Metro.sortIds(Object.keys(g.net.lines))) {
      const o = g.fleet.ops[lid]; if (o && o.mode === 'manual') continue;
      for (const s of F.lineInfo(g, lid) || []) {
        if (s.short > 0) {
          needs.push({ lid: lid, svc: s.id, name: s.name, rt: s.rt, avail: s.avail, need: s.peakNeed, short: s.short, maxCars: s.maxCars, ids: [], stuck: false });
        } else {
          // 某交路配属远超高峰需要（例如受同轨 30 列/时上限或客流回落影响），保留 1 列余量后其余可跨线调配
          const keep = Math.max(s.floor, s.peakNeed + 1);
          const extra = s.avail - keep;
          if (extra > 0 && s.units && s.units.length > keep) {
            const cands = s.units.slice().sort(function (a, b) { return F.capOf(a) - F.capOf(b); }).slice(0, extra);
            for (const t of cands) { pool.push({ t: t, surplus: true, fromName: s.name }); surplusIds.push(t.id); }
          }
        }
      }
    }
    const totalIdle = idle.length;
    const fit = function (t, x) { return t.cars <= x.maxCars && systemFit(g, t, x.rt) && !tooSlow(t, x.rt); };
    let movedIdle = 0, movedSurplus = 0;
    for (;;) {
      let best = null, bs = 0;
      for (const x of needs) { if (x.short <= 0 || x.stuck) continue; const v = x.short / Math.max(1, x.need) + x.short * 1e-3; if (v > bs) { bs = v; best = x; } }
      if (!best) break;
      // 优先用车辆段闲置车（运力大者优先），其次再抽调其他线路富余车
      let i = pool.findIndex(function (p) { return !p.surplus && fit(p.t, best); });
      if (i < 0) i = pool.findIndex(function (p) { return p.surplus && fit(p.t, best); });
      if (i < 0) { best.stuck = true; continue; }
      const pick = pool.splice(i, 1)[0];
      best.ids.push(pick.t.id);
      if (pick.surplus) movedSurplus++; else movedIdle++;
      best.short--;
    }
    return { result: g.model.resultsFor('wd'), needs: needs, moved: movedIdle + movedSurplus, movedIdle: movedIdle, movedSurplus: movedSurplus, surplusIds: surplusIds, left: totalIdle - movedIdle, unmet: needs.reduce(function (a, x) { return a + x.short; }, 0), fleetVer: g.fleet.ver, netVer: g.netVersion, ym: g.ym() };
  };
  const currentAlloc = function (g, plan) { return plan.fleetVer === g.fleet.ver && plan.netVer === g.netVersion && plan.ym === g.ym() && plan.result === g.model.resultsFor('wd'); };
  F.applyAlloc = function (g, plan) {
    if (!currentAlloc(g, plan)) return 0;
    const by = new Map(); for (const x of plan.needs) for (const id of x.ids) by.set(id, x);
    if (!by.size) return 0;
    const surplusSet = new Set(plan.surplusIds || []);
    let moved = 0;
    for (const t of g.fleet.trains) {
      const x = by.get(t.id);
      if (x && (!t.line || surplusSet.has(t.id))) { t.line = x.lid; t.svc = x.svc; moved++; }
    }
    if (!moved) return 0;
    const title = plan.movedSurplus ? ('智能调配列车 ' + moved + ' 列（含跨线调拨 ' + plan.movedSurplus + ' 列）') : ('车辆段分配列车 ' + moved + ' 列');
    g.logEvent({ tag: '运营', title: title, desc: plan.needs.filter(function (x) { return x.ids.length; }).map(function (x) { return x.name + ' +' + x.ids.length; }).join('、') + '。' });
    changed(g); return moved;
  };
  // 用同一份线路购车顺序核价。个别交路无车可买，不影响其他交路的自动补车。
  F.fillCost = function (g, plan) {
    const rows = [], missing = [];
    let cost = 0;
    for (const x of plan.needs) {
      if (x.short <= 0) continue;
      const m = F.purchaseFor(g, x.rt);
      if (!m) { missing.push(x.name); continue; }
      const cars = Math.min(x.maxCars, m.max), c = F.price(g, m, cars, g.clock.y) * x.short;
      rows.push({ x, m, cars, n: x.short, cost: c }); cost += c;
    }
    return { rows, cost, missing, unavailable: missing.length > 0 };
  };
  F.confirmAlloc = function (g, plan, fill) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    if (!currentAlloc(g, plan)) return { stale: true };
    if (fill && fill.unavailable) return { error: '本年没有满足要求的车型' };
    if (fill && !g.econ.canAffordBuild(fill.cost)) return { error: '资金不足：需要 ' + U.fmtMoney(fill.cost) };
    const moved = F.applyAlloc(g, plan);
    if (fill && fill.rows.length) {
      const clock = g.clock, n = fill.rows.reduce(function (a, r) { return a + r.n; }, 0);
      const title = '购置列车 ' + n + ' 列';
      g.econ.spendBuild({ construction: fill.cost }, title, { y: clock.y, m: clock.m, d: clock.d }, true);
      for (const r of fill.rows) for (let i = 0; i < r.n; i++) newTrain(g, r.m, r.cars, r.cost / r.n, r.x.lid, r.x.svc);
      g.logEvent({ tag: '运营', title: title, desc: '按智能分配方案补齐缺口，共 ' + U.fmtMoney(fill.cost) + '。' });
      changed(g);
    }
    return { ok: true, moved: moved };
  };
  // 月初先用闲置车，再按缺口比例补车。手动线路已由 allocPlan 排除。
  F.autoBuy = function (g, plan) {
    const { rows } = F.fillCost(g, plan);
    if (!rows.length) return { n: 0, cost: 0, limited: false };
    rows.sort(function (a, b) { return b.x.short / Math.max(1, b.x.need) - a.x.short / Math.max(1, a.x.need); });
    const parts = [];
    let n = 0, cost = 0, limited = false;
    for (const row of rows) {
      const { x, m, cars } = row, unit = F.price(g, m, cars, g.clock.y);
      const budget = Math.max(0, g.econ.funds) + Math.max(0, g.econ.capex);
      let count = g.econ.isFree() || unit <= 0 ? row.n : Math.min(row.n, Math.floor(budget / unit));
      // 用与购买相同的金额运算收尾，避免边界处舍入让整笔订单被拒。
      if (count > 0 && !g.econ.canAffordBuild(count * unit)) count--;
      if (count < row.n) limited = true;
      if (count <= 0) continue;
      const result = F.buy(g, x.lid, x.svc, m.id, cars, count, true);
      if (!result.ok) continue;
      n += count;
      cost += result.cost;
      parts.push(x.name + ' +' + count);
    }
    if (n) g.logEvent({ tag: '运营', title: '自动购车 ' + n + ' 列', desc: '智能分配后仍缺车的交路按推荐车型买入：' + parts.join('、') + '，共 ' + U.fmtMoney(cost) + '。可在车队页关闭「智能分配与自动购车」。' });
    return { n: n, cost: cost, limited: limited };
  };
  F.oldIds = function (g) {
    return g.fleet ? g.fleet.trains.filter(function (t) { return ageY(g, t) > F.model(t.model).life; }).map(function (t) { return t.id; }) : [];
  };
  F.sellOld = function (g) {
    const ids = F.oldIds(g);
    return ids.length ? F.sell(g, ids) : { error: '没有超龄列车' };
  };
  F.setMode = function (g, lid, mode) {
    const o = g.fleet.ops[lid] || (g.fleet.ops[lid] = { mode: 'auto', n: {} });
    o.mode = mode === 'manual' ? 'manual' : 'auto';
    changed(g);
  };
  F.setManual = function (g, lid, svc, p, n) {
    const o = g.fleet.ops[lid] || (g.fleet.ops[lid] = { mode: 'manual', n: {} });
    o.n = o.n || {}; const a = o.n[svc] || (o.n[svc] = [null, null, null, null]); a[p] = Math.max(0, Math.round(n));
    changed(g);
  };

  // ---------------- 运行交路（v2.5 玩家反馈：快慢车、区间车） ----------------
  // 只改运营组织：不收费、立即生效，同时写入正式线网与草案。新增交路时自动调配空余列车，不足部分自动购置推荐车型；取消的交路列车回到全程交路
  const applyServices = function (g, lid, list, seq) {
    CM.ui.setLineLook(lid, { svcs: list.length ? list : undefined, svcSeq: seq });
    g.refreshOperations();
  };
  F.setLineFareAdd = function (g, lid, val) {
    if (!g || !g.net || !g.net.lines[lid]) return { error: '线路不存在' };
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const v = Math.max(0, +(val || 0));
    CM.ui.setLineLook(lid, { fareAdd: v > 0 ? v : undefined });
    g.refreshOperations();
    return { ok: true, value: v };
  };
  F.setLineBiz = function (g, lid, bizCars, bizMult) {
    if (!g || !g.net || !g.net.lines[lid]) return { error: '线路不存在' };
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const n = Math.max(0, Math.min(2, Math.round(bizCars || 0)));
    const mult = Math.max(1, Math.min(3, +(bizMult || 2)));
    CM.ui.setLineLook(lid, { bizCars: n > 0 ? n : undefined, bizMult: n > 0 ? mult : undefined });
    g.refreshOperations();
    return { ok: true, bizCars: n, bizMult: n > 0 ? mult : 0 };
  };
  const equipText = function (eq) {
    if (!eq) return '';
    const parts = [];
    if (eq.moved > 0) parts.push('调配 ' + eq.moved + ' 列');
    if (eq.bought > 0) parts.push('自动购置 ' + eq.bought + ' 列' + (eq.cost > 0 ? '（' + U.fmtMoney(eq.cost) + '）' : ''));
    if (eq.short > 0) parts.push((eq.unavailable ? '暂无适配车型，' : '资金不足，') + '仍差 ' + eq.short + ' 列');
    return parts.join('，');
  };
  F.equipService = function (g, lid, svcId, opts) {
    const out = { moved: 0, movedDepot: 0, movedMain: 0, bought: 0, cost: 0, short: 0, limited: false, unavailable: false };
    if (!g || !g.fleet) return out;
    const C = g.compiled || (g.model && g.model.net && g.model.net.C);
    if (!C || !C.routes) return out;
    const routes = C.routes.filter(function (rt) { return rt.lineId === lid && rt.svc === svcId; });
    if (!routes.length) return out;
    const wantTotal = opts && (opts.targetN > 0 ? opts.targetN : (opts.moveN > 0 ? opts.moveN : 0)) || 0;
    const mainRts = C.routes.filter(function (rt) { return rt.lineId === lid && !rt.svc; });
    const mainFloor = mainRts.reduce(function (s, rt) { return s + F.floorNeed(rt) * (rt.loop ? 2 : 1); }, 0);
    const keepMain = Math.max(1, mainFloor, opts && opts.keepMain > 0 ? opts.keepMain : 0);
    for (const rt of routes) {
      const dirs = rt.loop ? 2 : 1;
      for (let d = 0; d < dirs; d++) {
        const svcKey = F.svcId(rt, d);
        const target = Math.max(F.floorNeed(rt), wantTotal ? Math.ceil(wantTotal / dirs) : 0);
        const have = F.trainsOf(g, lid, svcKey).length;
        let rem = Math.max(0, target - have);
        if (rem <= 0) continue;
        // 1. 优先从车辆段空余列车中调配适配列车（未超龄、运力大者优先）
        const idle = g.fleet.trains.filter(function (t) {
          return !t.line && systemFit(g, t, rt) && !tooSlow(t, rt) && t.cars <= rt.cars;
        }).sort(function (a, b) {
          const ao = ageY(g, a) > F.model(a.model).life ? 1 : 0, bo = ageY(g, b) > F.model(b.model).life ? 1 : 0;
          return ao - bo || F.capOf(b) - F.capOf(a);
        });
        if (idle.length) {
          const pick = idle.slice(0, rem).map(function (t) { return t.id; });
          F.move(g, pick, lid, svcKey);
          out.moved += pick.length; out.movedDepot += pick.length; rem -= pick.length;
        }
        // 2. 智能交路允许从本线全程交路抽调富余列车（至少保留全程规划开行列数）
        if (rem > 0 && opts && opts.fromMain) {
          const mainTrains = F.trainsOf(g, lid).filter(function (t) {
            return !t.svc && systemFit(g, t, rt) && !tooSlow(t, rt) && t.cars <= rt.cars;
          });
          const spare = Math.max(0, mainTrains.length - keepMain);
          const take = Math.min(rem, spare);
          if (take > 0) {
            const pick = mainTrains.slice(-take).map(function (t) { return t.id; });
            F.move(g, pick, lid, svcKey);
            out.moved += pick.length; out.movedMain += pick.length; rem -= pick.length;
          }
        }
        // 3. 空余车不足时，按本线推荐车型自动购置补齐
        if (rem > 0) {
          const m = F.purchaseFor(g, rt);
          if (!m) { out.unavailable = true; out.short += rem; continue; }
          const cars = Math.min(rt.cars, m.max);
          const unit = F.price(g, m, cars, g.clock.y);
          const budget = Math.max(0, g.econ.funds) + Math.max(0, g.econ.capex || 0);
          let count = g.econ.isFree() || unit <= 0 ? rem : Math.min(rem, Math.floor(budget / unit));
          if (count > 0 && !g.econ.canAffordBuild(count * unit)) count--;
          if (count < rem) { out.limited = true; out.short += rem - count; }
          if (count > 0) {
            const res = F.buy(g, lid, svcKey, m.id, cars, count, true);
            if (res && res.ok) { out.bought += count; out.cost += res.cost; }
            else { out.limited = true; out.short += count; }
          }
        }
      }
    }
    return out;
  };
  F.MAX_SERVICES = 6;
  F.saveService = function (g, lid, sv, opts) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const L = g.net.lines[lid]; if (!L) return { error: '线路不存在' };
    const isNew = !sv.id;
    const list = (L.svcs || []).slice(); let seq = L.svcSeq || 0;
    if (sv.id) { const k = list.findIndex(function (x) { return x.id === sv.id; }); if (k < 0) return { error: '交路不存在' }; list[k] = sv; }
    else { if (list.length >= F.MAX_SERVICES) return { error: '每条线路最多加开 ' + F.MAX_SERVICES + ' 个交路' }; sv.id = 'v' + (++seq); list.push(sv); }
    applyServices(g, lid, list, seq);
    const eq = isNew && !(opts && opts.noEquip) ? F.equipService(g, lid, sv.id, opts) : null;
    const eqStr = equipText(eq);
    g.logEvent({ tag: '运营', title: L.name + ' 调整运行交路', desc: '「' + sv.name + '」已生效' + (eqStr ? '：' + eqStr + '。' : '：配属列车后开行。') });
    return Object.assign({ ok: true, id: sv.id, equipText: eqStr }, eq || {});
  };
  F.removeService = function (g, lid, id) {
    if (g.jumping || g.pending) return { error: '正在结算，请稍候' };
    const L = g.net.lines[lid]; if (!L) return { error: '线路不存在' };
    const o = g.fleet && g.fleet.ops[lid];
    if (o && o.n) for (const k of Object.keys(o.n)) if (k.split(':')[0] === id) delete o.n[k];
    applyServices(g, lid, (L.svcs || []).filter(function (x) { return x.id !== id; }), L.svcSeq || 0);
    return { ok: true };
  };

  // ---------------- 智能交路助手（中心小交路 + 大站快车） ----------------
  F.suggestServices = function (g, lid) {
    const net = g && g.model && g.model.net; if (!net || !g.net.lines[lid]) return [];
    const C = net.C, L = g.net.lines[lid], res = g.model.resultsFor('wd');
    const P0 = res && res.per && res.per[0];
    if (!P0 || !P0.load) return [];
    const existing = L.svcs || [];
    if (existing.length >= F.MAX_SERVICES) return [];
    const plan = F.plan(g, net) || [];
    let baseIdx = -1, baseRt = null;
    C.routes.forEach(function (rt, r) {
      if (rt.lineId === lid && !rt.svc && (!baseRt || rt.stIds.length > baseRt.stIds.length)) { baseIdx = r; baseRt = rt; }
    });
    if (!baseRt || baseIdx < 0) return [];
    const stIds = baseRt.stIds, ns = stIds.length, nLegs = baseRt.legSec.length;
    const re = net.rideEdge[baseIdx]; if (!re || !nLegs) return [];
    const segLoad = new Float64Array(nLegs);
    let maxLoad = 0, maxLeg = 0;
    for (let k = 0; k < nLegs; k++) {
      const ld = Math.max(P0.load[re[2 * k]] || 0, P0.load[re[2 * k + 1]] || 0);
      segLoad[k] = ld;
      if (ld > maxLoad) { maxLoad = ld; maxLeg = k; }
    }
    const fp = plan[baseIdx], avail = fp ? (fp.avail[0] || 0) : 0, cap = fp ? fp.cap : baseRt.cap;
    const fBase = P0.freqDir && P0.freqDir.length === 2 * net.R ? P0.freqDir[2 * baseIdx] : (P0.freq[baseIdx] || 0);
    const lfBase = fBase > 0 ? maxLoad / (fBase * cap) : 0;
    const baseFloor = F.floorNeed(baseRt);
    const fMax = baseRt.fMax || (CM.Metro && CM.Metro.lineFMax ? CM.Metro.lineFMax(L) : ((CM.CFG && CM.CFG.metro && CM.CFG.metro.fMax) || 30));
    const tLF = (CM.CFG && CM.CFG.metro && CM.CFG.metro.targetLF) || 0.85;
    // 统计同轨已有其他辅助交路的高峰占用频率，保证建议方案与现有交路合计不超过同轨上限 fMax
    let otherF = 0;
    C.routes.forEach(function (rt, r) {
      if (r !== baseIdx && rt.lineId === lid && (rt.baseId === baseIdx || rt.baseId === baseRt.id)) {
        otherF += P0.freqDir && P0.freqDir.length === 2 * net.R ? (P0.freqDir[2 * r] || 0) : (P0.freq[r] || 0);
      }
    });
    const trackBudget = Math.max(4, fMax - otherF);
    const totalF = fBase + otherF;
    const fullTrackCap = fMax * cap;
    const trackLoadRatio = fullTrackCap > 0 ? maxLoad / fullTrackCap : 0;
    // 爆满或轨道已接近 30 列/时上限的线路不再推荐新开区间车或大站快车：
    // 辅助交路无法突破同轨上限，反而会抢占全程班次、导致外段和被跳停小站更拥挤。
    if (lfBase >= 0.90 || trackLoadRatio >= 0.85 || totalF >= fMax * 0.88) return [];
    const fullCycle = Math.max(60, baseRt.cycleSec);
    const baseFloorF = baseFloor * 3600 / fullCycle;
    const sd = g.model.stDaily;
    const stFlow = stIds.map(function (sid) {
      const k = C.sIndex.get(sid);
      return sd && sd.board && k != null ? ((sd.board[k] || 0) + (sd.alight ? (sd.alight[k] || 0) : 0) + (sd.xfer ? (sd.xfer[k] || 0) * 1.4 : 0)) : 0;
    });
    const out = [];

    // 1. 中心区小交路（每条线最多 1 个；非环线、至少 7 站，仅在外段客流确实较低且轨道有余量时推荐）
    const hasShort = existing.some(function (x) { return !(x.skip && x.skip.length); });
    if (!hasShort && !baseRt.loop && ns >= 7 && maxLoad > 300 && (existing.length === 0 || totalF < fMax * 0.65)) {
      const isXfer = function (idx) { const k = C.sIndex.get(stIds[idx]); return k != null && C.stationLines[k] && C.stationLines[k].size >= 2; };
      let best = null;
      for (let lo = 0; lo <= ns - 3; lo++) {
        for (let hi = lo + 2; hi <= ns - 1; hi++) {
          const saved = ns - (hi - lo + 1);
          if (saved < 2) continue;
          let maxIn = 0, maxOut = 0, subSec = 0;
          for (let k = 0; k < nLegs; k++) {
            const ld = segLoad[k];
            if (k >= lo && k < hi) { if (ld > maxIn) maxIn = ld; subSec += (baseRt.legSec[k] || 0); }
            else if (ld > maxOut) maxOut = ld;
          }
          // 必须包含全线最高断面，区间内高峰显著高于区间外，且区间外本身未接近高负荷（< 45% 满轨运力）
          if (maxIn < maxLoad * 0.98 || maxIn <= maxOut * 1.35 || (fullTrackCap > 0 && maxOut / fullTrackCap >= 0.45)) continue;
          const subCycleRatio = U.clamp((subSec * 2 + 120) / fullCycle, 0.25, 0.88);
          const shiftShare = (maxIn - maxOut) / Math.max(1, maxIn);
          const cycleSave = 1 - subCycleRatio;
          // 净节车/增效收益 = 可由小交路分担的运力比例 × 周转缩短比例（折返点落在换乘枢纽略加分）
          const hubBonus = 1 + (isXfer(lo) ? 0.05 : 0) + (isXfer(hi) ? 0.05 : 0);
          const gain = shiftShare * cycleSave * hubBonus;
          if (!best || gain > best.gain) best = { lo: lo, hi: hi, maxIn: maxIn, maxOut: maxOut, subCycleRatio: subCycleRatio, gain: gain };
        }
      }
      if (best && (best.gain >= 0.09 || (lfBase > 0.8 && best.gain >= 0.06))) {
        const lo = best.lo, hi = best.hi;
        const fromId = stIds[lo], toId = stIds[hi];
        const fromSt = g.net.stations[fromId], toSt = g.net.stations[toId];
        const subCycleRatio = best.subCycleRatio, subCycle = fullCycle * subCycleRatio;
        // 在同轨总频率上限 trackBudget 内自动规划「全程 + 区间」配车数
        const baseNeedF = Math.max(baseFloorF, best.maxOut / Math.max(1, cap * tLF));
        const basePlanF = U.clamp(baseNeedF, baseFloorF, Math.max(baseFloorF, trackBudget * 0.65));
        const shortRoomF = Math.max(0, trackBudget - basePlanF);
        const shortNeedF = Math.max(0, best.maxIn / Math.max(1, cap * tLF) - basePlanF);
        const shortPlanF = shortRoomF >= 3 ? U.clamp(Math.max(shortNeedF, Math.min(6, shortRoomF)), 3, shortRoomF) : 0;
        if (shortPlanF >= 3) {
          const baseTargetN = Math.max(baseFloor, Math.ceil(basePlanF * fullCycle / 3600 - 0.05));
          let shortTargetN = Math.max(2, Math.ceil(shortPlanF * subCycle / 3600 - 0.05));
          const maxShortN = Math.max(2, Math.floor(Math.max(0, trackBudget - baseTargetN * 3600 / fullCycle) * subCycle / 3600 + 0.15));
          shortTargetN = Math.min(shortTargetN, maxShortN);
          const moveN = avail > baseTargetN ? Math.min(shortTargetN, avail - baseTargetN) : 0;
          const keepBaseN = Math.max(baseTargetN, avail - moveN);
          const estBaseF = keepBaseN * 3600 / fullCycle;
          const estShortF = shortTargetN * 3600 / subCycle;
          const estTotalF = Math.min(fMax, otherF + estBaseF + estShortF);
          const estLF = (estBaseF + estShortF) > 0 ? maxLoad / (Math.min(trackBudget, estBaseF + estShortF) * cap) : lfBase;
          out.push({
            kind: 'short',
            title: (fromSt ? fromSt.name : fromId) + '—' + (toSt ? toSt.name : toId) + ' 小交路',
            reason: '区间内高峰为外段的 ' + U.fmtNum(best.maxIn / Math.max(1, best.maxOut), 1) + ' 倍（综合节车增效 +' + Math.round(best.gain * 100) + '%）',
            detail: '覆盖 ' + (hi - lo + 1) + ' / ' + ns + ' 站 · 周转缩短约 ' + Math.round((1 - subCycleRatio) * 100) + '% · 建议配车：全程 ' + keepBaseN + ' 列 + 区间 ' + shortTargetN + ' 列（同轨约 ' + Math.round(estTotalF) + '/' + fMax + ' 列/时）',
            lfBefore: lfBase, lfAfter: estLF, moveN: moveN, targetN: shortTargetN, keepMain: baseTargetN, baseIdx: baseIdx,
            sv: { name: (fromSt ? fromSt.name : '') + '—' + (toSt ? toSt.name : '') + ' 区间', from: fromId, to: toId },
          });
        }
      }
    }

    // 2. 大站快车（全线 ≥ 10 站且 ≥ 16 km，或沿线已建有越行线；仅在运力和轨道均有富余时推荐，避免过载线进一步压缩普通车）
    const hasPassing = stIds.some(function (sid) { const s = g.net.stations[sid]; return s && s.passing && s.passing[lid]; });
    const hasExpress = existing.some(function (x) { return x.skip && x.skip.length >= 2; });
    const expCapOk = lfBase < 0.82 && trackLoadRatio < 0.72 && totalF < fMax * 0.75 && (existing.length === 0 || (totalF < fMax * 0.60 && lfBase < 0.72));
    if (!hasExpress && expCapOk && ns >= 10 && (baseRt.lenM >= 16000 || hasPassing)) {
      const sortedFlows = stFlow.slice().sort(function (a, b) { return b - a; });
      const topCut = sortedFlows[Math.max(1, Math.floor(ns * 0.35))] || 0;
      const skip = [], keep = [];
      for (let i = 0; i < ns; i++) {
        const sid = stIds[i], k = C.sIndex.get(sid);
        const isEnd = i === 0 || (!baseRt.loop && i === ns - 1);
        const isXfer = k != null && C.stationLines[k] && C.stationLines[k].size >= 2;
        const isBig = stFlow[i] >= topCut && topCut > 0;
        const stObj = g.net.stations[sid];
        const hasPassHere = !!(stObj && stObj.passing && stObj.passing[lid]);
        if (isEnd || isXfer || (isBig && !hasPassHere)) keep.push(sid);
        else skip.push(sid);
      }
      // 换乘站较少或尚无日客流时，按均匀间隔补足至少 4 座停靠站，避免变成直达车
      if (keep.length < 4 && skip.length >= 4) {
        const need = 4 - keep.length, step = Math.max(1, Math.floor(skip.length / (need + 1)));
        const promote = new Set();
        for (let m = 1; m <= need; m++) { const idx = Math.min(skip.length - 1, m * step); promote.add(skip[idx]); }
        for (let i = skip.length - 1; i >= 0; i--) if (promote.has(skip[i])) { keep.push(skip[i]); skip.splice(i, 1); }
      }
      if (skip.length >= 3 && keep.length >= 4) {
        const saveMin = Math.max(2, Math.round(skip.length * 0.85));
        const expCycle = Math.max(120, fullCycle - saveMin * 120);
        // 在同轨总频率上限 trackBudget 内规划「普通车 + 大站快车」配车（保留普通车主体班次，快车取 4–10 列/时）
        const basePlanF = U.clamp(Math.max(fBase * 0.68, baseFloorF), baseFloorF, Math.max(baseFloorF, trackBudget * 0.72));
        const expRoomF = Math.max(0, trackBudget - basePlanF);
        const expPlanF = expRoomF >= 3 ? U.clamp(Math.max(4, Math.min(8, expRoomF)), 3, Math.min(10, expRoomF)) : 0;
        if (expPlanF >= 3) {
          const baseTargetN = Math.max(baseFloor, Math.ceil(basePlanF * fullCycle / 3600 - 0.05));
          let expTargetN = Math.max(2, Math.ceil(expPlanF * expCycle / 3600 - 0.05));
          const maxExpN = Math.max(2, Math.floor(Math.max(0, trackBudget - baseTargetN * 3600 / fullCycle) * expCycle / 3600 + 0.15));
          expTargetN = Math.min(expTargetN, maxExpN);
          const moveN = avail > baseTargetN ? Math.min(expTargetN, avail - baseTargetN) : 0;
          const keepBaseN = Math.max(baseTargetN, avail - moveN);
          const estTotalF = Math.min(fMax, otherF + keepBaseN * 3600 / fullCycle + expTargetN * 3600 / expCycle);
          out.push({
            kind: 'express',
            title: L.name + ' 大站快车',
            reason: hasPassing ? '沿线已建双向越行线，适合开行快慢车' : '全线 ' + U.fmtNum(baseRt.lenM / 1000, 1) + ' km（' + ns + ' 站），跳停小站可大幅提速',
            detail: '停靠 ' + keep.length + ' 座枢纽/大站 · 跳过 ' + skip.length + ' 座小站 · 单程预计快约 ' + saveMin + ' 分钟 · 建议配车：普通 ' + keepBaseN + ' 列 + 快车 ' + expTargetN + ' 列（同轨约 ' + Math.round(estTotalF) + '/' + fMax + ' 列/时）',
            lfBefore: lfBase, lfAfter: lfBase * 0.88, moveN: moveN, targetN: expTargetN, keepMain: baseTargetN, baseIdx: baseIdx,
            sv: { name: '大站快车', skip: skip },
          });
        }
      }
    }
    return out;
  };
  F.suggestAllServices = function (g) {
    if (!g || !g.net || !g.net.lines) return [];
    const all = [];
    for (const lid of CM.Metro.sortLineIds(g.net, Object.keys(g.net.lines))) {
      const L = g.net.lines[lid]; if (!L || (L.rail === 'suburban' && !L.railOwned)) continue;
      for (const sug of F.suggestServices(g, lid)) all.push(Object.assign({ lid: lid, line: L }, sug));
    }
    all.sort(function (a, b) { return (b.lfBefore || 0) - (a.lfBefore || 0); });
    return all;
  };
  F.applySuggestedService = function (g, lid, sug) {
    if (!g || !sug || !sug.sv) return { error: '方案无效' };
    return F.saveService(g, lid, Object.assign({}, sug.sv), { moveN: sug.moveN || 0, targetN: sug.targetN || 0, keepMain: sug.keepMain || 0, fromMain: true });
  };

  // ---------------- 线路运营概况（界面与提示共用） ----------------
  // 各交路：可用列车、编组超长、各时段（工作日）实际投入与所需列车、发车间隔、运力与最大断面客流
  function trackSummary(rt){
    const parts=[],english=CM.I18n?.get?.()==='en';
    rt.turnKind?.forEach((kind,k)=>{
      if(kind==='normal')return;
      parts.push(english?(k?'Terminus ':'Origin ')+(kind==='tail'?'tail':'pocket')+' track '+rt.turnSec[k]+' s':(k?'终点':'起点')+(kind==='tail'?'站后':'站中')+'折返 '+rt.turnSec[k]+' 秒');
    });
    if(rt.passages?.length)parts.push(english?'Passing on center tracks at '+rt.passages.length+' stop(s)':'内侧越行 '+rt.passages.length+' 站');
    if(rt.passingStops?.length)parts.push(english?'20% shorter dwell at '+rt.passingStops.length+' stop(s) during express service':'快车开行时，'+rt.passingStops.length+' 座越行站停站时间缩短 20%');
    return parts.join(' · ');
  }
  F.lineInfo = function (g, lid) {
    const net = g.model.net; if (!net) return null;
    const C = net.C, plan = F.plan(g, net), res = g.model.resultsFor('wd'), out = [];
    C.routes.forEach(function (rt, r) {
      if (rt.lineId !== lid) return;
      const fp = plan && plan[r], re = net.rideEdge[r];
      for (let d = 0; d < (rt.loop ? 2 : 1); d++) {
        const per = [0, 1, 2, 3].map(function (p) {
          const P = res && res.per[p]; if (!P || !P.freq || P.freq.length !== net.R) return null;
          const f = P.freqDir && P.freqDir.length === 2 * net.R ? P.freqDir[2 * r + d] : P.freq[r], need = P.needDir && P.needDir.length === 2 * net.R ? P.needDir[2 * r + d] : f;
          let mx = 0; for (let q = 0; q < re.length; q++) if ((!rt.loop || (q & 1) === d) && P.load[re[q]] > mx) mx = P.load[re[q]];
          const cap = fp ? fp.cap : rt.cap;
          const cycle=rt.passingStops?CM.Metro.serviceCycle(rt,plan,p,d):rt.cycleSec;
          return { cycleSec:cycle, f: f, need: need, run: Math.max(0, Math.ceil(f * cycle / 3600 - 0.05)), needN: Math.max(0, Math.ceil(need * cycle / 3600 - 0.05)), capH: f * cap, load: mx, lf: f > 0 ? mx / (f * cap) : (mx > 0 ? 9 : 0) };
        });
        const units = fp ? fp.units[d] : [];
        let peakNeed = 0; for (const x of per) if (x) peakNeed = Math.max(peakNeed, x.needN);
        const floorN = F.floorNeed(rt), availN = fp ? fp.avail[d] : 0;
        if (rt.svc && !availN) peakNeed = Math.max(peakNeed, floorN);
        out.push({ r: r, d: d, rt: rt, id: F.svcId(rt, d), name: F.svcName(rt, d), avail: availN, blocked: fp ? (rt.loop ? (d ? 0 : fp.blocked) : fp.blocked) : 0, units: units, per: per, cycleMin: rt.cycleSec / 60, maxCars: rt.cars, floor: floorN, peakNeed: peakNeed, short: Math.max(0, peakNeed - availN), svc: rt.svc || null, skipped: rt.skipped || 0, stops: rt.stIds.length, slow: fp ? (rt.loop && d ? 0 : fp.slow) : 0 });
      }
    });
    // 全程交路可以不配车：本线有列车跑在加开的交路上时不算缺车（每条线路至少有一个交路在运行即可）
    if (out.some(function (x) { return x.svc && x.avail > 0; })) for (const x of out) if (!x.svc && !x.avail) { x.short = 0; x.peakNeed = 0; }
    return out;
  };
  // 线路上的列车（按交路）与车辆段闲置列车
  F.trainsOf = function (g, lid, svc) { return g.fleet.trains.filter(function (t) { return t.line === lid && (svc == null || t.svc === svc); }); };

  // 超龄列车按线路计数（v2.7.1 玩家反馈：提示只说有多少列超龄，要一条条线路去找）：线路编号 → 列数，车辆段为 ''
  F.oldByLine = function (g) {
    const out = new Map(); if (!g.fleet) return out;
    for (const t of g.fleet.trains) if (ageY(g, t) > F.model(t.model).life) { const k = t.line && g.net.lines[t.line] ? t.line : ''; out.set(k, (out.get(k) || 0) + 1); }
    return out;
  };
  F.oldText = function (g, by) {
    by = by || F.oldByLine(g);
    const ids = M_sort(Array.from(by.keys()).filter(function (k) { return k; }));
    const parts = ids.map(function (k) { return g.net.lines[k].name + ' ' + by.get(k) + ' 列'; });
    if (by.get('')) parts.push('车辆段 ' + by.get('') + ' 列');
    return parts.join('、');
  };
  // 拥挤交路自动以长编组替换小编组（Starry 社区版）：
  // 站台加长（如 6 节→8 节）后若高峰满载仍偏高（≥88%，或已顶近同轨频率上限且 ≥80%），按三步自动升级：
  // ① 优先用车辆段闲置长编组车替换；② 零成本与低负载线路（<72%）对调长/短编组列车；③ 允许购车时自动购入本线适配的长编组推荐车型，换下的小编组回车辆段供次要线路复用。
  F.overAge = function (g, t) { const m = F.model(t && t.model); return !!(m && ageY(g, t) > m.life); };
  F.upgradeCrowdedTrains = function (g, opts) {
    const fl = g.fleet; if (!fl || !g.model || !g.model.net) return { count: 0, swapped: 0, bought: 0, total: 0 };
    const allowBuy = !opts || opts.allowBuy !== false;
    const free = g.econ && g.econ.isFree();
    const rawBudget = free ? Infinity : (Math.max(0, g.econ.funds) + Math.max(0, g.econ.capex || 0));
    const defFMax = (CM.CFG && CM.CFG.metro && CM.CFG.metro.fMax) || 30;
    const routes = [], lightDonors = [];
    for (const lid of Object.keys(g.net.lines)) {
      if (fl.ops[lid] && fl.ops[lid].mode === 'manual') continue;
      const fMax = (CM.Metro && CM.Metro.lineFMax ? CM.Metro.lineFMax(g.net.lines[lid]) : defFMax);
      const info = F.lineInfo(g, lid) || [];
      let trackF = 0;
      for (const s of info) trackF += (s.per && s.per[0] ? (s.per[0].f || 0) : 0);
      const nearCap = trackF >= fMax * 0.88;
      for (const s of info) {
        const load = Math.max.apply(null, [0].concat(s.per.map(function (p) { return p ? (p.lf || 0) : 0; })));
        if ((load >= 0.88 || (nearCap && load >= 0.80)) && s.units && s.units.some(function (t) { return t.cars < s.maxCars; })) {
          routes.push({ lid: lid, s: s, load: load, nearCap: nearCap });
        } else if (load < 0.72 && s.units && s.units.length) {
          lightDonors.push({ lid: lid, s: s, load: load });
        }
      }
    }
    if (!routes.length) return { count: 0, swapped: 0, bought: 0, total: 0 };
    routes.sort(function (a, b) { return b.load - a.load; });
    lightDonors.sort(function (a, b) { return a.load - b.load; });
    const byId = new Map(fl.trains.map(function (t) { return [t.id, t]; }));
    const idle = fl.trains.filter(function (t) { return !t.line; });
    const y = g.clock.y;
    let count = 0, swapped = 0, bought = 0, total = 0;
    const severe = routes[0].load >= 1.0;
    const availFunds = free ? Infinity : rawBudget * (severe ? 0.8 : 0.5);
    for (const item of routes) {
      const lid = item.lid, s = item.s;
      const smalls = s.units.filter(function (t) { return t.cars < s.maxCars; }).sort(function (a, b) { return (a.cap || 0) - (b.cap || 0); });
      for (const t of smalls) {
        const old = byId.get(t.id);
        if (!old || old.line !== lid || old.svc !== s.id) continue;
        // 1. 车辆段闲置长编组车
        const idx = idle.findIndex(function (car) {
          return car.cars > old.cars && car.cars <= s.maxCars && systemFit(g, car, s.rt) && !tooSlow(car, s.rt) && F.capOf(car) > F.capOf(old) && !F.overAge(g, car);
        });
        if (idx >= 0) {
          const car = idle.splice(idx, 1)[0];
          car.line = lid; car.svc = s.id;
          old.line = null; old.svc = null; idle.push(old);
          count++; swapped++;
          continue;
        }
        // 2. 与低负载线路零成本对调长/短编组车
        let didSwap = false;
        for (const d of lightDonors) {
          if (d.lid === lid && d.s.id === s.id) continue;
          if (old.cars > d.s.maxCars || !systemFit(g, old, d.s.rt) || tooSlow(old, d.s.rt)) continue;
          const donorTrain = d.s.units.find(function (u) {
            const real = byId.get(u.id);
            return real && real.line === d.lid && real.svc === d.s.id && real.cars > old.cars && real.cars <= s.maxCars && systemFit(g, real, s.rt) && !tooSlow(real, s.rt) && F.capOf(real) > F.capOf(old) && !F.overAge(g, real);
          });
          if (donorTrain) {
            const big = byId.get(donorTrain.id);
            big.line = lid; big.svc = s.id;
            old.line = d.lid; old.svc = d.s.id;
            count++; swapped++; didSwap = true;
            break;
          }
        }
        if (didSwap) continue;
        // 3. 自动购置本线适配的长编组推荐车型（换下的小编组回车辆段）
        if (!allowBuy) continue;
        const mdl = F.purchaseFor(g, s.rt) || F.recommend(g.mapId, y, s.rt.kmh, s.rt.sys);
        if (!mdl) continue;
        const cars = Math.min(s.maxCars, mdl.max);
        if (cars <= old.cars) continue;
        const price = F.price(g, mdl, cars, y);
        if (!free && (price > availFunds - total || !g.econ.canAffordBuild(price))) continue;
        const res = F.buy(g, lid, s.id, mdl.id, cars, 1, true);
        if (!res || !res.ok) continue;
        total += res.cost || 0;
        old.line = null; old.svc = null; idle.push(old);
        count++; bought++;
      }
    }
    if (count) {
      const desc = [];
      if (swapped) desc.push('调换 ' + swapped + ' 列');
      if (bought) desc.push('购置 ' + bought + ' 列长编组（' + U.fmtMoney(total) + '）');
      g.logEvent({ tag: '运营', title: '拥挤线路自动升级长编组 ' + count + ' 列', desc: desc.join('，') + '，换下的小编组已回车辆段供次要线路复用。' });
      changed(g);
    }
    return { count: count, swapped: swapped, bought: bought, total: total };
  };
  // 自动调度与补购（月初及新修/改建线路客流更新后均可自动执行）：
  // 1. 调配车辆段闲置车与他线富余车；2. 开启自动购车时补齐剩余缺口；3. 已加长站台的拥挤交路自动升级长编组并复用换下的小编组
  F.autoDispatch = function (g, opts) {
    const fl = g && g.fleet;
    if (!fl || !fl.autoAlloc || !g.model || !g.model.trafficReady()) return { moved: 0, bought: 0, upgraded: 0, limited: false };
    const ym = g.ym(), autoBuy = fl.autoBuy === true;
    let moved = 0, bought = 0, limited = false;
    let p = F.allocPlan(g);
    if (p.moved) moved += F.applyAlloc(g, p);
    for (let k = 0; autoBuy && k < 3; k++) {
      p = F.allocPlan(g);
      if (!(p.unmet > 0)) break;
      const b = F.autoBuy(g, p);
      if (b.limited) { limited = true; fl._limited = ym; }
      if (!b.n) break;
      bought += b.n;
      p = F.allocPlan(g);
      if (p.moved) moved += F.applyAlloc(g, p);
    }
    let upgraded = { count: 0, swapped: 0, bought: 0, total: 0 };
    try {
      upgraded = F.upgradeCrowdedTrains(g, { allowBuy: autoBuy });
      if (upgraded.count) {
        const p2 = F.allocPlan(g);
        if (p2.moved) moved += F.applyAlloc(g, p2);
      }
    } catch (err) {
      if (g && g.recordSoftError) g.recordSoftError('自动换长编组', '', '跳过本次自动调整', err);
      else console.warn('[自动换长编组容错]', err);
    }
    if ((!opts || !opts.silent) && (moved || bought || upgraded.count)) {
      const parts = [];
      if (moved) parts.push('调配 ' + moved + ' 列');
      if (bought) parts.push('补购 ' + bought + ' 列');
      if (upgraded.count) parts.push('升级长编组 ' + upgraded.count + ' 列');
      g.emit('toast', { kind: 'info', text: '智能调度已自动完成：' + parts.join('，') });
    }
    return { moved: moved, bought: bought, upgraded: upgraded.count, limited: limited };
  };
  // ---------------- 每月：运力不足与超龄提示 ----------------
  F.monthly = function (g) {
    const fl = g.fleet; if (!fl || !g.model.trafficReady()) return;
    const ym = g.ym(), note = fl.note || (fl.note = {});
    const autoBuy = fl.autoAlloc && fl.autoBuy === true;
    if (fl.autoAlloc) F.autoDispatch(g);
    // 运力不足提示（v3.0 玩家反馈：提示太多）：缺口至少 2 列且达到所需的 15% 才提示；同一个月的几条线路合成一条；
    // 打开智能分配与自动购车时（缺车只因为资金不够）同一线路每 12 个月最多提一次，没打开时 6 个月
    const shortLines = [];
    // 打开智能分配与自动购车时，只有资金不够买齐（本月自动购车受限）才提示
    if (!autoBuy || fl._limited === ym) for (const lid in g.net.lines) {
      const o = fl.ops[lid]; if (o && o.mode === 'manual') continue;
      const info = F.lineInfo(g, lid); if (!info) continue;
      let short = 0, need = 0; for (const s of info) { short += s.short; need += s.peakNeed; }
      if (short >= Math.max(2, Math.ceil(need * 0.15)) && !(note['short:' + lid] > ym)) { note['short:' + lid] = ym + (autoBuy ? 12 : 6); shortLines.push([lid, short]); }
    }
    if (shortLines.length) {
      const txt = shortLines.map(function (x) { return g.net.lines[x[0]].name + '：差约 ' + x[1] + ' 列'; }).join('；');
      g.logEvent({ tag: '运营', title: '高峰运力不足：' + shortLines.length + ' 条线路', desc: txt + '。车厢会更拥挤、候车更久。' + (autoBuy ? '智能分配与自动购车已经用上全部闲置列车，资金不够买齐，资金宽裕后会继续自动购买。' : '可以购买列车、从客流较少的线路调车，或在车队页打开「智能分配与自动购车」。') });
      g.emit('toast', { kind: 'warn', text: '高峰运力不足：' + txt, fleet: shortLines[0][0] });
    }
    if (g.clock.m === 1) {
      const by = F.oldByLine(g); let old = 0; by.forEach(function (n) { old += n; });
      if (old && !(note.old > ym)) { note.old = ym + 12; g.logEvent({ tag: '运营', title: old + ' 列列车超过设计寿命', desc: '超龄列车：' + F.oldText(g, by) + '。超龄列车的运营与维护费用 ×1.25，可以在线路的「列车运营」分页出售旧车（按残值），换购新车型。' }); }
      const y = g.clock.y, fresh = MODELS.filter(function (m) { return m.from === y && (!m.maps || m.maps.indexOf(g.mapId) >= 0); });
      if (fresh.length && !(note.newY >= y)) {
        note.newY = y;
        g.logEvent({ tag: '运营', title: '新车型开放：' + fresh.map(function (m) { return m.name; }).join('、'), desc: '可以在线路的「列车运营」分页购买。车队页列出以后开放的车型。' });
        g.emit('toast', { kind: 'info', text: '新车型开放：' + fresh.map(function (m) { return m.short; }).join('、'), models: true });
      }
    }
  };

  // ---------------- 车型侧视图（购车界面） ----------------
  // 按车体型式（v3.6，见 FORM）：地铁与双层车画两节车厢，轻轨画一辆斜头铰接车，有轨电车画一辆多模块低地板车，胶轮车画两辆圆头短车，跨座式单轨画两辆骑在轨道梁上的车（v3.8），蒸汽列车画机车与一节客车
  F.sideSVG = function (m, line, w) {
    const L = m.look, fm = F.formOf(m), pick = function (c) { return c === 'line' ? line : c; }, body = pick(L.body), band = pick(L.band), roof = pick(L.roof), W = 168, H = 40;
    const ends = { early: 'square', classic: 'round', modern: 'square', current: 'round', future: 'pointed' }[L.era] || 'round';
    const GL = '#2b3a4a', ST = ' stroke="#1f2731" stroke-width="0.8"';
    const rect = function (x, y, w, h, rx, fill, extra) { return '<rect x="' + (+x).toFixed(1) + '" y="' + y + '" width="' + (+w).toFixed(1) + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + fill + '"' + (extra || '') + '/>'; };
    const panto = function (x, y) { return '<path d="M' + (x - 6) + ' ' + y + ' L' + (x + 3) + ' ' + (y - 5) + ' L' + (x - 3) + ' ' + (y - 9) + ' M' + (x - 7) + ' ' + (y - 9) + ' L' + (x + 1) + ' ' + (y - 9) + '" fill="none" stroke="#2f353c" stroke-width="1"/>'; };
    const car = function (x, first, deck, pan) {
      const cw = 74, r = ends === 'round' ? 7 : 3, y0 = deck ? 4 : 9, hh = deck ? 27 : 22;
      let s = rect(x, y0, cw, hh, r, body, ST);
      s += rect(x + 1, y0 - 2, cw - 2, 3.5, 1.5, roof);
      if (L.era === 'early') s += rect(x + 12, y0 - 4.5, cw - 24, 3, 1, roof);
      if (pan) s += panto(x + 24, y0 - 2);
      if (deck) {   // 双层车：上下两排车窗、两层之间一道色带
        s += rect(x + 2, 16.5, cw - 4, 2.5, 0, band);
        for (const wy of [8, 21]) for (let i = 0; i < 5; i++) s += rect(x + 5 + i * 13.5, wy, 9, 5, 1, GL, ' opacity="0.85"');
      } else {
        s += rect(x + 2, L.era === 'current' ? 13 : 22, cw - 4, L.era === 'current' ? 8 : 3, 0, band, ' opacity="' + (L.era === 'future' ? 0.9 : 1) + '"');
        for (let i = 0; i < 4; i++) s += rect(x + 6 + i * 17, 13, 10, 6, 1, GL, ' opacity="0.85"');
      }
      for (const fx of fm.doors) s += rect(x + cw * fx - 3, deck ? 17 : 13, 6, deck ? 13 : 16, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
      if (fm.rubber) { for (const wx of [x + 15, x + cw - 15]) s += '<circle cx="' + wx + '" cy="32.6" r="2.6" fill="#15181b"/>'; }
      else s += rect(x + 8, 31, 14, 3, 1, '#39424d') + rect(x + cw - 22, 31, 14, 3, 1, '#39424d');
      if (first && ends === 'pointed') s += '<path d="M' + (x + cw) + ' 9 Q' + (x + cw + 10) + ' 14 ' + (x + cw + 8) + ' 31 L' + (x + cw) + ' 31 Z" fill="' + body + '"' + ST + '/>';
      if (first) s += rect(x + cw - 5, deck ? 7 : 12, 4, 7, 1, GL);
      return s;
    };
    let s = '';
    if (fm.id === 'lrv') {
      // 高地板铰接轻轨车：一辆车（一段或两段），两头斜面大窗，车底露出转向架，车顶受电弓
      const n = Math.max(1, Math.min(2, fm.sec || 1)), x0 = 4, x1 = 164, sw = (x1 - x0 - (n - 1) * 4) / n;
      for (let i = 0; i < n; i++) {
        const a = x0 + i * (sw + 4), b = a + sw, lf = i === 0, rt = i === n - 1;
        s += '<path d="M' + a + ' 30 L' + a + ' ' + (lf ? 20 : 10) + (lf ? ' L' + (a + 7) + ' 10' : '') + ' L' + (rt ? b - 7 : b) + ' 10' + (rt ? ' L' + b + ' 20' : '') + ' L' + b + ' 30 Z" fill="' + body + '"' + ST + '/>';
        s += rect(a + (lf ? 7 : 1), 8.5, sw - (lf ? 7 : 1) - (rt ? 7 : 1), 2, 1, roof);
        s += rect(a + 1, L.era === 'current' ? 12.5 : 23, sw - 2, L.era === 'current' ? 8 : 2.5, 0, band);
        if (lf) s += '<path d="M' + (a + 1) + ' 19.5 L' + (a + 7.5) + ' 11 L' + (a + 11) + ' 11 L' + (a + 11) + ' 19.5 Z" fill="' + GL + '"/>';
        if (rt) s += '<path d="M' + (b - 1) + ' 19.5 L' + (b - 7.5) + ' 11 L' + (b - 11) + ' 11 L' + (b - 11) + ' 19.5 Z" fill="' + GL + '"/>';
        const ws = a + (lf ? 14 : 5), we = b - (rt ? 14 : 5), nw = Math.max(2, Math.round((we - ws) / 15));
        for (let k = 0; k < nw; k++) s += rect(ws + k * (we - ws) / nw + 1, 13, (we - ws) / nw - 4, 6, 1, GL, ' opacity="0.85"');
        for (const fx of fm.doors) s += rect(a + sw * fx - 3, 13, 6, 16, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        if (i < n - 1) s += rect(b, 12, 4, 17, 0, '#3b4148');
      }
      for (const bx of n > 1 ? [x0 + 10, x0 + sw + 2, x1 - 22] : [x0 + 14, x1 - 26]) s += rect(bx, 30.5, 12, 3.5, 1, '#39424d');
      if (fm.panto) s += panto(n > 1 ? x0 + sw - 6 : 84, 8.5);
    } else if (fm.id === 'tram') {
      // 低地板多模块有轨电车：车身贴近轨面、落地大窗、模块间折棚、裙边色带、车顶设备舱、两头圆弧大窗
      const n = Math.max(3, Math.min(7, fm.sec || 5)), x0 = 4, x1 = 164, mw = (x1 - x0 - (n - 1) * 2.5) / n;
      s += rect(x0, 12, x1 - x0, 21, 9, body, ST);
      for (let i = 0; i < n; i++) {
        const a = x0 + i * (mw + 2.5), lf = i === 0, rt = i === n - 1;
        if (i % 2 === 0) s += rect(a + mw * .2, 9.5, mw * .6, 3, 1, roof === body ? '#c9ced4' : roof);
        s += rect(a + (lf ? 9 : 2), 15, mw - (lf ? 9 : 2) - (rt ? 9 : 2), 10, 1.5, GL, ' opacity="0.85"');
        s += rect(a + mw * fm.doors[0] - 3, 15, 6, 17, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        if (i < n - 1) s += rect(a + mw, 13, 2.5, 19, 0, '#3b4148');
      }
      s += rect(x0 + 1, 29.5, x1 - x0 - 2, 2.5, 1, band);
      s += '<path d="M' + (x0 + 1.5) + ' 25 Q' + (x0 + 1.5) + ' 14 ' + (x0 + 8) + ' 13.5 L' + (x0 + 8) + ' 25 Z" fill="' + GL + '"/><path d="M' + (x1 - 1.5) + ' 25 Q' + (x1 - 1.5) + ' 14 ' + (x1 - 8) + ' 13.5 L' + (x1 - 8) + ' 25 Z" fill="' + GL + '"/>';
      if (fm.panto) s += panto(x0 + Math.floor(n / 2) * (mw + 2.5) + mw / 2, 12);
    } else if (fm.id === 'apm') {
      // 胶轮全自动车：两辆短车，两端整面圆弧玻璃、环绕大窗，下面是胶轮
      for (const x of [16, 88]) {
        const cw = 64;
        s += rect(x, 9, cw, 21, 10, body, ST) + rect(x + 10, 7, cw - 20, 3, 1.5, roof);
        s += rect(x + 2, 12, cw - 4, 11, 5, GL, ' opacity="0.85"') + rect(x + 3, 25, cw - 6, 2.5, 1, band);
        for (const fx of fm.doors) s += rect(x + cw * fx - 3, 12, 6, 17, 0, 'none', ' stroke="#f2f4f6" stroke-width="0.6" opacity="0.8"');
        for (const wx of [x + 13, x + cw - 13]) s += '<circle cx="' + wx + '" cy="32" r="3" fill="#15181b"/>';
      }
      s += rect(0, 34.5, W, 2.5, 0, '#c3c9cf');   // 导向轨道梁
    } else if (fm.id === 'mono') {
      // 跨座式单轨：两辆圆头车骑在一根轨道梁上，车底裙板包住梁的上部
      s += rect(0, 27, W, 9, 0, '#b9bfc6', ' stroke="#8d96a0" stroke-width="0.6"');   // 轨道梁
      for (const x of [6, 86]) {
        const cw = 76, first = x > 50;
        s += rect(x, 6, cw, 25, 8, body, ST) + rect(x + 8, 4, cw - 16, 3, 1.5, roof);
        s += rect(x + 1.5, 24, cw - 3, 7, 2, band);   // 裙板
        for (let i = 0; i < 4; i++) s += rect(x + 9 + i * 15.5, 10, 10, 7, 1.5, GL, ' opacity="0.85"');
        for (const fx of fm.doors) s += rect(x + cw * fx - 3, 10, 6, 14, 0, 'none', ' stroke="#1f2731" stroke-width="0.5" opacity="0.6"');
        s += '<path d="M' + (first ? x + cw - 1.5 : x + 1.5) + ' 18 Q' + (first ? x + cw - 1.5 : x + 1.5) + ' 9 ' + (first ? x + cw - 8 : x + 8) + ' 8.5 L' + (first ? x + cw - 8 : x + 8) + ' 18 Z" fill="' + GL + '"/>';
      }
    } else if (fm.id === 'steam') {
      // 蒸汽列车：前面是水柜式蒸汽机车（锅炉、烟囱、汽包、司机室、动轮），后面一节木质客车
      s += car(4, false, false, false);
      const g = '#2d4a37', bk = '#1d2124';
      s += rect(84, 26, 78, 3.5, 0, bk) + rect(100, 13, 50, 11, 5.5, g, ST) + rect(147, 12.5, 9, 12, 2, bk) + rect(150.5, 4, 5, 9.5, 1, bk);
      s += '<circle cx="124" cy="13" r="3.2" fill="' + g + '"/>' + rect(104, 18, 40, 8, 1.5, g) + rect(86, 8, 19, 19, 1, g, ST) + rect(85, 6.5, 21, 2.5, 1, bk) + rect(89, 11, 6, 5, 1, GL);
      for (const wx of [112, 126]) s += '<circle cx="' + wx + '" cy="30" r="4.6" fill="#2a2c2e" stroke="#555" stroke-width="0.6"/>';
      s += '<circle cx="147" cy="31.8" r="2.8" fill="#2a2c2e"/>' + rect(160, 24, 3, 5, 0, '#a8322a');
    } else s += car(4, false, fm.decks === 2, fm.panto) + car(82, true, fm.decks === 2, false);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + (w || W) + '" height="' + H + '" aria-hidden="true"><line x1="0" y1="35.5" x2="' + W + '" y2="35.5" stroke="#9aa5b2" stroke-width="1"/>' + s + '</svg>';
  };

  // ================= 界面 =================
  const UI = CM.UI, ic = CM.icon, AX = CM.Accessibility;
  const groupTrains = function (g, list) {
    const m = new Map();
    for (const t of list.slice().sort(function (a, b) { return ageY(g, b) - ageY(g, a); })) { const k = t.model + '|' + t.cars; let a = m.get(k); if (!a) m.set(k, a = { m: F.model(t.model), cars: t.cars, ids: [], old: 0, value: 0 }); a.ids.push(t.id); a.value += F.residual(g, t); if (ageY(g, t) > a.m.life) a.old++; }
    return Array.from(m.values()).sort(function (a, b) { return b.ids.length - a.ids.length; });
  };
  const lineColor = function (g, lid) { const L = g.net.lines[lid]; return L ? AX.line(L) : '#2f6fa8'; };
  // 线路详情「列车运营」分页
  const sfx = function (n) { if (CM.Sound) CM.Sound.play(n); };
  UI.prototype.lineOpsTab = function (el, lid) {
    const tip = this.tip1('trains'); if (tip) el.appendChild(tip);
    const g = this.g(), self = this, fl = g.fleet, o = fl.ops[lid] || { mode: 'auto' }, manual = o.mode === 'manual', info = F.lineInfo(g, lid) || [];
    const done = function () { self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    el.appendChild(h('div', { class: 'fo-mode' },
      h('div', { class: 'seg-ctl sm' }, [['auto', '智能调度'], ['manual', '手动设定']].map(function (x) { return h('button', { class: (manual ? 'manual' : 'auto') === x[0] ? 'on' : '', 'data-silent': '1', onclick: function () { if ((manual ? 'manual' : 'auto') !== x[0]) { sfx('toggle'); F.setMode(g, lid, x[0]); done(); } } }, x[1]); })),
      h('span', { class: 'grow' }),
      h('button', { class: 'btn sm ghost', onclick: function () { if (self.opsApp) self.opsApp.go('fleet'); else self.openPage('fleet', null, { root: true }); } }, ic('train', 14), '车队总览')));
    el.appendChild(h('div', { class: 'note' }, manual ? '手动：每个时段投入几列由你设定（不超过配属列车）。多投入发车更密、运营费用更高；投入太少车厢拥挤、候车变长。' : '智能调度：在配属列车范围内按客流与最低服务水平安排各时段投入的列车；列车不够时低运力运行，车厢拥挤、候车变长。'));
    el.appendChild(this.lineSpeedBlock(lid));
    el.appendChild(this.lineSignalBlock(lid));
    el.appendChild(this.lineFareBlock(lid));
    el.appendChild(this.lineBizBlock(lid));
    if (!info.length) { el.appendChild(h('div', { class: 'note' }, '线路运营后在这里安排列车。')); return; }
    // 运行交路：全程站站停之外可以加开快车、区间车，各交路分别配车
    const kindOf = function (s) { return !s.svc ? '全程站站停' : (s.rt.stIds.length ? (s.skipped ? '停靠 ' + s.stops + ' 站 · 通过 ' + s.skipped + ' 站' : '区间 · ' + s.stops + ' 站') : ''); };
    const smartSugs = F.suggestServices(g, lid);
    const applyAllSugs = function () {
      let okN = 0, movedTot = 0, boughtTot = 0, costTot = 0, shortTot = 0, lastErr = '';
      for (const sug of smartSugs) {
        const r = F.applySuggestedService(g, lid, sug);
        if (r && r.error) lastErr = r.error;
        else if (r && r.ok) { okN++; movedTot += (r.moved || 0); boughtTot += (r.bought || 0); costTot += (r.cost || 0); shortTot += (r.short || 0); }
      }
      if (okN) {
        sfx('serviceAdd');
        const info2 = equipText({ moved: movedTot, bought: boughtTot, cost: costTot, short: shortTot });
        self.toast('已一键开行 ' + okN + ' 项交路' + (info2 ? '：' + info2 : ''), 'good');
        done();
      } else if (lastErr) self.toast(lastErr, 'bad');
    };
    el.appendChild(h('div', { class: 'fl-h fo-svc-head' }, h('span', { class: 'grow' }, '运行交路 ', h('span', { class: 'tiny muted' }, (info.filter(function (s) { return s.svc; }).length ? info.length + ' 个' : '默认全程站站停'))),
      smartSugs.length ? h('button', { class: 'btn sm primary', 'data-tip': '把本线所有可建的推荐交路（小交路 / 快车）一次全部开行', onclick: applyAllSugs }, ic('sparkle', 14), '一键加全交路（' + smartSugs.length + '）') : null,
      h('button', { class: 'btn sm ghost', 'data-tip': '扫描全网所有线路的客流分布，一键查看小交路与快车建议', onclick: function () { self.showSmartServicesModal(); } }, ic('sparkle', 14), '全网体检'),
      h('button', { class: 'btn sm', 'data-tip': '加开快车（跳站）或区间车（只跑一段）。只改运营组织，不收费', onclick: function () { self.showServiceEditor(lid); } }, ic('plus', 14), '新增交路')));
    if (smartSugs.length) {
      const box = h('div', { class: 'callout info', style: { marginBottom: '10px' } });
      const headRow = h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' } },
        h('div', { style: { fontWeight: '600' } }, '智能交路助手 · 发现 ' + smartSugs.length + ' 项优化建议'),
        smartSugs.length > 1 ? h('button', { class: 'btn sm primary', onclick: applyAllSugs }, '一键全部加入') : null);
      const inner = h('div', { class: 'ct' }, headRow);
      for (const sug of smartSugs) {
        const meta = sug.detail + (sug.lfBefore > 0.05 ? ' · 最高满载预计 ' + U.fmtPct(sug.lfBefore, 0) + ' → ' + U.fmtPct(sug.lfAfter, 0) : '') + (sug.moveN > 0 ? ' · 自动调配 ' + sug.moveN + ' 列既有列车' : ' · 建后可增购列车');
        inner.appendChild(h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between', marginTop: '6px', flexWrap: 'wrap' } },
          h('div', { class: 'grow' }, h('b', null, sug.title), h('div', { class: 'tiny muted' }, sug.reason + ' · ' + meta)),
          h('button', { class: 'btn sm primary', onclick: function () {
            const r = F.applySuggestedService(g, lid, sug);
            if (r.error) self.toast(r.error, 'bad');
            else { sfx('serviceAdd'); self.toast('已采纳「' + sug.title + '」' + (r.equipText ? '：' + r.equipText : ''), 'good'); done(); }
          } }, '一键采纳')));
      }
      box.appendChild(inner);
      el.appendChild(box);
    }
    const lineFMax = (CM.Metro && CM.Metro.lineFMax ? CM.Metro.lineFMax(g.net.lines[lid]) : CFG.metro.fMax) || 30;
    const peakByBase = new Map();
    for (const s of info) { const x = s.per[0]; if (x && (s.d === 0)) { const b = s.rt.baseId != null ? s.rt.baseId : s.rt.id; peakByBase.set(b, (peakByBase.get(b) || 0) + x.f); } }
    peakByBase.forEach(function (f) { if (f > lineFMax + 0.5) el.appendChild(self.callout('warn', 'warn', '同一条轨道上早高峰合计约 ' + U.fmtNum(f, 1) + ' 列/时，超过本线信号上限 ' + lineFMax + ' 列/时：升级信号、减少投入列车或加长编组。')); });
    const auxSvcs = info.filter(function (s) { return s.svc && s.d === 0; });
    const mainSvc = info.find(function (s) { return !s.svc && s.d === 0; });
    if (auxSvcs.length && mainSvc && mainSvc.per[0]) {
      const mLF = Math.max(mainSvc.per[0].lf || 0, (mainSvc.per[2] && mainSvc.per[2].lf) || 0);
      const bKey = mainSvc.rt.baseId != null ? mainSvc.rt.baseId : mainSvc.rt.id;
      const totF = peakByBase.get(bKey) || 0;
      if (mLF >= 0.95 && totF >= lineFMax * 0.85) {
        const warnBox = h('div', { class: 'callout warn', style: { marginBottom: '10px' } },
          h('div', { class: 'ct', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
            h('div', { class: 'grow' },
              h('b', null, '线路已满载，辅助交路正在挤占全程运力'),
              h('div', { class: 'tiny muted' }, '本线同轨上限为 ' + lineFMax + ' 列/时，区间车/大站车会压缩全程站站停发车间隔（当前全程最高满载 ' + U.fmtPct(mLF, 0) + '）。建议取消辅助交路，让全程跑满最小间隔。')),
            h('button', { class: 'btn sm primary', onclick: function () {
              const ids = Array.from(new Set(auxSvcs.map(function (s) { return s.svc; })));
              let removed = 0;
              for (const id of ids) { const r = F.removeService(g, lid, id); if (r && r.ok) removed++; }
              if (removed) { sfx('toggle'); self.toast('已取消 ' + removed + ' 个辅助交路，列车已归并至全程交路', 'good'); done(); }
            } }, '取消辅助交路，全程跑满')));
        el.appendChild(warnBox);
      }
    }
    let avail = 0, short = 0, blocked = 0; for (const s of info) { avail += s.avail; short += s.short; blocked += s.blocked; }
    const all = F.trainsOf(g, lid), grp = groupTrains(g, all);
    el.appendChild(h('div', { class: 'fo-sum' },
      h('div', null, h('small', null, '配属列车'), h('b', null, all.length + ' 列')),
      h('div', null, h('small', null, '高峰需要'), h('b', { class: short ? 'bad' : '' }, info.reduce(function (s, x) { return s + x.peakNeed; }, 0) + ' 列')),
      h('div', null, h('small', null, '车型'), h('b', null, grp.length ? grp.map(function (x) { return F.shortOf(x.m); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('、') : '—'))));
    if (short && !manual) el.appendChild(this.callout('warn', 'warn', h('span', null, '高峰运力不足：还差约 ' + short + ' 列。智能调度只调度已有列车，可以购买列车，或从客流较少的线路调车。')));
    if (blocked) el.appendChild(this.callout('bad', 'warn', blocked + ' 列列车编组超过本线站台长度，不能上线：升级沿线车站，或调往其他线路、出售。'));
    const slowN = info.reduce(function (a, x) { return a + (x.slow || 0); }, 0);
    if (slowN) el.appendChild(this.callout('bad', 'warn', slowN + ' 列列车的最高速度低于本线运行速度，不能上线：购买更快的车型，或把列车调往其他线路、出售。'));
    // 配属列车：按车型与编组分组，可调回车辆段或出售
    const pl = F.plan(g, g.model.net) || [], onRoute = new Set();
    const unitRow = function (x, warn) {
      const out = function (k) { sfx('trainMove'); F.move(g, x.ids.slice(-k), null, null); self.toast('已调回车辆段 ' + k + ' 列', 'info'); done(); };
      return h('div', { class: 'fo-unit' },
        h('span', { class: 'fo-pic', html: F.sideSVG(x.m, lineColor(g, lid), 84) }),
        h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), h('small', { class: warn ? 'bad' : '' }, warn || ('每列定员 ' + U.fmtInt(x.m.cap * x.cars) + ' 人' + (x.old ? ' · ' + x.old + ' 列超龄' : '')))),
        h('button', { class: 'btn sm ghost', 'data-tip': '调回车辆段（之后可配给其他线路）', onclick: function () { if (x.ids.length === 1) out(1); else self.showTrainQty({ title: '调回车辆段 · ' + F.shortOf(x.m), icon: 'train', max: x.ids.length, btn: '调出', note: function (k) { return k + ' 列调回车辆段，之后可配给其他线路。'; }, apply: out }); } }, '调出'),
        h('button', { class: 'btn sm ghost', 'data-tip': '按残值出售，每列约 ' + U.fmtMoney(x.value / x.ids.length), onclick: function () { self.showTrainSell(x, done); } }, '出售'));
    };
    for (const s of info) {
      const card = h('div', { class: 'fo-svc' });
      card.appendChild(h('div', { class: 'fo-svc-kind' }, h('span', { class: 'tiny muted grow' }, kindOf(s)),
        s.svc ? h('button', { class: 'btn sm ghost', onclick: function () { self.showServiceEditor(lid, s.svc); } }, ic('pencil', 13), '编辑') : null,
        s.svc && (s.d === 0 || !s.rt.loop) ? h('button', { class: 'btn sm ghost', 'data-tip': '取消这个交路，列车回到全程交路', onclick: function () { const r = F.removeService(g, lid, s.svc); if (r.error) self.toast(r.error, 'bad'); else { sfx('serviceDel'); self.toast('已取消交路，列车回到全程交路', 'info'); done(); } } }, ic('close', 13), '取消') : null));
      card.appendChild(h('div', { class: 'fo-svc-h' }, h('span', { class: 'swatch', style: { background: lineColor(g, lid) } }), h('b', { class: 'grow' }, s.name),
        h('span', { class: 'tag' }, '周转 ' + Math.round(s.cycleMin) + ' 分钟'), h('span', { class: 'tag' }, '最长 ' + s.maxCars + ' 节')));
      if (s.rt && s.rt.skipped && g.model && g.model.net && CM.Metro && CM.Metro.following) {
        const metro = CM.Metro, C = g.model.net.C;
        const base = info.find(function (x) { return x.r === s.rt.baseId && x.d === s.d; });
        const localFreq = base && base.per && base.per[0] ? base.per[0].f : 0;
        const sumA = function (a) { return a ? a.reduce(function (acc, v) { return acc + v; }, 0) : 0; };
        const delay = sumA(metro.following(C, s.rt, localFreq));
        const draft = g.draft && g.draft.net, local = C.routes[s.rt.baseId];
        let choice = null, saving = 0;
        for (const sid of (local && local.stIds) || []) {
          const stObj = (draft || C.net).stations[sid];
          if (!stObj || (stObj.passing && stObj.passing[lid]) || s.rt.stIds.indexOf(sid) >= 0) continue;
          const benefit = delay - sumA(metro.following(C, s.rt, localFreq, sid));
          if (benefit > saving) { choice = stObj; saving = benefit; }
        }
        if (delay > 0.01) card.appendChild(h('div', { class: 'note' },
          '早高峰快车跟车约 ' + U.fmtNum(delay / 60, 1) + ' 分钟。', choice && saving >= 3 ?
            h('button', { class: 'btn sm', style: { marginLeft: '6px' }, onclick: function () {
              g.edit(function (n) { metro.setPassing(n, choice.id, lid, true); });
              self.markUnsaved();
              self.toast('已将「' + choice.name + ' 增设双向越行线」加入建设草案，请在底部草案栏点击「确认建设」', 'info');
              self.rerenderPage();
            } }, choice.name + '增设越行线 · 预计节省 ' + U.fmtNum(saving / 60, 1) + ' 分钟') : null));
      }
      const ids = new Set((pl[s.r] ? pl[s.r].units[s.d] : []).map(function (u) { return u.id; })); ids.forEach(function (id) { onRoute.add(id); });
      const gs = groupTrains(g, all.filter(function (t) { return ids.has(t.id); }));
      const units = h('div', { class: 'fo-units' });
      if (!gs.length) units.appendChild(h('div', { class: 'note' }, '这个交路还没有列车。'));
      for (const x of gs) units.appendChild(unitRow(x));
      card.appendChild(units);
      // 分时段（工作日）：投入列车、发车间隔、运力与最大断面客流
      const tbl = h('table', { class: 'tbl fo-tbl' }, h('tr', null, h('th', null, '时段'), h('th', null, '投入'), h('th', null, '间隔'), h('th', null, '运力/时'), h('th', null, '满载')));
      s.per.forEach(function (x, p) {
        if (!x) return;
        let cell;
        if (manual) {
          const cur = o.n && o.n[s.id] && o.n[s.id][p] != null ? Math.min(o.n[s.id][p], s.avail) : s.avail;
          const set = function (v) { F.setManual(g, lid, s.id, p, U.clamp(v, 0, s.avail)); done(); };
          cell = h('span', { class: 'fo-step' }, h('button', { class: 'iconbtn', disabled: cur <= 0 ? true : null, 'aria-label': '减少', onclick: function () { set(cur - 1); } }, ic('minus', 14)), h('b', null, String(cur)), h('button', { class: 'iconbtn', disabled: cur >= s.avail ? true : null, 'aria-label': '增加', onclick: function () { set(cur + 1); } }, ic('plus', 14)));
        } else cell = h('span', null, h('b', null, String(Math.min(x.run, s.avail))), x.needN > s.avail ? h('small', { class: 'bad' }, ' / 需 ' + x.needN) : null);   // 只有配属列车不够时才标出还需要几列
        tbl.appendChild(h('tr', null, h('td', null, PN[p]), h('td', null, cell), h('td', null, x.f > 0.05 ? U.fmtNum(60 / x.f, 1) + ' 分' : '停运'), h('td', null, U.fmtInt(x.capH)), h('td', { class: x.lf > 1 ? 'bad' : '' }, x.f > 0.05 ? U.fmtPct(x.lf, 0) : '—')));
      });
      card.appendChild(h('div', { class: 'tbl-wrap' }, tbl));
      card.appendChild(h('div', { class: 'row', style: { gap: '6px', marginTop: '8px', flexWrap: 'wrap' } },
        h('button', { class: 'btn sm primary', onclick: function () { self.showTrainShop(lid, s.id, s.name, s.maxCars); } }, ic('plus', 14), '购买列车'),
        h('button', { class: 'btn sm', onclick: function () { self.showTrainTransfer(lid, s.id, s.name, s.maxCars); } }, ic('route', 14), '调入列车'),
        h('span', { class: 'grow tiny muted' }, '配属 ' + s.avail + ' 列 · 最低服务需要 ' + s.floor + ' 列')));
      el.appendChild(card);
    }
    // 编组超过站台长度、不能上线的列车
    const off = groupTrains(g, all.filter(function (t) { return !onRoute.has(t.id); }));
    if (off.length) {
      const lineKmh = CM.Metro.lineKmh(g.net.lines[lid]);
      el.appendChild(h('div', { class: 'fl-h' }, '不能上线的列车'));
      for (const x of off) el.appendChild(unitRow(x, lineKmh > 80 && x.m.kmh < lineKmh ? '最高 ' + x.m.kmh + ' km/h，低于本线 ' + lineKmh + ' km/h，调往其他线路或出售' : '编组超过本线站台长度，调往其他线路或出售'));
    }
    el.appendChild(this.sec('fo-rule', '列车运营说明', '', function () {
      const curSig = CM.Metro && CM.Metro.signalGrade ? CM.Metro.signalGrade(g.net.lines[lid]) : { name: '传统闭塞信号', fMax: CFG.metro.fMax || 30 };
      const minSec = Math.round(3600 / (curSig.fMax || 30)), minTxt = Math.floor(minSec / 60) + ' 分' + (minSec % 60 ? ' ' + (minSec % 60) + ' 秒' : '');
      return h('div', { class: 'note' }, h('ul', { class: 'tk-tips' },
        h('li', null, '发车频率由投入的列车数与信号制式决定：间隔 ≈ 周转时间 ÷ 投入列车数。本线当前为「' + curSig.name + '」，同轨上限 ' + curSig.fMax + ' 列/时（最小间隔 ' + minTxt + '）；1995 年起可升级 CBTC（34 列/时，1 分 46 秒），2010 年起可升级 GoA4 全自动无人驾驶（38 列/时，1 分 35 秒，列车运营费 −18%）。支线单独配车，环线两个方向分别配车。'),
        h('li', null, '买车按车型与编组整列购买，编组不能超过沿线最小车站的站台长度；车型按城市与年代开放（运营里程达标后可提前解锁对应高速车型），可在「列车管理 → 购车优先级」切换均衡 / 运力优先 / 低维护费 / 省购车费策略。'),
        h('li', null, '运营按车厢公里计费，老车型与超龄列车更费钱；出售按残值回收（买价的 75% 起逐年折旧，最低 8%）。'),
        h('li', null, '新线与延长按最低服务水平随线配车，费用计入建设；车辆段有闲置列车时先用闲置列车。'),
        h('li', null, '运行速度是全线最高速度：比不限速半径急的弯道只在弯道处限速（半径 300 m 约 67 km/h，1000 m 约 122 km/h），其他区段照常全速；转弯半径最小 100 m。高于 80 km/h 的线路要用足够快的车型，运营费用也更高；140、160 km/h 适合站距大的市域线。'),
        h('li', null, '运行交路与越行：快车跳过的车站不停车，节省时间但服务变少；区间车集中运力在客流大的一段。同轨各交路合计受本线信号上限（' + curSig.fMax + ' 列/时）约束；无越行线时快车易受慢车牵制、占用更多同轨间隔，在被跳过车站增设「双向越行线」可让快车超车，大幅减轻同轨排班惩罚。'),
        h('li', null, '线路附加票价：可在「列车运营」页为快线或机场线单独加收附加费，立即生效；对时间敏感的长途乘客愿意付费买快，短途客流会自动分流去普通线路，附加费全额计入票款收入。'),
        h('li', null, '商务座 / 头等车厢：4 节及以上编组可编挂 1 节、6 节及以上可编挂 2 节商务座（立即生效）。单节商务座定员仅为普通车厢的 40%，会降低整列总运力并小幅增加运营费，但可向高意愿乘客额外收取 1–3 倍基础票价加价；长距离市域快线、机场线及拥挤走廊收益更明显。')));
    }, false, 'info'));
  };
  // 线路运行速度（v2.5 玩家反馈）：进入草案，确认后生效；改了速度的线路全线复核转弯半径，提速按全线长度计改造费
  UI.prototype.lineSpeedBlock = function (lid) {
    const g = this.g(), self = this, MM = CM.Metro, net = g.draft ? g.draft.net : g.net, L = net.lines[lid], cur = MM.lineKmh(L), y = g.clock.y;
    let tight = Infinity; for (const s of MM.lineSegs(net, lid)) { const v = MM.segGeom(net, s, g.city).minRadiusM; if (isFinite(v)) tight = Math.min(tight, v); }
    const ctl = h('div', { class: 'seg-ctl sm' }, CFG.metro.speedGrades.filter(x => !F.speedOpen(g.mapId, y, x.kmh, MM.sysId(L)).hidden).map(function (x) {
      const fullR = MM.fullSpeedRadius({ ...L, speed: x.kmh });
      const open = F.speedOpen(g.mapId, y, x.kmh, MM.sysId(L)), on = cur === x.kmh;
      const tip = x.kmh + ' km/h：半径小于约 ' + fullR + ' m 的弯道处限速，运营成本 ×' + x.ops.toFixed(2) + (x.track ? '，轨道造价附加 ' + Math.round(x.track * 100) + '%' : '') + (open.ok ? '' : '；需要最高速度不低于 ' + x.kmh + ' km/h 的车型' + (open.year ? '（' + open.year + ' 年起开放）' : ''));
      return h('button', { class: on ? 'on' : '', disabled: on || open.ok ? null : true, 'data-tip': tip, 'data-silent': '1', onclick: function () {
        if (on) return;
        const r = g.edit(function (n) { const l = n.lines[lid]; if (!l) return { error: '线路不存在' }; if (x.kmh === 80) delete l.speed; else l.speed = x.kmh; });
        if (r.error) self.toast(r.error, 'bad'); else { sfx(x.kmh > cur ? 'speedUp' : 'speedDown'); self.toast((L.name || '') + ' 运行速度改为 ' + x.kmh + ' km/h，确认建设后生效', 'info'); self.rerenderPage(); }
      } }, String(x.kmh));
    }));
    const G = MM.speedGrade(L);
    return h('div', { class: 'fo-speed' }, h('div', { class: 'fo-speed-h' }, h('b', { class: 'grow' }, '运行速度'), ctl, h('span', { class: 'tiny muted' }, 'km/h')),
      h('div', { class: 'tiny muted' }, '半径小于约 ' + MM.fullSpeedRadius(L) + ' m 的弯道处限速' + (isFinite(tight) ? ' · 本线最急处约 ' + Math.round(tight) + ' m（限速约 ' + MM.curveKmh(tight) + ' km/h）' : '') + ' · 运营成本 ×' + G.ops.toFixed(2)));
  };
  // 既有线信号与自动化升级（CBTC / GoA4）：进入草案，确认后按全线长度计改造费
  UI.prototype.lineSignalBlock = function (lid) {
    const g = this.g(), self = this, MM = CM.Metro, net = g.draft ? g.draft.net : g.net, L = net.lines[lid];
    const grades = (CFG.metro && CFG.metro.signalGrades) || [];
    if (!L || !grades.length) return h('span');
    const cur = MM.signalGrade(L);
    const ctl = h('div', { class: 'seg-ctl sm' }, grades.map(function (x) {
      const open = MM.signalOpen(g, x.id), on = cur.id === x.id;
      const tip = x.name + '：同轨上限 ' + x.fMax + ' 列/时（最小间隔 ' + (60 / x.fMax).toFixed(2) + ' 分），列车运营费 ×' + x.opsK.toFixed(2) + (x.track ? '，改造成本约轨道造价的 ' + Math.round(x.track * 100) + '%' : '') + (open.ok ? '' : '（' + open.year + ' 年起开放）');
      return h('button', { class: on ? 'on' : '', disabled: on || open.ok ? null : true, 'data-tip': tip, 'data-silent': '1', onclick: function () {
        if (on) return;
        const r = g.edit(function (n) { const l = n.lines[lid]; if (!l) return { error: '线路不存在' }; if (x.id === 'std') delete l.signal; else l.signal = x.id; });
        if (r.error) self.toast(r.error, 'bad'); else { sfx(x.fMax > cur.fMax ? 'speedUp' : 'speedDown'); self.toast((L.name || '') + ' 信号系统设为「' + x.name + '」，确认建设后生效', 'info'); self.rerenderPage(); }
      } }, x.short);
    }));
    const minSec = Math.round(3600 / cur.fMax);
    const minTxt = Math.floor(minSec / 60) + ' 分 ' + (minSec % 60 < 10 ? '0' : '') + (minSec % 60) + ' 秒';
    return h('div', { class: 'fo-speed' }, h('div', { class: 'fo-speed-h' }, h('b', { class: 'grow' }, '信号与自动化'), ctl),
      h('div', { class: 'tiny muted' }, cur.name + ' · 同轨上限 ' + cur.fMax + ' 列/时（最小间隔 ' + minTxt + '）· 列车运营费 ×' + cur.opsK.toFixed(2)));
  };
  // 分线快线 / 机场附加票价：立即生效不收费，按本城当前基础票价折算档位
  UI.prototype.lineFareBlock = function (lid) {
    const g = this.g(), self = this, L = g && g.net && g.net.lines[lid];
    if (!L || (L.rail === 'suburban' && !L.railOwned)) return h('span');
    const base = Math.max(0.1, (g.econ && g.econ.fare && g.econ.fare.flat) || (CFG.fareDefault && CFG.fareDefault.flat) || 2);
    const nice = function (v) {
      if (v <= 0) return 0;
      if (v >= 100) return Math.round(v / 10) * 10;
      if (v >= 10) return Math.round(v);
      return Math.round(v * 10) / 10;
    };
    const cur = Math.max(0, +(L.fareAdd || 0));
    const tiers = [
      { k: 0, lbl: '无', val: 0 },
      { k: 0.5, lbl: '+50%', val: nice(base * 0.5) },
      { k: 1, lbl: '+100%', val: nice(base * 1) },
      { k: 2, lbl: '+200%', val: nice(base * 2) },
      { k: 3, lbl: '+300%', val: nice(base * 3) },
    ];
    const fmt = function (v) { return CM.UI && CM.UI.fmtFare ? CM.UI.fmtFare(v).replace('/次', '') : String(v); };
    const isNear = function (a, b) { return Math.abs(a - b) <= Math.max(0.05, b * 0.08); };
    const ctl = h('div', { class: 'seg-ctl sm' }, tiers.map(function (x) {
      const on = x.val === 0 ? cur <= 0 : isNear(cur, x.val);
      const tip = x.val === 0 ? '按全网统一票价收费，不另收快线附加费' : '乘坐本线每次额外加收 ' + fmt(x.val) + '（适合 120–160 km/h 市域快线与机场线，高时间价值乘客更愿付费换速度）';
      return h('button', { class: on ? 'on' : '', 'data-tip': tip, 'data-silent': '1', onclick: function () {
        if (on) return;
        const r = F.setLineFareAdd(g, lid, x.val);
        if (r && r.error) self.toast(r.error, 'bad');
        else { sfx('toggle'); self.toast((L.name || '') + (x.val > 0 ? ' 附加票价已设为 +' + fmt(x.val) + '/人次' : ' 已取消附加票价'), 'info'); self.markUnsaved(); self.rerenderPage(); }
      } }, x.lbl);
    }));
    return h('div', { class: 'fo-speed' }, h('div', { class: 'fo-speed-h' }, h('b', { class: 'grow' }, '快线附加票价'), ctl),
      h('div', { class: 'tiny muted' }, cur > 0 ? '当前每次乘车加收 +' + fmt(cur) + '（直接计入票款收入，短途乘客会自动避开转乘普线）' : '无附加费 · 适合为机场线或 120–160 km/h 市域快线单独加价回收高造价'));
  };
  // 商务座 / 头等车厢（Starry 2.4.1）：立即生效；4–5 节最多编挂 1 节，6 节及以上最多编挂 2 节
  UI.prototype.lineBizBlock = function (lid) {
    const g = this.g(), self = this, MM = CM.Metro, L = g && g.net && g.net.lines[lid];
    if (!L || (L.rail === 'suburban' && !L.railOwned)) return h('span');
    const info = F.lineInfo(g, lid) || [];
    const refCars = info.length ? Math.max.apply(null, info.map(function (s) { return s.rt ? s.rt.cars : 6; })) : 6;
    const maxBiz = MM.effBizCars(refCars, 2);
    const curCars = Math.max(0, Math.min(2, Math.round(L.bizCars || 0)));
    const curMult = Math.max(1, Math.min(3, +(L.bizMult || 2)));
    const base = Math.max(0.1, (g.econ && g.econ.fare && g.econ.fare.flat) || (CFG.fareDefault && CFG.fareDefault.flat) || 2);
    const fmt = function (v) { return CM.UI && CM.UI.fmtFare ? CM.UI.fmtFare(v).replace('/次', '') : String(v); };
    const carOpts = [
      { n: 0, lbl: '无', tip: '全列普通车厢，最大化运力' },
      { n: 1, lbl: '1 节', tip: '编挂 1 节商务座/头等车厢（需 4 节及以上编组，单节定员为普通车厢 40%）' },
      { n: 2, lbl: '2 节', tip: '编挂 2 节商务座车厢，类似深圳 11 号线 6+2 编组（需 6 节及以上编组）' },
    ];
    const carCtl = h('div', { class: 'seg-ctl sm' }, carOpts.map(function (x) {
      const on = curCars === x.n, dis = x.n > maxBiz && !on;
      return h('button', { class: on ? 'on' : '', disabled: dis ? true : null, 'data-tip': dis ? '当前线路站台仅支持 ' + refCars + ' 节编组，需扩建站台后才能编挂 ' + x.n + ' 节商务座' : x.tip, 'data-silent': '1', onclick: function () {
        if (on || dis) return;
        const r = F.setLineBiz(g, lid, x.n, curMult);
        if (r && r.error) self.toast(r.error, 'bad');
        else { sfx('toggle'); self.toast((L.name || '') + (x.n > 0 ? ' 已编挂 ' + x.n + ' 节商务座车厢' : ' 已取消商务座车厢'), 'info'); self.markUnsaved(); self.rerenderPage(); }
      } }, x.lbl);
    }));
    const wrap = h('div', { class: 'fo-speed' }, h('div', { class: 'fo-speed-h' }, h('b', { class: 'grow' }, '商务座 / 头等车厢'), window.StarryWiki.button(g,'business-class','? 图解'), carCtl));
    carCtl.addEventListener('click',function(e){
      if(e.target.closest('button:not(:disabled):not(.on)')&&window.StarryWiki.open(g,'business-class',true)){
        e.preventDefault();e.stopImmediatePropagation();
      }
    },true);
    if (curCars > 0) {
      const multOpts = [
        { m: 1, lbl: '+100%（头等）' },
        { m: 2, lbl: '+200%（商务）' },
        { m: 3, lbl: '+300%（特等）' },
      ];
      const multCtl = h('div', { class: 'seg-ctl sm' }, multOpts.map(function (x) {
        const on = Math.abs(curMult - x.m) < 0.05;
        return h('button', { class: on ? 'on' : '', 'data-tip': '商务座乘客每次额外加收 ' + fmt(base * x.m) + '（加价越高单人收益越高，但购票比例下降）', 'data-silent': '1', onclick: function () {
          if (on) return;
          const r = F.setLineBiz(g, lid, curCars, x.m);
          if (r && r.error) self.toast(r.error, 'bad');
          else { sfx('toggle'); self.toast((L.name || '') + ' 商务座加价已设为 +' + Math.round(x.m * 100) + '%', 'info'); self.markUnsaved(); self.rerenderPage(); }
        } }, x.lbl);
      }));
      wrap.appendChild(h('div', { class: 'fo-speed-h', style: 'margin-top:6px' }, h('span', { class: 'tiny muted grow' }, '商务座加价'), multCtl));
      const effB = MM.effBizCars(refCars, curCars);
      const capLoss = Math.round((1 - MM.bizCapK(refCars, curCars)) * 100);
      const opsAdd = Math.round((MM.bizOpsK(refCars, curCars) - 1) * 100);
      wrap.appendChild(h('div', { class: 'tiny muted' }, effB > 0
        ? '当前按 ' + refCars + ' 节编挂 ' + effB + ' 节商务座 · 总运力 −' + capLoss + '% · 运营费 +' + opsAdd + '% · 按实际车程票价加收 +' + Math.round(curMult * 100) + '%（额外吸引部分驾车客流并缓解拥挤不满，机场线与市域快线净增收显著）'
        : '当前站台编组不足 4 节，商务座暂未生效，扩建站台至 4 节及以上后自动启用'));
    } else {
      wrap.appendChild(h('div', { class: 'tiny muted' }, '未编挂 · 适合在机场线、市域快线或跨城线上编挂 1–2 节商务座增收（会适度减少总运力）'));
    }
    return wrap;
  };
  UI.prototype.showSmartServicesModal = function () {
    const g = this.g(), self = this; if (!g) return;
    const list = F.suggestAllServices(g);
    const body = h('div');
    if (!list.length) {
      body.appendChild(h('div', { class: 'note' }, '当前全网各线路区间客流分布较为均衡，暂无需额外加开小交路或大站快车。'));
      body.appendChild(h('div', { class: 'modal-actions' }, h('button', { class: 'btn primary', onclick: function () { self.closeScreen(); self.rerenderPage(); } }, '关闭')));
    } else {
      const picked = new Set(list.map(function (_, i) { return i; }));
      const doneIdx = new Set();
      const cbs = [], rowBtns = [];
      const countEl = h('span', { class: 'tiny muted grow' });
      const batchBtn = h('button', { class: 'btn primary', onclick: function () {
        const todo = Array.from(picked).filter(function (i) { return !doneIdx.has(i); });
        if (!todo.length) return;
        let okN = 0, movedTot = 0, boughtTot = 0, costTot = 0, shortTot = 0, errN = 0;
        for (const i of todo) {
          const sug = list[i], r = F.applySuggestedService(g, sug.lid, sug);
          if (r && r.ok) {
            okN++; movedTot += r.moved || 0; boughtTot += r.bought || 0; costTot += r.cost || 0; shortTot += r.short || 0; doneIdx.add(i); picked.delete(i);
            if (cbs[i]) { cbs[i].checked = false; cbs[i].disabled = true; }
            if (rowBtns[i]) { rowBtns[i].disabled = true; rowBtns[i].textContent = '已开行'; }
          } else errN++;
        }
        if (okN) {
          sfx('serviceAdd');
          const info2 = equipText({ moved: movedTot, bought: boughtTot, cost: costTot, short: shortTot });
          self.toast('已批量开行 ' + okN + ' 个交路' + (info2 ? '（' + info2 + '）' : '') + (errN ? '，' + errN + ' 项跳过' : ''), 'good');
          self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
        } else if (errN) self.toast('未能开行所选交路', 'bad');
        sync();
      } });
      const sync = function () {
        const n = picked.size;
        countEl.textContent = '已选 ' + n + ' / ' + (list.length - doneIdx.size) + ' 项';
        batchBtn.disabled = n === 0;
        batchBtn.textContent = n ? '一键开行所选（' + n + ' 项）' : '一键开行所选';
      };
      const pickFilter = function (fn) {
        list.forEach(function (sug, i) {
          if (doneIdx.has(i)) return;
          const on = !!fn(sug, i);
          if (on) picked.add(i); else picked.delete(i);
          if (cbs[i]) cbs[i].checked = on;
        });
        sync();
      };
      body.appendChild(h('div', { class: 'note', style: { marginBottom: '8px' } }, '共扫描到 ' + list.length + ' 条可优化交路的线路。可勾选多项后点击「一键开行所选」批量生效并自动调配列车（不收费，可随时取消）。'));
      body.appendChild(h('div', { class: 'row', style: { gap: '6px', marginBottom: '8px', alignItems: 'center', flexWrap: 'wrap' } },
        h('button', { class: 'btn sm ghost', onclick: function () { pickFilter(function () { return true; }); } }, '全选'),
        h('button', { class: 'btn sm ghost', onclick: function () { pickFilter(function (s) { return s.kind === 'short'; }); } }, '仅选小交路'),
        h('button', { class: 'btn sm ghost', onclick: function () { pickFilter(function (s) { return s.kind === 'express'; }); } }, '仅选快车'),
        h('button', { class: 'btn sm ghost', onclick: function () { pickFilter(function () { return false; }); } }, '取消全选'),
        countEl));
      list.forEach(function (sug, i) {
        const cb = h('input', { type: 'checkbox', checked: true, 'aria-label': '选择 ' + sug.line.name + ' ' + sug.title, onchange: function () { if (cb.checked) picked.add(i); else picked.delete(i); sync(); } });
        cbs[i] = cb;
        const btn = h('button', { class: 'btn sm ghost', onclick: function () {
          const r = F.applySuggestedService(g, sug.lid, sug);
          if (r.error) self.toast(r.error, 'bad');
          else {
            sfx('serviceAdd');
            self.toast('已为 ' + sug.line.name + ' 采纳「' + sug.title + '」' + (r.equipText ? '（' + r.equipText + '）' : ''), 'good');
            doneIdx.add(i); picked.delete(i); cb.checked = false; cb.disabled = true;
            btn.disabled = true; btn.textContent = '已开行';
            self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); sync();
          }
        } }, '单独开行');
        rowBtns[i] = btn;
        const row = h('div', { class: 'fo-svc', style: { marginBottom: '8px', padding: '10px' } },
          h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' } },
            cb,
            h('div', { class: 'grow', style: { cursor: 'pointer' }, onclick: function () { if (cb.disabled) return; cb.checked = !cb.checked; if (cb.checked) picked.add(i); else picked.delete(i); sync(); } },
              h('div', { class: 'row', style: { gap: '6px', alignItems: 'center' } },
                h('span', { class: 'swatch', style: { background: lineColor(g, sug.lid) } }),
                h('b', null, sug.line.name + ' · ' + sug.title)),
              h('div', { class: 'tiny muted', style: { marginTop: '2px' } }, sug.reason),
              h('div', { class: 'tiny muted' }, sug.detail + (sug.lfBefore > 0.05 ? ' · 满载 ' + U.fmtPct(sug.lfBefore, 0) + ' → ' + U.fmtPct(sug.lfAfter, 0) : '') + (sug.moveN > 0 ? ' · 调配 ' + sug.moveN + ' 列车' : ''))),
            btn));
        body.appendChild(row);
      });
      sync();
      body.appendChild(h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: function () { self.closeScreen(); self.rerenderPage(); } }, '关闭'),
        batchBtn));
    }
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', '全网智能交路体检'), body), function () { self.closeScreen(); self.rerenderPage(); });
  };

  // 新增或编辑运行交路：选类型、区间与停靠站，预览用时后保存
  UI.prototype.showServiceEditor = function (lid, id) {
    const g = this.g(), self = this, MM = CM.Metro, C = g.compiled, net = g.net, L = net.lines[lid], tp = C.topo.get(lid);
    const bases = C.routes.filter(function (r) { return r.lineId === lid && !r.svc; });
    if (!L || !tp || !bases.length) { this.toast('线路运营后才能设置交路', 'bad'); return; }
    const old = id ? (L.svcs || []).find(function (x) { return x.id === id; }) : null, loop = tp.topo === 'loop', box = h('div');
    const xfer = function (sid) { const k = C.sIndex.get(sid); return k != null && C.stationLines[k].size > 1; };
    let ri = 0, ia = 0, ib = bases[0].stIds.length - 1, skip = new Set(), kind = 'express', named = false, name = '大站快车';
    if (old) {
      const plan = MM.svcStops(tp, old); name = old.name; named = true; skip = new Set(old.skip || []);
      if (plan) { ri = plan.ri; if (!loop) { ia = plan.ia; ib = plan.ib; } }
      kind = skip.size ? 'express' : 'short';
    }
    const base = function () { return bases[ri]; }, nameOf = function (sid) { return net.stations[sid].name; };
    const autoName = function () { if (!named) name = kind === 'express' ? '大站快车' : '区间车（' + nameOf(base().stIds[ia]) + '—' + nameOf(base().stIds[ib]) + '）'; };
    const preset = function (mode) {
      skip = new Set(); const st = base().stIds;
      for (let i = ia + 1; i < ib; i++) if (mode === 'alt' ? (i - ia) % 2 === 1 && !xfer(st[i]) : (mode === 'xfer' ? !xfer(st[i]) : false)) skip.add(st[i]);
    };
    if (!old) {
      if (loop) preset('alt'); else { ib = bases[0].stIds.length - 1; preset('alt'); }
      autoName();
    }
    const svOf = function () {
      const st = base().stIds, last = st.length - 1, sk = []; for (let i = loop ? 1 : ia + 1; i < (loop ? st.length : ib); i++) if (skip.has(st[i])) sk.push(st[i]);
      const sv = { id: old ? old.id : null, name: name.trim() || '加开交路', skip: sk };
      if (!loop) { if (ia > 0) sv.from = st[ia]; if (ib < last) sv.to = st[ib]; }
      if (bases.length > 1) sv.via = st[last];
      return sv;
    };
    const draw = function () {
      box.replaceChildren();
      const st = base().stIds, sv = svOf(), plan = MM.svcStops(tp, Object.assign({}, sv)), trial = plan ? MM.patternRoute(C, L, bases[plan.ri], sv, plan) : null;
      box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '类型'),
        h('div', { class: 'seg-ctl sm' }, [['express', '快车（跳站）'], ['short', '区间车']].filter(function (o) { return !loop || o[0] === 'express'; }).map(function (o) {
          return h('button', { class: kind === o[0] ? 'on' : '', 'data-silent': '1', onclick: function () {
            kind = o[0];
            if (kind === 'short') { const n = st.length, a = Math.floor(n * 0.2), b = Math.max(a + 1, Math.ceil(n * 0.8) - 1); ia = a; ib = Math.min(n - 1, b); skip = new Set(); }
            else { ia = 0; ib = st.length - 1; preset('alt'); }
            autoName(); draw();
          } }, o[1]);
        }))));
      const nameIn = h('input', { type: 'text', value: name, maxlength: 16, 'aria-label': '交路名称', placeholder: '交路名称' });
      nameIn.addEventListener('input', function () { name = nameIn.value; named = true; });
      box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '名称'), nameIn));
      if (bases.length > 1) {
        const sel = CM.UI.dropdown({ label: '支线方向', value: ri, items: bases.map(function (r, i) { return [i, r.label]; }) });
        sel.addEventListener('change', function () { ri = +sel.value; ia = 0; ib = bases[ri].stIds.length - 1; skip = new Set(); autoName(); draw(); });
        box.appendChild(h('div', { class: 'fo-sv-row' }, h('small', null, '方向'), sel));
      }
      if (!loop) {
        const pick = function (label, cur, lo, hi, set) {
          const items = []; for (let i = lo; i <= hi; i++) items.push([i, nameOf(st[i])]);
          const sel = CM.UI.dropdown({ label: label, value: cur, items: items });
          sel.addEventListener('change', function () { set(+sel.value); autoName(); draw(); });
          return h('div', { class: 'fo-sv-row' }, h('small', null, label), sel);
        };
        box.appendChild(pick('起点站', ia, 0, ib - 1, function (v) { ia = v; }));
        box.appendChild(pick('终点站', ib, ia + 1, st.length - 1, function (v) { ib = v; }));
      }
      // 停靠站：点选切换；两端必须停靠
      const lo = loop ? 0 : ia, hi = loop ? st.length - 1 : ib, chips = h('div', { class: 'fo-sv-stops' });
      for (let i = lo; i <= hi; i++) {
        const sid = st[i], fixed = loop ? i === 0 : (i === ia || i === ib), stop = fixed || !skip.has(sid);
        chips.appendChild(h('button', { class: 'fo-sv-stop' + (stop ? ' on' : '') + (xfer(sid) ? ' xfer' : ''), disabled: fixed ? true : null, 'aria-pressed': stop ? 'true' : 'false', 'data-tip': fixed ? '起讫站必须停靠' : (stop ? '点击改为通过不停' : '点击改为停靠'), 'data-silent': '1', onclick: function () {
          if (skip.has(sid)) skip.delete(sid); else skip.add(sid);
          kind = skip.size ? 'express' : (ia > 0 || ib < st.length - 1 ? 'short' : kind); draw();
        } }, nameOf(sid)));
      }
      box.appendChild(h('div', { class: 'fo-sv-row top' }, h('small', null, '停靠站'), h('div', { class: 'grow' }, chips,
        h('div', { class: 'row', style: { gap: '6px', marginTop: '6px', flexWrap: 'wrap' } },
          h('button', { class: 'btn sm ghost', onclick: function () { preset('all'); kind = ia > 0 || ib < st.length - 1 ? 'short' : kind; draw(); } }, '全部停靠'),
          h('button', { class: 'btn sm ghost', onclick: function () { preset('alt'); kind = 'express'; autoName(); draw(); } }, '隔站停靠'),
          h('button', { class: 'btn sm ghost', onclick: function () { preset('xfer'); kind = 'express'; autoName(); draw(); } }, '只停换乘站')))));
      // 预览：单程用时、周转与开行所需列车
      const same = !sv.skip.length && !sv.from && !sv.to;
      if (trial) {
        const b = bases[plan.ri], a0 = loop ? 0 : plan.ia, a1 = loop ? b.legSec.length : plan.ib, dw = CFG.metro.dwell;
        // 修改快车时，旧交路曾独自触发的越行优惠应按本次选择重新计算。
        const replaces=stop=>stop&&old&&stop.routes.every(r=>C.routes[r]?.svc===old.id);
        let localSec=0;
        for(let i=a0;i<a1;i++){
          localSec+=b.legSec[i];
          if(!loop&&i===a0)continue;
          let wait=b.dw?.[i]??dw;
          const stop=b.passingStops?.find(p=>p.k===i);
          if(!stop&&trial.passages?.some(p=>p.sid===b.stIds[i]))wait*=.8;
          else if(replaces(stop)&&!trial.passages?.some(p=>p.sid===b.stIds[i]))wait+=stop.sec;
          localSec+=wait;
        }
        let expSec=trial.runSec;
        for(let i=loop?0:1;i<trial.stIds.length-(loop?0:1);i++){
          let wait=trial.dw?.[i]??dw;
          const stop=b.passingStops?.find(p=>p.k===plan.stops[i]);
          if(replaces(stop)){
            wait+=stop.sec;
            trial.cycleSec+=stop.sec*(loop?1:2);
          }
          expSec+=wait;
        }
        box.appendChild(h('div', { class: 'fo-sum' },
          h('div', null, h('small', null, '停靠'), h('b', null, trial.stIds.length + ' 站'), trial.skipped ? h('small', { class: 'muted' }, '通过 ' + trial.skipped + ' 站') : null),
          h('div', null, h('small', null, '单程'), h('b', null, U.fmtNum(expSec / 60, 1) + ' 分钟'), h('small', { class: 'muted' }, '站站停 ' + U.fmtNum(localSec / 60, 1) + ' 分钟')),
          h('div', null, h('small', null, '周转'), h('b', null, U.fmtNum(trial.cycleSec/60,1) + ' 分钟'), h('small', { class: 'muted' }, '每小时 6 列约需 ' + Math.ceil(6 * trial.cycleSec / 3600) + ' 列')),
          h('div', null, h('small', null, '编组上限'), h('b', null, trial.cars + ' 节'))));
        const note=trackSummary(trial);
        if(note)box.appendChild(h('div',{class:'tiny muted',style:{overflowWrap:'anywhere'}},note));
      }
      if (same) box.appendChild(h('div', { class: 'callout warn' }, '这样设置与全程站站停相同：请缩短区间或选择要通过的车站。'));
      box.appendChild(h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: function () { self.closeScreen(); self.rerenderPage(); } }, '取消'),
        h('button', { class: 'btn primary', disabled: same || !trial ? true : null, onclick: function () {
          const r = F.saveService(g, lid, svOf());
          if (r.error) { self.toast(r.error, 'bad'); return; }
          sfx('service');
          self.toast(old ? '已更新交路' : ('已加开交路' + (r.equipText ? '：' + r.equipText : '：购买或调入列车后开行')), 'good');
          self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
        } }, ic('check', 14), old ? '保存' : '加开')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('route', 'b-blue', (old ? '编辑交路 · ' : '新增交路 · ') + L.name), h('div', { class: 'note' }, '只改运营组织，不收费；新增交路时将自动调配空余列车，不足部分按推荐车型自动购置。'), box), function () { self.closeScreen(); self.rerenderPage(); });
  };
  // 数量输入（v2.6.1 玩家反馈）：可以直接输入数字，也可以点加减；onChange 收到 1…max 的整数
  const qtyInput = function (val, max, onChange) {
    const inp = h('input', { class: 'fo-qty', type: 'number', min: 1, max: max, step: 1, 'aria-label': '数量' });
    inp.value = val;
    const set = function (v, typing) { const k = U.clamp(Math.round(+v) || 1, 1, max); if (!typing) inp.value = k; onChange(k); return k; };
    inp.addEventListener('input', function () { if (inp.value !== '') set(inp.value, true); });
    inp.addEventListener('blur', function () { set(inp.value || 1); });
    const el = h('span', { class: 'fo-step' },
      h('button', { class: 'iconbtn', 'aria-label': '减少', onclick: function () { set((+inp.value || 1) - 1); } }, ic('minus', 14)), inp,
      h('button', { class: 'iconbtn', 'aria-label': '增加', onclick: function () { set((+inp.value || 0) + 1); } }, ic('plus', 14)));
    return { el: el, set: set, inp: inp };
  };
  // 数量对话框：一次调出或出售多列
  UI.prototype.showTrainQty = function (o) {
    const self = this, noteEl = h('div', { class: 'note' });
    let n = 1;
    const upd = function () { noteEl.textContent = o.note(n); if (CM.I18n) CM.I18n.localize(noteEl); };
    const q = qtyInput(1, o.max, function (k) { n = k; upd(); });
    upd();
    this.openScreen(h('div', { class: 'card' }, this.cardHead(o.icon, 'b-blue', o.title),
      h('div', { class: 'fo-qty-row' }, h('small', null, '数量'), q.el, h('span', { class: 'tiny muted' }, '共 ' + o.max + ' 列'), h('button', { class: 'btn sm ghost', onclick: function () { q.set(o.max); } }, '全部')),
      noteEl, o.extra || null,
      h('div', { class: 'modal-actions' }, h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, '取消'), h('button', { class: 'btn primary', onclick: function () { self.closeScreen(); o.apply(n); } }, ic('check', 14), o.btn))), function () { self.closeScreen(); });
    q.inp.focus(); q.inp.select();
  };
  // 出售一组列车：先卖最旧的，按残值回收
  UI.prototype.showTrainSell = function (x, done) {
    const g = this.g(), self = this;
    const worth = function (k) { const pick = x.ids.slice(0, k); let v = 0; for (const t of g.fleet.trains) if (pick.indexOf(t.id) >= 0) v += F.residual(g, t); return v; };
    const oldIds = F.oldIds(g);
    this.showTrainQty({ title: '出售列车 · ' + F.shortOf(x.m) + ' ' + x.cars + ' 节', icon: 'train', max: x.ids.length, btn: '出售', note: function (k) { return '先卖最旧的 ' + k + ' 列，按残值回收约 ' + U.fmtMoney(worth(k)) + '。'; },
      extra: oldIds.length ? h('button', { class: 'btn sm', style: { marginTop: '6px' }, onclick: function () {
        const v = g.fleet.trains.filter(function (t) { return oldIds.indexOf(t.id) >= 0; }).reduce(function (a, t) { return a + F.residual(g, t); }, 0);
        self.confirm('出售全部超龄列车', '出售 ' + oldIds.length + ' 列超龄列车，按残值回收约 ' + U.fmtMoney(v) + '。', '出售', function () {
          const r = F.sellOld(g); if (r.ok) { sfx('trainSell'); self.toast('已出售 ' + r.n + ' 列超龄列车，回收 ' + U.fmtMoney(r.value), 'good'); }
          self.closeScreen(); done();
        });
      } }, '一键出售超龄列车（' + oldIds.length + ' 列）') : null,
      apply: function (k) { const r = F.sell(g, x.ids.slice(0, k)); if (r.ok) { sfx('trainSell'); self.toast('已出售 ' + r.n + ' 列，回收 ' + U.fmtMoney(r.value), 'good'); } done(); } });
  };
  UI.prototype.showLowCapacitySell = function (done) {
    const g = this.g(), self = this;
    const groups = groupTrains(g, g.fleet.trains.filter(function (t) { return !t.line; }))
      .sort(function (a, b) { return a.cars * a.m.cap - b.cars * b.m.cap || a.m.kmh - b.m.kmh; });
    const rows = groups.map(function (group) {
      return h('div', { class: 'fo-unit' },
        h('div', { class: 'grow' }, h('b', null, F.shortOf(group.m) + ' · ' + group.cars + ' 节 × ' + group.ids.length),
          h('small', null, '每列定员 ' + U.fmtInt(group.cars * group.m.cap) + ' 人 · ' + group.m.kmh + ' km/h')),
        h('button', { class: 'btn sm', onclick: function () { self.showTrainSell(group, done); } }, '选择出售数量'));
    });
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', '按运力出售库存列车'),
      h('p', { class: 'note' }, '车辆段列车按每列定员从低到高排列。'),
      h('div', { class: 'fo-units' }, rows),
      h('div', { class: 'modal-actions' }, h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, '关闭'))), function () { self.closeScreen(); });
  };
  // 车辆段智能分配：先看方案再确认；分配后还差的可以一次买够
  UI.prototype.showFleetAlloc = function () {
    const g = this.g(), self = this, plan = F.allocPlan(g), fill = F.fillCost(g, plan), box = h('div');
    const finish = function () { self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    const confirm = function (buy) {
      const res = F.confirmAlloc(g, plan, buy ? fill : null);
      if (res.stale) { self.showFleetAlloc(); return; }
      if (res.error) { self.toast(res.error, 'bad'); return; }
      sfx(buy ? 'trainBuy' : 'trainMove');
      self.toast(buy ? '已分配并买够缺口，约 ' + U.fmtMoney(fill.cost) : '已分配 ' + res.moved + ' 列到缺车的线路', 'good');
      finish();
    };
    if (!plan.needs.length) box.appendChild(h('div', { class: 'note' }, h('span', null, '各线高峰运力都够，不需要调车。'), plan.left ? h('span', null, '车辆段的 ' + plan.left + ' 列继续闲置。') : null));
    else {
      const t = h('table', { class: 'tbl' }, h('tr', null, h('th', null, '交路'), h('th', null, '配属'), h('th', null, '高峰需要'), h('th', null, '调入'), h('th', null, '还差')));
      for (const x of plan.needs) t.appendChild(h('tr', null, h('td', null, h('span', { class: 'swatch', style: { background: lineColor(g, x.lid), marginRight: '6px' } }), x.name), h('td', null, String(x.avail)), h('td', null, String(x.need)), h('td', { class: x.ids.length ? 'good' : '' }, x.ids.length ? '+' + x.ids.length : '—'), h('td', { class: x.short ? 'bad' : '' }, String(x.short))));
      box.appendChild(h('div', { class: 'tbl-wrap' }, t));
      box.appendChild(h('div', { class: 'note' }, h('span', null, plan.left ? '车辆段可分配 ' + plan.moved + ' 列，剩 ' + plan.left + ' 列。' : '车辆段可分配 ' + plan.moved + ' 列。'), h('span', null, plan.unmet ? '分配后还差 ' + plan.unmet + ' 列。' : '分配后高峰运力够用。'), plan.left && plan.unmet ? h('span', null, '剩下的列车编组超过站台长度或速度不够，不能上线。') : null));
    }
    if (fill.unavailable) box.appendChild(h('div', { class: 'note' }, '本年没有满足要求的车型'));
    const canFull = fill.rows.length && g.econ.canAffordBuild(fill.cost);
    const minUnit = fill.rows.reduce(function (m, r) { return Math.min(m, r.cost / Math.max(1, r.n)); }, Infinity);
    const canPartial = fill.rows.length && !canFull && (g.econ.isFree() || g.econ.canAffordBuild(minUnit));
    // 检测是否存在站台已加长但仍在跑小编组的拥挤交路（如 6 节→8 节）
    let canUpgradeN = 0;
    for (const lid of Object.keys(g.net.lines)) {
      if (g.fleet.ops[lid] && g.fleet.ops[lid].mode === 'manual') continue;
      for (const s of F.lineInfo(g, lid) || []) {
        const load = Math.max.apply(null, [0].concat(s.per.map(function (p) { return p ? (p.lf || 0) : 0; })));
        if (load >= 0.85 && s.units) canUpgradeN += s.units.filter(function (t) { return t.cars < s.maxCars; }).length;
      }
    }
    if (canUpgradeN > 0) box.appendChild(h('div', { class: 'note' }, '检测到 ' + canUpgradeN + ' 列小编组车运行在已加长站台的拥挤交路上，可一键升级为长编组（优先调换，不足自动换购，换下车辆回车辆段复用）。'));
    const confirmPartial = function () {
      const moved = F.applyAlloc(g, plan);
      const p2 = F.allocPlan(g);
      const b = F.autoBuy(g, p2);
      if (!moved && !b.n) { self.toast('可用资金不足，暂无法购置列车', 'bad'); return; }
      sfx(b.n ? 'trainBuy' : 'trainMove');
      const parts = [];
      if (moved) parts.push('调配 ' + moved + ' 列');
      if (b.n) parts.push('按可用资金购置 ' + b.n + ' 列（' + U.fmtMoney(b.cost) + '）');
      self.toast('已' + parts.join('，'), 'good');
      finish();
    };
    const doUpgrade = function () {
      const u = F.upgradeCrowdedTrains(g, { allowBuy: true });
      if (!u.count) { self.toast('当前资金不足或暂无可升级的长编组车型', 'bad'); return; }
      const p2 = F.allocPlan(g); if (p2.moved) F.applyAlloc(g, p2);
      sfx(u.bought ? 'trainBuy' : 'trainMove');
      const parts = [];
      if (u.swapped) parts.push('调换 ' + u.swapped + ' 列');
      if (u.bought) parts.push('换购 ' + u.bought + ' 列长编组（' + U.fmtMoney(u.total) + '）');
      self.toast('已升级长编组：' + parts.join('，'), 'good');
      finish();
    };
    box.appendChild(h('div', { class: 'modal-actions' },
      h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, plan.needs.length || canUpgradeN ? '取消' : '完成'),
      canUpgradeN > 0 ? h('button', { class: 'btn', 'data-tip': '将站台已加长但仍拥挤的 6 节车换为 8 节车（优先调换，不足换购）', onclick: doUpgrade }, '升级长编组（' + canUpgradeN + ' 列可换）') : null,
      fill.rows.length ? (canFull
        ? h('button', { class: 'btn' + (plan.moved ? '' : ' primary'), 'data-tip': '缺的列车按推荐车型购买并配属', onclick: function () { confirm(true); } }, '分配并买够缺口（约 ' + U.fmtMoney(fill.cost) + '）')
        : (canPartial
          ? h('button', { class: 'btn' + (plan.moved ? '' : ' primary'), 'data-tip': '资金不足买齐全部缺口（需 ' + U.fmtMoney(fill.cost) + '），将按当前可用资金优先补购', onclick: confirmPartial }, '按可用资金补购缺口')
          : h('button', { class: 'btn', disabled: true, 'data-tip': '资金不足：买 1 列至少需要 ' + U.fmtMoney(minUnit) }, '资金不足（需约 ' + U.fmtMoney(fill.cost) + '）'))) : null,
      plan.moved ? h('button', { class: 'btn primary', onclick: function () { confirm(false); } }, ic('check', 14), '按此分配') : null));
    if (CM.I18n) CM.I18n.localize(box);
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', '智能分配列车'), h('div', { class: 'note' }, '把车辆段的闲置列车分给高峰缺口最大的线路，手动调度的线路不参与。'), box), function () { self.closeScreen(); });
  };
  // 购买列车（lid 为空时买入车辆段）
  UI.prototype.showTrainShop = function (lid, svc, svcName, maxCars) {
    const lineKmh = lid ? CM.Metro.lineKmh(this.g().net.lines[lid]) : 80, fast = function (m) { return lineKmh <= 80 || m.kmh >= lineKmh; };   // 高于 80 km/h 的线路只能用足够快的车型
    const g = this.g(), self = this, y = g.clock.y, sys = lid ? CM.Metro.sysId(g.net.lines[lid]) : null, list = F.buyList(g, lineKmh, sys), soon = F.upcoming(g.mapId, y, sys).filter(fast), col = lineColor(g, lid);
    let sel = list[0], cars = Math.min(maxCars, sel ? sel.max : 6), n = 1;
    const compare = { open: false, other: null };
    const gap = function () { if (!lid) return F.allocPlan(g).unmet; const s = (F.lineInfo(g, lid) || []).find(function (x) { return x.id === svc; }); return s ? s.short : 0; };
    const box = h('div');
    // 车型卡片：未开放的车型变灰、不能选，标出开放年份
    const card = function (m, lock) {
      const kids = [h('span', { class: 'fo-pic', html: F.sideSVG(m, col, 168) }), h('b', null, F.nameOf(m)),
        lock ? h('span', { class: 'fo-lock' }, ic('lock', 12), h('span', null, m.from + ' 年开放'), h('span', null, '还有 ' + (m.from - y) + ' 年'))
          : h('span', { class: 'tiny muted' }, (m.maps ? '本市车型' : '通用车型') + ' · ' + m.from + (m.to < 9999 ? '–' + m.to : ' 年起')),
        h('span', { class: 'tiny' }, '每节 ' + m.cap + ' 人 · ' + m.kmh + ' km/h · 运营成本 ×' + m.ops.toFixed(2)),
        h('span', { class: 'tiny muted' }, F.descOf(m))];
      if (lock) return h('div', { class: 'fo-model locked' }, kids);
      return h('button', { class: 'fo-model' + (m === sel ? ' on' : ''), onclick: function () { sel = m; cars = Math.min(maxCars, m.max, Math.max(cars, 4)); draw(); } }, kids);
    };
    const draw = function () {
      const prev = box.querySelector('.fo-shop');
      const top = prev ? prev.scrollTop : 0;
      box.replaceChildren();
      const grid = h('div', { class: 'fo-shop' });
      for (const m of list) grid.appendChild(card(m, false));
      if (soon.length) {
        grid.appendChild(h('div', { class: 'fo-shop-h' }, ic('lock', 13), '即将开放的车型（' + soon.length + '）'));
        for (const m of soon) grid.appendChild(card(m, true));
      }
      box.appendChild(grid);
      if (!sel) { box.appendChild(h('div', { class: 'note' }, '这一年没有可以购买的车型。')); return; }
      const opts = [4, 6, 8].filter(function (c) { return c <= Math.min(maxCars, sel.max); });
      if (opts.indexOf(cars) < 0) cars = opts[opts.length - 1] || 4;
      if (CM.WorkspaceUI) box.insertBefore(CM.WorkspaceUI.train(g, list, sel, cars, compare), grid);
      grid.scrollTop = top;
      const each = F.price(g, sel, cars, y), totEl = h('b', null, U.fmtMoney(each * n));
      // 买得起的最多列数（资金不限时不提示）
      let afford = 999;
      if (!g.econ.isFree()) { afford = 0; while (afford < 999 && g.econ.canAffordBuild(each * (afford + 1))) afford++; }
      const q = qtyInput(n, 999, function (k) { n = k; totEl.textContent = U.fmtMoney(each * n); totEl.classList.toggle('bad', n > afford); if (CM.I18n) CM.I18n.localize(totEl); });
      totEl.classList.toggle('bad', n > afford);
      const need = gap();
      box.appendChild(h('div', { class: 'fo-buy' },
        h('div', null, h('small', null, '编组'), h('div', { class: 'seg-ctl sm' }, opts.map(function (c) { return h('button', { class: c === cars ? 'on' : '', 'data-silent': '1', onclick: function () { cars = c; draw(); } }, c + ' 节'); }))),
        h('div', null, h('small', null, '数量（列）'), q.el, h('div', { class: 'fo-presets' },
          h('button', { class: 'btn xs ghost', onclick: function () { q.set(n + 5); } }, '+5'), h('button', { class: 'btn xs ghost', onclick: function () { q.set(n + 10); } }, '+10'),
          need > 0 ? h('button', { class: 'btn xs ghost', 'data-tip': lid ? '这个交路高峰还差的列车数' : '全网分配完闲置列车后还差的列车数', onclick: function () { q.set(need); } }, '补足缺口 ' + need) : null,
          afford < 999 && afford > 0 ? h('button', { class: 'btn xs ghost', onclick: function () { q.set(afford); } }, '最多 ' + afford) : null)),
        h('div', null, h('small', null, '每列'), h('b', null, U.fmtMoney(each)), h('small', { class: 'muted' }, '定员 ' + U.fmtInt(sel.cap * cars) + ' 人')),
        h('div', null, h('small', null, '合计'), totEl)));
      if (!opts.length) box.appendChild(h('div', { class: 'callout warn' }, '本线站台最长 ' + maxCars + ' 节，' + F.shortOf(sel) + ' 没有合适的编组。'));
      box.appendChild(h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: function () { self.closeScreen(); } }, '取消'),
        h('button', { class: 'btn', disabled: !opts.length ? true : null, onclick: function () {
          const r = F.queuePurchases(g, [{ lid: lid || null, svc: svc || null, model: sel.id, cars: cars, n: n }]);
          if (r && r.error) { self.toast(r.error, 'bad'); return; }
          self.toast('已把 ' + F.shortOf(sel) + ' ' + cars + ' 节 × ' + n + ' 列加入建设草案（可在草案里分段确认）', 'good');
          self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
        } }, '加入建设草案'),
        h('button', { class: 'btn primary', disabled: !opts.length ? true : null, onclick: function () {
          const r = F.buy(g, lid, svc, sel.id, cars, n);
          if (r.error) { self.toast(r.error, 'bad'); return; }
          sfx('trainBuy');
          self.toast('已购买 ' + F.shortOf(sel) + ' ' + cars + ' 节 × ' + n + ' 列，' + (lid ? '配属' + svcName : '停入车辆段'), 'good');
          self.closeScreen(); self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage();
          if (!lid && F.allocPlan(g).moved) self.showFleetAlloc();   // 买入车辆段后直接看分配方案
        } }, ic('check', 14), '购买')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('train', 'b-blue', lid ? '购买列车 · ' + svcName : '购买列车 · 车辆段'), h('div', { class: 'note' }, lid ? '本线站台最长 ' + maxCars + ' 节（受沿线最小车站限制）。买到的整列列车直接配属这个交路；车型按城市与年代开放。' : '买入后停在车辆段，可以按客流智能分配到缺车的线路。编组超过站台长度的列车不能上线，先看线路允许的编组；车型按城市与年代开放。'), box), function () { self.closeScreen(); });
  };
  // 调入列车：车辆段与其他线路的列车（按线路、车型与编组分组）
  UI.prototype.showTrainTransfer = function (lid, svc, svcName, maxCars) {
    const g = this.g(), self = this, box = h('div');
    const draw = function () {
      box.replaceChildren();
      const src = new Map();
      for (const t of g.fleet.trains) { if (t.line === lid && t.svc === svc) continue; const k = (t.line || '') + '|' + (t.line ? t.svc : ''); let a = src.get(k); if (!a) src.set(k, a = { line: t.line, svc: t.line ? t.svc : null, list: [] }); a.list.push(t); }
      const keys = Array.from(src.keys()).sort(function (a, b) { return (a[0] === '|' ? -1 : 0) - (b[0] === '|' ? -1 : 0); });
      if (!keys.length) box.appendChild(h('div', { class: 'note' }, '没有其他列车可以调入。'));
      for (const k of keys) {
        const s = src.get(k), L = s.line && g.net.lines[s.line];
        let use = '';
        if (L) { const inf = F.lineInfo(g, s.line) || [], av = inf.reduce(function (a, x) { return a + x.avail; }, 0), nd = inf.reduce(function (a, x) { return a + x.peakNeed; }, 0); use = '高峰需要 ' + nd + ' / 配属 ' + av + (av > nd ? '，约 ' + (av - nd) + ' 列富余' : ''); }
        const svcLabel = L && s.svc ? (F.lineInfo(g, s.line) || []).filter(function (x) { return x.id === s.svc; }).map(function (x) { return x.name; })[0] : null;
        box.appendChild(h('div', { class: 'fl-h' }, svcLabel || (L ? L.name : '车辆段（闲置）'), use ? h('span', { class: 'tiny muted', style: { marginLeft: '8px' } }, use) : null));
        const lineKmh = CM.Metro.lineKmh(g.net.lines[lid]);
        for (const x of groupTrains(g, s.list)) {
          const tooLong = x.cars > maxCars, slow = lineKmh > 80 && x.m.kmh < lineKmh, wrongSystem = !F.sysOk(g.mapId, x.m, CM.Metro.sysId(g.net.lines[lid])), ok = !tooLong && !slow && !wrongSystem;
          box.appendChild(h('div', { class: 'fo-unit' },
            h('span', { class: 'fo-pic', html: F.sideSVG(x.m, lineColor(g, lid), 84) }),
            h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), ok ? null : h('small', { class: 'bad' }, wrongSystem ? '列车与线路制式不兼容' : tooLong ? '编组超过本线站台长度（最长 ' + maxCars + ' 节）' : '最高 ' + x.m.kmh + ' km/h，低于本线运行速度 ' + lineKmh + ' km/h')),
            h('button', { class: 'btn sm', disabled: ok ? null : true, onclick: function () { sfx('trainMove'); F.move(g, [x.ids[x.ids.length - 1]], lid, svc); draw(); self.markUnsaved(); } }, '调入 1 列'),
            x.ids.length > 1 ? h('button', { class: 'btn sm ghost', disabled: ok ? null : true, onclick: function () { sfx('trainMove'); F.move(g, x.ids.slice(), lid, svc); draw(); self.markUnsaved(); } }, '全部') : null));
        }
      }
      box.appendChild(h('div', { class: 'modal-actions' }, h('button', { class: 'btn primary', onclick: function () { self.closeScreen(); self.scheduleAutosave(); self.rerenderPage(); } }, '完成')));
      if (CM.I18n) CM.I18n.localize(box);
    };
    draw();
    this.openScreen(h('div', { class: 'card wide' }, this.cardHead('route', 'b-blue', '调入列车 · ' + svcName), h('div', { class: 'note' }, '把车辆段的闲置列车或其他线路富余的列车调到这个交路，立即生效、不收费。'), box), function () { self.closeScreen(); self.rerenderPage(); });
  };
  function purchaseSettings(ui, g) {
    const systems = CFG.systems?.list || [null];
    const body = h('div', { class: 'fo-order' });
    const draw = function () {
      body.replaceChildren();
      const curStrat = F.buyStrategy(g);
      const hasCustom = g.fleet.buyOrder && Object.keys(g.fleet.buyOrder).length > 0;
      body.appendChild(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px', marginBottom: '8px' } },
        h('span', { class: 'tiny muted' }, '购车偏好'),
        h('div', { class: 'seg-ctl sm' }, F.BUY_STRATEGIES.map(function (s) {
          const on = !hasCustom && curStrat === s.id;
          return h('button', { class: on ? 'on' : '', 'aria-pressed': String(on), 'data-tip': s.tip, onclick: function () {
            F.setBuyStrategy(g, s.id);
            ui.markUnsaved(); ui.scheduleAutosave(); draw();
            if (CM.I18n) CM.I18n.localize(body);
          } }, s.label);
        }))));
      for (const sys of systems) {
        const list = F.buyList(g, 0, sys);
        if (!list.length) continue;
        const title = CFG.systems?.[sys]?.name || '地铁';
        const apply = function (ids) {
          F.setBuyOrder(g, sys, null, ids);
          ui.markUnsaved(); ui.scheduleAutosave(); draw();
          if (CM.I18n) CM.I18n.localize(body);
        };
        const custom = g.fleet.buyOrder?.[orderKey(sys)]?.length;
        body.appendChild(h('div', { class: 'row' }, h('b', { class: 'grow' }, title),
          h('button', { class: 'btn ghost sm', disabled: !custom, onclick: () => apply([]) }, '恢复策略排序')));
        for (let i = 0; i < list.length; i++) {
          const m = list[i];
          const move = function (to, label, icon) {
            return h('button', { class: 'btn sm ghost', disabled: to < 0 || to >= list.length || to === i,
              'aria-label': label + ' · ' + F.shortOf(m), 'data-tip': label, onclick: function () {
                const ids = list.map(v => v.id);
                ids.splice(i, 1); ids.splice(to, 0, m.id); apply(ids);
              } }, icon);
          };
          body.appendChild(h('div', { class: 'fo-unit', 'data-model': m.id },
            h('b', { class: i ? 'muted' : 'good' }, String(i + 1)),
            h('div', { class: 'grow' }, h('b', null, F.nameOf(m)), h('small', null,
              m.kmh + ' km/h · ' + m.cap, ' ', '人/节 · 运营 ×' + m.ops.toFixed(2) + ' · ', U.fmtMoney(F.price(g, m, 1)), '/节')),
            h('div', { class: 'row' }, move(0, '置顶', '⇈'), move(i - 1, '上移', '↑'), move(i + 1, '下移', '↓'))));
        }
      }
      if (!body.childElementCount) body.appendChild(h('div', { class: 'note' }, '本年没有满足要求的车型'));
    };
    const details = h('details', { class: 'fo-priority', ontoggle: function () {
      if (!this.isConnected) return;
      if (ui.opsApp) ui.opsApp.orderOpen = this.open;
      if (this.open && !body.childElementCount) { draw(); if (CM.I18n) CM.I18n.localize(body); }
    } }, h('summary', null, '购车优先级'),
      h('div', { class: 'note' }, '随线配车、智能补车和运营建议都先调入合适的闲车，再按下方顺序购买本线可用的第一款车型。未达速度要求或已停售的车型会跳过。'),
      body);
    if (ui.opsApp?.orderOpen) { details.open = true; draw(); }
    return details;
  }
  // 车队总览
  UI.prototype.page_fleet = function () {
    const g = this.g(), self = this, fl = g.fleet; if (!fl) return null;
    const el = h('div'), old = fl.trains.filter(function (t) { return ageY(g, t) > F.model(t.model).life; }).length;
    let value = 0; for (const t of fl.trains) value += F.residual(g, t);
    const depot = fl.trains.filter(function (t) { return !t.line; });
    el.appendChild(h('div', { class: 'fo-sum' },
      h('div', null, h('small', null, '列车'), h('b', null, fl.trains.length + ' 列')),
      h('div', null, h('small', null, '车辆段闲置'), h('b', null, depot.length + ' 列')),
      h('div', null, h('small', null, '残值合计'), h('b', null, U.fmtMoney(value))),
      h('div', null, h('small', null, '超龄'), h('b', { class: old ? 'bad' : '' }, old + ' 列'))));
    const oldBy = F.oldByLine(g);
    if (old) el.appendChild(h('div', { class: 'callout warn', style: { marginTop: '6px' } }, h('span', null, '超龄列车：' + F.oldText(g, oldBy) + '。运营与维护费用 ×1.25。'),
      h('button', { class: 'btn sm', style: { marginLeft: '8px' }, onclick: function () { const ids = F.oldIds(g), v = g.fleet.trains.filter(function (t) { return ids.indexOf(t.id) >= 0; }).reduce(function (a, t) { return a + F.residual(g, t); }, 0);
        self.confirm('出售全部超龄列车', '出售 ' + ids.length + ' 列超龄列车，按残值回收约 ' + U.fmtMoney(v) + '。' + (fl.autoAlloc && fl.autoBuy === true ? '「智能分配与自动购车」打开着，下月初会按推荐车型补车。' : '出售后这些线路会缺车，可以买新车补上。'), '出售', function () { const r = F.sellOld(g); if (r.ok) { sfx('trainSell'); self.toast('已出售 ' + r.n + ' 列超龄列车，回收 ' + U.fmtMoney(r.value), 'good'); self.markUnsaved(); self.rerenderPage(); } });
      } }, '一键出售超龄列车')));
    const tbl = h('table', { class: 'tbl' }, h('tr', null, h('th', null, '线路'), h('th', null, '配属'), h('th', null, '高峰需要'), h('th', null, '超龄'), h('th', null, '运营')));
    for (const lid of M_sort(Object.keys(g.net.lines))) {
      const L = g.net.lines[lid], inf = F.lineInfo(g, lid) || [], av = inf.reduce(function (a, x) { return a + x.avail; }, 0), nd = inf.reduce(function (a, x) { return a + x.peakNeed; }, 0), o = fl.ops[lid];
      tbl.appendChild(h('tr', { class: 'clickable', onclick: function () { if (self.opsApp) self.opsApp.go('lines', lid); else self.openObj('line', lid, 'ops'); } }, h('td', null, h('span', { class: 'swatch', style: { background: AX.line(L), marginRight: '6px' } }), L.name), h('td', null, String(av)), h('td', { class: nd > av ? 'bad' : '' }, String(nd)), h('td', { class: oldBy.get(lid) ? 'bad' : '' }, String(oldBy.get(lid) || 0)), h('td', null, o && o.mode === 'manual' ? '手动' : '智能')));
    }
    el.appendChild(h('div', { class: 'tbl-wrap' }, tbl));
    el.appendChild(h('div', { class: 'fl-h fo-svc-head', style: { marginTop: '10px' } }, h('span', { class: 'grow' }, '车辆段'),
      h('button', { class: 'btn sm', onclick: function () { self.showTrainShop(null, null, '车辆段', 8); } }, ic('plus', 14), '购买入库'),
      h('button', { class: 'btn sm primary', onclick: function () { self.showFleetAlloc(); } }, ic('train', 14), '智能分配')));
    const allocOn = !!fl.autoAlloc, buyOn = allocOn && fl.autoBuy === true;
    const setting = function (key, label, desc, on, disabled) {
      return h('div', { class: 'fo-auto' }, h('span', { class: 'grow' }, h('b', null, label), h('small', null, desc)),
        h('button', { class: 'switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on), 'aria-label': label,
          disabled: disabled || null, onclick: function () { fl[key] = !fl[key]; if (key === 'autoAlloc' && !fl.autoAlloc) fl.autoBuy = false; sfx('toggle'); if (fl.autoAlloc) F.autoDispatch(g); self.markUnsaved(); self.rerenderPage(); }
        }, h('i')));
    };
    el.append(setting('autoAlloc', '自动分配闲置与富余列车', '客流更新与月初时自动把车辆段闲置车、他线富余车调给缺车交路，并在加长站台后自动升级长编组。手动调度的线路不参与。', allocOn, false),
      setting('autoBuy', '缺车时自动购车', '开启智能分配后，按购车优先级和可用资金即时补足缺口并换购长编组。', buyOn, !allocOn));
    el.appendChild(purchaseSettings(self, g));
    if (!depot.length) el.appendChild(h('div', { class: 'note' }, '没有闲置列车。线路调整后没有归属的列车、从线路调回的列车和买入车辆段的列车停在这里。'));
    const refresh = function () { self.markUnsaved(); self.scheduleAutosave(); self.rerenderPage(); };
    if (depot.length) el.appendChild(h('button', { class: 'btn sm', style: { marginBottom: '6px' }, onclick: function () { self.showLowCapacitySell(refresh); } }, '按运力出售库存列车'));
    for (const x of groupTrains(g, depot)) el.appendChild(h('div', { class: 'fo-unit' },
      h('span', { class: 'fo-pic', html: F.sideSVG(x.m, '#2f6fa8', 84) }),
      h('div', { class: 'grow' }, h('b', null, F.shortOf(x.m) + ' · ' + x.cars + ' 节 × ' + x.ids.length), h('small', null, '残值约 ' + U.fmtMoney(x.value) + (x.old ? ' · ' + x.old + ' 列超龄' : ''))),
      h('button', { class: 'btn sm ghost', onclick: function () { self.showTrainSell(x, refresh); } }, '出售')));
    el.appendChild(h('div', { class: 'note', style: { marginTop: '8px' } }, '在线路的「列车运营」分页也可以调入车辆段的列车，或为单个交路买车。'));
    // 车型一览：当年在售与以后开放的车型
    const y = g.clock.y, ml = h('div', { class: 'fo-units' });
    for (const m of F.available(g.mapId, y).concat(F.upcoming(g.mapId, y))) {
      const early = m.from > y && fastUnlocked(m, g.mapId), on = m.from <= y || early;
      ml.appendChild(h('div', { class: 'fo-unit' + (on ? '' : ' locked') },
        h('span', { class: 'fo-pic', html: F.sideSVG(m, '#2f6fa8', 60) }),
        h('div', { class: 'grow' }, h('b', null, F.nameOf(m)), h('small', null, '每节 ' + m.cap + ' 人 · ' + m.kmh + ' km/h · 运营成本 ×' + m.ops.toFixed(2))),
        on ? h('small', { class: 'good fo-st' }, early ? '在售（里程解锁）' : '在售') : h('span', { class: 'fo-lock fo-st' }, ic('lock', 12), m.from + ' 年开放')));
    }
    el.appendChild(h('div', { class: 'fl-h', style: { marginTop: '12px' } }, '车型一览'));
    el.appendChild(ml);
    el.appendChild(h('div', { class: 'note' }, '车型按城市与年代开放：开放当年 1 月会发出通知，已停产的车型不再列出。'));
    return { title: '车队', el: el };
  };
  const M_sort = function (ids) { return CM.Metro.sortIds(ids); };
})(window.CM);
