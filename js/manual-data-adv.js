'use strict';
// Starry Metro Wiki · 进阶建设/运营（12 篇）+ 城市与剧本指南（6 篇，含防剧透历史事件折叠）
// 紧随 js/manual-data-core.js 加载，自动并入 CM.ManualData。
(function (root) {
  const CM = root.CM;
  if (!CM || !CM.ManualData) return;
  const D = CM.ManualData;

  const advEntries = [
    // ==================== 第二优先级：建设与运营进阶（12 篇） ====================
    {
      id: 'WIKI-LB-04',
      slug: 'bridges-waterways',
      title: '桥梁、水道与跨水建设',
      category: 'line-build',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.9.9.2',
      modes: ['standard', 'lite'],
      modeNote: '标准模式改建既有桥型按改建计费；简洁规划模式可免费自由切换桥型外观。',
      tags: ['线路建设', '跨江', '桥梁', '水下隧道', '水道净空'],
      aliases: ['跨河', '水下隧道', '桥', '水道', '过江贵', '斜拉桥', '悬索桥', '钢拱桥', '禁桥'],
      diagramId: 'bridges-waterways',
      firstTip: {
        headline: '跨越大江海湾时按水道通航与禁桥规则自动匹配 6 种 3D 桥型，跨水附加造价随桥型系数浮动',
        useWhen: '线路需要跨越主河道、港湾或核心景观湖泊时',
        cost: '六种桥型跨水造价系数为 ×1.00～×2.35；禁桥水域必须改走水下隧道',
        entry: '左下「图层 → 更多图层 → 建设条件 → 高架」查看全城水道颜色；选中跨江区段可切换合法桥型'
      },
      lead: '全 27 座真实城市内置独立矢量水体分区。高架/地面线跨水时按河段自动识别「禁桥水域」「主航道禁墩」「可打墩水道」，并在 3D 模式下生成对应的砖石连拱、连续梁、钢桁架、钢拱、斜拉或悬索大桥。',
      howTo: [
        { tag: 'rule', text: '在「更多图层 → 建设条件」切换到高架/地面模式，水面按精确河岸显示：红色=禁桥（仅隧道），紫色=主航道禁墩（一跨过江），青绿=可打墩水道；点选任意水面可查净空与可选桥型。' },
        { tag: 'rule', text: '选中已绘的跨水高架/地面区段（单段连续跨水 ≥ 35 m），可在右侧「跨江桥型」中切换该河段与年代允许的桥型，并查看各桥型的造价系数（×1.00～×2.35）。' },
        { tag: 'rule', text: '绘线时按快捷键 Y（或点底部「高度转换点」），点地图 1 下即可在岸边自动完成「高架 ↔ 地下」高度切换。' }
      ],
      impacts: [
        { item: '跨水造价', effect: '水域附加费乘以所选桥型系数 costK（×1.00～×2.35）；垂直正交跨河比斜向长跨省钱得多' },
        { item: '既有桥改建', effect: '标准模式下更换已建成桥梁的桥型会进入草案并按新桥跨水造价的 65% 收取改建费；简洁模式免费切换' },
        { item: '跨江交通减堵', effect: '跨江走廊通常是全城最拥堵的路面瓶颈，首条过江地铁往往一开通就满载' }
      ],
      planning: [
        { tag: 'advice', text: '主航道禁墩水域（如黄浦江非核心段、长江、珠江后航道）会自动将双塔或拱座立在两岸岸边实现一跨过江，尽量挑选河面较窄、两岸引桥空间充足的桥位。' },
        { tag: 'warn', text: '外滩—陆家嘴核心段、维多利亚港、西湖、东湖、玄武湖等核心水域禁止建桥；伦敦泰晤士西段（1950 后）、巴黎塞纳河核心（1920 后）、悉尼港（1940 后）随年代转为禁桥，需改走水下隧道。' }
      ],
      faq: [
        { q: '为什么明明跨过同一条河，斜着画比直着画贵了一倍？', a: '跨水附加费按实际落入水域的轨道长度 × 桥型造价系数累加，斜向跨河会让桥长和造价成倍上升。' },
        { q: '为什么有的河段只给选斜拉/悬索，不能选便宜的连续梁？', a: '系统严格按河道的最低通航净空与最小主跨筛选合法桥型，净空或单跨不达标的桥型不会出现在选项中。' }
      ],
      params: [
        { name: '① 砖石连拱 / 低桥', value: '1860 解锁 · 净空 ≤8 m · 单跨 ≤80 m · 跨水造价 ×1.00', source: 'js/bridges-data.js' },
        { name: '② 变截面连续梁桥', value: '1950 解锁 · 净空 ≤22 m · 单跨 ≤180 m · 跨水造价 ×1.22', source: 'js/bridges-data.js' },
        { name: '③ 下承式钢桁梁桥', value: '1860 解锁 · 净空 ≤30 m · 单跨 ≤300 m · 跨水造价 ×1.38', source: 'js/bridges-data.js' },
        { name: '④ 系杆拱 / 钢拱桥', value: '1900 解锁 · 净空 ≤46 m · 单跨 ≤560 m · 跨水造价 ×1.52', source: 'js/bridges-data.js' },
        { name: '⑤ 斜拉桥', value: '1970 解锁 · 净空 ≤56 m · 单跨 ≤1,000 m · 跨水造价 ×1.85', source: 'js/bridges-data.js' },
        { name: '⑥ 悬索桥', value: '1883 解锁 · 净空 ≤68 m · 单跨 ≤2,200 m · 跨水造价 ×2.35', source: 'js/bridges-data.js' }
      ],
      mechanics: [
        '轨道造价：trackCost = (lenM/1000 × trackPerKm + waterM/1000 × riverPerKm × bridgeCostK) × costIndex × sysK × jurisK。',
        '单段连续跨水 ≥ 35 m 时触发桥梁净空抬升、3D 桥型建模与桥型造价系数；跨多条窄河按最长单段独立判定，不按累计长度误判为大桥。',
        '既有运营桥梁在标准模式下改建桥型收取新桥跨水附加费的 65%（进草案核价，可撤销）。'
      ],
      example: {
        note: '上海 2020 年、全长 1.0 km（含 400 m 黄浦江外围段，净空 32 m、主航道禁墩）高架区段三种桥型实测报价对比：',
        rows: [
          ['④ 系杆拱 / 钢拱桥', '跨水附加费 ×1.52', '约 6.10 亿元', '对应卢浦大桥一跨过江模式，最省造价'],
          ['⑤ 斜拉桥', '跨水附加费 ×1.85', '约 6.69 亿元', '对应南浦 / 杨浦双塔模式，大江主力'],
          ['⑥ 悬索桥', '跨水附加费 ×2.35', '约 7.59 亿元', '造价最高，可胜任 1,000 m 以上超宽海湾']
        ]
      },
      reality: [
        { place: '上海 · 黄浦江（越江隧道与闵浦二桥）', text: '外滩—陆家嘴—徐汇核心段地铁（2/4/8/9/10/12/14 号线等）均采用盾构越江隧道，南端闵浦二桥（5 号线南延伸）等外围高净空区段采用公轨合建大桥。' },
        { place: '苏州 · 金鸡湖（金鸡湖大桥与湖底隧道）', text: '现实中现代大道已建有跨湖的金鸡湖大桥，游戏允许建设可打墩跨湖景观桥，同时也支持湖底隧道方案。' }
      ],
      related: ['alignment-elevation', 'grade-and-elevation', 'road-congestion'],
      editorial: { status: '已核验', basis: 'js/bridges-data.js / js/waterway-zones.js / js/bridges3d.js / js/v34-metro.js', lastCheck: '2026-12-29 · Starry 2.9.9.2' }
    },

    {
      id: 'WIKI-LB-05',
      slug: 'grade-and-elevation',
      title: '坡度与高程变化（地下↔高架过渡）',
      category: 'line-build',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['线路建设', '坡度', '高程', '出地入地'],
      aliases: ['地下转高架', '爬坡', '太短连不上', '高程'],
      diagramId: null,
      firstTip: {
        headline: '轨道在地下、地面与高架之间切换需要足够的水平过渡距离来满足最大纵坡限制',
        useWhen: '想让出城线路从地下钻出变高架省钱，或高架进城转地下穿核心区时',
        cost: '两座紧挨着的车站若一高一低、间距过短，会因纵坡超限而无法合法连接',
        entry: '绘线时在站间距充足（通常 ≥ 600～800 m）的区间切换敷设方式'
      },
      lead: '真实地铁列车无法像过山车一样垂直爬升。当线路从深埋地下切至地面或高架时，区间必须具备足够长度以平滑完成高程爬坡。',
      howTo: [
        { tag: 'rule', text: '需要在郊区由地下转高架省钱时，选择两站间距较宽的区间切换敷设方式；若间距太短系统会拒绝过渡或拉高土建代价。' },
        { tag: 'rule', text: '3D 视角下，轨道会沿平滑高程曲线（cs.h）自然爬坡上桥或钻入洞口。' }
      ],
      impacts: [
        { item: '建设成本优化', effect: '进城走地下、出城及时爬坡转高架/地面，可大幅压低长距离放射线总造价' },
        { item: '站距与坡度约束', effect: '极短站距内强行在地下与高架间来回切换既不经济也容易超坡' }
      ],
      planning: [
        { tag: 'advice', text: '不要每隔一两站就地下—高架反复切换，把高程转换集中在城乡接合部的大站距区间最省钱顺滑。' }
      ],
      faq: [
        { q: '为什么两座车站离得很近，一个地下一个高架就提示无法连接？', a: '高差除以水平距离超过了轨道允许最大纵坡。拉开两站间距或将其中一站改为同层即可解决。' }
      ],
      params: [],
      mechanics: ['3D 与物理区间共用连续高程数组 M.segHeight，确保列车与镜头平滑上下坡。'],
      example: null,
      reality: [],
      related: ['alignment-elevation', 'bridges-waterways', 'protected-areas'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js (M.segHeight)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-LB-06',
      slug: 'protected-areas',
      title: '保护区、山地与建设限制',
      category: 'line-build',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['线路建设', '保护区', '山地', '文物'],
      aliases: ['文物保护区', '山体', '机场限高', '拆迁贵', '画不了'],
      diagramId: null,
      firstTip: {
        headline: '历史保护区、山地、公园与机场净空区会限制地面/高架建设或触发额外绕行与隧道造价',
        useWhen: '在老城区、山地城市或机场周边绘线时发现提示受限或造价异常高时',
        cost: '强行穿越保护区或山体需要走深埋隧道并承担更高工程费',
        entry: '绘线预览提示（自动标注保护区、山地与机场限高命中情况）'
      },
      lead: '不同城市地图带有真实的地理与规划约束：历史文物区禁止架高架破坏天际线，机场周边限制建筑高度，山体需要穿山隧道，湿地与保护区禁止随意落站。',
      howTo: [
        { tag: 'rule', text: '绘线预览会自动检测山地（hillHit）、保护区（protHit / protNames）、机场净空（airHit）与未开放区域（locked），并在光标旁直接提示原因。' },
        { tag: 'rule', text: '遇到老城文物区或机场净空区无法修高架时，切换为「地下」即可合规穿越。' }
      ],
      impacts: [
        { item: '老城保护区', effect: '高架与地面受限或拆迁极高，通常须沿主干道下方走地下隧道' },
        { item: '山体穿越', effect: '穿山段自动按山岭隧道计价，绕行山谷往往比直线穿山更省钱' }
      ],
      planning: [
        { tag: 'advice', text: '在老城保护区密集的欧洲历史名城（巴黎、伦敦、柏林）与山城（重庆、香港）中，优先沿既有主干道走廊布线可显著降低拆迁与保护区附加费。' }
      ],
      faq: [
        { q: '为什么同样修地下，沿主干道走比斜穿街区便宜？', a: '沿主干道敷设避开了大量私有建筑下方穿越与文物区额外补偿（offStreetHeritageM）。' }
      ],
      params: [],
      mechanics: ['几何检测函数 M.geom 同步返回 protHit、hillHit、airHit、offStreetHeritageM 等约束标记直接参与报价与合法性判断。'],
      example: null,
      reality: [],
      related: ['alignment-elevation', 'bridges-waterways', 'region-unlock-growth'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js (geom L425-432)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-LB-07',
      slug: 'line-edit-demolish',
      title: '线路延长、改线与拆除',
      category: 'line-build',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['线路建设', '延伸', '改线', '拆除'],
      aliases: ['拆线', '延伸线路', '拆分线路', '改弯'],
      diagramId: null,
      firstTip: {
        headline: '既有线路支持从两端延伸、局部改弯、拆分独立线路或拆除废线，均先在草案中预览费用',
        useWhen: '新区开放需要延线、前期急弯需要拉直，或要把 Y 字支线拆成独立新线时',
        cost: '改线与拆除会产生工程或拆除费，且拆除前需注意关联交路与车队归属',
        entry: '选中既有线路 → 延伸 / 改线 / 拆分 / 拆除（经顶部草案确认）'
      },
      lead: '城市线网不是一锤子买卖：随着客流演化与新区开放，你可以不断对既有线路做延伸、中间加站、局部截弯取直，或把拥堵的共线支线拆分成独立线路。',
      howTo: [
        { tag: 'rule', text: '点击已有线路的终点站即可直接向新区延伸；拖动既有区间控制点可做局部改弯提速。' },
        { tag: 'rule', text: '线路拆分时，新拆出的线路会自动继承原线路的商务座节数、倍率等核心运营配置。' }
      ],
      impacts: [
        { item: '中间加站', effect: '增加覆盖但会拉长过境列车停站时间，慎在郊区快线中段盲目加站' },
        { item: '拆线与残值', effect: '不再需要的车队可在列车管理中出售回收残值，或跨线调配给其他线路' }
      ],
      planning: [
        { tag: 'advice', text: '前期修短线吃核心客流，后期顺着新区开放逐段延伸，是比开局举债修 40 公里空线稳健得多的扩张节奏。' }
      ],
      faq: [
        { q: '为什么改弯之后运营页面提示还要增配 1 列车？', a: '若改线拉长了总里程或反而增加了局部限速导致周转时间变长，维持同等发车间隔就需要多配车；反之截弯取直缩短周转还能省车。' }
      ],
      params: [],
      mechanics: ['所有线路拓扑修改均在 g.draft.net 草案中验证，确认后一次性重编译区段并重算客流。'],
      example: null,
      reality: [],
      related: ['shortcuts-and-drafts', 'shared-track', 'alignment-elevation'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js, js/v34-opsapp.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-OP-02',
      slug: 'speed-and-travel-time',
      title: '线路速度与实际旅行速度',
      category: 'operations',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['运营组织', '旅行速度', '站距', '加减速'],
      aliases: ['跑不快', '旅行速度', '停站时间', '站距'],
      diagramId: null,
      firstTip: {
        headline: '列车实际旅行速度由站距、加减速度（0.9 m/s²）、停站时间与弯道共同决定，远低于最高设计速度',
        useWhen: '买了 120 km/h 快车却发现旅行速度只有 35 km/h 时',
        cost: '密站普线强行买高速车型既花冤枉钱，又因为没跑起来就刹车而几乎不提速',
        entry: '地铁芯 → 线路管理 → 线路详情（查看旅行速度与单程耗时）'
      },
      lead: '最高设计速度（如 80 / 120 / 160 km/h）只是列车在笔直长区间里的极速上限；真正决定乘客多快到站的是包含所有停站与加减速在内的「实际旅行速度」。',
      howTo: [
        { tag: 'rule', text: '列车按基准加减速度 accel = 0.9 m/s² 从零加速到最高速度再减速进站：从 0 加速到 80 km/h（22.2 m/s）需约 25 秒、跑出约 275 米；加速到 120 km/h（33.3 m/s）仅加速+制动就需约 1.23 公里。' },
        { tag: 'rule', text: '再加上每站基准 30 秒停站时间（一岛两侧 21 秒），1 公里站距的普速地铁旅行速度天然在 30～35 km/h 左右。' }
      ],
      impacts: [
        { item: '拉大站距 / 开大站快车', effect: '减少加减速与停站次数，是把旅行速度拉上 55～80 km/h 的最有效手段' },
        { item: '消除急弯', effect: '避免列车在区间中段被迫减速再加速' }
      ],
      planning: [
        { tag: 'advice', text: '站距 < 1.2 km 的市中心线选 80 km/h 车型即可；2.5 km 以上郊区干线再配 100–120 km/h；4 km 以上机场/市域快线才真正发挥 140–160 km/h 优势。' }
      ],
      faq: [
        { q: '怎样在不大拆大建的前提下把现有长线路的旅行速度提起来？', a: '三条路：① 对跳站条件好的长线加开「大站快车」并补设越行线；② 把关键急弯拉直；③ 在客流最大且停站耗时的几座枢纽改建一岛两侧（停站 30s→21s）。' }
      ],
      params: [
        { name: '基准加减速度 accel', value: '0.9', unit: 'm/s²', scope: '站间运动学计算', cond: 'v34-config.js (L103)' },
        { name: '基准停站时间 dwell', value: '30（一岛两侧 21）', unit: '秒/站', scope: '每个停靠站', cond: 'v34-config.js (L103, L121)' }
      ],
      mechanics: ['区间纯运行时间按梯形/三角形速度剖面（加速→巡航→弯道限速→制动）分段积分得出。'],
      example: {
        note: '以 accel = 0.9 m/s²、每站停 30 秒估算不同站距下的理论极限旅行速度：',
        rows: [
          ['1.0 km 站距（80 km/h 车）', '运行 ~70s + 停站 30s = 100s', '旅行速度 ~36 km/h', '换 120 km/h 车也只快几秒'],
          ['4.0 km 站距（120 km/h 车）', '运行 ~157s + 停站 30s = 187s', '旅行速度 ~77 km/h', '高速车型优势彻底释放']
        ],
        conclusion: '站距决定速度天花板，车型速度必须与站距配套才能物尽其用。'
      },
      reality: [],
      related: ['alignment-elevation', 'train-types-gauge', 'express-service', 'platform-types'],
      editorial: { status: '已核验', basis: 'js/v34-config.js (L102-104), js/v34-metro.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-FL-04',
      slug: 'model-unlocks',
      title: '车型解锁与技术进步',
      category: 'fleet',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '自由建造（沙盒）模式直接解锁全部速度档位；经营模式按年代与全网里程双重解锁。',
      tags: ['列车与车队', '速度解锁', '技术进步'],
      aliases: ['100km/h怎么解锁', '120km/h', '160km/h', '里程解锁', '专属车型'],
      diagramId: null,
      firstTip: {
        headline: '100～160 km/h 高速等级需全网建成里程达标后逐步解锁，同时各年代与城市还会开放专属车型',
        useWhen: '想修 120/160 km/h 市域快线却发现速度档位呈灰色锁定时',
        cost: '未达解锁里程前无法直接新建高速线，需先通过 80/100 km/h 骨架累积线网规模',
        entry: '新建线路速度选择栏 / 地铁芯 → 列车管理（查看解锁进度）'
      },
      lead: '为了还原地铁技术由普速到高速市域快线的演进过程，经营模式下 100 / 120 / 140 / 160 km/h 速度等级按全网峰值建成里程分档解锁，各类车型也随历史年代与城市特色逐步开放。',
      howTo: [
        { tag: 'rule', text: '标准大城市地图里程门槛：100 km/h 需 100 km、120 km/h 需 300 km、140 km/h 需 400 km、160 km/h 需 500 km。' },
        { tag: 'rule', text: '紧凑型地图（香港、新加坡、台北）门槛减半：60 / 150 / 200 / 250 km；青湾教程图为 15 / 35 / 48 / 60 km。' },
        { tag: 'rule', text: '一旦全网峰值里程达到门槛（speedPeakKm），该速度档即永久解锁，后续拆线也不会重新上锁。' }
      ],
      impacts: [
        { item: '城市专属车型', effect: '若当前城市在某速度档已配置本地专属历史车型，列表会自动优先展示专属车型并隐藏通用占位车' },
        { item: '信号与超大型站解锁', effect: 'CBTC（1995 年）、GoA4（2010 年）与 XL 超大型站同样随历史年代解锁' }
      ],
      planning: [
        { tag: 'advice', text: '早期先用 80 km/h 普线迅速铺开高收益市区骨架攒里程与现金流，解锁 100/120 km/h 后再启动跨区大站快线。' }
      ],
      faq: [
        { q: '为什么我在香港玩到 150 公里就解锁了 120 km/h，而在上海要 300 公里？', a: '系统为香港、新加坡、台北等土地紧凑的城市设置了专属紧凑门槛（compactKm），避免因地图面积小而永远凑不够 300 公里。' }
      ],
      params: [
        { name: '标准图速度解锁里程 speedKm', value: '100 / 300 / 400 / 500 km', unit: '对应 100/120/140/160 km/h', scope: '经营模式', cond: 'v34-fleet.js (L372)' },
        { name: '紧凑图解锁里程 compactKm', value: '60 / 150 / 200 / 250 km', unit: '香港 / 新加坡 / 台北', scope: '经营模式', cond: 'v34-fleet.js (L373)' },
        { name: '教程图解锁里程 tutorialKm', value: '15 / 35 / 48 / 60 km', unit: '青湾教学图', scope: '教学模式', cond: 'v34-fleet.js (L374)' }
      ],
      mechanics: ['F.speedProgress 统计全网不重复物理轨道总长度，更新历史峰值 g.speedPeakKm 并比对对应地图门槛。'],
      example: null,
      reality: [],
      related: ['train-types-gauge', 'headway-and-signal', 'speed-and-travel-time'],
      editorial: {
        status: '已核验',
        basis: 'js/v34-fleet.js (L372-402)',
        watch: [{ file: 'js/v34-fleet.js', expr: 'const speedKm = { 100: 100, 120: 300, 140: 400, 160: 500 };', note: '速度解锁里程门槛变化时须同步更新本词条' }],
        lastCheck: '2026-12-29 · Starry 2.99.5'
      }
    },

    {
      id: 'WIKI-FL-05',
      slug: 'fleet-management',
      title: '车队管理与购车偏好',
      category: 'fleet',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '仅在启用车队管理的模式/存档中展开。',
      tags: ['列车与车队', '车队调配', '闲置列车'],
      aliases: ['闲置车', '卖车', '跨线调车', '购车偏好', '自动买车'],
      diagramId: null,
      firstTip: {
        headline: '在地铁芯统一查看全网在用与闲置列车，支持跨线调配同制式车辆、设定默认购车偏好或出售旧车',
        useWhen: '想把老线退下来的闲置车调给新线省购车款，或想控制自动配车优先买哪款车型时',
        cost: '不同制式（如柏林大小断面）或超编组列车不能随意混调，闲置旧车长期堆积也会占资金',
        entry: '地铁芯 → 列车管理'
      },
      lead: '车队管理把全网所有列车按车型、编组、所属线路与闲置状态集中展示，方便你在扩张与更新换代时灵活调度资产，避免重复买车浪费预算。',
      howTo: [
        { tag: 'rule', text: '在「地铁芯 → 列车管理」中可将闲置车辆直接调拨给其他制式兼容、站台长度允许的线路。' },
        { tag: 'rule', text: '对已淘汰的老式低速/低载客列车，可批量出售回收残值（记入月度账本 fleetSale）。' }
      ],
      impacts: [
        { item: '跨线复用', effect: '既有线扩编 6→8 节换下来的 6 节车队，可直接转给新开通的次干线零成本投入运营' },
        { item: '制式隔离', effect: '包含多制式的城市（如柏林大/小断面）会严格校验 F.sysOk，不允许跨制式调车' }
      ],
      planning: [
        { tag: 'advice', text: '中后期批量升级老线车型前，先看看有没有刚开通的新线能接盘旧车，通常比直接折价卖出更划算。' }
      ],
      faq: [
        { q: '为什么自动配车有时候不买最新解锁的车型？', a: '先检查两项：① 该线路已设定了固定配属车型或制式限制；② 车库里还有同制式闲置车会被优先调配上线。' }
      ],
      params: [],
      mechanics: ['F.sysOk 校验车型制式与线路制式一致性；出售列车按车龄折旧计算残值并入一般资金池。'],
      example: null,
      reality: [],
      related: ['train-models-consist', 'model-unlocks', 'frequency-capacity-trains'],
      editorial: { status: '已核验', basis: 'js/v34-fleet.js (L395-405), js/v34-pages.js (fleetSale)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-OP-06',
      slug: 'smart-service-helper',
      title: '智能交路助手与全网体检',
      category: 'operations',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['运营组织', '智能助手', '大小交路'],
      aliases: ['交路助手', '体检', '自动推荐', '跳过推荐'],
      diagramId: null,
      firstTip: {
        headline: '自动扫描各线路断面客流分布，在不均衡线路上推荐大小交路或快慢车配比方案',
        useWhen: '线网变大后不想一条条人工翻断面图找该在哪里设小交路时',
        cost: '助手只根据当前客流推荐，不替你预判未来延伸规划，采用前仍需人工确认是否合适',
        entry: '地铁芯 → 线路管理 → 智能交路助手 / 过载提醒'
      },
      lead: '智能交路助手与过载提醒系统持续监测工作日高峰各线路断面客流分布，当发现明显「中段爆满、两端空旷」或「持续超载」时给出可一键预览的运营优化建议。',
      howTo: [
        { tag: 'rule', text: '在地铁芯打开对应线路的交路页，可查看系统基于当前客流算出的大小交路起终点与配车建议。' },
        { tag: 'rule', text: '过载提醒（OpsAlerts）在早高峰连续 2 个月达到 ≥110% 预警或 ≥140% 严重时弹出小卡片；点「×」后静默 12 个月，处理后静默 6 个月，不反复骚扰。' }
      ],
      impacts: [
        { item: '减少重复微操', effect: '自动筛出最值得设小交路的区间端点，节省大量人工核对时间' },
        { item: '尊重玩家主权', effect: '所有建议均需玩家点击确认才执行，不会擅自改动自定义交路' }
      ],
      planning: [
        { tag: 'advice', text: '如果某条线正在准备向郊区延伸，可以先跳过助手的小交路推荐，等延伸段通车、客流重新稳定后再统一优化交路。' }
      ],
      faq: [
        { q: '为什么有些很挤的线路没有触发小交路推荐？', a: '因为那条线可能是「全线从头挤到尾」（两端满载率也很高），开小交路反而会把两端乘客晾在站台，此时应直接加车、扩编或修平行分流线。' }
      ],
      params: [
        { name: '过载提醒静默期', value: '关闭静默 12 月 / 修复静默 6 月', unit: '月', scope: 'OpsAlerts', cond: 'v34-opsapp.js (L14)' }
      ],
      mechanics: ['OpsAlerts.scan 每月扫描早高峰断面满载率，按严重程度排序并过滤掉尚在静默期内的线路。'],
      example: null,
      reality: [],
      related: ['short-turn', 'crowding-and-delay', 'multi-service-capacity'],
      editorial: { status: '已核验', basis: 'js/v34-opsapp.js (L13-24)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-OP-09',
      slug: 'multi-service-capacity',
      title: '多交路运力分配（普车 / 区间 / 快车共轨）',
      category: 'operations',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['运营组织', '多交路', '共轨容量', '快慢车'],
      aliases: ['多交路', '大小交路配比', '快慢车配比', '小站没车'],
      diagramId: null,
      firstTip: {
        headline: '同一线路的所有交路共享同一股物理轨道的信号发车上限，需在核心加密、快车直达与小站服务间分配班次',
        useWhen: '同时开行全程普通车 + 中心小交路 + 大站快车，发现某一段候车变久或挤爆时',
        cost: '增加快车或小交路班次，在总轨道接近上限时会直接挤压全程普通车的发车名额',
        entry: '地铁芯 → 线路管理 → 交路管理'
      },
      lead: '一条线路可以同时运行多个交路（例如全程普通车 + 中心段小交路 + 大站快车）。它们共享同一条双线轨道的物理发车天花板，构成了高阶运营中最核心的班次分配博弈。',
      howTo: [
        { tag: 'rule', text: '任何物理区段上，所有途经该区段的交路每小时发车数之和 ≤ 该段信号上限 fMax（传统 30 / CBTC 34 / GoA4 38 列/时）。' },
        { tag: 'rule', text: '某座车站的实际有效发车频率 = 所有「在本站停靠」的交路频率之和；快车不停站通过不计入小站候车服务。' }
      ],
      impacts: [
        { item: '大小交路套跑', effect: '例如核心段 15 列大交路 + 15 列小交路 = 30 列/时（2 分钟间隔），远郊段 15 列/时（4 分钟间隔）' },
        { item: '快慢车混跑', effect: '例如 20 列普通车 + 10 列大站快车 = 30 列/时；大站享受 30 列/时，小站仅享受 20 列/时' }
      ],
      planning: [
        { tag: 'advice', text: '开行快慢车后若小站排长队，先检查普通车班次是否被快车挤得太少；通常保持普通车占总班次的 60%～75% 较容易兼顾沿途小站与远郊快车。' }
      ],
      faq: [
        { q: '为什么我在核心段把小交路加到 20 列/时，郊区末端反而爆红了？', a: '传统闭塞上限 30 列/时，小交路占掉 20 列后，能开到郊区末端的大交路最多只剩 10 列/时（6 分钟一班），导致郊区运力被腰斩。' }
      ],
      params: [
        { name: '共轨班次约束', value: '∑ f_i ≤ fMax（30 / 34 / 38）', unit: '列/时·单向', scope: '任意物理区段', cond: '含本线全部交路与共线他线' }
      ],
      mechanics: ['编排多交路时，各交路按停站表分别累积到所覆盖区段的运力池与所停靠车站的服务频率池。'],
      example: null,
      reality: [],
      related: ['short-turn', 'express-service', 'headway-and-signal', 'shared-track'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js (M.svcStops, M.patternRoute), js/v34-config.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-OP-10',
      slug: 'line-surcharge',
      title: '线路附加票价（快线加价）',
      category: 'operations',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['运营组织', '票价', '机场快线', '附加费'],
      aliases: ['附加费', '机场线加价', '快线票价', 'fareAdd'],
      diagramId: null,
      firstTip: {
        headline: '可为单条机场线或市域快线单独加收附加票价，不抬高全网普线票价，并能与商务座叠加',
        useWhen: '运营造价昂贵的机场快线或长距离高舒适度快线，想定向回收成本时',
        cost: '过高的附加费会提高该线广义出行时间，促使对价格敏感的普通通勤客改乘慢线或地面交通',
        entry: '地铁芯 → 线路管理 → 线路详情 → 线路附加票价'
      },
      lead: '线路附加票价（fareAdd）允许你针对单条特殊线路（例如机场快线、跨海快线）在全网基础票价之外额外收取一笔固定加价，精准向高支付意愿旅客收费。',
      howTo: [
        { tag: 'rule', text: '进入「地铁芯 → 线路管理 → 线路详情」，调整「线路附加票价」滑杆或数值，设置即时生效。' },
        { tag: 'rule', text: '若该线同时开启了「商务座」，商务座结算基准票价会将全网里程票价与本线附加票价相加后再乘以商务座倍率。' }
      ],
      impacts: [
        { item: '定向增收', effect: '往返机场/火车站旅客对地铁有极高固有偏好（hubAsc = 18 分钟），对适度附加票价容忍度远高于普通通勤客' },
        { item: '价格弹性约束', effect: '附加费过高会推高该线票价折算分钟，把普通乘客挤回平行普线或地面道路' }
      ],
      planning: [
        { tag: 'advice', text: '机场专线与跨城高速快线最适合温和加收附加票价；纯市区普通通勤干线一般保持 0 附加费以维护全网分担率。' }
      ],
      faq: [
        { q: '换乘进入带附加费的快线也会被收附加费吗？', a: '会的，只要乘客的行程经过了设有附加票价的线路，就会在票款与路径广义时间中计入该附加费。' }
      ],
      params: [],
      mechanics: ['乘客路径总票价 = 基础票价（一票/里程） + 途经线路附加票价 fareAdd；再计入平均票价与商务座基准。'],
      example: null,
      reality: [
        { place: '香港机场快线、北京首都机场线、上海磁浮线', text: '全球机场专线普遍采用独立高于普通地铁的票价体系，以高单价支撑高标准专线服务。' }
      ],
      related: ['fare-policy', 'business-class', 'mode-choice'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js (fareAdd), js/v34-sim.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-ST-08',
      slug: 'station-congestion-diagnosis',
      title: '车站拥堵与改造诊断',
      category: 'station-design',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式可在车站设计器精修全部环节；简洁规划重点排查站厅规模、安检与线路运力。',
      tags: ['车站设计', '拥堵诊断', '改造指南'],
      aliases: ['车站爆红', '站台挤爆', '站厅过载', '怎么改站'],
      diagramId: null,
      firstTip: {
        headline: '遇到车站爆红先分清四类瓶颈：进站站厅、垂直扶梯、换乘通道、还是站台/列车运力',
        useWhen: '车站详情或过载提醒显示高负荷，不知道该扩站厅、加扶梯、改换乘还是加车时',
        cost: '找错瓶颈盲目扩建（例如车厢满了却去扩站厅）会白花钱且无法缓解排队',
        entry: '点击拥堵车站 → 查看站厅 / 站台 / 换乘三项独立负荷率'
      },
      lead: '一座车站内部存在四道彼此独立的关卡：进站（出入口/安检/闸机/站厅）、跨层（楼梯/扶梯）、换乘（站厅/直连/同台）与候车上车（站台容量与列车运力）。对症下药比盲目拉满省钱得多。',
      howTo: [
        { tag: 'rule', text: '第一步看「站厅负荷」：若站厅 > 85% 而车厢不挤，优先升级站厅规模（S→M→L→XL）、调低安检严格度或增加闸机/出入口。' },
        { tag: 'rule', text: '第二步看「换乘负荷」：若换乘通道爆红，按夹角与客流选择升级双节点直连或同台换乘。' },
        { tag: 'rule', text: '第三步看「站台与列车」：若站台爆红，可装全高屏蔽门（+5%）、加长站台扩编或升级一岛两侧（+50%）；若列车区段爆红，则须加车、开小交路或升信号。' }
      ],
      impacts: [
        { item: '精准投资', effect: '逐项定位最短木板，避免在非瓶颈设施上浪费数亿改造成本' }
      ],
      planning: [
        { tag: 'advice', text: '在标准模式下打开车站设计器总览页，先看顶部警告条指出的是哪一项超载，再去对应标签页做最小改动。' }
      ],
      faq: [
        { q: '为什么我把站厅升到 XL 了，站台负荷还是 120%？', a: '站厅能力（stationCap）只管进出站与换乘，不管站台上下车能力（platCap = 节数 × 6,200 × 形式 × 宽度 × 屏蔽门）。站台红必须加长、加宽、装屏蔽门或改一岛两侧。' }
      ],
      params: [],
      mechanics: ['站厅、站台、换乘通道与列车四套负荷率分别代入 Model.queueMin 计算延误并汇总进车站总体验。'],
      example: null,
      reality: [],
      related: ['entry-facilities', 'platform-types', 'transfer-modes', 'crowding-and-delay'],
      editorial: { status: '已核验', basis: 'js/station-flow.js, js/v34-config.js (L116-124)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-GS-03',
      slug: 'saves-and-compatibility',
      title: '存档、导入导出与版本兼容',
      category: 'getting-started',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['游戏入门', '存档', '导出备份'],
      aliases: ['保存', '读档', '存档丢了', '导出文件', '清缓存'],
      diagramId: null,
      firstTip: {
        headline: '游戏自动保存在浏览器本地存储中，重要长档建议定期导出 JSON 存档文件到本地硬盘防清理',
        useWhen: '准备清理浏览器缓存、换电脑游玩或大改全网前留一份保险备份时',
        cost: '浏览器清理站点数据会一并删除本地存档，未导出文件将无法找回',
        entry: '主菜单 / 游戏内设置 → 存档管理 → 导出 / 导入存档'
      },
      lead: '《城市与地铁》作为纯前端离线网页游戏，默认将自动存档与手动槽位保存在浏览器本地存储（IndexedDB / localStorage），同时支持一键导出为独立文件永久备份或分享给好友。',
      howTo: [
        { tag: 'rule', text: '进入存档界面可随时手动保存多个进度槽，或点击「导出」将当前城市完整线网、财务与历史状态保存为本地文件。' },
        { tag: 'rule', text: '在另一台设备或新版本打开游戏时，点击「导入」选择该文件即可无缝继续经营。' },
        { tag: 'warn', text: '无痕/隐私浏览模式关闭窗口后会自动清空本地存储，请勿在无痕模式下长期游玩而不导出文件。' }
      ],
      impacts: [
        { item: '跨版本平滑兼容', effect: '旧版存档读入新版时，缺失的新字段（如安检政策、统一建设标准）会自动按当前城市默认值补齐' }
      ],
      planning: [
        { tag: 'advice', text: '在准备给大型换乘枢纽做伤筋动骨的改造前，顺手存一个独立槽位或导出备份，改坏了随时回档。' }
      ],
      faq: [
        { q: '为什么换了个浏览器打开网址，之前的存档全不见了？', a: '本地存档按浏览器与域名隔离存储（Chrome 与 Edge 不互通，本地文件与在线网页也不互通）。在原浏览器导出存档文件，再到新浏览器导入即可迁移。' }
      ],
      params: [],
      mechanics: ['读档初始化流程会自动调用 StationPolicy.init 等迁移钩子为旧档补全默认配置。'],
      example: null,
      reality: [],
      related: ['game-modes', 'shortcuts-and-drafts'],
      editorial: { status: '已核验', basis: 'js/station-policy.js (P.init), js/v34-main.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    // ==================== 第三优先级：城市与剧本指南（首批 6 座特色城市，含防剧透历史事件） ====================
    {
      id: 'WIKI-CG-01',
      slug: 'city-berlin',
      title: '柏林剧本指南',
      category: 'city-guides',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式均可游玩，含专属双制式（大小断面）与历史分裂机制。',
      tags: ['城市与剧本指南', '柏林', '双制式', '历史剧本'],
      aliases: ['柏林墙', '幽灵车站', '大小断面', '德国', 'U-Bahn'],
      diagramId: null,
      firstTip: {
        headline: '柏林拥有横跨百年的历史进程、大小断面双轨制式与东西柏林分裂再贯通的独特玩法',
        useWhen: '准备开局柏林地图，想提前了解大小断面制式区别与规划注意事项时',
        cost: '大小断面车辆不可混跑；历史分裂期间跨界区间会被截断，须预留独立折返与环绕能力',
        entry: '选地图 → 柏林'
      },
      lead: '柏林是游戏中历史跨度最长、机制最独特的剧本之一。你将从 20 世纪初起步，同时经营小断面（Kleinprofil）与大断面（Großprofil）两套独立地铁制式，并亲历城市分裂与重逢。',
      howTo: [
        { tag: 'rule', text: '柏林内置两套互不兼容的车辆制式（小断面与大断面），新建线路与跨线调车时需注意制式匹配（F.sysOk）。' },
        { tag: 'rule', text: '前期资金与技术年代受限，先以浅埋/高架骨干串联核心商业与工业区，再随年代推进逐步升级大断面高运力干线。' }
      ],
      impacts: [
        { item: '双制式车队', effect: '小断面造价更轻、适合早期线网；大断面单列载客量更高、适合主干线' },
        { item: '东西城格局', effect: '城市重心随历史时期发生显著迁移，单一中心布局在中期会面临严峻考验' }
      ],
      planning: [
        { tag: 'advice', text: '规划前期干线时，为西柏林与东柏林各自留出相对独立的南北与东西向换乘骨架，能大幅降低历史剧变期的运营震荡。' }
      ],
      faq: [],
      params: [],
      mechanics: ['柏林地图启用专属车型过滤（m.maps.includes("be")）与城市背景铁路（S-Bahn）系统。'],
      example: null,
      spoilers: [
        { title: '1961–1989 柏林墙与幽灵车站（防剧透折叠）', text: '进入冷战分裂阶段后，穿越东西柏林边界的线路会被强制分割：部分经过东柏林地下的西柏林线路变为不停站通过的「幽灵车站」，城市客流格局一分为二；直到 1989/1990 年柏林墙倒塌后，中断区段与幽灵车站才重新贯通恢复运营。' }
      ],
      reality: [
        { place: '柏林地铁 U-Bahn（U1–U4 小断面 / U5–U9 大断面）与 S-Bahn', text: '现实中柏林地铁因早期私营与市政标准不一留下了百年双断面传统，冷战时期 U6、U8 两线穿行东柏林地下不停站成为世界轨道史上独一无二的「幽灵车站」奇观。' }
      ],
      related: ['fleet-management', 'background-rail', 'region-unlock-growth'],
      editorial: { status: '已核验', basis: 'js/v34-fleet.js (L398), js/v34-opsapp.js (L476)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CG-02',
      slug: 'city-guangfo',
      title: '广州—佛山剧本指南',
      category: 'city-guides',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '中国大陆地图默认开启全网安检（可在地铁芯随时调整或关闭）。',
      tags: ['城市与剧本指南', '广州', '佛山', '双城'],
      aliases: ['广佛', '广州', '佛山', '珠江', '3号线', '18号线'],
      diagramId: null,
      firstTip: {
        headline: '广佛地图融合老城高密组团、珠江跨河走廊、南北长距离放射线与佛山双城联动',
        useWhen: '开局广州—佛山，规划跨珠江主干与广佛跨城连接时',
        cost: '天河/珠江新城与老西关之间极易出现超高断面客流，早期若用小站台或 Y 字共线后期极易爆红',
        entry: '选地图 → 广州—佛山'
      },
      lead: '广佛剧本还原了中国最具代表性的同城化超大都市圈：老城越秀/荔湾人口极密，天河/珠江新城崛起为超级就业核心，南沙/番禺/花都与西侧佛山则催生出大量长距离跨区与跨城通勤。',
      howTo: [
        { tag: 'rule', text: '开局处于中国大陆默认安检开启状态；若老城大站进站排长队，可在「地铁芯 → 安检管理」下调严格度或关闭。' },
        { tag: 'rule', text: '随着年份推进，西侧佛山区域与外围新城逐步开放，可通过广佛跨城干线直接打通双城通勤。' }
      ],
      impacts: [
        { item: '超强南北潮汐', effect: '番禺/白云往返天河 CBD 的南北向走廊客流极高，早晚高峰极易冲破 120% 满载' },
        { item: '郊区快线舞台', effect: '番禺—南沙、白云—从化等超长走廊非常适合 120–160 km/h 市域快线与越行线' }
      ],
      planning: [
        { tag: 'advice', text: '核心十字换乘站（如老城—天河交汇枢纽）建议尽早按 6～8 节编组与大型站厅预留，避免像现实早期的体育西路一样长期限流。' }
      ],
      faq: [],
      params: [],
      mechanics: ['地图包含珠江多条支流跨水走廊与广佛分阶段区域开放机制。'],
      example: null,
      spoilers: [
        { title: '广佛双城开放与重点发展节点（防剧透折叠）', text: '游戏随年代推进依次激活天河东扩、番禺/白云新城、广佛跨城接口与南沙/机场枢纽任务，及时顺着放射线预留延伸口可大幅降低改线成本。' }
      ],
      reality: [
        { place: '广州地铁 1/2 号线公园前、3 号线、广佛线、14/18/21 号线', text: '广州在国内率先大规模实践了西班牙式站台（公园前）、全国首条跨城地铁（广佛线）与 160 km/h 全地下市域快线（18 号线）。' }
      ],
      related: ['platform-types', 'passing-track', 'security-check', 'region-unlock-growth'],
      editorial: { status: '已核验', basis: 'js/station-policy.js (mainland), 广佛地图配置', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CG-03',
      slug: 'city-shanghai',
      title: '上海剧本指南',
      category: 'city-guides',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '中国大陆地图默认开启全网安检（可在地铁芯随时调整或关闭）。',
      tags: ['城市与剧本指南', '上海', '浦东开发', '跨黄浦江'],
      aliases: ['上海', '浦东', '陆家嘴', '虹桥', '黄浦江'],
      diagramId: null,
      firstTip: {
        headline: '上海开局重心在浦西，随后浦东陆家嘴与两大国际机场爆发式成长，跨黄浦江走廊是全网命脉',
        useWhen: '开局上海规划东西向跨江干线与环线骨架时',
        cost: '过江通道若只修一两条，浦东崛起后会瞬间被东西潮汐客流挤爆',
        entry: '选地图 → 上海'
      },
      lead: '上海剧本拥有极高的人口总量与广阔平原地貌，核心挑战在于把握「浦西老城 → 浦东开发 → 虹桥/浦东双枢纽与五大新城」的剧烈重心扩张。',
      howTo: [
        { tag: 'rule', text: '前期依托浦西密集老城修出南北与东西首两条干线快速起量，同时盯紧浦东开放节点提前布置跨黄浦江通道。' },
        { tag: 'rule', text: '中后期线网突破 10 条后，适合修建中环/内环联络线为人民广场、陆家嘴等核心换乘点分流。' }
      ],
      impacts: [
        { item: '东西超强走廊', effect: '虹桥枢纽—人民广场—陆家嘴—张江—浦东机场构成全图含金量最高的东西动脉' },
        { item: '快慢车与小交路刚需', effect: '通往临港/松江/嘉定等远郊的超长线路极适合大小交路套跑或 120+ km/h 大站快车' }
      ],
      planning: [
        { tag: 'advice', text: '跨黄浦江至少规划 4～5 条独立过江走廊分散承载东西向客流，并在核心换乘站预留 8 节编组与双节点直连/同台条件。' }
      ],
      faq: [],
      params: [],
      mechanics: ['高人口基数 + 浦东分期爆发式就业增长，使跨江走廊成为天然高收益干线。'],
      example: null,
      spoilers: [
        { title: '浦东开发与双机场发展阶段（防剧透折叠）', text: '随着 1990 年代浦东开放与 2000 年代世博/虹桥综合枢纽/浦东机场扩容，浦东就业密度迅速追平甚至反超浦西局部，越早铺好过江通道越能吃满第一波红利。' }
      ],
      reality: [
        { place: '上海地铁 1/2/4/16 号线、东方体育中心双岛同台', text: '上海依靠“多条过江干线 + 4 号线环线 + 2 号线大小交路 + 16 号线越行快车”支撑起全球最大规模城市地铁网之一。' }
      ],
      related: ['bridges-waterways', 'short-turn', 'loop-and-shuttle', 'cross-platform-transfer'],
      editorial: { status: '已核验', basis: 'js/station-policy.js (mainland), 上海地图配置', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CG-04',
      slug: 'city-hongkong',
      title: '香港剧本指南',
      category: 'city-guides',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '香港默认关闭安检；享有紧凑地图速度解锁门槛（compactKm）。',
      tags: ['城市与剧本指南', '香港', '维港跨海', '新市镇'],
      aliases: ['香港', '港铁', 'MTR', '维港', '青马', '东铁线'],
      diagramId: null,
      firstTip: {
        headline: '超高密度港岛/九龙配合维多利亚港跨海瓶颈与新界新市镇，是展示同台换乘与 TOD 的绝佳舞台',
        useWhen: '开局香港规划过海线路、新市镇延伸与港铁式商业开发时',
        cost: '山地与海湾导致选线走廊极窄，跨维港单条过海线极易爆满',
        entry: '选地图 → 香港'
      },
      lead: '香港地图紧凑却拥有惊人的走廊客流密度：九龙与港岛北岸隔维多利亚港相望，外围沙田、屯门、将军澳等新市镇依赖少量穿山/跨海通道进城。',
      howTo: [
        { tag: 'rule', text: '香港采用紧凑图速度门槛（60/150/200/250 km 解锁 100–160 km/h），且默认关闭安检，车站进站效率极高。' },
        { tag: 'rule', text: '充分利用极高单站客流在核心枢纽开发高等级 TOD 商业，并用「相邻两站顺逆互补双岛同台」化解九龙核心换乘压力。' }
      ],
      impacts: [
        { item: '维港过海瓶颈', effect: '单一过海隧道很快会顶到 100%+ 满载，中后期通常需要修建 2～3 条独立过海通道分流' },
        { item: '机场快线与商务座', effect: '通往大屿山/机场的长距离高速快线非常适合叠加线路附加票价与商务座' }
      ],
      planning: [
        { tag: 'advice', text: '过海干线开局就按 8 节大编组规划，并在尖沙咀/中环/旺角走廊提前做好同台换乘或双节点直连。' }
      ],
      faq: [],
      params: [
        { name: '香港速度解锁里程 compactKm', value: '60 / 150 / 200 / 250 km', unit: '紧凑图专属', scope: '100/120/140/160 km/h', cond: 'v34-fleet.js (L373, L391)' }
      ],
      mechanics: ['高密度廊道 + 低安检损耗 + 紧凑里程解锁使香港成为全图客运强度最高的剧本之一。'],
      example: null,
      spoilers: [
        { title: '新市镇扩张与赤鱲角机场节点（防剧透折叠）', text: '新界多个高密度新市镇与 1990 年代末赤鱲角新机场将陆续激活巨量跨区长途客流，提前向西九龙—青衣走廊留出快线通道收益极高。' }
      ],
      reality: [
        { place: '港铁旺角/太子互补同台、东铁线头等车厢、港铁 TOD 物业', text: '港铁通过高密度同台换乘、铁路+物业模式与机场快线独立定价，成为全球公认的轨道交通运营标杆。' }
      ],
      related: ['cross-platform-transfer', 'tod-and-property', 'line-surcharge', 'model-unlocks'],
      editorial: { status: '已核验', basis: 'js/v34-fleet.js (L373, L391), js/station-policy.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CG-05',
      slug: 'city-mz',
      title: '澳门—珠海剧本指南',
      category: 'city-guides',
      sinceVersion: '2.4.1',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '专属双辖区机制：安检默认「仅珠海」开启、口岸联通独立管理。',
      tags: ['城市与剧本指南', '澳门', '珠海', '跨境口岸'],
      aliases: ['澳珠', '澳门', '珠海', '拱北', '横琴', '口岸'],
      diagramId: null,
      firstTip: {
        headline: '横跨澳门与珠海两个独立司法辖区，拥有专属口岸管理与「仅珠海安检」差异化规则',
        useWhen: '开局澳门—珠海，规划拱北/横琴等口岸换乘与两地轨道衔接时',
        cost: '跨境客流高度集中在少数开放口岸，口岸站厅一旦过小极易排起长龙',
        entry: '选地图 → 澳门—珠海 / 地铁芯 → 口岸管理'
      },
      lead: '澳门—珠海剧本将高密度的澳门半岛/氹仔与广阔的珠海香洲/横琴放在同一张地图中，通过「口岸管理」与「双辖区安检」还原独特的跨境通勤生态。',
      howTo: [
        { tag: 'rule', text: '安检管理中，澳珠地图独有「仅珠海」范围选项（默认选中）：仅珠海侧车站执行安检并计安检费，澳门侧免安检。' },
        { tag: 'rule', text: '在「地铁芯 → 口岸管理」查看已开放口岸与跨境联通状态，将两地轨道在口岸枢纽高效衔接。' }
      ],
      impacts: [
        { item: '口岸超强集聚', effect: '大量珠海居住、澳门就业的跨境通勤客集中在口岸节点，口岸站厅规模与发车密度至关重要' },
        { item: '双侧成本差异', effect: '两地按辖区分别套用运营成本系数（CM.Juris.opsK）' }
      ],
      planning: [
        { tag: 'advice', text: '优先把拱北/青茂与横琴口岸做成高规格枢纽，珠海侧主干线负责集散居民，澳门侧用高密度短站距串联半岛与路氹。' }
      ],
      faq: [],
      params: [
        { name: '澳珠默认安检范围', value: 'scope = 2（仅珠海）', unit: '地图专属档位', scope: '仅对珠海侧车站生效', cond: 'station-policy.js (L5, L22)' }
      ],
      mechanics: ['station-policy.js 通过 C.stJ[i] === CM.Juris.index("zh") 精确区分珠海与澳门车站的安检与成本规则。'],
      example: null,
      spoilers: [],
      reality: [
        { place: '澳门轻轨氹仔线/横琴线、广珠城际珠海站', text: '现实中大量跨境通勤者经拱北口岸与横琴口岸往返两地，横琴线已实现澳门轻轨直接延伸接驳横琴口岸。' }
      ],
      related: ['security-check', 'entry-facilities', 'background-rail'],
      editorial: { status: '已核验', basis: 'js/station-policy.js (L5, L22), js/v34-opsapp.js (L478, L1437)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CG-06',
      slug: 'city-seoul',
      title: '首尔剧本指南',
      category: 'city-guides',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '首尔默认关闭安检，拥有庞大首都圈客流与发达的背景国铁网络。',
      tags: ['城市与剧本指南', '首尔', '汉江', '首都圈'],
      aliases: ['首尔', '汉江', '江南', '仁川', '韩国'],
      diagramId: null,
      firstTip: {
        headline: '首尔拥有江南/江北双核格局、宽阔汉江与高密度卫星城，极易跑出超高客流与高地铁分担率',
        useWhen: '开局首尔，面临跨汉江爆满与多中心环线规划时',
        cost: '汉江跨水段较宽且江北老城与江南 CBD 间通勤极旺，小编组很快就会全线爆红',
        entry: '选地图 → 首尔'
      },
      lead: '首尔首都圈人口密度极高、跨汉江与卫星城通勤需求极其旺盛，配合默认关闭安检与高道路拥堵压力，是全游戏最容易体验“千万级超级地铁网”的剧本之一。',
      howTo: [
        { tag: 'rule', text: '善用既有背景国铁（广域电铁）承接外围卫星城客流，地铁网优先打通江北中心与江南 CBD 之间的多条跨汉江干线与大环线。' },
        { tag: 'rule', text: '由于客流基数庞大，核心干线尽早按 8 节编组 + CBTC/GoA4 信号与大站厅建设。' }
      ],
      impacts: [
        { item: '双核大环线价值极高', effect: '类似现实 2 号线的大环线能把江北、江南、永登浦、蚕室全部串起，换乘与客流效率极高' },
        { item: '高分担率与高拥堵并存', effect: '即使地铁分担率突破 50%～60%，核心跨江段仍需持续扩容以防满载率飙升' }
      ],
      planning: [
        { tag: 'advice', text: '尽早规划至少 3～4 条独立跨汉江走廊，并在仁川/水原等远郊走廊预留大站快车（如 GTX 思路）条件。' }
      ],
      faq: [],
      params: [],
      mechanics: ['高密度都市圈 + 汉江跨水束流效应 + 默认免安检，使首尔地铁具备极高客运强度。'],
      example: null,
      spoilers: [],
      reality: [
        { place: '首尔地铁 2 号线环线、9 号线急行快车、首都圈广域急行铁路 GTX', text: '首尔通过 9 号线“越行急行 + 普通车”混跑和在建 GTX 深埋快线，专门解决江南与外围新城间的超长高峰通勤。' }
      ],
      related: ['metro-share', 'loop-and-shuttle', 'passing-track', 'background-rail'],
      editorial: { status: '已核验', basis: 'js/station-policy.js, 首尔地图配置', lastCheck: '2026-12-29 · Starry 2.99.5' }
    }
  ];

  for (const e of advEntries) {
    if (!D.entries.some(x => x.slug === e.slug)) D.entries.push(e);
  }
})(typeof window !== 'undefined' ? window : globalThis);
