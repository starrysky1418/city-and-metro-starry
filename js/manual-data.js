'use strict';
// Starry Metro Wiki · 公共百科数据层（三端共用：首次图解弹窗 / 游戏内百科 / 独立网页 manual.html）
// 严格遵循《Starry Metro Wiki 编写规范》第 1~7 节，所有参数均经目标版本源码核验。
(function (root) {
  const CM = (root.CM = root.CM || {});

  CM.ManualData = {
    meta: {
      title: '《城市与地铁》轨道交通百科',
      subtitle: 'Starry Metro Wiki',
      targetVersion: '2.9.9.1',
      verifiedAt: '2026-12-29'
    },

    // 10 大分类目录（2.99.5 严格隐藏尚未上线的 3.0 工程/借贷/新评价章节）
    categories: [
      { id: 'getting-started', name: '游戏入门', icon: '📘', desc: '简洁与标准模式、界面、快捷键与存档' },
      { id: 'city-map', name: '城市与地图', icon: '🗺️', desc: '人口、就业、区域开放与背景交通' },
      { id: 'line-build', name: '线路建设', icon: '🚇', desc: '绘线、敷设方式、曲线半径、桥梁与共线' },
      { id: 'station-design', name: '车站设计', icon: '🏢', desc: '站厅、站台、换乘组织、配线与出入口' },
      { id: 'fleet', name: '列车与车队', icon: '🚆', desc: '车型、编组、制式、购车偏好与自动配车' },
      { id: 'operations', name: '运营组织', icon: '🔀', desc: '发车间隔、交路、快慢车、信号与商务座' },
      { id: 'demand', name: '客流与交通', icon: '👥', desc: '出行需求、路径选择、拥堵与通勤时间' },
      { id: 'finance', name: '财政与经营', icon: '💰', desc: '票价、成本、拨款、债务与 TOD 商业' },
      { id: 'development', name: '城市发展与任务', icon: '📈', desc: '城市发展目标、满意度与历史任务' },
      { id: 'tools', name: '实用工具', icon: '🛠️', desc: '地铁芯、数据图层、线网图与批量管理' }
    ],

    // 首页「你遇到了什么问题？」诊断矩阵（先核对现象，再引导词条）
    problems: [
      {
        id: 'prob-entry-queue',
        symptom: '进站要排长队，但车厢里还有空位',
        checkFirst: '先核对车站的站厅规模、出入口/闸机负荷以及是否开启了高严格度安检',
        links: ['entry-facilities', 'security-check']
      },
      {
        id: 'prob-crowd-mid',
        symptom: '线路中段挤爆，两端却很空',
        checkFirst: '先查看同一高峰时段该线路各区段的满载率分布',
        links: ['short-turn', 'crowding-and-delay']
      },
      {
        id: 'prob-express-slow',
        symptom: '开了大站快车，快车依然很慢或小站上不去车',
        checkFirst: '先核对快慢车沿线是否设有越行站，以及各小站实际停靠班次与信号上限',
        links: ['passing-track', 'express-service', 'headway-and-signal']
      },
      {
        id: 'prob-xfer-slow',
        symptom: '换乘站排长队，或设了同台换乘后仍有一半人走很久',
        checkFirst: '先核对换乘通道负荷率与四个方向各自的换乘客流去向',
        links: ['cross-platform-transfer', 'platform-types']
      },
      {
        id: 'prob-money',
        symptom: '资金紧张或开了商务座反而运力吃紧',
        checkFirst: '先在月度账本核对票款、运营费、拨款系数与债券额度',
        links: ['fares-and-subsidy', 'business-class']
      },
      {
        id: 'prob-too-complex',
        symptom: '车站细节太多管不过来，只想专心画线和运营',
        checkFirst: '先核对是否开启了「统一建设标准」自动配置，或改用「简洁规划」模式',
        links: ['game-modes', 'metro-core-and-layers']
      }
    ],

    // 词条库（首批按第 7 节完成 3 篇完整样板 + 2 篇互链基础词条）
    entries: [
      // ==================== 样板 1：同台换乘 ====================
      {
        id: 'WIKI-ST-04',
        slug: 'cross-platform-transfer',
        title: '同台换乘',
        category: 'station-design',
        sinceVersion: '2.99',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属（简洁规划模式自动处理换乘，不展开 3D 车站设计器）。',
        tags: ['车站设计', '换乘枢纽', '标准模式'],
        aliases: ['双岛同台', '跨站台换乘', '翻向', '换乘太慢', '挤爆了', '换乘排队'],
        diagramId: 'cross-platform-transfer',
        media: [
          {
            base: './assets/wiki/cross-platform-transfer-game',
            title: '游戏实况 · 双岛同台布置与方案对比',
            caption: '在车站设计器中启用同台换乘后，两条线路站台平行紧邻，右侧可即时对比耗时与线路改弯影响。',
            annotations: [
              { x: 42, y: 46, label: '双岛平行同台', tone: 'blue' },
              { x: 80, y: 68, label: '翻向与绕行代价', tone: 'amber' }
            ]
          },
          {
            base: './assets/wiki/cross-platform-transfer-3d',
            title: '游戏实况 · 3D 站台视图',
            caption: '同台换乘在 3D 视图下的同层双岛站台与轨道空间关系。',
            optional: true,
            annotations: []
          }
        ],
        firstTip: {
          headline: '让两条线路的站台同层平行紧邻，实现跨站台直达换乘',
          useWhen: '两线走向相近、特定方向换乘客流集中时',
          cost: '可能迫使其中一条线路改弯降速，并影响过境直行乘客；与越行线互斥',
          entry: '车站设计器 → 换乘 → 同台'
        },
        lead: '同台换乘让两条线路的配对方向停靠在同一座岛式站台的两侧，使乘客下车后横穿站台即可直接换乘。工程上主要有「同层平行双岛」（游戏 2.99.5 现行结构，横向并排四线）与「上下叠落两两同台」（B2/B3 垂直叠放，省横向用地）两种形式。',
        howTo: [
          { tag: 'rule', text: '进入「车站设计器 → 换乘」，选中需要调整的两线换乘关系并切换为「同台」（三线及以上枢纽也可在顶部使用「自动分组同台」）。' },
          { tag: 'rule', text: '完成后可在该换乘关系行内点击「翻向」，在同向配对与反向配对之间即时切换，无需重建站台。' },
          { tag: 'warn', text: '点击「加入草案」并在主界面确认建设后生效。若其中一条线路在本站已设置「越行线」，将与同台换乘产生空间冲突，需先移除越行线或改用节点直连。' }
        ],
        impacts: [
          { item: '配对方向换乘耗时', effect: '大幅缩短（典型约 15～35 秒跨站台直达）' },
          { item: '未配对方向换乘路径', effect: '仍需经站厅或联络通道上下楼' },
          { item: '整站换乘承载上限', effect: '获得基础换乘能力 +35% 上限加成与跨站台通过能力' },
          { item: '线路走向与运行时间', effect: '若两线原夹角较大，强行平行会导致小半径弯道与区间限速' },
          { item: '列车周转与配车数', effect: '改弯拉长运行时间时，维持同等发车间隔可能需要增配列车' }
        ],
        planning: [
          { tag: 'advice', text: '同台换乘的价值取决于「配对方向换乘节省的总人时」与「线路改弯导致所有过境直行乘客增加的总人时」之差。走向相近（夹角较小）且换乘占比高的枢纽收益最明显。' },
          { tag: 'advice', text: '如果两条干线呈大夹角交叉且过境直行客流极高，强行改弯做同台往往得不偿失，此时可先比较「节点直连（单/双节点）」与「站厅换乘」在底部预览栏中的综合耗时变化。' },
          { tag: 'warn', text: '四种换乘方向组合中有两种实现同台，并不代表恰好一半乘客受益。需结合早晚高峰各方向的实际去向分布决定是否点击「翻向」。' }
        ],
        faq: [
          {
            q: '为什么设了同台换乘，仍有一部分乘客换乘很慢？',
            a: '双岛同台每次只让配对成功的一组方向实现跨站台直达，另外两个方向仍需上下楼经站厅换乘。先在换乘面板查看四个方向的实际客流，点击「翻向」确认最大客流方向位于同一岛台两侧。'
          },
          {
            q: '三线或四线换乘站能全部互相实现同台换乘吗？',
            a: '不能。多座站台并排时，只有物理上相邻的站台面之间可以同台换乘；不相邻的线路仍需通过站厅或直连通道衔接。'
          }
        ],
        params: [
          { name: '站内平地步行速度', value: '85', unit: 'm/min', scope: '站内路径计算', cond: '全时段通用（station-flow.js）' },
          { name: '单节点直连能力', value: '14,000', unit: '人/小时', scope: '单对直连通道', cond: '用于与同台方案对照' },
          { name: '双节点直连能力', value: '26,000', unit: '人/小时', scope: '双节点直连通道', cond: '通道高负荷时可升级' },
          { name: '同台换乘上限加成', value: '+35%', unit: '能力上限倍率', scope: '整站换乘总能力', cond: '站内存在同台关系时生效' },
          { name: '排队自由流阈值 free', value: '80%', unit: '负荷率 r', scope: '站内各设施/通道', cond: 'r ≤ 80% 时排队延误为 0（v34-config.js）' },
          { name: '满载点排队延误 at1', value: '2.0', unit: '分钟', scope: 'r = 100%', cond: '80%→100% 线性递增至 2 分钟' },
          { name: '超载排队斜率 slope', value: '20', unit: '分钟 / 100%超载', scope: 'r > 100%', cond: '每多超载 10% 增加 2.0 分钟，封顶 30 分钟' }
        ],
        mechanics: [
          '排队延误公式（v34-sim.js · Model.queueMin）：设设施负荷率 r = 小时客流 ÷ 设计能力。当 r ≤ 0.80 时 Δt = 0；当 0.80 < r ≤ 1.00 时 Δt = 2 × (r − 0.80) / 0.20；当 r > 1.00 时 Δt = min(30, 2 + 20 × (r − 1))。例如负荷率 110%（超载 10%）对应 +4.0 分钟，150%（超载 50%）对应 +12.0 分钟。',
          '整站换乘能力（station-flow.js · xferCap）：受「基础换乘能力 × (1 + 换乘厅加成 + 同台 0.35 + 直连上限 0.35)」与「实际楼梯/扶梯 + 换乘厅 + 直连通道 + 同台跨台能力之和」两者取较小值。',
          '结果传导：换乘步行时间与排队延误 Δt 共同计入早高峰、平峰、晚高峰、夜间四个独立时段的路径广义时间，影响乘客路径选择、全城通勤时间与满意度。设计器底部的预计效果为提交草案前的预估值，确认建设后由下次模拟结算。'
        ],
        example: {
          note: '以下为假设算例，用于演示两笔时间账的对比方法，数据不代表游戏固定参数。假设同一高峰小时内，双节点直连与改弯同台对比，且其余乘客耗时不变：',
          rows: [
            ['配对方向换乘乘客', '12,000 人/时', '比双节点直连省 50 秒', '节省 166.7 人·小时'],
            ['经过改弯区段的乙线直行乘客', '32,000 人/时', '因曲线限速多花 35 秒', '增加 311.1 人·小时']
          ],
          conclusion: '两项合计净增加约 144.4 人·小时（按未舍入数值计算）。若改弯角度极小、直行仅增 10 秒（+88.9 人·小时），则净节省 77.8 人·小时，此时同台方案更优。'
        },
        reality: [
          {
            place: '新加坡 · 政府大厦站 / 莱佛士坊站（上下叠落两层双岛）',
            imageBase: './img/wiki/real-cityhall',
            credit: '实景来源：Wikimedia Commons（CC 授权，详见 assets/wiki/LICENSES.md）',
            text: '南北线与东西线在市中心相邻两站采用「上下叠落两层双岛」同台结构：B2 岛台与 B3 岛台垂直上下叠放，两站顺逆向互补，使四个换乘方向均能通过一站跨台直达，无需横向占满四线宽度。游戏 2.99.5 中目前统一以「同层双岛平行」简化呈现，在相邻两站分别设置「同向配对」与「反向配对（翻向）」即可复现四方向互补效果。'
          },
          {
            place: '香港 · 旺角站 / 太子站（上下叠落两层双岛）',
            imageBase: './img/wiki/real-mongkok',
            credit: '实景：太子站同台换乘站台 · Wikimedia Commons (CC BY-SA 4.0)',
            text: '荃湾线与观塘线同样采用「上下叠落双岛 + 相邻两站顺逆互补」布局（太子站反方向同台、旺角站同方向同台）。现实中若要找与游戏当前「同层双岛平行」完全一致的结构，典型案例包括上海东方体育中心站（6/11 号线）、深圳前海湾站与北京朱辛庄站。'
          }
        ],
        related: ['passing-track', 'express-service', 'short-turn'],
        editorial: {
          status: '已核验',
          basis: 'js/station-flow.js (L6, L215-218, L279), js/v34-sim.js (Model.queueMin L3044), js/v34-config.js (CFG.metro.queue)',
          watch: [
            { file: 'js/v34-config.js', expr: 'queue: { free: 0.8, at1: 2, slope: 20, max: 30 }', note: '排队延误公式参数变化时须同步更新同台换乘与满载率词条' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      // ==================== 样板 2：越行线 ====================
      {
        id: 'WIKI-ST-06',
        slug: 'passing-track',
        title: '越行线',
        category: 'station-design',
        sinceVersion: '2.99',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属（简洁规划模式不展开车站配线设计）。',
        tags: ['车站设计', '配线', '快慢车运营', '标准模式'],
        aliases: ['待避线', '双岛四线', '超车', '快车很慢', '跟车延误'],
        diagramId: 'passing-track',
        media: [
          {
            base: './assets/wiki/passing-track-game',
            title: '游戏实况 · 双岛四线越行站',
            caption: '普通列车停靠外侧待避线上下客，大站快车沿中间正线不停站直接通过。',
            annotations: [
              { x: 50, y: 44, label: '正线供快车直通', tone: 'green' },
              { x: 50, y: 66, label: '侧线供普通车待避', tone: 'blue' }
            ]
          }
        ],
        firstTip: {
          headline: '在车站增设待避轨道，让大站快车在不停站的情况下超越普通列车',
          useWhen: '同一条线路同时开行普通车与大站快车，且快车会在中途追上普通车时',
          cost: '增加车站造价与横向占地，普通车停站待避略有额外耗时，且与同台换乘冲突',
          entry: '车站设计器 → 配线 → 越行线（或车站列表批量设置）'
        },
        lead: '越行线是在普通车站增设双岛四线待避轨道，让普通列车在侧线停靠上下客，使后方不停站的大站快车沿正线直接超越。它本身不改变列车最高速度，只在开行快慢车混合交路时发挥作用。',
        howTo: [
          { tag: 'rule', text: '方式一：打开「车站设计器 → 配线」，选择对应线路后勾选「越行线」，点击「加入草案」并确认建设。' },
          { tag: 'rule', text: '方式二：在「地铁芯 → 车站管理」筛选目标线路车站，使用批量操作按钮「增设越行线 / 移除越行线」。' },
          { tag: 'warn', text: '仅建设越行线不会自动开行快车。需随后在「地铁芯 → 线路管理 → 交路」中新建跳过小站的「大站快车」交路并配车运行，越行效果才会在运行图与模拟中生效。' }
        ],
        impacts: [
          { item: '大站快车运行时间', effect: '减少被前方普通车阻挡产生的跟车延误' },
          { item: '普通车周转时间', effect: '在设有越行服务且快车开行的时段，停站时间按待避余量调整' },
          { item: '普通车最高速度', effect: '无影响' },
          { item: '车站造价与占地', effect: '双岛四线结构增加造价并占用更大横向宽度' },
          { item: '站台形式与换乘冲突', effect: '越行站须保留双岛四线，不能改为一岛两侧，且不能与同台换乘共存' }
        ],
        planning: [
          { tag: 'advice', text: '越行线的收益取决于快慢车的速度差、停站数差与发车密度。当快车在两个越行站之间追不上前方普通车时，继续加密越行站的边际收益很低。' },
          { tag: 'advice', text: '随着后期发车频率提高，原本足够的越行站间距可能重新出现跟车拥堵，届时可在追及频发的中段补设越行站，或评估是否需要修建独立快线。' }
        ],
        faq: [
          {
            q: '为什么修了越行线，快车依然很慢？',
            a: '先检查三项：① 是否真的在交路里设置了「跳过小站」的大站快车并分配了列车；② 快车沿线是否存在小半径急弯限速；③ 越行站是否被建在了快车本身也要停靠的大站（快车只有「不停站通过」的越行站才能超车）。'
          },
          {
            q: '为什么开了快慢车以后，小站乘客候车变久了？',
            a: '整条线路的每小时最大发车数受信号系统上限约束。快车占用了部分正线发车名额后，停靠小站的普通车班次可能减少。'
          }
        ],
        params: [
          { name: '越行站构造', value: '双岛四线', unit: '站台配线', scope: '单线单站', cond: '不可同时设为同台换乘或一岛两侧（v34-opsapp.js）' },
          { name: '越行触发条件', value: '快车跳站通过', unit: '交路关系', cond: '仅当快车交路跳过该越行站时记录为有效越行点（v34-metro.js · patternRoute）' },
          { name: '停站待避余量', value: '停站时间 × 20%', unit: '秒/站', scope: '普通车周转计算', cond: '快车有车运行时生效；快车停运时段自动补回（M.serviceCycle）' }
        ],
        mechanics: [
          '有效越行点识别（v34-metro.js · M.patternRoute）：编译交路时，系统遍历快车跳过的每一座中间站，只有当该站为本线配置了越行线（track === "passing"）时，才记入快车的 passages 列表。',
          '动态周转调整（v34-metro.js · M.serviceCycle）：当对应快车交路在某时段实际有车开行时，普通车在越行站的停站时间按 20% 余量参与运行图周转核算；若快车在夜间或平峰无车开行，系统自动将余量补回，不虚增周转。',
          '编组限制规则：大站快车的可用最大编组只受其「实际停靠站」的站台长度限制，不停站通过的小站站台长度不限制快车编组。'
        ],
        example: {
          note: '以下为结构演算示例，演示快车越行条件核对方法：',
          rows: [
            ['全线 12 站（站距 2 km）', '全程普通车停 12 站', '快车仅停 1 / 5 / 9 / 12 站', '中间跳过 8 座小站'],
            ['在第 3、7、10 站设越行线', '均为快车跳过的车站', '每段连续非越行区仅 2～3 站', '快车可在 3 处越行点超越普通车']
          ],
          conclusion: '如果误把越行线建在第 5 站或第 9 站（快车本身也要停靠），则该站不会进入快车的有效越行列表，无法在该站完成不停站超车。'
        },
        reality: [
          {
            place: '广州地铁 14 号线 / 21 号线、上海 16 号线、东京私铁急行线',
            imageBase: './img/wiki/real-passing-track',
            credit: '实景：广州 14 号线新和站双岛四线站台 · Wikimedia Commons (CC 授权)',
            text: '现实中长距离郊区线普遍在部分中间站设置越行线，使大站快车越过站站停的普通车。日本私铁还常将越行站与同台换乘结合（快慢车同台缓急接续），游戏目前在单站层面将越行线与双线同台换乘设为互斥结构。'
          }
        ],
        related: ['express-service', 'short-turn', 'cross-platform-transfer'],
        editorial: {
          status: '已核验',
          basis: 'js/v34-metro.js (M.serviceCycle L1995, M.patternRoute L2035-2041), js/v34-opsapp.js (L69, L923)',
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      // ==================== 样板 3：商务座 ====================
      {
        id: 'WIKI-OP-08',
        slug: 'business-class',
        title: '商务座',
        category: 'operations',
        sinceVersion: '2.4.1',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均可用。',
        tags: ['运营组织', '票价与收益', '车队配置'],
        aliases: ['头等舱', '商务车厢', '加价', '收入不足', '亏钱'],
        diagramId: 'business-class',
        media: [
          {
            base: './assets/wiki/business-class-game',
            title: '游戏实况 · 线路商务座配置面板',
            caption: '在地铁芯线路详情页中设置商务车厢节数（0/1/2 节）与加价倍率，即时查看运力与收益影响。',
            annotations: [
              { x: 38, y: 52, label: '商务车厢节数', tone: 'amber' },
              { x: 68, y: 52, label: '加价倍率与弹性', tone: 'blue' }
            ]
          }
        ],
        firstTip: {
          headline: '将列车中的 1～2 节车厢设为低密度商务座，以运力换取更高票款并吸引部分驾车客流',
          useWhen: '长距离市域快线、机场线或高拥挤高需求干线需要提升单线营收时',
          cost: '单节商务车厢定员降至普通车厢的 40%，全列最大运力下降且运营成本略增',
          entry: '地铁芯 → 线路管理 → 线路详情 → 商务座设置'
        },
        lead: '商务座允许在 4 节及以上编组的列车中划出 1～2 节低密度舒适车厢，按本线平均车程票价的倍率加收商务座费用，并额外吸引少量原本驾车的出行者转乘地铁。',
        howTo: [
          { tag: 'rule', text: '打开「地铁芯 → 线路管理」，点选目标线路进入详情页，在「商务座」栏选择编挂节数（0 / 1 / 2 节）与加价倍率。' },
          { tag: 'rule', text: '设置即时生效并计入下一次客流与月度票款结算；线路拆分时，新线路会自动继承原线路的商务座节数与倍率。' },
          { tag: 'warn', text: '按钮不可选 2 节时，先检查该线路的列车实际编组：4～5 节最多编挂 1 节，6 节及以上才可编挂 2 节，3 节及以下无法编挂商务车。' }
        ],
        impacts: [
          { item: '列车单列运力', effect: '商务车厢定员为普通车厢的 40%，整列最大载客量相应减少' },
          { item: '列车运营成本', effect: '整列运营费按 1 + 0.10 × (商务节数 ÷ 总节数) 轻微上升' },
          { item: '车内升级票款收入', effect: '车厢越挤、线路越长、速度越快，愿意升舱的乘客比例越高' },
          { item: '诱增客流收入', effect: '额外吸引少量高价值客流转乘地铁（≥100 / ≥120 km/h 快线诱增更显著）' }
        ],
        planning: [
          { tag: 'advice', text: '商务座在「长距离、高设计速度（≥100～120 km/h）、较高载客率」的机场线与市域快线上回报最明显；在短途低速且运力本就严重超载的市中心普线上，牺牲运力换加价可能加剧站台滞留。' },
          { tag: 'advice', text: '加价倍率并非越高越赚：公式内置价格弹性衰减因子，过高的倍率会显著压低升舱率与诱增比例。' }
        ],
        faq: [
          {
            q: '为什么短途普通线开了商务座，感觉收入没怎么涨，车厢反而更挤了？',
            a: '商务座收益与线路平均乘距、基础车程票价及线路速度正相关，短途普线的长度系数和速度加成低，而运力却实打实减少了（例如 6 节编挂 1 节运力降至 90%）。'
          },
          {
            q: '商务座可以和「线路附加票价」叠加吗？',
            a: '可以。在结算商务座单程基准票价时，系统会将本线里程票价与快线附加票价相加后再乘以商务座倍率。'
          }
        ],
        params: [
          { name: '商务车厢定员比例 BIZ_CAP_RATIO', value: '40%', unit: '相对普通车厢', scope: '单节商务车', cond: 'v34-metro.js (M.BIZ_CAP_RATIO)' },
          { name: '最大可编挂节数 effBizCars', value: 'min(设值, floor((编组-2)/2))', unit: '节（上限 2）', scope: '单列编组', cond: '4–5 节最多 1 节，6 节及以上最多 2 节' },
          { name: '整列运力折减系数 bizCapK', value: '(c − b + 0.4b) / c', unit: '倍率', scope: '单列定员', cond: '6 节挂 1 节 = 90.0%；8 节挂 2 节 = 85.0%' },
          { name: '运营成本系数 bizOpsK', value: '1 + 0.10 × b / c', unit: '倍率', scope: '列车运营费', cond: '6 节挂 1 节 = +1.67%；8 节挂 2 节 = +2.50%' },
          { name: '速度加成（升舱 / 诱增）', value: '≥120 km/h: +0.30 / ×1.45', unit: '系数', scope: '商务座结算', cond: '100–119 km/h 为 +0.15 / ×1.25（v34-sim.js）' }
        ],
        mechanics: [
          '商务席位占比（v34-metro.js · M.bizSeatShare）：seatShare = (0.4 × b) / (c − b + 0.4 × b)。例如 6 节编挂 1 节时，seatShare = 0.4 / 5.4 ≈ 7.41%。',
          '升舱率计算（v34-sim.js L4003–4026）：bizShare = min(seatShare × 1.15, seatShare × 拥挤系数 × 长度速度系数 × 价格弹性 × 时段系数)。其中拥挤系数 = 0.75 + 0.70 × min(1.3, 满载率)；价格弹性 = 1 / (1 + 0.22 × max(0.5, 倍率 − 1))；时段系数为高峰 1.0 / 平峰 0.90 / 夜间 0.60。',
          '收入口径：商务座总增收 = 升舱人数 × 单程含附加票价 × 倍率 + 诱增人数 × 单程含附加票价 × (1 + 倍率)，直接并入线路日票款收入。'
        ],
        example: {
          note: '按真实源码公式代入演算：假设一条 8 节编组市域快线编挂 2 节商务车（c = 8, b = 2）：',
          rows: [
            ['整列运力折减 bizCapK', '(8 − 2 + 2 × 0.4) / 8', '0.850', '运力减少 15.0%'],
            ['商务席位占比 seatShare', '(2 × 0.4) / (6 + 0.8)', '11.76%', '全车有效定员中 11.76% 为商务席'],
            ['运营成本增幅 bizOpsK', '1 + 0.10 × 2 / 8', '1.025', '该线列车运营费增加 2.5%']
          ],
          conclusion: '若该线长 30 km、速度 140 km/h、平均车程票价 6 元、倍率 2 倍，高峰满载率 90% 时，价格弹性 = 1 / 1.22 ≈ 0.82，高拥挤与快线长度加成会让实际升舱率接近 11.76% 上限，单日商务增收可远超 2.5% 的运营成本增量。'
        },
        reality: [
          {
            place: '深圳地铁 11 号线、香港东铁线头等车厢',
            imageBase: './img/wiki/real-shenzhen-11',
            credit: '实景：深圳地铁 11 号线商务车厢内部 · Windmemories / Wikimedia Commons (CC BY-SA 4.0)',
            text: '深圳 11 号线在 8 节 A 型车中专门划出 2 节低密度商务车厢（3 倍票价），直接服务宝安机场与福田/南山的长距离商务通勤；香港东铁线则百年沿用「全列 1 节头等车厢」模式。游戏中的 1～2 节编挂上限与长距离快线加成正对应这一现实机制。'
          }
        ],
        related: ['express-service', 'passing-track'],
        editorial: {
          status: '已核验',
          basis: 'js/v34-metro.js (L1441-1456), js/v34-sim.js (L4003-4028)',
          watch: [
            { file: 'js/v34-metro.js', expr: 'BIZ_CAP_RATIO = 0.4', note: '商务车厢定员比例变化时须同步更新算例与交互图' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      // ==================== 互链基础词条 4：大站快车 ====================
      {
        id: 'WIKI-OP-04',
        slug: 'express-service',
        title: '大站快车',
        category: 'operations',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均可用。',
        tags: ['运营组织', '交路', '快慢车'],
        aliases: ['快车', '跳站', '直达车', '快慢车'],
        diagramId: null,
        firstTip: {
          headline: '在既有线路上加开只停靠重点大站的交路，缩短长途乘车时间',
          useWhen: '长距离线路存在大量跨区/远郊直达市中心客流时',
          cost: '占用全线信号发车名额，若无越行线可能被普通车阻挡',
          entry: '地铁芯 → 线路管理 → 交路 → 新建交路（取消勾选需跳过的车站）'
        },
        lead: '大站快车是在同一条线路上加开的跳站运营交路。快车中途不停靠小站，可显著减少加减速与停站时间，缩短远郊与枢纽间的直达通勤耗时。',
        howTo: [
          { tag: 'rule', text: '进入「地铁芯 → 线路管理 → 交路」，点击新建交路，取消勾选需要不停站通过的普通车站并保存。' },
          { tag: 'warn', text: '在标准模式下，快车若中途追上前方普通车且沿途缺少「越行线」，会产生跟车延误；建议与越行线配合使用。' }
        ],
        impacts: [
          { item: '大站间旅行时间', effect: '减少中途停站与加减速，长途速度明显提升' },
          { item: '小站发车间隔', effect: '快车分走部分总班次时，仅靠普通车停靠的小站候车时间可能拉长' },
          { item: '快车编组限制', effect: '仅受快车实际停靠站的站台长度限制，通过的小站不限制快车编组' }
        ],
        planning: [
          { tag: 'advice', text: '优先在总长较长、沿途存在明显客流大站（火车站、机场、大型换乘枢纽）的放射线上开行大站快车。' }
        ],
        faq: [
          { q: '为什么小站站台只有 4 节，我的 8 节大站快车也能跑？', a: '快车编组只受实际停靠站的站台长度约束（v34-metro.js · patternRoute），不停站通过的小站不会卡住快车编组。' }
        ],
        params: [],
        mechanics: [
          '快车跨越多站运行时，中间不再计入停站时间与逐站加减速，只按连续区间长度与最高允许速度计算运行时间（v34-metro.js · M.patternRoute）。'
        ],
        example: null,
        reality: [
          { place: '广州 14/21 号线、上海 16 号线、东京田园都市线急行', text: '通过快慢车混跑，在一条双线走廊上同时满足沿途短途覆盖与远郊快速进城。' }
        ],
        related: ['passing-track', 'short-turn', 'business-class'],
        editorial: { status: '已核验', basis: 'js/v34-metro.js (M.svcStops, M.patternRoute)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      // ==================== 互链基础词条 5：小交路 ====================
      {
        id: 'WIKI-OP-03',
        slug: 'short-turn',
        title: '小交路',
        category: 'operations',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均可用。',
        tags: ['运营组织', '交路', '运力分配'],
        aliases: ['区间车', '挤爆了', '中段拥挤', '折返'],
        diagramId: null,
        firstTip: {
          headline: '让部分列车只在客流最繁忙的中心区段折返运行，避免在郊区空跑',
          useWhen: '线路中心段高峰满载爆红，而两头郊区段空空荡荡时',
          cost: '中心段发车更密但郊区段班次相应减少，且折返端点需具备折返条件',
          entry: '地铁芯 → 线路管理 → 交路 → 新建交路（设定区间起终点）'
        },
        lead: '小交路（区间车）让一部分列车在中心繁忙区段的两端提前折返，把有限的列车与运营成本集中在客流最高的核心区间，减少远郊空载浪费。',
        howTo: [
          { tag: 'rule', text: '进入「地铁芯 → 线路管理 → 交路」，新建交路并指定区间的起点站与终点站（环线不支持区间折返）。' },
          { tag: 'rule', text: '也可以在「地铁芯 → 智能交路助手」中让系统根据当前各区段客流自动推荐大小交路方案。' }
        ],
        impacts: [
          { item: '中心段小时运力', effect: '同样车队数量下周转更快，核心段发车更密集、满载率显著下降' },
          { item: '远郊段运营成本', effect: '减少远郊低客流区段的空车走行公里与电费维护费' }
        ],
        planning: [
          { tag: 'advice', text: '当一条贯穿城郊的长线路出现「中心段满载率 > 110%、两端 < 40%」的典型不均衡分布时，开行大小交路通常比盲目全线加车更省钱高效。' }
        ],
        faq: [
          { q: '为什么环线不能设小交路？', a: '游戏规则中环线交路只支持跳站快车，不支持中间区间折返（v34-metro.js · M.svcStops）。' }
        ],
        params: [],
        mechanics: [
          '小交路因运行里程缩短，单程周转时间大幅下降，同等配车数下可提供的每小时发车班次成比例增加。'
        ],
        example: null,
        reality: [
          { place: '上海 2 号线（淞虹路—广兰路小交路）、北京 10 号线、广州 3 号线', text: '超大城市主干线普遍在早晚高峰采用大小交路套跑，将核心段最小间隔压至 2 分钟以内。' }
        ],
        related: ['passing-track', 'express-service', 'cross-platform-transfer'],
        editorial: { status: '已核验', basis: 'js/v34-metro.js (M.svcStops L1462)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      // ==================== 批次 2：补齐全部 10 大分类核心词条 ====================
      {
        id: 'WIKI-GS-01',
        slug: 'game-modes',
        title: '标准模式与简洁规划模式',
        category: 'getting-started',
        sinceVersion: '2.99',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '建档时在选地图页面顶部选择，两者财政与客流规则一致，差异仅在操作复杂度。',
        tags: ['游戏入门', '玩法模式', '简洁规划'],
        aliases: ['简洁模式', '简单模式', '太复杂', '不想修车站'],
        diagramId: null,
        firstTip: {
          headline: '标准模式保留完整车站微观设计；简洁规划自动处理车站细节，聚焦线网与运营',
          useWhen: '想专注规划线路走向、配车、覆盖率与通勤效率，不想逐站折腾换乘与楼梯时',
          cost: '简洁规划隐藏 3D 车站设计器与微观配线（同台换乘、越行线等），但不降低财政要求',
          entry: '主菜单选地图页面顶部 → 模式切换（标准模式 / 简洁规划）'
        },
        lead: '《城市与地铁》Starry 2.99+ 提供「标准模式」与「简洁规划」两种体验。简洁规划不是财政放水的“简单模式”，而是隐藏繁琐的车站微观建设，保留财政约束与所有便利工具。',
        howTo: [
          { tag: 'rule', text: '在选地图页面顶部直接切换「标准模式」或「简洁规划」后进入城市。' },
          { tag: 'rule', text: '简洁规划下，系统自动处理站台布局、换乘衔接与闸机扶梯，玩家只需专注绘线、站厅规模、编组配车、票价与交路。' },
          { tag: 'warn', text: '简洁规划保留正常的财政预算与运营成本，如需无资金限制自由画图，请选择「自由建造（沙盒）」。' }
        ],
        impacts: [
          { item: '车站设计器与 3D 内部结构', effect: '标准模式完整开放；简洁规划隐藏并自动托管' },
          { item: '财政、客流与核心评价', effect: '两者一致（覆盖率、通勤时间、拥堵状况、城市发展）' },
          { item: '地铁芯、自动配车、快捷键', effect: '两者全部保留' }
        ],
        planning: [
          { tag: 'advice', text: '初次接触或计划在特大城市修建 15 条以上线路时，简洁规划能显著减少后期重复操作；喜欢深挖换乘节点与配线的玩家推荐标准模式。' }
        ],
        faq: [
          { q: '简洁规划模式下，赚钱会比标准模式更容易吗？', a: '不会。简洁规划只简化车站微观建设操作，财政拨款、建造成本和客流模型与标准模式保持一致。' }
        ],
        params: [],
        mechanics: ['模式标记随存档保存，避免跨模式读档时出现未配置的站内结构冲突。'],
        example: null,
        reality: [],
        related: ['metro-core-and-layers', 'cross-platform-transfer', 'fares-and-subsidy'],
        editorial: { status: '已核验', basis: 'Starry 2.99 模式框架', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-CM-01',
        slug: 'population-jobs-demand',
        title: '人口、就业与出行需求',
        category: 'city-map',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['城市与地图', '客流基础', '选线'],
        aliases: ['热力图', '没客流', '人从哪来', '早晚高峰', 'OD'],
        diagramId: null,
        firstTip: {
          headline: '居民居住地（人口）与工作/商业区（就业）之间的通勤需求构成线网客流主体',
          useWhen: '规划新线路走向、寻找客流走廊或排查某条线路空跑原因时',
          cost: '仅串联纯住宅区或纯郊区而缺少就业中心与换乘衔接，会导致客流长期低迷',
          entry: '主界面图层切换 → 人口密度 / 就业岗位 / 地铁服务缺口'
        },
        lead: '城市中的每一个网格都拥有各自的人口与就业岗位数量，早高峰以居住地前往就业地为主，晚高峰反向回流，平峰与夜间保持一定比例的非通勤出行。',
        howTo: [
          { tag: 'rule', text: '绘线前先切换地图左下角图层，依次查看「人口」「就业」与「地铁服务缺口」，优先连接高人口住宅片区与高就业核心区。' },
          { tag: 'rule', text: '点击任意区域或车站，可查看周边吸引范围与已建成线路的分担情况。' }
        ],
        impacts: [
          { item: '覆盖范围与接驳耗时', effect: '车站越靠近高密度人口/岗位网格，居民步行进站时间越短，越愿意放弃汽车转乘地铁' },
          { item: '早晚高峰潮汐方向', effect: '纯郊区居住地到市中心 CBD 的放射线会出现明显的单向潮汐客流' }
        ],
        planning: [
          { tag: 'advice', text: '先修 1～2 条贯穿核心就业区并延伸至人口大区的「直径线」，通常比先修外围环线更快获得稳定客流与票款。' },
          { tag: 'advice', text: '随年代推进，郊区新城与机场、火车站等重点设施会逐步开放并吸引客流，选线时可留出延伸走廊。' }
        ],
        faq: [
          { q: '为什么车站周围楼很多，进站客流却很少？', a: '先核对两点：① 线路是否连到了居民真正要去的就业/商业片区（两端都是住宅区没有出行目的）；② 线路是否绕路太远或发车间隔太长，导致总耗时不如地面道路。' }
        ],
        params: [
          { name: '全天模拟时段', value: '4 个时段', unit: '早高峰 / 平峰 / 晚高峰 / 夜间', scope: '客流与发车计算', cond: '各时段独立结算路径、满载与收益' },
          { name: '实时运营窗口', value: '06:00–00:05', unit: '当日时刻', scope: '实时列车与停运', cond: '00:05–06:00 夜间停运' }
        ],
        mechanics: [
          '居民在步行、地面道路与地铁之间按广义出行时间（站外步行 + 进站/安检 + 候车 + 乘车 + 换乘 + 排队延误 + 票价折算时间）分配出行方式。'
        ],
        example: null,
        reality: [],
        related: ['crowding-and-delay', 'alignment-elevation', 'satisfaction-and-goals'],
        editorial: { status: '已核验', basis: 'js/v34-sim.js (时段模型与广义时间)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-LB-01',
        slug: 'alignment-elevation',
        title: '敷设方式与弯道限速',
        category: 'line-build',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['线路建设', '高架', '地下', '限速'],
        aliases: ['地面', '高架', '地下', '急弯', '转弯半径', '跑得慢'],
        diagramId: null,
        firstTip: {
          headline: '地面最省钱但受限多，高架折中，地下最贵且不占地面；小半径急弯会强制限速',
          useWhen: '在老城区穿行、郊区低成本延伸或修建高速市域快线时',
          cost: '地下造价与维护费最高；急弯会按曲线半径强制限速，拖慢整条线路周转',
          entry: '绘线工具栏 → 敷设方式切换（地下 / 高架 / 地面）'
        },
        lead: '线路可分段选用地下、高架或地面敷设。不同敷设方式决定了造价、环境限制与基础上限速度，而路线中任何一处小半径急弯都会触发局部弯道限速。',
        howTo: [
          { tag: 'rule', text: '绘线时可在工具栏随时切换当前区间的敷设方式（地下 / 高架 / 地面），同一条线路允许在郊区高架、进城转地下。' },
          { tag: 'rule', text: '拖动或增删中间控制点可把尖锐折角拉成大半径圆弧；绘线预览会直接提示当前最小曲线半径。' },
          { tag: 'warn', text: '老城保护区、密集建筑群或高架禁区会提高地面/高架的拆迁与通行代价，此时通常需转入地下。' }
        ],
        impacts: [
          { item: '基础上限速度', effect: '地下与高架默认上限高于地面段（并受所配车型最高速度共同约束）' },
          { item: '弯道局部限速', effect: '按侧向加速度上限 1.15 m/s² 计算，半径越小限速越低（约 3.9√R km/h）' },
          { item: '建设与运营成本', effect: '通常 地面 < 高架 < 地下' }
        ],
        planning: [
          { tag: 'advice', text: '普通市中心加密线站距短、列车本来就跑不到极速，可适度放宽半径以贴合客流点；但 120–160 km/h 市域快线必须保持大半径顺直走线，否则高速车型买来也跑不快。' }
        ],
        faq: [
          { q: '为什么我买了 120 km/h 的快车，运行时间却和 80 km/h 差不多？', a: '先检查两点：① 站距过短，列车还没加速到 120 km/h 就得刹车进站；② 区间存在小半径急弯，触发了 3.9√R km/h 的局部限速。' }
        ],
        params: [
          { name: '区间基础 vmax（地下 / 高架）', value: '22', unit: 'm/s（≈79.2 km/h）', scope: '无高速车型加成时的基准', cond: 'v34-config.js (CFG.metro.vmax)' },
          { name: '区间基础 vmax（地面）', value: '19', unit: 'm/s（≈68.4 km/h）', scope: '地面敷设段', cond: 'v34-config.js' },
          { name: '弯道侧向加速度上限 latAccel', value: '1.15', unit: 'm/s²', scope: '区间局部弯道', cond: '限速 v = √(1.15 × R) m/s ≈ 3.9√R km/h' },
          { name: '列车基准加减速度 accel', value: '0.9', unit: 'm/s²', scope: '站间运行计算', cond: 'v34-config.js' }
        ],
        mechanics: [
          '弯道限速公式（v34-config.js · CFG.metro.latAccel = 1.15）：某曲线段半径为 R（米）时，通过限速为 √(1.15 × R) m/s（约 3.9 × √R km/h）。例如 R = 100 m 时限速约 39 km/h；R = 400 m 时限速约 78 km/h；R = 900 m 时可达约 117 km/h。'
        ],
        example: {
          note: '代入弯道限速公式对照不同曲线半径的实际允许通过速度：',
          rows: [
            ['急弯（R = 100 m）', '√(1.15 × 100) × 3.6', '38.6 km/h', '严重拖慢干线与快车'],
            ['普通城区弯道（R = 300 m）', '√(1.15 × 300) × 3.6', '66.9 km/h', '适合普速地铁'],
            ['快线大半径（R = 800 m）', '√(1.15 × 800) × 3.6', '109.2 km/h', '可基本发挥 100–120 km/h 快车速度']
          ],
          conclusion: '在快线区间哪怕只留了一处 R = 100 m 的死弯，也会让列车在前后减速再加速，白白损失数十秒。'
        },
        reality: [],
        related: ['train-models-consist', 'cross-platform-transfer', 'express-service'],
        editorial: {
          status: '已核验',
          basis: 'js/v34-config.js (L102-104), js/v34-metro.js (geom)',
          watch: [
            { file: 'js/v34-config.js', expr: 'latAccel: 1.15', note: '弯道侧向加速度上限变化时须更新 3.9√R 算例' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      {
        id: 'WIKI-LB-02',
        slug: 'shared-track',
        title: '共线运营',
        category: 'line-build',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均支持共线，共享同一物理轨道发车上限。',
        tags: ['线路建设', '共线', '运力瓶颈'],
        aliases: ['Y字线', '支线', '共轨', '发不出来车'],
        diagramId: null,
        firstTip: {
          headline: '多条线路共用同一段既有轨道，节省市中心土建投资，但必须共享该段信号发车上限',
          useWhen: '早期资金紧张想复用昂贵的市中心隧道，或开行 Y 字形多支线网络时',
          cost: '共线段各线每小时发车次数之和不得超过单轨信号上限，后期极易成为全网瓶颈',
          entry: '绘线时沿既有线路车站连续吸附铺设'
        },
        lead: '共线运营允许两条及以上线路复用同一段物理轨道与车站，前期能大幅节省核心区隧道建设成本，但所有共线线路必须瓜分同一股轨道的每小时最大发车数。',
        howTo: [
          { tag: 'rule', text: '新建线路经过既有线路区段时，顺着既有车站连续吸附绘制即可形成共线段，不重复收取已建轨道土建费。' },
          { tag: 'warn', text: '在共线段上，所有共享该轨的线路每小时发车数之和受信号系统上限约束（传统 30 / CBTC 34 / GoA4 38 列/时）。' }
        ],
        impacts: [
          { item: '市中心前期建设投资', effect: '显著降低，复用既有隧道与车站' },
          { item: '单条支线最大发车密度', effect: '被其他共线线路瓜分（例如两线平分传统闭塞，每线最高 15 列/时）' },
          { item: '直达性', effect: '支线乘客可一车直达核心区，减少一次换乘' }
        ],
        planning: [
          { tag: 'advice', text: '前期客流尚浅时，共线是极高性价比的扩张手段；但当任一支线高峰需要 18 列/时以上发车密度时，应考虑升级信号系统（CBTC/GoA4）或为高客流支线独立拆线。' }
        ],
        faq: [
          { q: '为什么我明明买够了车，线路发车频率却卡死上不去？', a: '先检查该线是否与其他线路存在共线段。若两线共轨，合计发车数顶到信号上限后，再增购列车也无法加密发车。' }
        ],
        params: [
          { name: '共轨发车总上限', value: '30 / 34 / 38', unit: '列/时', scope: '同一物理单向轨道', cond: '分别对应传统闭塞 / CBTC / GoA4' }
        ],
        mechanics: [
          '模拟结算时，系统按物理区段汇总所有经过该轨的交路每小时班次，总额超过该轨信号上限 fMax 时触发同轨容量限制。'
        ],
        example: null,
        reality: [
          { place: '纽约地铁、伦敦地铁大都会线/环线、广州 3 号线 Y 字支线', text: '欧美早期地铁广泛采用共线运营以最大化覆盖率；广州 3 号线北延段与支线共线后因客流暴涨，最终通过拆分独立线路（10 号线）彻底解决瓶颈。' }
        ],
        related: ['headway-and-signal', 'short-turn', 'alignment-elevation'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (signalGrades), js/v34-metro.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-ST-01',
        slug: 'platform-types',
        title: '站台形式（岛式 / 侧式 / 一岛两侧）',
        category: 'station-design',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属（简洁规划模式自动托管站台形式）。',
        tags: ['车站设计', '站台', '标准模式'],
        aliases: ['岛式', '侧式', '一岛两侧', '西班牙式', '停站时间', '公园前'],
        diagramId: 'platform-types',
        firstTip: {
          headline: '选择站台结构：岛式通用均衡，侧式适合高架省钱，一岛两侧容量 +50% 且停站时间 −30%',
          useWhen: '大客流枢纽站台爆红，或希望压缩干线停站时间提升旅行速度时',
          cost: '一岛两侧造价系数 130%、横向更宽，且不能与越行线共存',
          entry: '车站设计器 → 站台 → 站台形式（岛式 / 侧式 / 一岛两侧）'
        },
        lead: '站台形式决定了乘客候车空间、上下客分流效率与列车停站耗时。游戏提供岛式、侧式与一岛两侧（西班牙式）三种形式，并与站台长度、宽度及屏蔽门共同决定站台处理能力。',
        howTo: [
          { tag: 'rule', text: '进入「车站设计器 → 站台」，点击目标线路卡片，在「站台形式」中切换岛式、侧式或一岛两侧，确认加入草案后生效。' },
          { tag: 'warn', text: '若该站台已配置「越行线（双岛四线）」，则不能切换为一岛两侧。' }
        ],
        impacts: [
          { item: '站台客流处理能力', effect: '岛式 100% ｜ 侧式 100% ｜ 一岛两侧 150%' },
          { item: '列车基准停站时间', effect: '岛式 100%（30 秒）｜ 侧式 100%（30 秒）｜ 一岛两侧 70%（21 秒）' },
          { item: '车站站台造价系数', effect: '岛式 100% ｜ 侧式 高架/地面 95%（地下 100%）｜ 一岛两侧 130%' },
          { item: '屏蔽门额外加成', effect: '半高安全门 +3%，全高屏蔽门 +5%（乘算至站台能力）' }
        ],
        planning: [
          { tag: 'advice', text: '普通站优先用岛式（高架普通站可用侧式省 5% 造价）；仅在核心大站、高峰上下客爆表或希望压缩停站时间提速的重点干线车站升级一岛两侧。' }
        ],
        faq: [
          { q: '为什么加宽站台后，容量没有无限增长？', a: '站台宽度加成存在收益递减与封顶：宽度系数 = min(1.5, √(实际宽度 ÷ 参考宽度))，最高只能提升 50%（岛式参考宽 9m、侧式 11m、一岛两侧 14m）。' }
        ],
        params: [
          { name: '每节编组基础站台能力 platCapPerCar', value: '6,200', unit: '人/时·节', scope: '单线单站', cond: 'v34-config.js (CFG.metro.platCapPerCar)' },
          { name: '站台形式能力系数', value: '1.0 / 1.0 / 1.5', unit: '倍率', scope: '岛式 / 侧式 / 一岛两侧', cond: 'v34-config.js (platForm.cap)' },
          { name: '停站时间系数', value: '1.0 / 1.0 / 0.7', unit: '倍率（基准 30 秒）', scope: '岛式 / 侧式 / 一岛两侧', cond: 'v34-config.js (platForm.dwell)' },
          { name: '站台宽度系数', value: 'min(1.5, √(W / ref))', unit: '倍率', scope: '参考宽 9 / 11 / 14 m', cond: 'station-flow.js L140-142' },
          { name: '屏蔽门加成', value: '+3% / +5%', unit: '能力倍率', scope: '半高 / 全高', cond: 'station-flow.js L144' }
        ],
        mechanics: [
          '单线站台小时处理能力公式（station-flow.js L144）：C_plat = 编组节数 × 6,200 × 形式系数 × min(1.5, √(实际宽 / 参考宽)) × 屏蔽门系数（1.00 / 1.03 / 1.05）。'
        ],
        example: {
          note: '按实码公式计算 6 节编组、标准宽度（系数 1.0）、安装全高屏蔽门（×1.05）的站台能力对比：',
          rows: [
            ['6 节普通岛式', '6 × 6,200 × 1.0 × 1.0 × 1.05', '39,060 人/时', '停站 30 秒'],
            ['6 节一岛两侧', '6 × 6,200 × 1.5 × 1.0 × 1.05', '58,590 人/时', '停站 21 秒（单站省 9 秒）']
          ],
          conclusion: '一岛两侧单站即可多承载近 2 万人/时上下客，并缩短 30% 停站时间。'
        },
        reality: [
          {
            place: '广州地铁 · 公园前站（1/2 号线）',
            imageBase: './img/wiki/real-gongyuanqian',
            credit: '实景：广州公园前站西班牙式站台 · Nissangeniss / Wikimedia Commons (CC BY-SA 4.0)',
            text: '国内最经典的一岛两侧西班牙式站台，实行「中间岛台下车、两侧侧台候车上车」，将大客流换乘枢纽的上下客对冲降到最低。'
          }
        ],
        related: ['cross-platform-transfer', 'passing-track', 'train-models-consist'],
        editorial: {
          status: '已核验',
          basis: 'js/v34-config.js (L119-121), js/station-flow.js (L140-145)',
          watch: [
            { file: 'js/v34-config.js', expr: 'platCapPerCar: 6200', note: '每节基础站台能力变化时须更新算例' },
            { file: 'js/v34-config.js', expr: 'spanish: { cap: 1.5, dwell: 0.7, cost: 1.3 }', note: '一岛两侧参数变化时须同步更新交互图与表格' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      {
        id: 'WIKI-ST-02',
        slug: 'entry-facilities',
        title: '站厅规模与进站设施',
        category: 'station-design',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '站厅规模（S/M/L/XL）在两种模式均可调整；闸机/扶梯/出入口微调仅在标准模式展开。',
        tags: ['车站设计', '站厅', '进站排队'],
        aliases: ['站厅', '闸机', '扶梯', '楼梯', '出入口', '进站排队', '限流'],
        diagramId: 'entry-facilities',
        firstTip: {
          headline: '站厅规模（S/M/L/XL）决定每小时进出站总能力上限，不足时会触发进站排队与限流',
          useWhen: '车站提示「进站排队 / 站厅过载」但列车本身并不满载时',
          cost: '扩大站厅规模会增加车站建设费与每日车站运营维护费',
          entry: '车站详情面板 / 地铁芯 → 车站管理 → 升级站厅规模（S / M / L / XL）'
        },
        lead: '乘客必须先经出入口、安检、闸机和站厅才能进入站台。站厅规模（小型 S / 中型 M / 大型 L / 超大型 XL）是决定车站进出站吞吐上限的核心门槛。',
        howTo: [
          { tag: 'rule', text: '点选地图上的车站，或打开「地铁芯 → 车站管理」，直接升级站厅规模（S → M → L → XL，其中 XL 需到对应年代解锁）。' },
          { tag: 'rule', text: '在标准模式下，闸机、楼梯、扶梯和无障碍电梯默认由「地铁芯 → 统一建设标准」自动按规模配齐，无需逐站手摆；需要微调时再进车站设计器。' }
        ],
        impacts: [
          { item: '站厅基础进出站能力', effect: 'S：15,000 ｜ M：35,000 ｜ L：70,000 ｜ XL：140,000 人/时' },
          { item: '高峰进站排队延误', effect: '负荷率超过 80% 开始排队，超过 100% 迅速攀升并影响乘客选择地铁意愿' },
          { item: '无障碍电梯与扶梯', effect: '减少跨层步行耗时并提升站内垂直通行能力' }
        ],
        planning: [
          { tag: 'advice', text: '普通郊区站用小型（S）或中型（M）即可；核心换乘站、火车站和 CBD 大站建议尽早按大型（L）及以上规划，避免后期频繁扩建。' }
        ],
        faq: [
          { q: '为什么车站升到了大型（L），进站还是提示拥堵？', a: '先检查两点：① 是否开启了高严格度安检导致有效进站能力被削减；② 标准模式下检查出入口或闸机数量是否过少（可在统一建设标准中切换为标准/充足型并一键批量同步）。' }
        ],
        params: [
          { name: '站厅基础能力 stationCap', value: '15k / 35k / 70k / 140k', unit: '人/时', scope: 'S / M / L / XL', cond: 'v34-config.js (CFG.metro.stationCap)' },
          { name: '单组设施参考能力', value: '楼梯 10.5k / 扶梯 13.5k / 闸机 9k / 电梯 1.8k', unit: '人/时', scope: '标准模式站内流线', cond: 'station-flow.js' }
        ],
        mechanics: [
          '实际进站能力取站厅基础能力、闸机/通道汇总能力与安检折减后的综合值，再代入统一排队公式 Model.queueMin 计算进站延误。'
        ],
        example: null,
        reality: [],
        related: ['security-check', 'crowding-and-delay', 'metro-core-and-layers'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (L116), js/station-flow.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-FL-01',
        slug: 'train-models-consist',
        title: '列车编组、站台长度与自动配车',
        category: 'fleet',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['列车与车队', '编组', '自动配车'],
        aliases: ['买车', '4节', '6节', '8节', '编组受限', '配车'],
        diagramId: null,
        firstTip: {
          headline: '单列载客量由编组节数决定，编组上限受本线实际停靠站的最短站台长度约束',
          useWhen: '线路高峰爆满需要加运力，或准备从 4 节/6 节扩编到 8 节时',
          cost: '编组越长单列购车与运行费越高；全线只要有一座停靠站未加长就会卡住整线扩编',
          entry: '地铁芯 → 列车管理 / 线路管理 → 编组与自动配车'
        },
        lead: '一条线路的小时总运力等于「每小时发车列数 × 单列定员」。合理匹配车型速度、编组长度与站台长度，比盲目堆积低编组列车更省运营费。',
        howTo: [
          { tag: 'rule', text: '进入「地铁芯 → 线路管理 → 列车运营」，点击「自动配车」即可按目标满载率（默认 85%）自动测算并补齐所需列数。' },
          { tag: 'rule', text: '扩编（如 6 节升 8 节）前，需先将该线路（或该交路）所有停靠站的站台长度升级至对应节数。' },
          { tag: 'warn', text: '默认每节基准定员为 310 人（不同车型与制式有差异），站台规模默认对应长度 S=4 节、M=6 节、L/XL=8 节，标准模式允许站台长度与站厅规模分开设定。' }
        ],
        impacts: [
          { item: '单列最大载客量', effect: '随编组节数线性增加（基准 310 人/节 × 车型系数 × 商务座折减）' },
          { item: '大站快车编组上限', effect: '只受快车实际停靠站的最短站台限制，跳过的小站不卡快车编组' },
          { item: '自动配车目标', effect: '默认以 85% 满载率（targetLF = 0.85）为基准自动分配各时段上线车数' }
        ],
        planning: [
          { tag: 'advice', text: '发车间隔已经逼近 2 分钟上限但线路仍爆红时，继续加车无效，必须走「加长编组（6→8 节）」或「升级信号（CBTC/GoA4）」两条路。' }
        ],
        faq: [
          { q: '为什么我把站台升到大型（L）了，线路还是只能买 6 节车？', a: '编组受沿线「最短的那一座停靠站」限制。请到地铁芯 → 车站管理按线路筛选，检查是否漏了一座中型（M）或 6 节站台。' }
        ],
        params: [
          { name: '基准每节定员 carCap', value: '310', unit: '人/节', scope: '标准地铁车辆', cond: 'v34-config.js (CFG.metro.carCap)' },
          { name: '默认站台对应编组 carsBySize', value: 'S:4 / M:6 / L:8 / XL:8', unit: '节', scope: '未单独修改站台长度时', cond: 'v34-config.js (carsBySize)' },
          { name: '自动配车目标满载率 targetLF', value: '85%', unit: '满载率', scope: '自动配车核算', cond: 'v34-config.js (targetLF = 0.85)' }
        ],
        mechanics: [
          '单向小时运力 = 每小时发车数 f × 编组节数 × 单节定员 × 商务座运力系数 bizCapK。'
        ],
        example: null,
        reality: [],
        related: ['headway-and-signal', 'platform-types', 'business-class'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (L105-115)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-OP-01',
        slug: 'headway-and-signal',
        title: '发车间隔与信号系统',
        category: 'operations',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['运营组织', '信号系统', 'CBTC', 'GoA4'],
        aliases: ['发车频率', '最小间隔', 'CBTC', '无人驾驶', 'GoA4', '候车太久'],
        diagramId: null,
        firstTip: {
          headline: '信号系统决定单轨每小时最多能发多少列车；升级 GoA4 无人驾驶还能降低 18% 列车运营费',
          useWhen: '干线已顶到 2 分钟最小间隔仍爆满，或 2010 年后想降低人工运营成本时',
          cost: '升级 CBTC（+8% 轨道造价基数）与 GoA4（+18%）需要一次性改造投入',
          entry: '地铁芯 → 线路管理 → 线路详情 → 信号与自动化等级'
        },
        lead: '发车间隔直接决定了乘客的平均候车时间与线路每小时运力上限。随着年代解锁 CBTC 与 GoA4 信号系统，同一条轨道可以开行更密集的列车，并在全自动时代显著压低人工运维费。',
        howTo: [
          { tag: 'rule', text: '进入「地铁芯 → 线路管理 → 线路详情」，在信号等级栏选择「传统闭塞」「CBTC 移动闭塞（1995 年解锁）」或「GoA4 全自动无人驾驶（2010 年解锁）」。' },
          { tag: 'rule', text: '信号升级属于即时改造，无需停运；升级后即可提高最大发车频率并立即享受 GoA4 运营费减免。' }
        ],
        impacts: [
          { item: '传统闭塞信号（1860+）', effect: '同轨上限 30 列/时（最小间隔 2 分 00 秒），列车运营费 100%' },
          { item: 'CBTC 移动闭塞（1995+）', effect: '同轨上限 34 列/时（最小间隔 1 分 46 秒），列车运营费 98%' },
          { item: 'GoA4 全自动无人驾驶（2010+）', effect: '同轨上限 38 列/时（最小间隔 1 分 35 秒），列车运营费 82%（−18%）' }
        ],
        planning: [
          { tag: 'advice', text: '2010 年后，哪怕某条长线路并不缺发车上限，只要配车数较多，升级 GoA4 省下的 −18% 列车运营费往往几年就能回本。' }
        ],
        faq: [
          { q: '各时段最少要发几班车？能不能夜间完全不发车？', a: '系统设定各时段基础最低发车频率为早高峰 8 / 平峰 6 / 晚高峰 8 / 夜间 4 列/时（fMin），避免出现长时间无车可坐。' }
        ],
        params: [
          { name: '传统闭塞 fMax / opsK', value: '30 列/时 / 1.00', unit: '1860 年起', scope: '单向同轨', cond: 'v34-config.js (signalGrades)' },
          { name: 'CBTC fMax / opsK', value: '34 列/时 / 0.98', unit: '1995 年起', scope: '单向同轨', cond: '轨道造价系数 +0.08' },
          { name: 'GoA4 fMax / opsK', value: '38 列/时 / 0.82', unit: '2010 年起', scope: '单向同轨', cond: '轨道造价系数 +0.18，列车运营费 −18%' },
          { name: '各时段最低发车频率 fMin', value: '8 / 6 / 8 / 4', unit: '列/时', scope: '早 / 平 / 晚 / 夜', cond: 'v34-config.js (CFG.metro.fMin)' }
        ],
        mechanics: [
          '理论平均候车时间与发车间隔正相关；同轨发车上限 fMax 同时约束该物理区段上所有共线线路与大小交路的班次总和。'
        ],
        example: null,
        reality: [
          { place: '巴黎地铁 1/14 号线、北京燕房线、上海 10/14/18 号线', text: '全球一线城市核心线普遍通过 CBTC 甚至 GoA4 全自动无人驾驶将最小行车间隔压缩至 90～105 秒，同时大幅降低司乘人力支出。' }
        ],
        related: ['shared-track', 'train-models-consist', 'short-turn'],
        editorial: {
          status: '已核验',
          basis: 'js/v34-config.js (L107-114)',
          watch: [
            { file: 'js/v34-config.js', expr: "id: 'cbtc'", note: '3.0 若将信号升级改为需要施工工期/停运窗口或触发事件，须立即修改「信号升级属于即时改造」说明' },
            { file: 'js/v34-config.js', expr: 'fMax: 38, opsK: 0.82', note: 'GoA4 发车上限或运营费减免变化时须更新参数表' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      {
        id: 'WIKI-OP-07',
        slug: 'security-check',
        title: '安检管理',
        category: 'operations',
        sinceVersion: '2.4.1',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均可在地铁芯随时开关或调整。',
        tags: ['运营组织', '安检', '进站效率'],
        aliases: ['安检', '进站慢', '安检机', '安检费', '关闭安检'],
        diagramId: null,
        firstTip: {
          headline: '按全网政策统一控制安检设备、人员与严格程度，可随时调整或一键关闭',
          useWhen: '发现进站效率偏低、月度车站运营费偏高，或希望还原不同地区运营政策时',
          cost: '开启安检会产生设备与人员月费，并降低进站能力、增加每次进站耗时（无额外治安奖励）',
          entry: '地铁芯 → 安检管理'
        },
        lead: '安检管理用于模拟不同城市地铁的进站安检制度。玩家可在「地铁芯 → 安检管理」中统一调节执行范围、安检机、安检人员与严格程度，也可以随时一键关闭全网安检。',
        howTo: [
          { tag: 'rule', text: '打开「地铁芯 → 安检管理」（盾牌图标），调整执行范围、安检机、人员配置与检查严格程度后点击「应用安检政策」立即生效。' },
          { tag: 'rule', text: '右上角提供「关闭全网安检」快捷按钮，关闭后立即免除全部安检费用与进站耗时惩罚。' },
          { tag: 'warn', text: '无论配置多高，开启安检时的进站效率都不会高于关闭安检；游戏不设安全事故或治安满意度奖励。' }
        ],
        impacts: [
          { item: '作用范围', effect: '仅影响乘客从站外进站；不影响出站、付费区换乘、站台容量、列车速度与背景铁路' },
          { item: '标准默认配置影响', effect: '进站能力 −18.0%，每次进站额外耗时 +24 秒（不含高峰排队）' },
          { item: '月度财务支出', effect: '设备费（2.5% / 5% / 8.5%）+ 人员费（5.5% / 10% / 16%），按各站基础运营费单独列账' },
          { item: '地图默认开关', effect: '中国大陆城市默认开启，澳珠地图默认「仅珠海」，港澳台及海外城市默认关闭' }
        ],
        planning: [
          { tag: 'advice', text: '如果希望按现实政策游玩又不想在超大客流站把乘客堵在站外，可将检查调为「简单」并配「加强设备 / 充足人员」，将进站能力折损压低至 7.5%。' }
        ],
        faq: [
          { q: '为什么澳珠地图多了一个「仅珠海」选项？', a: '因为澳珠地图横跨两个司法辖区，现实中珠海侧实行进站安检而澳门轻轨侧不设安检，因此默认只对珠海侧车站生效，玩家也可自由改为全网开启或全部关闭。' }
        ],
        params: [
          { name: '严格程度系数', value: '0.6 / 1.0 / 1.5', unit: '简单 / 常规 / 严格', scope: '安检压力计算', cond: 'station-policy.js (P.security)' },
          { name: '设备与人员能力系数', value: '0.64 / 1.00 / 1.44', unit: '精简 / 标准 / 加强(充足)', scope: '几何平均分母', cond: 'pressure = strict / √(machines × staff)' },
          { name: '进站能力折减 loss', value: '18% × pressure', unit: '相对关闭安检', scope: '外部进站', cond: '常规+标准+标准 = −18.0%' },
          { name: '单次额外耗时 sec', value: 'round(24 × pressure)', unit: '秒/次', scope: '外部进站', cond: '常规+标准+标准 = +24 秒' },
          { name: '设备 / 人员月费占比', value: '2.5~8.5% / 5.5~16%', unit: '占车站基础运营费', scope: '月度运营成本', cond: '单独列入财务账本「安检设备与人员」' }
        ],
        mechanics: [
          '统一无量纲压力公式（station-policy.js · P.security）：pressure = [0.6, 1, 1.5][strict] ÷ √([0.64, 1, 1.44][machines] × [0.64, 1, 1.44][staff])。',
          '由此直接得出进站能力损失 loss = 0.18 × pressure，额外耗时 sec = Math.round(24 × pressure)。'
        ],
        example: {
          note: '按实码公式对比三档常见配置对进站效率的影响：',
          rows: [
            ['常规 + 标准设备 + 标准人员（默认）', 'pressure = 1.0 / √(1×1) = 1.00', '进站能力 −18.0%', '每次进站 +24 秒'],
            ['简单 + 加强设备 + 充足人员（最宽松）', 'pressure = 0.6 / √(1.44×1.44) = 0.417', '进站能力 −7.5%', '每次进站 +10 秒'],
            ['严格 + 精简设备 + 精简人员（最拥堵）', 'pressure = 1.5 / √(0.64×0.64) = 2.344', '进站能力 −42.2%', '每次进站 +56 秒']
          ],
          conclusion: '严格检查叠加精简人手会让进站能力骤降四成以上，在高峰大站极易直接引爆进站排队。'
        },
        reality: [],
        related: ['entry-facilities', 'fares-and-subsidy', 'metro-core-and-layers'],
        editorial: {
          status: '已核验',
          basis: 'js/station-policy.js (L1-30), js/v34-opsapp.js (L1433-1452)',
          watch: [
            { file: 'js/station-policy.js', expr: 'loss:.18*pressure,sec:Math.round(24*pressure)', note: '安检压力公式或默认系数调整时须更新算例表' }
          ],
          lastCheck: '2026-12-29 · Starry 2.99.5'
        }
      },

      {
        id: 'WIKI-DM-01',
        slug: 'crowding-and-delay',
        title: '满载率、排队延误与过载提醒',
        category: 'demand',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['客流与交通', '拥堵', '排队公式'],
        aliases: ['挤爆了', '爆红', '超载', '限流', '过载提醒', '上不去车'],
        diagramId: null,
        firstTip: {
          headline: '负荷率超过 80% 开始出现排队延误，超过 100% 后延误急剧上升并拉低乘客意愿',
          useWhen: '左下角/地铁芯弹出过载提醒，或发现某条线/车站客流异常停滞时',
          cost: '持续高超载会显著拉长通勤时间、流失客流并压低满意度',
          entry: '地铁芯 → 过载提醒卡片 / 线路与车站列表（按满载率排序）'
        },
        lead: '满载率（列车区段）与负荷率（车站站厅/站台/换乘通道）衡量的是「当前小时客流 ÷ 设计承载能力」。当负荷率突破 80% 自由流阈值后，排队延误会非线性攀升。',
        howTo: [
          { tag: 'rule', text: '线路或车站连续 2 个月在早高峰出现明显过载（≥110% 预警、≥140% 严重）时，地铁芯入口上方会自动弹出轻量过载提醒卡片。' },
          { tag: 'rule', text: '点击提醒卡片可直接一键自动处理（如补车）或定位至最拥挤区间/车站手动排查。' }
        ],
        impacts: [
          { item: '负荷率 ≤ 80%', effect: '自由流通行，排队延误为 0 分钟' },
          { item: '负荷率 80%～100%', effect: '排队延误从 0 线性上升至 2.0 分钟' },
          { item: '负荷率 > 100%', effect: '每多超载 10% 增加 2.0 分钟，最高封顶 30 分钟（严重限流）' }
        ],
        planning: [
          { tag: 'advice', text: '排查「挤爆了」先分清位置：车厢红、站厅绿 → 缺列车/编组/小交路；站厅红、车厢绿 → 扩站厅/降安检严格度；换乘通道红 → 改直连或同台。' }
        ],
        faq: [
          { q: '为什么我把满载率从 130% 压到 95%，线路客流反而比之前还多了？', a: '因为 130% 超载产生了 +8 分钟的严重排队延误，原本被劝退去开车或绕路的潜在乘客，在拥堵缓解后重新回流到了这条线路。' }
        ],
        params: [
          { name: '自由流阈值 free', value: '80%', unit: '负荷率 r', scope: '排队延误计算', cond: 'v34-config.js (CFG.metro.queue)' },
          { name: '满载点延误 at1', value: '2.0', unit: '分钟', scope: 'r = 100%', cond: '80%→100% 线性过渡' },
          { name: '超载斜率 slope / 封顶 max', value: '20 / 30', unit: '分钟', scope: 'r > 100%', cond: 'Δt = min(30, 2 + 20 × (r − 1))' },
          { name: '过载提醒阈值', value: '110% / 140%', unit: '预警 / 严重', scope: '早高峰连续 2 个月', cond: 'v34-opsapp.js (OpsAlerts)' }
        ],
        mechanics: [
          '统一排队公式（v34-sim.js · Model.queueMin）：r ≤ 0.80 时为 0；0.80 < r ≤ 1.00 时为 2 × (r − 0.80) / 0.20；r > 1.00 时为 min(30, 2 + 20 × (r − 1))。'
        ],
        example: null,
        reality: [],
        related: ['short-turn', 'entry-facilities', 'train-models-consist'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (L124), js/v34-sim.js (Model.queueMin), js/v34-opsapp.js (L14)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-FN-01',
        slug: 'fares-and-subsidy',
        title: '票价、财政收入与债券融资',
        category: 'finance',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用（自由建造模式无资金与债券限制）。',
        tags: ['财政与经营', '票价', '债券', '拨款'],
        aliases: ['亏钱', '没钱了', '贷款', '发债', '政府拨款', '票价管理', 'TOD'],
        diagramId: null,
        firstTip: {
          headline: '地铁公司收入由政府拨款、票款与车站商业组成；建设资金不足时可发行债券进入建设专项池',
          useWhen: '想加快早期成网速度，或排查月度账本为何出现现金流吃紧时',
          cost: '债券募集资金仅限用于建设与改扩建，需每年付息并到期还本；票价过高会抑制客流',
          entry: '地铁芯 → 财务 / 票价管理'
        },
        lead: '经营模式下，地铁运营与建设资金来源包括政府拨款、客运票款、车站商业（TOD 租金与广告）及债券融资。月度账本会将各项收支与偿债科目清晰拆分。',
        howTo: [
          { tag: 'rule', text: '在「地铁芯 → 财务」查看月度账本、现金流、债务详情与偿债预测，并在年度额度内发行 3 年期或 6 年期债券。' },
          { tag: 'rule', text: '在「地铁芯 → 票价管理」调整全网基础票制、起步价与里程费率，或在单条快线设置快线附加票价与商务座。' },
          { tag: 'warn', text: '债券募集资金进入「建设专项资金」，只能用于地铁建设及改扩建，不能用来发工资或抵扣日常运营亏损。' }
        ],
        impacts: [
          { item: '政府拨款', effect: '受城市规模、历史阶段、当前满意度与履约表现综合影响' },
          { item: '车站商业（TOD）', effect: '可在「地铁芯 → 车站管理」批量筛选「一键开发盈利车站」，提供长期稳定净租金' },
          { item: '债券偿还', effect: '每年付息、到期一次还本，未偿本金受上限与年度发行额度约束' }
        ],
        planning: [
          { tag: 'advice', text: '先通过 1～2 条核心干线跑出正向票款与 TOD 租金，再配合债券滚动扩张，比在无客流阶段盲目满额举债更稳健。' }
        ],
        faq: [
          { q: '为什么账上还有「建设专项资金」，却提示运营资金不足？', a: '发行债券筹得的资金归入建设专项资金，专款专用于土建与扩建；日常列车/车站运营费与利息必须由一般资金（拨款、票款、商业收入）支付。' }
        ],
        params: [
          { name: '债券期限', value: '3 年期 / 6 年期', unit: '地方债 / 城投债', scope: '建设专项资金', cond: '每年付息、到期一次还本（v34-pages.js）' },
          { name: 'TOD 批量筛选', value: '一键开发盈利车站', unit: '净收益 > 0 且有限回本', scope: '地铁芯 → 车站管理', cond: 'v34-opsapp.js (L999-1015)' }
        ],
        mechanics: [
          '月度账本明确区分财政收入（拨款、票款、车站商业、政府合同、任务奖励）、融资到账（不计入收入）、建设支出、运营成本（含独立列账的安检与 TOD 维护）与偿债支出（利息、本金、逾期费）。'
        ],
        example: null,
        reality: [],
        related: ['business-class', 'security-check', 'satisfaction-and-goals'],
        editorial: { status: '已核验', basis: 'js/v34-pages.js (L2483-2505), js/v34-opsapp.js (L998-1017)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-DV-01',
        slug: 'satisfaction-and-goals',
        title: '满意度与城市发展目标',
        category: 'development',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['城市发展与任务', '满意度', '目标'],
        aliases: ['满意度掉分', '政府评价', '任务', '城市发展'],
        diagramId: null,
        firstTip: {
          headline: '右下角满意度综合反映线网覆盖、通勤效率、拥堵与票价负担，并影响后续财政拨款',
          useWhen: '发现满意度下降、年度拨款缩水，或规划下一阶段建设重点时',
          cost: '忽视严重拥堵或高票价会持续拖低满意度与政府拨款系数',
          entry: '主界面右下角 → 满意度与评价面板'
        },
        lead: '满意度面板汇总了市民与乘客对当前轨道交通系统的综合评价，并与城市历史任务、阶段发展目标一起引导线网扩张方向。',
        howTo: [
          { tag: 'rule', text: '点击右下角满意度数字打开详细面板，逐项查看覆盖率、通勤时间、拥堵状况与票价等分项得分。' },
          { tag: 'rule', text: '完成历史任务与里程碑可获得额外任务奖励资金并解锁城市新阶段。' }
        ],
        impacts: [
          { item: '覆盖率与通勤时间', effect: '高密度区域通地铁并缩短门到门通勤耗时，能稳定拉升核心评价' },
          { item: '拥堵与滞留', effect: '线路严重爆红或车站排长队会直接扣减服务体验分' },
          { item: '政府拨款关联', effect: '更高的满意度可获得更充裕的财政拨款系数' }
        ],
        planning: [
          { tag: 'advice', text: '满意度停滞不前时，不要一味在低密度远郊刷里程；先解决中心段爆红拥堵和换乘瓶颈，往往涨分更快。' }
        ],
        faq: [
          { q: '为什么我修了很多新线，满意度反而掉了？', a: '新线接入后把大量客流导入既有老线，可能引发既有干线或换乘站爆红超载，从而拉低拥堵与候车分项。' }
        ],
        params: [],
        mechanics: ['满意度与任务状态随月度结算更新，直接展示各分项贡献便于定位短板。'],
        example: null,
        reality: [],
        related: ['crowding-and-delay', 'population-jobs-demand', 'fares-and-subsidy'],
        editorial: { status: '已核验', basis: 'js/v34-sim.js, js/v34-pages.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-TL-01',
        slug: 'metro-core-and-layers',
        title: '地铁芯、统一建设标准与批量管理',
        category: 'tools',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '两种模式均提供地铁芯；统一建设标准里的站内设施项在标准模式生效。',
        tags: ['实用工具', '地铁芯', '批量操作', '统一建设标准'],
        aliases: ['批量', '屏蔽门', '一键升级', '统一标准', '自动扩容'],
        diagramId: null,
        firstTip: {
          headline: '地铁芯是全网集中管理中心，支持批量改车站、一键开发盈利 TOD 和全网统一建设标准',
          useWhen: '线网规模变大（数十上百座车站），不想逐站逐线手动点击设置时',
          cost: '批量改造会统一加入草案，确认前需核对总造价是否在预算内',
          entry: '主界面右下角满意度左侧 → 地铁芯'
        },
        lead: '「地铁芯」汇总了总览、线路管理、车站管理、列车管理、财务、票价管理、安检管理、统一建设标准与背景铁路，是中后期管理大型线网的核心效率工具。',
        howTo: [
          { tag: 'rule', text: '在「地铁芯 → 车站管理」中可按线路、规模或负荷筛选车站，批量升级站厅、加长站台、增设越行线或「一键开发盈利车站」TOD。' },
          { tag: 'rule', text: '在「地铁芯 → 统一建设标准」中设定屏蔽门（不装/半高/全高）、闸机档位、扶梯档位与无障碍电梯，新建站自动套用，老站支持全网一键批量改造。' },
          { tag: 'rule', text: '绘线与改站期间的所有建设类操作均先进入草案，支持撤销、重做与预览总造价后再统一确认建设。' }
        ],
        impacts: [
          { item: '重复操作量', effect: '全网批量装屏蔽门、配闸机、升 TOD 均可一键完成，大幅减轻后期微操' },
          { item: '财务可控性', effect: '批量操作均先显示预计总费用并进入草案，不会未经确认直接扣款' }
        ],
        planning: [
          { tag: 'advice', text: '建好第一条线后即可在「统一建设标准」里定好默认屏蔽门与闸机档位，后续几百座新站会自动按标准落成。' }
        ],
        faq: [
          { q: '为什么在地铁芯里改了站台长度或增设越行线，地图上还没立刻生效？', a: '所有涉及土建的改动都会先进入「草案」，回到地图或顶部草案栏点击确认建设后才会扣款并正式生效；改名、改色、票价、商务座与安检政策则立即生效。' }
        ],
        params: [
          { name: '统一标准屏蔽门默认档', value: '不装 / 半高(+3%) / 全高(+5%)', unit: '站台能力加成', scope: '新建默认与全网批量改造', cond: 'station-policy.js (screen: 0/1/2)' },
          { name: '闸机与垂直交通档位', value: '经济 / 标准 / 充足', unit: '3 档自动配置', scope: '标准模式车站设施', cond: 'station-policy.js (gates / vertical)' }
        ],
        mechanics: [
          '统一建设标准保存在 stationPolicy 中（默认 screen=2 全高、gates=1 标准、vertical=1 标准、lift=true），新站自动按该标准生成附属设施。'
        ],
        example: null,
        reality: [],
        related: ['game-modes', 'entry-facilities', 'security-check'],
        editorial: { status: '已核验', basis: 'js/v34-opsapp.js, js/station-policy.js (L6)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      // ==================== 批次 3：细化机制词条（总计 28 篇） ====================
      {
        id: 'WIKI-GS-02',
        slug: 'shortcuts-and-drafts',
        title: '草案系统、撤销重做与常用快捷键',
        category: 'getting-started',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['游戏入门', '草案', '快捷键'],
        aliases: ['撤销', '重做', 'Ctrl+Z', '没扣钱', '怎么确认建设'],
        diagramId: null,
        firstTip: {
          headline: '所有绘线、建站与车站土建改造都会先进入草案，可反复撤销对比后再一次性确认建设',
          useWhen: '规划整条新线、反复调整弯曲半径或核对总预算时',
          cost: '忘记点击确认建设时，草案内的线路与改站不会投入运营',
          entry: '屏幕顶部草案栏 → 撤销 / 重做 / 确认建设（或放弃草案）'
        },
        lead: '草案系统将「规划编辑」与「实际扣款建设」分离：你可以先在地图与车站设计器里自由画线、改弯、加长站台并查看总造价，满意后再一键确认建设。',
        howTo: [
          { tag: 'rule', text: '绘线、删站、修改车站土建结构时，顶部草案栏会实时累计本次预计总费用，且不立即扣除资金。' },
          { tag: 'rule', text: '随时使用顶部撤销 / 重做按钮（或 `Ctrl+Z` / `Ctrl+Y`）回退步骤；确认无误后点击「确认建设」一次性扣款生效。' },
          { tag: 'warn', text: '运营类调整（改线名/颜色、调整票价、开启商务座、调整安检政策）不经过草案，点击应用后立即生效。' }
        ],
        impacts: [
          { item: '误操作成本', effect: '确认建设前可零成本任意撤销、挪动控制点或整体放弃' },
          { item: '车站设计器联动', effect: '在设计器内点击「加入草案」后，需回到主界面草案栏统一确认建设' }
        ],
        planning: [
          { tag: 'advice', text: '预算吃紧时，先在草案里把整条线路画完看总造价，若超预算可直接撤销最后几站，优先建设客流最核心的前半段。' }
        ],
        faq: [
          { q: '为什么我在车站设计器点了「加入草案」，回到地图发现还没变？', a: '「加入草案」只是把单站修改并入全网待建草案，还需在主界面顶部草案栏点击最终「确认建设」才会扣款落地。' }
        ],
        params: [],
        mechanics: ['草案内部维护一份独立的待建线网副本（g.draft.net），确认建设时再与正式线网合并并触发重编译。'],
        example: null,
        reality: [],
        related: ['game-modes', 'metro-core-and-layers'],
        editorial: { status: '已核验', basis: 'js/v34-opsapp.js (drawDraft), js/v34-metro.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-CM-02',
        slug: 'background-rail',
        title: '背景铁路与枢纽换乘',
        category: 'city-map',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '仅在包含既有国铁/市域铁/机场快线的城市剧本中出现。',
        tags: ['城市与地图', '背景铁路', '国铁换乘'],
        aliases: ['国铁', '火车站', '既有铁路', '背景线路', '接管'],
        diagramId: null,
        firstTip: {
          headline: '背景铁路是城市中由国铁或既有运营商运行的外部轨道线，地铁接入其车站可形成大型枢纽',
          useWhen: '想快速承接火车站、远郊通勤铁路的既有客流，或查看外部线网走向时',
          cost: '背景铁路不由玩家直接调车（除非剧本开放接管），需注意衔接站厅规模以免换乘爆棚',
          entry: '地铁芯 → 背景铁路'
        },
        lead: '许多大都市剧本内置了现实中的国铁干线、市域通勤铁路或既有郊区线作为「背景铁路」。它们独立承担部分跨区出行，并与玩家修建的地铁网在换乘站互通客流。',
        howTo: [
          { tag: 'rule', text: '在「地铁芯 → 背景铁路」可查看当前城市已开通的背景铁路线路、发车间隔与客流分担情况。' },
          { tag: 'rule', text: '将你的地铁车站直接建在背景铁路车站位置（或相邻换乘范围内），乘客即可在地铁与背景铁路之间自动换乘。' }
        ],
        impacts: [
          { item: '大站客流导入', effect: '接入火车站与市域铁路枢纽能迅速为新地铁线带来大量换乘客流' },
          { item: '安检豁免', effect: '全网安检政策不影响背景铁路自身运营与站内换乘（station-policy.js）' }
        ],
        planning: [
          { tag: 'advice', text: '早期资金有限时，善用既有背景铁路当“免费远郊快线”，把地铁修到背景铁路枢纽站做接驳，往往比自己花巨资拉 25 公里郊区线回本更快。' }
        ],
        faq: [
          { q: '背景铁路会吃我的日常运营维护费吗？', a: '不会。未接管的背景铁路独立运行，不消耗玩家的地铁运营成本，其票款也不计入玩家收入。' }
        ],
        params: [],
        mechanics: ['背景铁路参与全城多方式路径搜索，并作为独立节点接入乘客的门到门出行链。'],
        example: null,
        reality: [
          { place: '东京 JR 山手线/中央线、巴黎 RER、伦敦 Overground', text: '超大型都市圈的轨道交通往往由“市中心高密度地铁 + 既有国铁/市域铁”共同构成双层网络。' }
        ],
        related: ['population-jobs-demand', 'cross-platform-transfer', 'security-check'],
        editorial: { status: '已核验', basis: 'js/v34-bgnet.js, js/station-policy.js (L22)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-LB-03',
        slug: 'loop-and-shuttle',
        title: '环线与单线摆渡',
        category: 'line-build',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['线路建设', '环线', '单线摆渡'],
        aliases: ['环线', '内环', '外环', '摆渡线', '小支线'],
        diagramId: null,
        firstTip: {
          headline: '环线首尾闭合串联多条放射线，减少市中心换乘压力；单线摆渡适合极低客流短支线省钱',
          useWhen: '城市已有多条放射线需要横向联络（修环线），或短距离低客流接驳（用摆渡）时',
          cost: '环线不支持区间小交路折返，且过早修建外围环线容易客流不足',
          entry: '绘线时将终点连回起点形成环线；运营页可按单向低频配置短支线'
        },
        lead: '环线将线路首尾相连，使乘客无需绕经市中心即可跨放射线换乘；单线/短支线摆渡则用极少配车完成 2～4 站的短途接驳。',
        howTo: [
          { tag: 'rule', text: '绘线时将最后一个区间直接吸附回本线起点站，系统自动识别为「环线」，按内外环双向连续运转（无需终点站折返时间）。' },
          { tag: 'warn', text: '环线在交路管理中不支持设置区间小交路，仅支持跳站大站快车。' }
        ],
        impacts: [
          { item: '市中心换乘减压', effect: '环线将原本必须在市中心集中换乘的客流分流至外围各换乘点' },
          { item: '周转效率', effect: '环线无终点折返停顿，但单圈总里程较长，需注意整圈均衡配车' }
        ],
        planning: [
          { tag: 'advice', text: '通常建议先建成 3～4 条穿越市中心的放射干线，再在换乘需求开始外溢时修建环线；只有 1 条线时修大环线很难支撑造价。' }
        ],
        faq: [
          { q: '为什么环线的一半区间很挤、另一半很空，却不能设小交路？', a: '规则限定环线交路仅支持跳站快车。若半环客流差距过大，可将环线拆成两条独立半环或改用 U 形/C 形非闭合线路。' }
        ],
        params: [],
        mechanics: ['环线编译后首尾连通无折返等待时间（turnaround = 0）；非环线两端按折返时间参与周转计算。'],
        example: null,
        reality: [
          { place: '上海 4 号线、北京 2/10 号线、东京山手线、莫斯科环状线', text: '成熟大型线网普遍靠 1～2 条环线串联全部放射干线，形成网格化换乘骨架。' }
        ],
        related: ['short-turn', 'turnback-track', 'shared-track'],
        editorial: { status: '已核验', basis: 'js/v34-metro.js (M.svcStops, loop)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-ST-03',
        slug: 'transfer-modes',
        title: '换乘方式总览（站厅 / 直连 / 同台）',
        category: 'station-design',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属（简洁规划模式自动处理换乘）。',
        tags: ['车站设计', '换乘', '标准模式'],
        aliases: ['站厅换乘', '节点直连', '单直连', '双直连', '换乘方式怎么选'],
        diagramId: 'transfer-modes',
        firstTip: {
          headline: '站厅换乘最自由、节点直连兼顾速度与线形、同台换乘配对方向最快但可能改弯线路',
          useWhen: '新建换乘站或既有换乘站出现换乘排队与耗时过长时',
          cost: '直连需增建联络通道费用；同台可能强行掰弯其中一条线路导致直行乘客变慢',
          entry: '车站设计器 → 换乘 → 选择对应两线换乘关系'
        },
        lead: '标准模式下，任意两条相交线路之间可在「站厅换乘」「节点直连（单节点 / 双节点）」「同台换乘」之间自由切换，三者在步行时间、承载上限与线路几何影响上各有取舍。',
        howTo: [
          { tag: 'rule', text: '打开「车站设计器 → 换乘」，选中任意两线换乘行，直接切换站厅 / 直连 / 同台，并在底部预估栏查看换乘时间、承载上限与列车改弯耗时变化。' },
          { tag: 'rule', text: '三线及以上多线枢纽支持点击顶部「自动分组同台」或逐组配置，各组之间仍可通过直连通道或站厅衔接。' }
        ],
        impacts: [
          { item: '站厅换乘', effect: '完全保留原有线路走向与高承载上限，但步行经站厅耗时最长' },
          { item: '节点直连（单 / 双节点）', effect: '不改变线路走向，大幅缩短换乘步行；单节点 1.4 万/时、双节点 2.6 万/时' },
          { item: '同台换乘', effect: '配对方向跨台直达（约 15～35 秒），整站换乘上限 +35%，但大夹角强行平行会导致弯道限速' }
        ],
        planning: [
          { tag: 'advice', text: '小换乘客流（< 5,000 人/时）通常保持站厅换乘即可；大夹角十字交叉且换乘客流高时优先节点直连；小夹角顺向并线且主方向换乘集中时再选同台。' }
        ],
        faq: [
          { q: '什么时候需要把单节点直连升成双节点直连？', a: '当该组换乘的单节点通道负荷率接近或超过 80%（约 1.1 万/时以上）出现排队延误时，升级双节点（2.6 万/时）可立即消除通道瓶颈。' }
        ],
        params: [
          { name: '单节点直连能力', value: '14,000', unit: '人/时', scope: '单对直连通道', cond: 'station-flow.js' },
          { name: '双节点直连能力', value: '26,000', unit: '人/时', scope: '双节点直连通道', cond: 'station-flow.js' },
          { name: '同台换乘能力上限加成', value: '+35%', unit: '整站换乘上限', scope: '存在同台关系时', cond: 'station-flow.js' }
        ],
        mechanics: ['站内换乘路径按实际平面/垂直距离（平地步行 85 m/min）加上对应通道的排队延误 Model.queueMin 计算。'],
        example: null,
        reality: [],
        related: ['cross-platform-transfer', 'platform-types', 'entry-facilities'],
        editorial: { status: '已核验', basis: 'js/station-flow.js, js/station-design.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-ST-05',
        slug: 'turnback-track',
        title: '折返线（站后 / 站中折返）',
        category: 'station-design',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属配线（车站设计器 → 配线）。',
        tags: ['车站设计', '配线', '折返线', '标准模式'],
        aliases: ['站后折返', '站中折返', '折返时间', '小交路折返'],
        diagramId: 'turnback-track',
        firstTip: {
          headline: '在终点站或小交路折返站增设专用折返轨道，缩短列车折返耗时并提高折返能力',
          useWhen: '高密度干线终点站或大小交路折返端点周转紧张时',
          cost: '增加配线土建成本与车站纵向/横向空间，且与越行线互斥',
          entry: '车站设计器 → 配线 → 站后折返 / 站中折返'
        },
        lead: '折返线为终点站与小交路端点提供独立于正线的列车换向存车轨道（站后折返 tail tracks 或站中折返 pocket track），减少折返列车对正线发车间隔的干扰。',
        howTo: [
          { tag: 'rule', text: '进入「车站设计器 → 配线」，选择目标线路，在配线类型中勾选「站后折返」或「站中折返」，加入草案并确认建设。' },
          { tag: 'warn', text: '同一站台单线只能在普通双线、双岛四线越行、站后折返、站中折返中四选一。' }
        ],
        impacts: [
          { item: '基础折返时间基准', effect: '全网默认终点折返基准 150 秒（2 分 30 秒），配线优化可改善高密度端点周转' },
          { item: '小交路运行稳定性', effect: '在繁忙区段两端设置折返线，配合小交路可高频加密核心区发车' }
        ],
        planning: [
          { tag: 'advice', text: '普通低频终点站无需专门花钱修折返线；仅在高频主干线终点站或计划长期开行大密度小交路的端点站优先配置。' }
        ],
        faq: [
          { q: '站后折返和站中折返在游戏里有什么区别？', a: '站后折返（tail）延伸在站台端头之外，适合终点站；站中折返（pocket）夹在双线正线中间，适合中间站开行小交路时列车不跨正线直接折返。' }
        ],
        params: [
          { name: '基准折返时间 turnaround', value: '150', unit: '秒', scope: '非环线终点折返', cond: 'v34-config.js (L103)' },
          { name: '可选配线类型', value: 'normal / passing / tail / pocket', unit: '4 选 1', scope: '单线单站', cond: 'station-design.js' }
        ],
        mechanics: ['列车完整周转时间 = 双向区间运行时间 + 停站总时间 + 两端折返时间；折返时间越短，同等配车数能维持的发车频率越高。'],
        example: null,
        reality: [
          { place: '上海 2 号线淞虹路站、北京 10 号线车道沟站', text: '大城市干线中间折返站普遍采用站中折返线（双岛三线或中置存车线），确保区间车折返时不阻挡全程大交路直通列车。' }
        ],
        related: ['short-turn', 'passing-track', 'headway-and-signal'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (L103), js/station-design.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-ST-07',
        slug: 'station-exits',
        title: '出入口布置与站外步行覆盖',
        category: 'station-design',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard'],
        modeNote: '标准模式专属（简洁规划模式按站心辐射自动计算覆盖）。',
        tags: ['车站设计', '出入口', '覆盖范围', '标准模式'],
        aliases: ['站口', 'A口', 'B口', '出入口通道', '步行距离'],
        diagramId: 'station-exits',
        firstTip: {
          headline: '在主干道两侧或周边大型商圈延伸出入口，缩短居民进站步行距离并分摊进出站客流',
          useWhen: '车站紧邻商业体/医院/社区但隔着马路或地块，或单口进出站拥堵时',
          cost: '增加出入口与地下通道建设费用，过长通道也会增加站内步行时间',
          entry: '车站设计器 → 站口（出入口） → 在画布放置或拖动站口'
        },
        lead: '出入口连接地面街道与地下/高架站厅。合理分散在十字路口四角或延伸至高密度建筑旁的出入口，既能降低地面步行接驳时间，也能提升车站有效进出站通行能力。',
        howTo: [
          { tag: 'rule', text: '进入「车站设计器 → 站口」，点击新增出入口并在地图上选定地面落点，加入草案并确认建设。' },
          { tag: 'rule', text: '拖动既有出入口可调整开口位置与通道长度，避开水体或障碍物。' }
        ],
        impacts: [
          { item: '周边接驳步行时间', effect: '出入口直接落点在客流密集街区一侧，可减少乘客地面绕行' },
          { item: '进出站通道吞吐', effect: '多出入口分流有助于避免高峰期所有乘客挤在单一通道口' }
        ],
        planning: [
          { tag: 'advice', text: '大型换乘枢纽通常配置 4 个以上分布在路网不同象限的出入口；普通郊区小站保留 2 个即可，不必过度拉长地下通道。' }
        ],
        faq: [
          { q: '出入口拉得越远越好吗？', a: '不是。虽然地面落点离远端街区更近，但地下通道本身的步行距离同样计入进站耗时（85 m/min），过长通道造价高且体验未必更好。' }
        ],
        params: [
          { name: '站内通道步行速度', value: '85', unit: 'm/min', scope: '出入口通道与站厅', cond: 'station-flow.js' }
        ],
        mechanics: ['乘客门到门时间包含「地面走到最近出入口 + 出入口通道步行至站厅 + 安检/闸机 + 下站台」。'],
        example: null,
        reality: [],
        related: ['entry-facilities', 'population-jobs-demand', 'cross-platform-transfer'],
        editorial: { status: '已核验', basis: 'js/station-flow.js, js/station-design.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-FL-02',
        slug: 'train-types-gauge',
        title: '车型、制式与最高速度',
        category: 'fleet',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['列车与车队', '车型', '市域快线', '速度'],
        aliases: ['A型车', 'B型车', '市域车', '120km/h', '160km/h', '买什么车'],
        diagramId: null,
        firstTip: {
          headline: '不同年代解锁不同容量与速度等级的地铁/市域车型，需与站距和线路半径匹配',
          useWhen: '新开通郊区快线、老线运力见顶或进入新年代解锁高容量/高速车型时',
          cost: '高速大载客车型购车价与日均运维费更高；站距太短或弯道太急会浪费极速',
          entry: '地铁芯 → 列车管理 / 线路详情 → 车型选择'
        },
        lead: '车辆库随历史年代逐步解锁普速地铁（80 km/h）、中速干线（100 km/h）与市域快线（120～160 km/h）等不同制式与载客等级的车型。',
        howTo: [
          { tag: 'rule', text: '在「地铁芯 → 线路管理 → 线路详情」或「列车管理」中为目标线路选定车型并购买/替换车队。' },
          { tag: 'rule', text: '汰换老旧车型时，出售旧列车可收回一定残值（计入月度账本「出售列车」项）。' }
        ],
        impacts: [
          { item: '单节载客量', effect: '大容量宽体车型（如 A 型车）在同等编组和间隔下可显著提升小时运力' },
          { item: '商务座速度加成', effect: '设计速度 ≥100 km/h 与 ≥120 km/h 的快线享有更高的商务座升舱与诱增系数' },
          { item: '弯道与站距制约', effect: '高速车型必须配合大站距与大半径弯道才能真正跑出高旅行速度' }
        ],
        planning: [
          { tag: 'advice', text: '市中心 1 km 站距的加密线买 80 km/h 大容量车型性价比最高；3～5 km 大站距机场/远郊线再上 120～160 km/h 市域车型。' }
        ],
        faq: [
          { q: '为什么 1920 年代看不到 120 km/h 或 8 节现代车型？', a: '车型严格按历史年代逐步解锁，随着时间推进，现代高速与大载客车型会自动出现在购车列表里。' }
        ],
        params: [
          { name: '商务座快线速度档位', value: '100 / 120', unit: 'km/h', scope: '商务座升舱与诱增加成', cond: 'v34-sim.js (L4010)' }
        ],
        mechanics: ['区间实际最高速度 = min(车型最高速度, 区间敷设限速, 局部弯道限速 3.9√R)。'],
        example: null,
        reality: [],
        related: ['train-models-consist', 'alignment-elevation', 'business-class'],
        editorial: { status: '已核验', basis: 'js/v34-config.js, js/v34-sim.js (L4010)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-OP-05',
        slug: 'fare-policy',
        title: '票制管理与票价敏感度',
        category: 'operations',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['运营组织', '票价管理', '里程计价'],
        aliases: ['一票制', '分段计价', '涨价', '降价', '票价太贵'],
        diagramId: null,
        firstTip: {
          headline: '在全网统一选择一票制或按里程分段计价，平衡票款收入与市民出行意愿',
          useWhen: '线网向远郊扩张、运营成本上升，或满意度提示票价负担过重时',
          cost: '票价高于城市物价参考值时，乘客抵触情绪会呈平方级上升并大量流失至地面道路',
          entry: '地铁芯 → 票价管理'
        },
        lead: '票价直接影响两件事：公司每日票款收入，以及居民是否愿意坐地铁。游戏支持「一票制」与「里程计价」，并内置非线性的票价敏感度曲线。',
        howTo: [
          { tag: 'rule', text: '进入「地铁芯 → 票价管理」，选择「一票制」或「里程计价」，拖动起步价、递进里程与封顶价后立即生效。' },
          { tag: 'rule', text: '对于机场线或市域快线，可在线路详情页单独叠加「快线附加票价」而不抬高全网普线票价。' }
        ],
        impacts: [
          { item: '一票制', effect: '短途略贵、超长途极划算；适合早期小线网或鼓励郊区通勤' },
          { item: '里程计价（默认起步 6 km，每 6 km +0.5，封顶 2.5 倍）', effect: '按乘距公平收费，大型城市线网中通常能在不吓跑短途客的前提下提高总票款' },
          { item: '高价惩罚（fareOver = 25）', effect: '票价超过城市物价参考票价后，等效时间惩罚按 ln² 急剧放大' }
        ],
        planning: [
          { tag: 'advice', text: '线网建成 3 条以上且平均乘距拉长后，从一票制切换为温和的里程计价，通常能显著改善现金流同时保住客流分担率。' }
        ],
        faq: [
          { q: '为什么我把票价翻倍，总收入反而下降了？', a: '因为超过参考票价后触发了二次方超价惩罚（fareOver = 25），大量价格敏感乘客改乘公交或开车，客流暴跌抵消了单价上涨。' }
        ],
        params: [
          { name: '默认起步与阶梯 fareDist', value: '起步 6 km / 每 6 km +0.5 / 封顶 2.5×', unit: '默认倍率', scope: '里程计价', cond: 'v34-config.js (L190)' },
          { name: '票价敏感度 fareSens / fareOver', value: '10.8 / 25', unit: '等效分钟系数', scope: '路径广义时间', cond: 'v34-config.js (L197 · Model.fareMinutes)' }
        ],
        mechanics: [
          '票价折算时间（v34-config.js L196）：票价与城市物价参考票价之比每翻一倍，约多计 fareSens × 0.69 分钟；超过参考票价后额外叠加 fareOver × ln²(比值)。'
        ],
        example: null,
        reality: [],
        related: ['fares-and-subsidy', 'business-class', 'satisfaction-and-goals'],
        editorial: { status: '已核验', basis: 'js/v34-config.js (L188-197)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-FN-02',
        slug: 'tod-and-property',
        title: 'TOD 车站商业开发',
        category: 'finance',
        sinceVersion: '2.5',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式均可一键批量开发盈利车站。',
        tags: ['财政与经营', 'TOD', '车站商业'],
        aliases: ['商铺', '租金', '商业开发', '一键开发盈利车站', '物业'],
        diagramId: null,
        firstTip: {
          headline: '在客流旺盛的车站开发多级 TOD 商业，获取长期稳定的广告与商铺租金净现金流',
          useWhen: '核心车站客流稳定、手头有结余资金想建立抗周期稳定收益时',
          cost: '开发需要前期一次性投入与每月商业维护费；低客流冷门站强行开发会倒贴维护费',
          entry: '地铁芯 → 车站管理 → TOD 批量筛选（一键开发盈利车站）'
        },
        lead: 'TOD（以公共交通为导向的商业开发）让你在车站内及周边配套商业与物业，把站内人流转化为持续的租金与广告收入。在标准模式下，TOD 等级还会自动联动生成对应规模的站内商铺，不重复计费。',
        howTo: [
          { tag: 'rule', text: '打开「地铁芯 → 车站管理」，在底部 TOD 批量工具中选择目标等级，点击「一键开发盈利车站（N）」即可自动筛出净收益 > 0 且有限回本的车站并批量加入草案。' },
          { tag: 'rule', text: '也可以在单个车站详情页单独查看各等级 TOD 的预期月租金、维护费与回本年限。' }
        ],
        impacts: [
          { item: '月度商业收入', effect: '计入财务账本「车站商业（广告与租金）」，与客流规模直接挂钩' },
          { item: '商业维护费', effect: '单独列在「车站商业运营与维护」，冷清车站可能收不抵支' },
          { item: '站内商铺统一', effect: 'TOD 等级决定默认商业设施，避免 TOD 与站内商铺重复扣费或重复算租' }
        ],
        planning: [
          { tag: 'advice', text: '优先用「一键开发盈利车站」挑出高客流核心站开发，既省去逐站核算的麻烦，也能避免把钱砸进亏损冷门站。' }
        ],
        faq: [
          { q: '为什么选了 3 级 TOD 后，「一键开发盈利车站」显示只有寥寥几座？', a: '高等级 TOD 的一次性投入与月维护费大幅上升，只有客流足够大的顶级枢纽才能跑出正净收益，系统自动过滤了会亏钱的车站。' }
        ],
        params: [
          { name: '批量盈利筛选条件', value: 'net > 0 且回本年数有限', unit: '单站核算', scope: '地铁芯批量 TOD', cond: 'v34-opsapp.js (L999-1000)' }
        ],
        mechanics: ['TOD 月净收益 = 车站商业租金与广告收入 − 商业运营与维护费，直接并入一般资金池。'],
        example: null,
        reality: [
          { place: '港铁「铁路+物业」模式（MTR Rail plus Property）、东京涩谷/新宿私铁百货', text: '港铁与日本私铁长期依靠上盖物业和车站商业弥补纯票务收支缺口，是全球少数能实现长期盈利的城市轨道交通运营商。' }
        ],
        related: ['fares-and-subsidy', 'metro-core-and-layers', 'population-jobs-demand'],
        editorial: { status: '已核验', basis: 'js/v34-opsapp.js (L946-1017), js/v34-pages.js (L2496-2501)', lastCheck: '2026-12-29 · Starry 2.99.5' }
      },

      {
        id: 'WIKI-TL-02',
        slug: 'data-layers-network-map',
        title: '数据图层、3D 视角与线网图',
        category: 'tools',
        sinceVersion: '2.4',
        untilVersion: null,
        verifiedVersion: '2.99.5',
        modes: ['standard', 'lite'],
        modeNote: '标准模式与简洁规划模式通用。',
        tags: ['实用工具', '数据图层', '3D视角', '线网图'],
        aliases: ['满载率图层', '人口图层', '3D', '列车跟随', '地铁线网图'],
        diagramId: null,
        firstTip: {
          headline: '善用人口、就业、服务缺口与满载率图层定位问题，随时切换 3D 沙盘或跟随列车巡游',
          useWhen: '规划新线找走廊、排查全网最红拥堵段，或欣赏建成后的城市与列车时',
          cost: '长时间保持 3D 高负载缩放可能略增显卡开销，大规模编辑建议在 2D 平面完成',
          entry: '主界面左下角图层栏 / 右上角 2D·3D 切换与线网图按钮'
        },
        lead: '游戏内置多套数据可视化图层与独立的线网图导出视图：2D 图层用于精准规划与瓶颈诊断，3D 沙盘与列车跟随视角用于直观观察城市天际线、高架与跨江运行。',
        howTo: [
          { tag: 'rule', text: '规划新线前依次切换「人口」「就业」「地铁服务缺口」图层；运营排查时切换「满载率 / 客流」图层一眼锁定爆红区段。' },
          { tag: 'rule', text: '切换至 3D 视角后，点击运行中的任意列车即可进入「列车跟随视角」沿线巡游。' }
        ],
        impacts: [
          { item: '规划效率', effect: '先看图层再绘线，能避免把昂贵的地下线修到低人口空地' },
          { item: '瓶颈排查', effect: '满载率热力颜色直接指出全网最需要加车、开小交路或修平行分流线的区段' }
        ],
        planning: [
          { tag: 'advice', text: '养成「每通一条新线后切一次满载率图层」的习惯，能提前发现被新线客流冲爆的老线区间。' }
        ],
        faq: [
          { q: '为什么 2D 和 3D 切换不会影响游戏进度或草案？', a: '2D 与 3D 只是同一份线网与模拟数据的不同渲染视图，随时切换都不会丢失正在编辑的草案。' }
        ],
        params: [],
        mechanics: ['2D 地图与 3D 渲染共享同一份实时高程与列车轨迹数据。'],
        example: null,
        reality: [],
        related: ['population-jobs-demand', 'crowding-and-delay', 'metro-core-and-layers'],
        editorial: { status: '已核验', basis: 'js/metro3d.js, js/actors3d.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
