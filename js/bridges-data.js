'use strict';
// Starry 3.0 桥梁与水道全剧本规则库（27 座真实城市 + 青湾教程 = 28 城，覆盖全部 35 个年代剧本）
// 纯数据与规则求解层，不依赖 DOM/Three.js，供 2D 绘线校验、3D 桥梁渲染（bridges3d.js）与脚本测试共用。
(function (root) {
  const CM = (root.CM = root.CM || {});

  // 6 种通用地铁桥型（编号 1~6）
  const TYPES = {
    1: { id: 1, name: '低矮跨水桥 / 砖石连拱', short: '砖石/低桥', from: 1860, maxClear: 8,  minSpan: 25,  maxSpan: 80,   pier: 'allow',   costK: 1.00, desc: '早期砖石连拱、现代混凝土箱梁；适合小河与低净空可打墩水道' },
    2: { id: 2, name: '变截面连续梁桥',         short: '连续梁桥', from: 1950, maxClear: 22, minSpan: 50,  maxSpan: 180,  pier: 'allow',   costK: 1.22, desc: '鱼腹式箱梁，适合宽但不通航或中等净空可打墩水道' },
    3: { id: 3, name: '下承式钢桁梁桥',         short: '钢桁架桥', from: 1860, maxClear: 30, minSpan: 80,  maxSpan: 300,  pier: 'channel', costK: 1.38, desc: '经典钢桁结构，1860 年代即解锁，少打墩中大跨主力' },
    4: { id: 4, name: '系杆拱 / 钢拱桥',        short: '钢拱桥',   from: 1900, maxClear: 46, minSpan: 100, maxSpan: 560,  pier: 'channel', costK: 1.52, desc: '抛物线拱肋+竖直吊杆，景观河道与中宽航道主力（支持一跨过江大拱或 2~4 连拱）' },
    5: { id: 5, name: '斜拉桥',                 short: '斜拉桥',   from: 1970, maxClear: 56, minSpan: 150, maxSpan: 1000, pier: 'channel', costK: 1.85, desc: '高塔扇形拉索，现代大江大河与跨海主航道主力（岸边双塔一跨过江或 3 塔）' },
    6: { id: 6, name: '悬索桥',                 short: '悬索桥',   from: 1883, maxClear: 68, minSpan: 350, maxSpan: 2200, pier: 'forbid',  costK: 2.35, desc: '巨型门式桥塔+抛物线主缆，大跨通航航道与跨海海峡主力（2~3 塔）' }
  };

  // 默认普通小河规则（未单独命名的支流/排水渠统一兜底）
  const DEFAULT_WATERWAY = {
    id: 'default', name: '普通河道 / 支流', allow: 'yes', clearance: 6, pier: 'allow', minSpan: 30, types: [1, 2], note: '低净空可打墩常规跨河'
  };

  // 全 27 座真实城市 + 青湾教程 主要水道建桥要求表
  // allow: 'yes' 允许 | 'early' 仅早期允许（配合 untilYear） | 'no' 禁桥仅隧道
  // pier:  'allow' 可打墩 | 'channel' 主航道禁墩（其余可接水上引桥） | 'forbid' 全宽禁墩
  const CITY_WATERWAYS = {
    // ---- 中国大陆（14 城） ----
    sh: [
      { id: 'huangpu-core', name: '黄浦江（外滩—陆家嘴—徐汇核心段）', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心风貌区且无引桥空间，仅限水下隧道' },
      { id: 'huangpu-outer', name: '黄浦江（闵行奉贤南段 / 杨浦以北）', allow: 'yes', clearance: 32, pier: 'channel', minSpan: 350, types: [4, 5, 6], note: '高净空主航道禁墩（一跨过江），支持钢拱/斜拉/悬索（卢浦/南浦/杨浦/闵浦模式）' },
      { id: 'yangtze-mouth', name: '长江口（南支—长兴岛—崇明岛）', allow: 'yes', clearance: 50, pier: 'channel', minSpan: 700, types: [5, 6], note: '超宽跨江，主跨外可接水上引桥' },
      { id: 'suzhou-creek', name: '苏州河（内环外）', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '内环内优先隧道，外环外可建低桥' },
      { id: 'sh-lakes', name: '淀山湖 / 滴水湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '水源与景观保护，仅隧道或绕岸' },
      { id: 'sh-canals', name: '川杨河 / 蕴藻浜 / 大治河 / 淀浦河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2, 3], note: '可打墩常规跨河' }
    ],
    gz: [
      { id: 'pearl-front', name: '珠江前航道（白鹅潭—珠江新城）', allow: 'yes', clearance: 10, pier: 'allow', minSpan: 60, types: [1, 2, 4], note: '宽而不通大货船，可水中打桩造常规桥' },
      { id: 'pearl-back', name: '珠江后航道（沥滘—洛溪—新光）', allow: 'yes', clearance: 24, pier: 'channel', minSpan: 180, types: [2, 4, 5], note: '主航道禁墩，含新光大桥纯公路地标' },
      { id: 'foshan-channels', name: '东平水道 / 潭洲水道 / 洪奇沥', allow: 'yes', clearance: 20, pier: 'channel', minSpan: 180, types: [3, 4, 5], note: '广佛宽航道' },
      { id: 'shiziyang', name: '狮子洋 / 珠江口（南沙—虎门）', allow: 'yes', clearance: 55, pier: 'channel', minSpan: 800, types: [5, 6], note: '超大跨跨海走廊' },
      { id: 'gz-tributaries', name: '流溪河 / 增江 / 汾江河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2], note: '可打墩支流' }
    ],
    sz: [
      { id: 'shenzhen-bay', name: '深圳湾（后海湾）', allow: 'yes', clearance: 35, pier: 'channel', minSpan: 250, types: [4, 5], note: '浅滩可打墩接长引桥，主航道禁墩' },
      { id: 'sz-ports', name: '赤湾—大铲湾深水航道 / 盐田港外海', allow: 'yes', clearance: 48, pier: 'channel', minSpan: 500, types: [5, 6], note: '深水港区外海主航道超高净空；前海湾内湾（沿江高速走廊）可建常规跨海高架' },
      { id: 'sz-rivers', name: '深圳河 / 茅洲河 / 观澜河 / 坪山河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '可打墩低桥' }
    ],
    bj: [
      { id: 'bj-royal-lakes', name: '什刹海 / 中南海 / 北海 / 昆明湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心文保与皇家园林，禁桥' },
      { id: 'bj-rivers', name: '永定河 / 潮白河 / 温榆河 / 北运河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2], note: '河床宽但不通航，可全程打桩' }
    ],
    hz: [
      { id: 'west-lake', name: '西湖 / 湘湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心风景区，仅隧道或绕行' },
      { id: 'qiantang', name: '钱塘江', allow: 'yes', clearance: 24, pier: 'channel', minSpan: 250, types: [3, 4, 5], note: '1–2.5 km 宽江面，主桥+长水上引桥' },
      { id: 'hz-canal', name: '京杭大运河（杭州段）', allow: 'yes', clearance: 10, pier: 'channel', minSpan: 60, types: [2, 3, 4], note: '内河主航道' },
      { id: 'fuchun', name: '富春江', allow: 'yes', clearance: 14, pier: 'channel', minSpan: 150, types: [2, 3, 4], note: '上游通航宽江' }
    ],
    wh: [
      { id: 'wh-yangtze', name: '长江（武汉段）', allow: 'yes', clearance: 28, pier: 'channel', minSpan: 400, types: [3, 5, 6], note: '主航道禁墩，含武汉长江大桥历史公铁桥' },
      { id: 'wh-han', name: '汉江', allow: 'yes', clearance: 18, pier: 'channel', minSpan: 150, types: [2, 3, 4, 5], note: '汉江通航主航道' },
      { id: 'east-lake', name: '东湖核心湖面', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心景观湖，仅隧道或沿堤' },
      { id: 'wh-sub-lakes', name: '汤逊湖 / 南湖 / 墨水湖', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '宽湖面可打桩' }
    ],
    nj: [
      { id: 'nj-yangtze-up', name: '长江（南京长江大桥及上游段）', allow: 'yes', clearance: 26, pier: 'channel', minSpan: 350, types: [3, 4, 5], note: '大胜关/南京长江大桥段' },
      { id: 'nj-yangtze-down', name: '长江（南京长江大桥下游段）', allow: 'yes', clearance: 48, pier: 'channel', minSpan: 600, types: [5, 6], note: '下游海轮净空骤增，建桥成本陡升' },
      { id: 'nj-lakes', name: '玄武湖 / 莫愁湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心风景区，仅隧道' },
      { id: 'nj-rivers', name: '秦淮河 / 滁河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '可打墩低桥' }
    ],
    tj: [
      { id: 'haihe-core', name: '海河（中心城区段）', allow: 'yes', clearance: 12, pier: 'channel', minSpan: 80, types: [2, 4], note: '景观拱桥与连续梁为主' },
      { id: 'haihe-port', name: '海河下游（滨海—入海口）/ 渤海湾', allow: 'yes', clearance: 40, pier: 'channel', minSpan: 350, types: [5, 6], note: '滨海高净空航道' },
      { id: 'tj-floodways', name: '子牙河 / 永定新河 / 蓟运河 / 独流减河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2], note: '宽防洪河道可全程打桩' }
    ],
    cq: [
      { id: 'cq-yangtze', name: '长江（重庆段）', allow: 'yes', clearance: 28, pier: 'channel', minSpan: 350, types: [3, 4, 5], note: '山城两岸高差天然省去长引桥' },
      { id: 'cq-jialing', name: '嘉陵江', allow: 'yes', clearance: 22, pier: 'channel', minSpan: 220, types: [2, 3, 4, 5], note: '含千厮门/东水门公铁两用桥' },
      { id: 'cq-tribs', name: '乌江 / 綦江', allow: 'yes', clearance: 12, pier: 'channel', minSpan: 100, types: [2, 3, 4], note: '山地支流' }
    ],
    cd: [
      { id: 'cd-rivers', name: '锦江 / 沙河 / 毗河 / 沱江支流', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '全城几乎无通航限制' },
      { id: 'cd-lakes', name: '兴隆湖 / 锦城湖 / 麓湖', allow: 'yes', clearance: 6, pier: 'allow', minSpan: 40, types: [1, 2], note: '优先隧道，允许低景观桥' }
    ],
    qd: [
      { id: 'jiaozhou-mouth', name: '胶州湾湾口（团岛—薛家岛）', allow: 'yes', clearance: 60, pier: 'channel', minSpan: 1200, types: [6], note: '极高门槛，天然引导 1 号线走海底隧道' },
      { id: 'jiaozhou-mid', name: '胶州湾中北部', allow: 'yes', clearance: 45, pier: 'channel', minSpan: 400, types: [5], note: '跨海主桥+超长水上引桥' },
      { id: 'qd-rivers', name: '大沽河 / 墨水河 / 白沙河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '可打墩低桥' }
    ],
    su: [
      { id: 'su-lakes', name: '独墅湖 / 石湖 / 古城护城河 / 太湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '保护湖岸生态与古城风貌，仅隧道' },
      { id: 'jinjihu', name: '金鸡湖', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 60, types: [1, 2, 4], note: '现实已有金鸡湖大桥，允许建跨湖景观桥（也可走湖底隧道）' },
      { id: 'yangcheng', name: '阳澄湖（局部窄处）', allow: 'yes', clearance: 10, pier: 'allow', minSpan: 60, types: [1, 2], note: '长跨但可打桩' },
      { id: 'su-canals', name: '京杭大运河 / 娄江 / 胥江', allow: 'yes', clearance: 10, pier: 'channel', minSpan: 60, types: [2, 3, 4], note: '内河通航水道' }
    ],
    nb: [
      { id: 'yongjiang', name: '甬江（中下游）', allow: 'yes', clearance: 30, pier: 'channel', minSpan: 260, types: [4, 5], note: '三江口核心优先隧道，中下游可建大跨桥' },
      { id: 'nb-rivers', name: '姚江 / 奉化江', allow: 'yes', clearance: 12, pier: 'channel', minSpan: 100, types: [2, 3, 4], note: '中净空通航河道' },
      { id: 'dongqian', name: '东钱湖', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '景观保护，仅隧道或绕岸' }
    ],
    xa: [
      { id: 'xa-rivers', name: '渭河 / 泾河 / 灞河 / 沣河 / 浐河', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2], note: '宽河滩可全程打桩，造价友好' },
      { id: 'xa-moat', name: '明城墙护城河', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '古城文保，仅隧道' }
    ],

    // ---- 港澳台（3 城） ----
    hk: [
      { id: 'victoria-harbour', name: '维多利亚港中段', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '绝对禁桥，仅海底隧道' },
      { id: 'mawan-strait', name: '马湾海峡 / 汲水门 / 蓝巴勒海峡', allow: 'yes', clearance: 62, pier: 'channel', minSpan: 1000, types: [6], note: '超高净空航道，含青马大桥公铁合建事件' },
      { id: 'hk-channels', name: '香港仔海峡 / 吐露港 / 将军澳', allow: 'yes', clearance: 20, pier: 'channel', minSpan: 120, types: [2, 3, 4, 5], note: '其余水域可接引桥' }
    ],
    mz: [
      { id: 'macau-taipa', name: '澳氹水道（半岛—氹仔）', allow: 'yes', clearance: 32, pier: 'channel', minSpan: 250, types: [4, 5], note: '跨海桥群，含西湾大桥轨道预留' },
      { id: 'shizimen', name: '十字门水道（澳珠—横琴）', allow: 'yes', clearance: 22, pier: 'channel', minSpan: 150, types: [2, 4, 5], note: '澳琴跨境航道' },
      { id: 'zhuhai-west', name: '磨刀门 / 鸡啼门 / 崖门水道', allow: 'yes', clearance: 30, pier: 'channel', minSpan: 300, types: [4, 5], note: '珠海西区宽航道' },
      { id: 'qianshan', name: '前山河', allow: 'yes', clearance: 10, pier: 'allow', minSpan: 60, types: [1, 2, 4], note: '市区可打墩河道' }
    ],
    tp: [
      { id: 'tamsui', name: '淡水河', allow: 'yes', clearance: 16, pier: 'channel', minSpan: 150, types: [2, 3, 4, 5], note: '防洪高堤宽河道' },
      { id: 'tp-rivers', name: '基隆河 / 新店溪 / 大汉溪', allow: 'yes', clearance: 12, pier: 'allow', minSpan: 60, types: [1, 2, 3], note: '可打墩高架跨河' }
    ],

    // ---- 日韩新（3 城） ----
    tk: [
      { id: 'tokyo-bay', name: '东京湾主航道（台场—羽田）', allow: 'yes', clearance: 52, pier: 'channel', minSpan: 550, types: [5, 6], note: '对应彩虹大桥模式' },
      { id: 'tk-wide', name: '荒川 / 江户川 / 多摩川', allow: 'yes', clearance: 10, pier: 'allow', minSpan: 60, types: [1, 2, 3], note: '宽河滩可一路打桩，东京地铁跨河主力' },
      { id: 'sumida', name: '隅田川', allow: 'yes', clearance: 12, pier: 'channel', minSpan: 100, types: [3, 4], note: '经典钢桁/拱桥' }
    ],
    se: [
      { id: 'han-river', name: '汉江', allow: 'yes', clearance: 18, pier: 'channel', minSpan: 150, types: [2, 3, 4, 5], note: '少打墩跨江铁桥（东湖/堂山/铜雀/清潭等）' },
      { id: 'ara-canal', name: '京仁运河（阿拉水道）', allow: 'yes', clearance: 16, pier: 'channel', minSpan: 100, types: [3, 4], note: '通航运河' },
      { id: 'se-streams', name: '中浪川 / 安养川 / 炭川', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 40, types: [1, 2], note: '可打墩支流（清溪川核心宜隧道）' }
    ],
    sg: [
      { id: 'sg-core', name: '滨海湾 / 新加坡河 / 各蓄水池', allow: 'no', clearance: 0, pier: 'forbid', minSpan: 0, types: [], note: '核心市区与水源保护，禁桥' },
      { id: 'johor-strait', name: '柔佛海峡', allow: 'yes', clearance: 28, pier: 'channel', minSpan: 200, types: [2, 4, 5], note: '新柔跨境高架桥' },
      { id: 'sg-strait', name: '新加坡海峡 / 裕廊岛水道', allow: 'yes', clearance: 60, pier: 'channel', minSpan: 1000, types: [6], note: '极高海运净空门槛' }
    ],

    // ---- 欧美澳（7 城） ----
    ld: [
      { id: 'thames-west', name: '泰晤士河（塔桥以西 · 核心区）', allow: 'early', untilYear: 1950, clearance: 12, pier: 'channel', minSpan: 80, types: [1, 3, 4], note: '1950 年前可修老铁桥，现代文保仅限隧道' },
      { id: 'thames-east', name: '泰晤士河（塔桥以东 · 码头区）', allow: 'yes', clearance: 45, pier: 'channel', minSpan: 450, types: [5, 6], note: '极高净空门槛，优先隧道' },
      { id: 'ld-canals', name: '利河 / 皇家码头 / 运河', allow: 'yes', clearance: 10, pier: 'allow', minSpan: 50, types: [1, 2, 3], note: '可打墩支流' }
    ],
    pa: [
      { id: 'seine-core', name: '塞纳河（市区世界遗产段）', allow: 'early', untilYear: 1920, clearance: 10, pier: 'channel', minSpan: 80, types: [1, 3, 4], note: '1920 年前允许 6 号线式高架铁桥，现代禁桥' },
      { id: 'seine-outer', name: '塞纳河（郊区）/ 马恩河 / 瓦兹河', allow: 'yes', clearance: 10, pier: 'channel', minSpan: 80, types: [2, 3, 4], note: '郊区可建常规跨河桥' }
    ],
    be: [
      { id: 'spree', name: '施普雷河 / 运河群', allow: 'yes', clearance: 8, pier: 'allow', minSpan: 50, types: [1, 2, 3], note: '低净空可打墩，含奥伯鲍姆桥历史特例' },
      { id: 'havel-river', name: '哈弗尔河（河道段）', allow: 'yes', clearance: 10, pier: 'channel', minSpan: 80, types: [2, 3, 4], note: '大湖区禁桥，河道段允许' }
    ],
    ms: [
      { id: 'moskva', name: '莫斯科河', allow: 'yes', clearance: 16, pier: 'channel', minSpan: 120, types: [2, 3, 4], note: '含麻雀山双层地铁桥风格' },
      { id: 'moscow-canal', name: '莫斯科运河', allow: 'yes', clearance: 14, pier: 'channel', minSpan: 80, types: [2, 3, 4], note: '通航运河' }
    ],
    ny: [
      { id: 'east-river', name: '东河（曼哈顿—布鲁克林/皇后区）', allow: 'yes', clearance: 41, pier: 'channel', minSpan: 450, types: [5, 6], note: '超高净空，含曼哈顿/威廉斯堡大桥' },
      { id: 'hudson', name: '哈德逊河 / 纽约港上湾', allow: 'yes', clearance: 62, pier: 'channel', minSpan: 1000, types: [6], note: '大西洋邮轮净空，仅大跨悬索或隧道' },
      { id: 'harlem', name: '哈莱姆河', allow: 'yes', clearance: 12, pier: 'channel', minSpan: 100, types: [3, 4], note: '经典钢桁/拱桥' },
      { id: 'jamaica-bay', name: '牙买加湾', allow: 'yes', clearance: 12, pier: 'allow', minSpan: 50, types: [1, 2, 3], note: '浅海可打桩长栈桥（A 线模式）' }
    ],
    mi: [
      { id: 'biscayne', name: '比斯坎湾', allow: 'yes', clearance: 20, pier: 'allow', minSpan: 80, types: [2, 4, 5], note: '浅海可打墩长跨湾高架（港区主航道 50 m）' },
      { id: 'miami-river', name: '迈阿密河', allow: 'yes', clearance: 22, pier: 'channel', minSpan: 80, types: [2, 3, 4], note: '高净空跨河高架' }
    ],
    sy: [
      { id: 'sydney-harbour', name: '悉尼港主航道（CBD—北悉尼）', allow: 'early', untilYear: 1940, clearance: 49, pier: 'forbid', minSpan: 500, types: [4], note: '仅 1940 年前允许海港大桥，现代新线仅海底隧道' },
      { id: 'sy-rivers', name: '帕拉马塔河 / 莱恩湾河 / 乔治河', allow: 'yes', clearance: 18, pier: 'channel', minSpan: 120, types: [2, 3, 4, 5], note: '主航道禁墩，其余可接引桥' },
      { id: 'botany-bay', name: '博特尼湾', allow: 'yes', clearance: 45, pier: 'channel', minSpan: 400, types: [5], note: '浅滩可打墩' }
    ],

    // ---- 教程图 ----
    tutorial: [
      { id: 'qingwan-river', name: '青湾主河道', allow: 'yes', clearance: 14, pier: 'channel', minSpan: 120, types: [2, 3, 4, 5], note: '教学跨江通道' }
    ]
  };

  // 重点公铁两用历史事件桥 & 纯公路/步行城市地标桥清单（供事件系统与 3D 场景共用）
  const LANDMARK_BRIDGES = [
    // 公铁两用 / 轨道预留（支持 3D 三态：road_only / rail_reserved / full_open）
    { id: 'hk-tsingma', city: 'hk', name: '青马大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 6, clearance: 62, mainSpan: 1377, triggerYear: 1991, deadlineYear: 1993, finishYear: 1997, govShare: 0.65, tracks: 2, maxKmh: 135, shiftM: 220, angleDeg: 12, protectBandM: 60 },
    { id: 'cq-qiansimen', city: 'cq', name: '千厮门嘉陵江大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 5, clearance: 30, mainSpan: 312, triggerYear: 2009, deadlineYear: 2011, finishYear: 2015, govShare: 0.60, tracks: 2, maxKmh: 100, shiftM: 180, angleDeg: 14, protectBandM: 50 },
    { id: 'cq-dongshuimen', city: 'cq', name: '东水门长江大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 5, clearance: 32, mainSpan: 445, triggerYear: 2009, deadlineYear: 2011, finishYear: 2014, govShare: 0.60, tracks: 2, maxKmh: 100, shiftM: 180, angleDeg: 14, protectBandM: 50 },
    { id: 'cq-chaotianmen', city: 'cq', name: '朝天门长江大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 4, clearance: 34, mainSpan: 552, triggerYear: 2004, deadlineYear: 2006, finishYear: 2009, govShare: 0.62, tracks: 2, maxKmh: 100, shiftM: 200, angleDeg: 12, protectBandM: 50 },
    { id: 'sh-minpu2', city: 'sh', name: '闵浦二桥', category: 'dual_event', layout: 'road_over_rail', typeId: 5, clearance: 32, mainSpan: 251, triggerYear: 2006, deadlineYear: 2008, finishYear: 2010, govShare: 0.58, tracks: 2, maxKmh: 80, shiftM: 200, angleDeg: 14, protectBandM: 50 },
    { id: 'mz-saiwan', city: 'mz', name: '西湾大桥', category: 'rail_reserved', layout: 'road_over_rail', typeId: 5, clearance: 32, mainSpan: 180, triggerYear: 2002, deadlineYear: 2004, finishYear: 2005, govShare: 0.70, tracks: 2, maxKmh: 80, shiftM: 150, angleDeg: 12, protectBandM: 50 },
    { id: 'wh-yangtze1', city: 'wh', name: '武汉长江大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 3, clearance: 24, mainSpan: 128, triggerYear: 1955, deadlineYear: 1956, finishYear: 1957, govShare: 0.75, tracks: 2, maxKmh: 80, shiftM: 150, angleDeg: 12, protectBandM: 50 },
    { id: 'se-dongho', city: 'se', name: '东湖大桥', category: 'dual_event', layout: 'same_deck', typeId: 3, clearance: 18, mainSpan: 120, triggerYear: 1980, deadlineYear: 1982, finishYear: 1985, govShare: 0.55, tracks: 2, maxKmh: 80, shiftM: 200, angleDeg: 14, protectBandM: 50 },
    { id: 'se-dongjak', city: 'se', name: '铜雀大桥', category: 'dual_event', layout: 'same_deck', typeId: 4, clearance: 18, mainSpan: 120, triggerYear: 1978, deadlineYear: 1981, finishYear: 1984, govShare: 0.55, tracks: 2, maxKmh: 80, shiftM: 200, angleDeg: 14, protectBandM: 50 },
    { id: 'tk-rainbow', city: 'tk', name: '彩虹大桥', category: 'dual_event', layout: 'road_over_rail', typeId: 6, clearance: 52, mainSpan: 570, triggerYear: 1987, deadlineYear: 1990, finishYear: 1993, govShare: 0.65, tracks: 2, maxKmh: 80, shiftM: 220, angleDeg: 12, protectBandM: 60 },
    { id: 'sy-harbour', city: 'sy', name: '悉尼海港大桥', category: 'dual_event', layout: 'same_deck', typeId: 4, clearance: 49, mainSpan: 503, triggerYear: 1923, deadlineYear: 1928, finishYear: 1932, govShare: 0.70, tracks: 4, maxKmh: 80, shiftM: 150, angleDeg: 10, protectBandM: 60 },
    { id: 'be-oberbaum', city: 'be', name: '奥伯鲍姆桥', category: 'dual_event', layout: 'rail_over_road', typeId: 1, clearance: 8, mainSpan: 40, triggerYear: 1895, deadlineYear: 1900, finishYear: 1902, govShare: 0.70, tracks: 2, maxKmh: 60, shiftM: 120, angleDeg: 10, protectBandM: 40 },

    // 纯公路 / 纯步行城市景观地标桥（随历史自动出现，玩家过江自动偏移 40~60 m 并行避让）
    { id: 'gz-xinguang', city: 'gz', name: '新光大桥', category: 'road_landmark', layout: 'road_only', typeId: 4, clearance: 24, mainSpan: 428, finishYear: 2007, protectBandM: 50 },
    { id: 'gz-liede', city: 'gz', name: '猎德大桥', category: 'road_landmark', layout: 'road_only', typeId: 6, clearance: 18, mainSpan: 219, finishYear: 2009, protectBandM: 50 },
    { id: 'gz-haixin', city: 'gz', name: '海心桥', category: 'ped_landmark', layout: 'ped_only', typeId: 4, clearance: 10, mainSpan: 198, finishYear: 2021, protectBandM: 45 },
    { id: 'sh-nanpu', city: 'sh', name: '南浦大桥', category: 'road_landmark', layout: 'road_only', typeId: 5, clearance: 46, mainSpan: 423, finishYear: 1991, protectBandM: 55 },
    { id: 'sh-yangpu', city: 'sh', name: '杨浦大桥', category: 'road_landmark', layout: 'road_only', typeId: 5, clearance: 48, mainSpan: 602, finishYear: 1993, protectBandM: 55 },
    { id: 'ny-brooklyn', city: 'ny', name: '布鲁克林大桥', category: 'road_landmark', layout: 'road_only', typeId: 6, clearance: 41, mainSpan: 486, finishYear: 1883, protectBandM: 55 },
    { id: 'ld-tower', city: 'ld', name: '伦敦塔桥', category: 'road_landmark', layout: 'road_only', typeId: 6, clearance: 42, mainSpan: 61, finishYear: 1894, protectBandM: 50 }
  ];

  // 归一化年代剧本 ID（如 sg1985 -> sg, su2000 -> su, ny1990 -> ny）
  function baseCityId(mapId) {
    return String(mapId || '').replace(/\d+$/, '');
  }

  // 自动计算塔数 / 拱数
  function autoCount(typeId, spanM) {
    const s = Math.max(20, Number(spanM) || 100);
    if (typeId === 4) return s <= 350 ? 1 : Math.min(4, Math.max(2, Math.round(s / 240)));
    if (typeId === 5) return s <= 320 ? 1 : (s <= 950 ? 2 : 3);
    if (typeId === 6) return s > 1800 ? 3 : 2; // 悬索桥不做单塔
    return Math.max(1, Math.round(s / (typeId === 1 ? 40 : typeId === 2 ? 90 : 160)));
  }

  // 核心求解器：给定城市、年份、跨水长度（米）与可选水道 ID，返回允许状态、最低净空、可用桥型、推荐桥型与引桥长度
  function resolve(mapId, year, spanM, waterwayId) {
    const cid = baseCityId(mapId);
    const list = CITY_WATERWAYS[cid] || [];
    const ww = waterwayId === 'default'
      ? DEFAULT_WATERWAY
      : ((waterwayId && list.find(w => w.id === waterwayId)) || list.find(w => w.allow !== 'no') || DEFAULT_WATERWAY);
    const y = Number(year) || 2020;
    const span = Math.max(20, Number(spanM) || 120);

    if (ww.allow === 'no') {
      return { allowed: false, waterway: ww, reason: `${ww.name}禁止建桥（${ww.note}），请改走水下隧道`, minClearance: 0, validTypes: [], recommendedType: null, approachLenM: 0 };
    }
    if (ww.allow === 'early' && ww.untilYear && y > ww.untilYear) {
      return { allowed: false, waterway: ww, reason: `${ww.name}仅允许 ${ww.untilYear} 年前建桥，现代请改走水下隧道`, minClearance: 0, validTypes: [], recommendedType: null, approachLenM: 0 };
    }

    // 严格按年代 + 净空 + 主航道最小跨度筛选合法桥型（可打墩水道允许多跨，不限制单跨上限）
    const reqSpan = ww.pier === 'allow' ? 0 : (ww.minSpan || 0);
    const fits = id => {
      const t = TYPES[id];
      return t && y >= t.from && t.maxClear >= ww.clearance && t.maxSpan >= reqSpan;
    };
    let validIds = (ww.types || [1, 2]).filter(fits);
    if (!validIds.length) {
      // 早期年代或白名单不足时，按净空与最小主跨自动回退至同年代合法桥型
      validIds = Object.keys(TYPES).map(Number).filter(fits);
    }
    if (!validIds.length) {
      validIds = Object.values(TYPES).filter(t => y >= t.from && t.maxClear >= ww.clearance).map(t => t.id);
    }
    // 选出最经济适用的默认推荐桥型（400m+ 主航道禁墩优先斜拉桥，其次拱桥/悬索）
    const effSpan = Math.max(span, reqSpan);
    let recId = validIds.find(id => TYPES[id].maxSpan >= Math.min(effSpan, reqSpan || effSpan)) || validIds[validIds.length - 1] || 1;
    if (ww.pier !== 'allow' && effSpan >= 320 && effSpan <= 700 && validIds.includes(5)) recId = 5;
    const approachLenM = ww.clearance >= 18 ? Math.round((ww.clearance / 0.032)) : Math.round(ww.clearance / 0.035);

    return {
      allowed: true,
      waterway: ww,
      reason: '',
      minClearance: ww.clearance,
      minSpan: ww.minSpan,
      pierMode: ww.pier,
      validTypes: validIds.map(id => TYPES[id]),
      recommendedType: TYPES[recId],
      towerOrArchCount: autoCount(recId, Math.min(span, Math.max(ww.minSpan || 120, Math.min(span, 900)))),
      approachLenM
    };
  }

  CM.BridgesData = {
    TYPES,
    DEFAULT_WATERWAY,
    CITY_WATERWAYS,
    LANDMARK_BRIDGES,
    baseCityId,
    autoCount,
    resolve,
    forCity(mapId) {
      const cid = baseCityId(mapId);
      return {
        cityId: cid,
        waterways: CITY_WATERWAYS[cid] || [DEFAULT_WATERWAY],
        landmarks: LANDMARK_BRIDGES.filter(b => b.city === cid)
      };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
