'use strict';
// Starry Metro Wiki · 核心机制扩展包（第一优先级 12 篇源码核验词条 + 25 项游戏数据字典 + 22 组问题速查）
// 紧随 js/manual-data.js 加载，自动并入 CM.ManualData，三端共用。
(function (root) {
  const CM = root.CM;
  if (!CM || !CM.ManualData) return;
  const D = CM.ManualData;

  // 1. 补齐至 12 大分类：新增「城市与剧本指南」「游戏数据字典」
  const extraCats = [
    { id: 'city-guides', name: '城市与剧本指南', icon: '🏙️', desc: '柏林、广佛、上海、首尔、香港、澳珠、重庆等特殊玩法' },
    { id: 'glossary', name: '游戏数据字典', icon: '📊', desc: '25 项核心指标的定义、单位、公式、统计范围与算例' }
  ];
  for (const c of extraCats) {
    if (!D.categories.some(x => x.id === c.id)) D.categories.push(c);
  }

  // 2. 扩充「你遇到了什么问题？」至 22 组（覆盖建设 / 运营 / 客流 / 经营四大类）
  D.problems = [
    // 客流方面
    { id: 'prob-share-low', group: '客流', symptom: '地铁已经覆盖全城，分担率为什么还是很低？', checkFirst: '先核对地铁门到门时间与地面车速对比、票价是否高于参考价，以及是否存在大绕路或长换乘', links: ['metro-share', 'mode-choice', 'fare-policy'] },
    { id: 'prob-new-line-boost', group: '客流', symptom: '新建一条线路后，为什么其他老线的客流反而增加了？', checkFirst: '先核对换乘站导入客流：新线把原本开车的人群接进线网，带来了跨线换乘的「成网效应」', links: ['od-demand', 'route-choice', 'crowding-and-delay'] },
    { id: 'prob-near-no-cov', group: '客流', symptom: '地图上离车站很近，为什么显示没有地铁覆盖？', checkFirst: '先核对中间是否存在河流、铁路或高架阻隔，导致实际步行路网绕行超出步行范围', links: ['coverage-and-gaps', 'station-exits'] },
    { id: 'prob-weekend-high', group: '客流', symptom: '为什么周末客流有时和工作日接近甚至局部更高？', checkFirst: '先切换周末视角查看商业区、景区、枢纽接驳客流：周末非通勤（购物/休闲）出行显著上升', links: ['weekday-weekend', 'od-demand'] },
    { id: 'prob-entry-queue', group: '客流', symptom: '进站要排长队，但车厢里还有空位', checkFirst: '先核对站厅规模、出入口/闸机负荷以及是否开启了高严格度安检', links: ['entry-facilities', 'security-check'] },
    { id: 'prob-xfer-slow', group: '客流', symptom: '换乘站排长队，或设了同台换乘后仍有一半人走很久', checkFirst: '先核对换乘通道负荷率与四个方向各自的换乘客流去向', links: ['cross-platform-transfer', 'transfer-modes'] },

    // 运营方面
    { id: 'prob-buy-no-cap', group: '运营', symptom: '买了几十列车，为什么还是提示运力不足？', checkFirst: '先核对两项：① 线路是否已顶到同轨信号发车上限（30/34/38 列/时）；② 买的车是否只停在车库未分配上线或卡在共线段', links: ['frequency-capacity-trains', 'headway-and-signal', 'shared-track'] },
    { id: 'prob-speed-no-change', group: '运营', symptom: '提高了线路或车型最高速度，实际运行时间几乎没变化？', checkFirst: '先核对站距是否过短（未加速到极速就刹车）以及沿线是否存在小半径急弯限速', links: ['alignment-elevation', 'train-types-gauge'] },
    { id: 'prob-short-ends-crowd', group: '运营', symptom: '开了小交路后，线路两端反而更挤或候车变长？', checkFirst: '先核对小交路与全程大交路的班次分配：全线信号名额固定，区间车太密会挤压大交路班次', links: ['short-turn', 'headway-and-signal'] },
    { id: 'prob-crowd-mid', group: '运营', symptom: '线路中段挤爆，两端却很空', checkFirst: '先查看同一高峰时段该线路各区段的满载率分布', links: ['short-turn', 'crowding-and-delay'] },
    { id: 'prob-express-slow', group: '运营', symptom: '开了大站快车，快车依然很慢或小站上不去车', checkFirst: '先核对快慢车沿线是否设有越行站（且快车跳过该站），以及各小站实际停靠班次', links: ['passing-track', 'express-service'] },
    { id: 'prob-consist-stuck', group: '运营', symptom: '站台已经升级，为什么线路还是买不了 8 节车？', checkFirst: '先到地铁芯按线路筛选全部停靠站，检查是否漏了一座短站台', links: ['train-models-consist', 'platform-types'] },

    // 建设方面
    { id: 'prob-straight-curve', group: '建设', symptom: '线路看起来很直，为什么仍提示弯道限速？', checkFirst: '先核对车站前后接轨处是否出现折角或同台改造强行拉偏产生了小半径圆弧', links: ['alignment-elevation', 'cross-platform-transfer'] },
    { id: 'prob-river-cost', group: '建设', symptom: '为什么跨河或穿老城区时造价突然暴涨？', checkFirst: '先核对区间是否进入深水隧道、老城保护区或高密度拆迁区', links: ['alignment-elevation', 'shortcuts-and-drafts'] },
    { id: 'prob-cross-no-xfer', group: '建设', symptom: '两条线在地图上交叉了，为什么没有形成换乘站？', checkFirst: '线路只是空间交叉并不会自动换乘，必须在交汇处吸附到同一座车站节点', links: ['transfer-modes', 'shortcuts-and-drafts'] },
    { id: 'prob-region-locked', group: '建设', symptom: '外围新区画不了线或显示未开放？', checkFirst: '先查看区域开放年份与提前开放条件，部分片区随历史年代逐步解锁', links: ['region-unlock-growth', 'population-jobs-demand'] },
    { id: 'prob-too-complex', group: '建设', symptom: '车站细节太多管不过来，只想专心画线和运营', checkFirst: '先核对是否开启「统一建设标准」自动配置，或改用「简洁规划」模式', links: ['game-modes', 'metro-core-and-layers'] },

    // 经营方面
    { id: 'prob-more-pax-less-profit', group: '经营', symptom: '客流增加了，为什么月度利润反而下降？', checkFirst: '先在月度账本核对新增配车的列车运营费、新开车站维护费、安检支出与债券利息', links: ['grants-and-settlement', 'fares-and-subsidy', 'security-check'] },
    { id: 'prob-fare-up-rev-down', group: '经营', symptom: '提高票价后，总票款收入反而下降了？', checkFirst: '先核对当前票价是否高于城市参考票价，触发了非线性超价惩罚导致客流流失', links: ['fare-policy', 'mode-choice'] },
    { id: 'prob-grant-drop', group: '经营', symptom: '政府拨款为什么突然变少了？', checkFirst: '先核对三项：① 满意度是否下降；② 一般资金结余是否触发了资金沉淀核减；③ 是否有到期事件修正', links: ['grants-and-settlement', 'satisfaction-and-goals'] },
    { id: 'prob-sat-stuck', group: '经营', symptom: '市民满意度一直上不去怎么办？', checkFirst: '先核对全城平均通勤时间、最拥挤线路满载率、服务缺口与票价负担分项', links: ['satisfaction-and-goals', 'commute-time', 'road-congestion'] },
    { id: 'prob-biz-rev', group: '经营', symptom: '开了商务座反而运力吃紧或感觉没多赚钱', checkFirst: '先核对本线高峰满载率、线路长度与列车最高设计速度', links: ['business-class', 'train-types-gauge'] }
  ];

  // 3. 第一优先级：12 篇核心游戏机制词条（全部沿源码调用链核验）
  const coreEntries = [
    {
      id: 'WIKI-DM-02',
      slug: 'mode-choice',
      title: '居民如何选择出行方式',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式底层交通模型完全一致。',
      tags: ['客流与交通', '方式选择', 'Logit', '核心机制'],
      aliases: ['开车', '坐地铁', '步行', '公交接驳', '为什么不坐地铁', 'Logit'],
      diagramId: null,
      firstTip: {
        headline: '居民按「广义出行时间」在地铁、汽车/路面交通与步行间通过 Logit 概率分配，并非非黑即白',
        useWhen: '想理解为什么修好地铁仍有人开车，或为何提升车速/降票价能撬动客流时',
        cost: '步行、候车与换乘的时间权重远高于车内乘车时间，任何一环过长都会把乘客推回汽车',
        entry: '客流机制基础（对照地图满载率与通勤时间观察结果）'
      },
      lead: '游戏中每一位居民在出发前都会比较「乘地铁」与「路面交通/步行」的广义出行时间，再用 Logit 概率公式分配出行比例。哪怕地铁比开车略慢，也会有一部分人选择地铁；反之即使地铁更快，也不会 100% 吸走所有汽车。',
      howTo: [
        { tag: 'rule', text: '系统在工作日与周末、四个时段分别计算各起终点对（OD）的地铁广义时间 T_m 与汽车广义时间 T_c，代入 Logit 灵敏度 θ = 0.065 得出地铁分担概率。' },
        { tag: 'rule', text: '地铁一侧包含固有偏好减免 metroAsc = 6 分钟（准点、不受路面堵车影响）；往返火车站/机场的枢纽出行额外享有 hubAsc = 18 分钟偏好。' },
        { tag: 'rule', text: '汽车一侧包含固定停取车附加时间 carAccess = 4 分钟，加上实时道路拥堵后的行车时间与路口等灯时间。' }
      ],
      impacts: [
        { item: '站外步行时间（walkW = 1.6）', effect: '每多走 1 分钟等效于车内 1.6 分钟，站距过疏会显著劝退短途客' },
        { item: '候车时间（waitW = 1.5）', effect: '每多等 1 分钟等效于车内 1.5 分钟，发车间隔太长会直接拉低分担率' },
        { item: '公交/单车接驳（feeder）', effect: '步行圈外 4 km 内最多 45% 居民愿乘公交/骑车到最近车站换乘地铁（8 分 + 3 分/km）' },
        { item: '票价折算时间', effect: '高票价直接折算为额外分钟数加入地铁广义时间，削弱竞争力' }
      ],
      planning: [
        { tag: 'advice', text: '想把开车族拉进地铁，不要只盯着提高列车最高速度：缩短站外步行、加密发车间隔（降候车）、消除换乘与安检排队，在广义时间账上往往比提速 10 km/h 更立竿见影。' }
      ],
      faq: [
        { q: '为什么汽车不堵车时，很多短途居民不坐地铁？', a: '短途 2～3 公里出行，地铁的两端步行（×1.6）+ 进站安检 + 候车（×1.5）往往就超过 15 分钟，而畅通道路开车加上 4 分钟停取车可能只要 10 分钟。' }
      ],
      params: [
        { name: 'Logit 灵敏度 theta', value: '0.065', unit: '1/分钟', scope: '地铁 vs 汽车方式划分', cond: 'v34-config.js (L195)' },
        { name: '步行 / 候车心理权重', value: '1.6 / 1.5', unit: '等效乘车分钟倍率', scope: '地铁广义时间', cond: 'walkW = 1.6, waitW = 1.5' },
        { name: '地铁固有偏好 metroAsc', value: '6', unit: '分钟（减免）', scope: '普通出行', cond: '火车站/机场枢纽出行为 hubAsc = 18 分钟' },
        { name: '汽车停取车附加 carAccess', value: '4', unit: '分钟', scope: '汽车广义时间', cond: 'v34-config.js (L206)' },
        { name: '公交/骑行接驳 feeder', value: '4 km / 上限 45%', unit: '8 分 + 3 分/km', scope: '居住地一端步行圈外', cond: '枢纽接驳 hubFeed 为 5 km / 60% / 6 分 + 2.5 分/km' }
      ],
      mechanics: [
        '二项 Logit 概率公式（v34-sim.js）：P_metro = 1 ÷ (1 + exp(θ × (T_metro_eff − T_car_eff)))，其中 θ = 0.065。当两者等效广义时间相等时分担率约 50%；地铁快 10 分钟时约 65.7%；快 20 分钟时约 78.6%。',
        '地铁广义时间 T_metro = 步行×1.6 + 进站/安检 + 候车×1.5 + 乘车 + 换乘惩罚 + 排队延误 + 票价折算分钟 − metroAsc。'
      ],
      example: {
        note: '代入实码 θ = 0.065 观察等效时间差（T_car − T_metro）对应的地铁分担概率：',
        rows: [
          ['地铁比汽车慢 10 分钟', '1 / (1 + e^(0.65))', '34.3%', '仍有约三成居民因不愿开车/拥堵选地铁'],
          ['地铁与汽车时间打平', '1 / (1 + e^0)', '50.0%', '两者平分秋色'],
          ['地铁比汽车快 15 分钟', '1 / (1 + e^(-0.975))', '72.6%', '核心高拥堵走廊的典型高分担状态']
        ],
        conclusion: '由于 Logit 是连续 S 形曲线，即使地铁覆盖 100%，也很难把所有汽车出行压到零；同理，只要地铁在某些走廊略微领先，就能稳定吃下过半客流。'
      },
      reality: [],
      related: ['route-choice', 'metro-share', 'road-congestion', 'fare-policy'],
      editorial: {
        status: '已核验',
        basis: 'js/v34-config.js (L195-218), js/v34-sim.js',
        watch: [
          { file: 'js/v34-config.js', expr: 'theta: 0.065', note: '方式选择 Logit 灵敏度变动时须更新算例' },
          { file: 'js/v34-config.js', expr: 'metroAsc: 6', note: '地铁固有偏好变动时须更新参数表' }
        ],
        lastCheck: '2026-12-29 · Starry 2.99.5'
      }
    },

    {
      id: 'WIKI-DM-03',
      slug: 'od-demand',
      title: '客流如何产生与分配（OD 需求）',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '重力模型', 'OD需求'],
      aliases: ['出行目的', 'OD', '客流来源', '重力模型', '火车站客流'],
      diagramId: null,
      firstTip: {
        headline: '全城出行按六类目的由小区人口、岗位与重点设施通过重力模型生成 OD 矩阵，而非凭空刷人',
        useWhen: '想弄清为何火车站/商圈自带巨量客流，或为何新建线路能激活老线客流时',
        cost: '把线路修在两端都缺少吸引点（岗位/商业/设施）的走廊上，无法凭空催生通勤需求',
        entry: '人口 / 就业 / 重点设施图层'
      },
      lead: '游戏采用经典的交通四阶段思想：先按居住人口与六类出行目的生成各小区的出发量，再按各目的地的就业岗位、商业设施与距离衰减（重力模型）分配出完整的起终点需求表（OD）。',
      howTo: [
        { tag: 'rule', text: '全城出行细分为 6 类目的：通勤（hw）、上学（sc）、购物与生活商务（sh）、医疗（md）、旅游休闲（lz）、交通枢纽接驳（hb）。' },
        { tag: 'rule', text: '机场、火车站、大型医院、高校、商圈等重要设施作为独立目的地节点参与重力分配，自带专属步行接驳点。' }
      ],
      impacts: [
        { item: '成网乘数效应', effect: '新线把原本无法通过地铁到达的 OD 对连通后，不仅新线有客流，还会经换乘站把增量客流灌入既有老线' },
        { item: '距离衰减', effect: '两地距离越远，自然产生的出行意愿越低，但高速快线缩短广义时间后可拉动更长距离的跨区出行' }
      ],
      planning: [
        { tag: 'advice', text: '选线不仅看「沿线人口」，更要看「两端能不能配对」：住宅大区配 CBD/产业园吃通勤（hw），老城配商圈/医院/学校吃全天平峰（sh/md/sc），串联火车站/机场吃高偏好枢纽客（hb）。' }
      ],
      faq: [
        { q: '为什么我在人口同样多的两个片区建站，一个日均 8 万，一个只有 1 万？', a: '客流取决于「能连到多少匹配的目的地」。日均 8 万的站大概率一车直达核心 CBD 或大枢纽，而 1 万的站所在线路可能只通向另一个纯住宅区。' }
      ],
      params: [
        { name: '六类出行目的 PK', value: 'hw / sc / sh / md / lz / hb', unit: '6 类独立分配', scope: 'OD 生成与分配', cond: 'v34-sim.js (L9)' },
        { name: '枢纽接驳额外偏好', value: 'hubAsc = 18 分钟', unit: '地铁时间减免', scope: '往返机场/火车站（hb）', cond: 'v34-config.js (L211)' }
      ],
      mechanics: [
        '每个小区作为出发点按人口和出行率产生各类目的出发量；目标小区与重点设施按岗位/吸引力除以广义出行阻抗的幂/指数衰减分配到达量。'
      ],
      example: null,
      reality: [],
      related: ['population-jobs-demand', 'mode-choice', 'weekday-weekend'],
      editorial: { status: '已核验', basis: 'js/v34-sim.js (L1-15), js/v34-config.js (L35-42)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-DM-04',
      slug: 'route-choice',
      title: '乘客如何选择进站与乘车路线',
      category: 'demand',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '路径选择', '选站', '换乘惩罚'],
      aliases: ['寻路', '为什么不坐新线', '绕路', '选站', '换乘惩罚'],
      diagramId: null,
      firstTip: {
        headline: '乘客并非只走唯一最短路，而是按各备选车站与备选路线的快慢概率分摊，超出最优 12 分钟不再考虑',
        useWhen: '修了平行分流线却发现老线依然很挤，或想理解换乘惩罚对路径选择的影响时',
        cost: '一次站内换乘自带基础心理惩罚（2.4 分钟起），站外换乘惩罚更高（6 分钟），会抑制多换乘绕行',
        entry: '客流寻路底层规则（结合满载率图层观察分流效果）'
      },
      lead: '当起终点之间存在多座可选车站或多条地铁走法（例如直达普线 vs 换乘一次的快线）时，系统不会把所有人一股脑塞进唯一最短路，而是用多路径 Logit 按耗时差平滑分摊客流。',
      howTo: [
        { tag: 'rule', text: '选站分摊：居住地附近有多座步行可达车站时，按距离底数（stPrior = 0.3）与便捷度灵敏度（stTheta = 0.2）分配；比最优站慢超过 stGap = 12 分钟的车站不再纳入备选。' },
        { tag: 'rule', text: '选线分摊：同一对进出站之间存在多条换乘路径时，按 rtTheta = 0.3 分摊；比最快走法慢超过 rtGap = 12 分钟的路径自动淘汰。' }
      ],
      impacts: [
        { item: '站内换乘基础惩罚（xferBase = 2.4 分钟）', effect: '同台换乘只计基础惩罚；直连与站厅再叠加步行与跨层时间' },
        { item: '站外换乘惩罚（outTransferPen = 6 分钟）', effect: '未合站的两座邻近车站间允许有限站外换乘，但心理惩罚显著更高' },
        { item: '拥堵动态反馈', effect: '老线爆红产生排队延误后，其广义时间上升，会自动把一部分乘客挤向原本略慢的平行分流线' }
      ],
      planning: [
        { tag: 'advice', text: '修建平行分流线时，若新线比老线慢超过 12 分钟（rtGap），即使老线略挤也很难吸走客流；想有效分流，要么让新线走更直的大站快线，要么直接在客流源头附近设站缩短步行。' }
      ],
      faq: [
        { q: '为什么明明换乘一次快线总时间只少 2 分钟，却只有一半多的人去换乘？', a: '这就是多路径概率分摊（rtTheta = 0.3）的真实表现：快 2 分钟只带来约 65% 的选择概率，其余约 35% 乘客仍倾向留在直达车上少折腾一次。' }
      ],
      params: [
        { name: '选站参数 stTheta / stPrior / stGap', value: '0.2 / 0.3 / 12 分钟', unit: '灵敏度 / 底数 / 淘汰差', scope: '多车站分摊', cond: 'v34-config.js (L205)' },
        { name: '选路参数 rtTheta / rtGap', value: '0.3 / 12 分钟', unit: '灵敏度 / 淘汰差', scope: '多路径分摊', cond: 'v34-config.js (L205)' },
        { name: '站内 / 站外换乘惩罚', value: '2.4 / 6.0', unit: '分钟', scope: '路径广义时间', cond: 'xferBase / outTransferPen (L199-202)' }
      ],
      mechanics: [
        '备选路径权重 w_i = exp(−rtTheta × (T_i − T_best))，仅保留 T_i − T_best ≤ 12 分钟的路径；若老路径因拥堵增加延误，T_i 自动上升从而实现动态均衡分流。'
      ],
      example: null,
      reality: [],
      related: ['mode-choice', 'transfer-modes', 'crowding-and-delay'],
      editorial: {
        status: '已核验',
        basis: 'js/v34-config.js (L198-205), js/v34-sim.js',
        watch: [{ file: 'js/v34-config.js', expr: 'stTheta: 0.2, stPrior: 0.3, stGap: 12, rtTheta: 0.3, rtGap: 12', note: '选站/选路分摊参数变化时须同步更新词条' }],
        lastCheck: '2026-12-29 · Starry 2.99.5'
      }
    },

    {
      id: 'WIKI-DM-05',
      slug: 'metro-share',
      title: '地铁分担率',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '分担率', '统计口径'],
      aliases: ['分担率低', '占比', '换乘算几次', '首尔分担率'],
      diagramId: null,
      firstTip: {
        headline: '地铁分担率 = 乘地铁出行人次 ÷ 全城总出行人次，站内换乘不重复计入分子',
        useWhen: '发现覆盖率很高但地铁分担率上不去，或对比不同城市线网效率时',
        cost: '一味追求超高分担率而忽视道路畅通和通勤时间，未必能换来最高满意度',
        entry: '地铁芯 → 总览 / 统计面板 → 地铁分担率'
      },
      lead: '地铁分担率衡量全城所有机动与非机动出行中，有多少比例选择了地铁。它反映的是整张线网相对于地面道路的综合竞争力，而不只是铺了多少公里轨道。',
      howTo: [
        { tag: 'rule', text: '在「地铁芯 → 总览」或顶部统计栏查看当前日均（5:2 工作日/周末加权）地铁分担率。' },
        { tag: 'rule', text: '一名乘客从 A 站进站、经 2 次站内换乘从 B 站出站，在全网日均客运量（D.metro）与分担率分子中只计为 1 次出行，不重复累加。' }
      ],
      impacts: [
        { item: '覆盖率高 ≠ 分担率高', effect: '如果路面道路非常宽敞畅通、或地铁绕路/票价过高/发车稀疏，即使覆盖率 90%，居民仍会优先开车' },
        { item: '背景铁路的影响', effect: '东京、首尔、巴黎等城市既有国铁/背景铁路也会分流一部分原本可能坐地铁的长途客流' }
      ],
      planning: [
        { tag: 'advice', text: '分担率偏低时，按以下顺序排查：① 票价是否高于参考价；② 高峰间隔是否超过 5 分钟；③ 热门走廊是否缺少直达线（必须绕经市中心换乘两次）；④ 车站进站是否因安检/站厅过小排起长队。' }
      ],
      faq: [
        { q: '为什么所有线路客运量加起来比全网日均客运量高很多？', a: '因为乘客换乘 1 次会分别在两条线路各记 1 次「线路客运量」，但在全网日均客运量和分担率分子中只算 1 次完整出行。' }
      ],
      params: [
        { name: '分担率公式', value: 'D.metro / D.trips', unit: '百分比', scope: '全城所有出行（5:2 周平均）', cond: 'v34-sim.js (L4068)' }
      ],
      mechanics: [
        '源码口径（v34-sim.js · finishDaily L4068）：D.metroShare = D.trips > 0 ? D.metro / D.trips : 0。分子 D.metro 为进站人次（不含换乘重复计数），分母 D.trips 为全城六类目的总出行人次。'
      ],
      example: null,
      reality: [],
      related: ['mode-choice', 'coverage-and-gaps', 'commute-time'],
      editorial: { status: '已核验', basis: 'js/v34-sim.js (L4068-4080)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-DM-06',
      slug: 'commute-time',
      title: '通勤时间',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '通勤时间', '门到门'],
      aliases: ['平均通勤', '门到门', '耗时太长', '出行时间'],
      diagramId: null,
      firstTip: {
        headline: '通勤时间统计的是全城通勤出行（含地铁与汽车）的完整门到门平均耗时，不只是车内乘车时间',
        useWhen: '评估新线路是否真正改善了城市交通效率，或排查满意度里通勤分项偏低原因时',
        cost: '只靠增加停站或绕大弯来凑覆盖率，反而可能拉长全城平均通勤时间',
        entry: '主界面统计 / 满意度面板 → 平均通勤时间'
      },
      lead: '平均通勤时间是全城交通效率的终极体检表：它按「门到门」完整口径统计，把地面步行、接驳、安检、候车、乘车、换乘、排队以及开车堵车全部算在一起。',
      howTo: [
        { tag: 'rule', text: '系统区分两项时间指标：全城全部出行平均时间（D.avgTime）与专门针对上班通勤（hw）的平均通勤时间（D.commute）。' },
        { tag: 'rule', text: '地铁建成后不仅缩短坐地铁者的时间，还通过分流地面车流缓解道路拥堵，让继续开车的人通勤时间也同步缩短。' }
      ],
      impacts: [
        { item: '市中心加密线', effect: '大幅压缩两端站外步行时间，适合改善短中途通勤' },
        { item: '郊区大站快线', effect: '大幅压缩长途乘车时间，适合拉低跨城远郊通勤峰值' },
        { item: '换乘与安检耗时', effect: '高耗时换乘站或严格安检会直接抬高整网门到门均值' }
      ],
      planning: [
        { tag: 'advice', text: '随着城市随年代向外扩张、郊区人口增多，全城平均出行距离天然变长；此时维持或压低通勤时间需要靠「核心加密 + 远郊快线」双层网络配合。' }
      ],
      faq: [
        { q: '为什么我明明建了地铁，过了十年平均通勤时间反而涨了 3 分钟？', a: '很可能是城市扩张导致外围远郊新城人口大增，拉长了全市平均出行距离，同时道路车流增长推高了地面拥堵；这并不代表你的老地铁变慢了。' }
      ],
      params: [
        { name: '全出行均值 D.avgTime', value: 'D.timeSum / D.trips', unit: '分钟', scope: '全部 6 类出行（门到门）', cond: 'v34-sim.js (L4069)' },
        { name: '通勤均值 D.commute', value: 'D.commTime / D.commTrips', unit: '分钟', scope: '通勤（hw）出行（门到门）', cond: 'v34-sim.js (L4070)' }
      ],
      mechanics: ['所有出行方式（地铁、汽车、步行/接驳）按各自实际人次加权求均值，周平均按工作日:周末 = 5:2 合并。'],
      example: null,
      reality: [],
      related: ['mode-choice', 'road-congestion', 'satisfaction-and-goals'],
      editorial: { status: '已核验', basis: 'js/v34-sim.js (L4069-4083)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-DM-07',
      slug: 'road-congestion',
      title: '道路拥堵与交通反馈',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '道路拥堵', 'BPR'],
      aliases: ['堵车', '拥堵指数', '汽车', '红绿灯', 'BPR'],
      diagramId: null,
      firstTip: {
        headline: '道路按四次方 BPR 函数计算拥堵：车流一旦超容，堵车时间呈四次方暴涨并反推居民转乘地铁',
        useWhen: '观察主干道为什么越来越堵，或评估修建跨江地铁对路面减堵的间接价值时',
        cost: '核心跨江桥梁或放射通道缺乏地铁替代时，全城拥堵指数会飙升并拖累市民满意度',
        entry: '地图图层 → 道路拥堵 / 地铁芯总览 → 拥堵指数'
      },
      lead: '游戏内置真实的城市道路网络与 BPR（美国联邦公路局）路阻函数。汽车出行越多、道路负荷越高，路面车速下降越剧烈；而地铁分流汽车后，道路拥堵也会真实缓解。',
      howTo: [
        { tag: 'rule', text: '拥堵指数 = 实际带拥堵行车时间 ÷ 畅通自由流时间。1.00 表示完全畅通，1.50 表示耗时多出 50%，2.00 表示耗时翻倍（严重拥堵）。' },
        { tag: 'rule', text: '系统在路口自动计入红绿灯等待（主干道 0.4 分、次干道 0.7 分、快速路匝道 0.08 分），并随年代逐步提升道路基础通行能力（1990 年 1.0× → 2020 年 2.9×）。' }
      ],
      impacts: [
        { item: '跨江/进城瓶颈', effect: '桥梁与主干道 V/C 超过 1.0 后，(V/C)⁴ 项迅速放大，汽车耗时飙升' },
        { item: '正反馈循环', effect: '道路越堵 → 地铁相对时间优势越大 → 更多人转乘地铁 → 路面重新缓解并达到新均衡' }
      ],
      planning: [
        { tag: 'advice', text: '切到道路拥堵图层，把最红的跨江通道与进城主干道当成新地铁线的优先走廊，往往一通车就能立刻吃下极高客流并大幅拉高全城满意度。' }
      ],
      faq: [
        { q: '为什么总览里的早高峰拥堵指数比全天平均拥堵指数高很多？', a: '总览单独保留工作日早高峰拥堵（D.congAM），而全天拥堵把平峰与夜间畅通时段也平均了进去。' }
      ],
      params: [
        { name: 'BPR 路阻公式', value: 't = t₀ × (1 + 0.15 × (V/C)⁴)', unit: 'bprA=0.15, bprB=4', scope: '全部道路路段', cond: 'v34-config.js (L241)' },
        { name: '路口等灯基准', value: '主路 0.4 / 次路 0.7 / 匝道 0.08', unit: '分钟/路口', scope: '三条及以上道路相交口', cond: '拥堵时随 BPR 放大（L247）' },
        { name: '道路能力年代成长 capGrowth', value: '1990:1.0× → 2020:2.9×', unit: '通行能力倍率', scope: '全城道路系统', cond: 'v34-config.js (L249)' }
      ],
      mechanics: [
        '拥堵指数计算（v34-sim.js L4071）：D.cong = D.congNum / D.congDen（按实际车流里程加权的实际耗时与自由流耗时之比）；周平均保留工作日早高峰 D.congAM。'
      ],
      example: {
        note: '代入 BPR 公式 t/t₀ = 1 + 0.15 × (V/C)⁴ 观察道路负荷与耗时倍率关系：',
        rows: [
          ['V/C = 0.8（较畅通）', '1 + 0.15 × 0.41', '1.06×', '几乎不堵'],
          ['V/C = 1.2（轻中度拥堵）', '1 + 0.15 × 2.07', '1.31×', '行车时间多 31%'],
          ['V/C = 1.6（严重拥堵）', '1 + 0.15 × 6.55', '1.98×', '行车时间接近翻倍']
        ],
        conclusion: '道路在接近饱和前很平静，一旦超容就会骤然堵死——这正是核心走廊急需地铁分流的根本原因。'
      },
      reality: [],
      related: ['mode-choice', 'commute-time', 'satisfaction-and-goals'],
      editorial: {
        status: '已核验',
        basis: 'js/v34-config.js (L241-250), js/v34-sim.js (L4071-4083)',
        watch: [{ file: 'js/v34-config.js', expr: 'bprA: 0.15, bprB: 4', note: '道路 BPR 系数变化时须同步更新算例' }],
        lastCheck: '2026-12-29 · Starry 2.99.5'
      }
    },

    {
      id: 'WIKI-DM-08',
      slug: 'weekday-weekend',
      title: '工作日、周末与分时客流',
      category: 'demand',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['客流与交通', '早晚高峰', '周末', '分时'],
      aliases: ['早高峰', '晚高峰', '平峰', '夜间', '停运', '周末客流'],
      diagramId: null,
      firstTip: {
        headline: '工作日与周末分别独立求解早/平/晚/夜 4 个时段，日均统计按 5:2 加权，00:05–06:00 停运',
        useWhen: '发现周末商圈线比工作日还挤，或想理解全天运力与夜班车怎么结算时',
        cost: '只按平峰配车会导致早晚高峰爆红，反之按早高峰全天满发会浪费平峰电费',
        entry: '时间栏与地铁芯时段切换（早高峰 / 平峰 / 晚高峰 / 夜间）'
      },
      lead: '游戏不是只算一个静态“全天平均值”，而是把工作日和周末分别拆成 4 个时段独立求解交通均衡，再按每周 5 个工作日 + 2 个周末日加权汇总出日均数据。',
      howTo: [
        { tag: 'rule', text: '四个时段划分：早高峰 AM（07–08 时，2 小时）、日间平峰 MD（06 与 09–16 时，9 小时）、晚高峰 PM（17–18 时，2 小时）、夜间 EV（19–05 时，地铁 00:05–06:00 停运，日均结算按夜间服务系数 0.9 折算）。' },
        { tag: 'rule', text: '自动配车会按各时段实际客流分别决定上线列数（受最低频率 fMin = 8/6/8/4 约束），平峰与夜间自动收车省电。' }
      ],
      impacts: [
        { item: '工作日特征', effect: '07–09 与 17–19 时出现尖锐双峰（通勤 hw + 上学 sc 主导），潮汐方向显著' },
        { item: '周末特征', effect: '早高峰消失，10–19 时形成宽阔平坦高峰（购物 sh + 休闲 lz 主导），商圈与景点线客流大涨' }
      ],
      planning: [
        { tag: 'advice', text: '检查满载率时，通勤干线重点看「工作日早/晚高峰」，而串联核心商圈、公园与景区的线路记得也切到「周末」看一眼，防止周末反超爆红。' }
      ],
      faq: [
        { q: '为什么夜间 0 点以后地图上没车了，但日均统计里还有夜间客流？', a: '夜间时段（EV）涵盖 19:00–次日 05:59，其中 19:00–00:05 正常运营（占绝大多数夜间出行），00:05–06:00 实时停运，日均统计按 0.9 夜间服务系数折算。' }
      ],
      params: [
        { name: '四个模拟时段', value: 'AM(7–8) / MD(6,9–16) / PM(17–18) / EV(19–5)', unit: '4 时段 × 工作日/周末', scope: '全网交通求解', cond: 'v34-config.js (L29-34)' },
        { name: '周平均加权', value: '工作日 5/7 · 周末 2/7', unit: '比例重算', scope: '日均客运量/分担率/收入', cond: 'v34-sim.js (weekAvg L4079)' },
        { name: '地铁实时服务时间', value: '06:00–00:05', unit: '当日时刻', scope: '实时列车与夜间停运', cond: '夜间日均折算系数 0.9' }
      ],
      mechanics: ['weekAvg 先将可加总量（客运量、票款、车公里）按 5/7 与 2/7 相加，再调用 finishDaily 重新计算分担率、均价与拥堵等比率指标。'],
      example: null,
      reality: [],
      related: ['od-demand', 'frequency-capacity-trains', 'crowding-and-delay'],
      editorial: { status: '已核验', basis: 'js/v34-config.js (L29-38), js/v34-sim.js (L12, L4079)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-FL-03',
      slug: 'frequency-capacity-trains',
      title: '发车频率、运力与配车数量',
      category: 'fleet',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['列车与车队', '周转时间', '运力公式'],
      aliases: ['周转时间', '需要几列车', '备用车', '买车没用', '运力上限'],
      diagramId: null,
      firstTip: {
        headline: '上线所需列车数 = 整线往返周转时间 ÷ 发车间隔；超过信号发车上限后买再多车也不增运力',
        useWhen: '想搞懂为什么一条超长线路要买几十列车，或为什么继续买车却加不了运力时',
        cost: '盲目超买列车不仅花购车款，停在车库或低效空跑还会吃掉运营维护预算',
        entry: '地铁芯 → 线路管理 → 列车运营 / 自动配车'
      },
      lead: '线路每小时能拉走多少人（小时运力）只由两件事决定：每小时发几班车（f），以及每班车能装多少人（单列定员）。而维持某个发车频率需要多少列车，则完全取决于「完整周转时间」。',
      howTo: [
        { tag: 'rule', text: '完整往返周转时间 T_cycle = 双向区间运行时间 + 所有停站时间 + 两端折返时间（默认 150 秒 × 2，环线无折返）。' },
        { tag: 'rule', text: '所需上线列数 N = ceil(T_cycle（分钟） × 每小时发车数 f ÷ 60)。线路越长、急弯越多、停站越慢，维持同样间隔需要的配车数就越多。' },
        { tag: 'warn', text: '当每小时发车数 f 已经达到该轨信号上限 fMax（传统 30 / CBTC 34 / GoA4 38 列/时，含共线总和）时，再买车也不会增加发车频率。' }
      ],
      impacts: [
        { item: '提升旅行速度 / 减少急弯', effect: '缩短周转时间 T_cycle，可直接省下好几列配车与对应日均运营费' },
        { item: '开行小交路', effect: '区间车周转时间只有全程车的一半，同等车队能在中心段发出接近翻倍的班次' }
      ],
      planning: [
        { tag: 'advice', text: '遇到「买了很多车还是运力不足」时，按顺序检查三项：① 实际发车数是否已顶到信号上限 fMax；② 是否与其他线路共线瓜分了轨道上限；③ 编组是否卡在 4/6 节短站台。' }
      ],
      faq: [
        { q: '为什么同样 20 公里线路，市区密站线比郊区大站线多需要近一倍的列车？', a: '市区线停站多、旅行速度慢，往返一圈周转时间可能高达 90 分钟，而郊区快线只要 45 分钟；按 N = T_cycle × f ÷ 60，维持同等间隔前者天然需要两倍配车。' }
      ],
      params: [
        { name: '上线配车公式', value: 'ceil(周转分钟 × f ÷ 60)', unit: '列', scope: '单交路上线车数', cond: 'v34-metro.js (M.serviceCycle)' },
        { name: '单向小时运力', value: 'f × 编组 × 单节定员 × bizCapK', unit: '人/时·单向', scope: '线路运力', cond: 'f ≤ 信号上限 fMax' },
        { name: '默认折返时间', value: '150', unit: '秒/端', scope: '非环线两端', cond: 'v34-config.js (L103)' }
      ],
      mechanics: ['自动配车先按高峰最大断面客流 ÷ (targetLF 0.85 × 单列定员) 求出目标频率 f，再裁剪至 [fMin, fMax]，最后反算所需配车数。'],
      example: {
        note: '假设一条线路往返周转时间 60 分钟，6 节编组（310 人/节 = 1,860 人/列）：',
        rows: [
          ['发车间隔 3 分钟（20 列/时）', '需上线 60×20÷60 = 20 列', '单向运力 37,200 人/时', '未达信号上限'],
          ['发车间隔 2 分钟（30 列/时）', '需上线 60×30÷60 = 30 列', '单向运力 55,800 人/时', '顶到传统闭塞 30 列/时上限']
        ],
        conclusion: '此时再买第 31～40 列车对运力毫无帮助，必须升级 CBTC/GoA4 或把编组扩到 8 节。'
      },
      reality: [],
      related: ['headway-and-signal', 'train-models-consist', 'short-turn', 'shared-track'],
      editorial: { status: '已核验', basis: 'js/v34-config.js (L103-115), js/v34-metro.js (M.serviceCycle)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-DV-02',
      slug: 'tasks-and-contracts',
      title: '历史任务、本地委托与政府合同',
      category: 'development',
      sinceVersion: '2.5',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用（部分合同仅在非自由模式下触发）。',
      tags: ['城市发展与任务', '历史任务', '政府合同'],
      aliases: ['任务奖励', 'PPP', '合同', '保证金', '违约金', '委托'],
      diagramId: null,
      firstTip: {
        headline: '历史任务与政府合同提供额外建设补助和奖励资金，但需在截止日期前履约否则可能扣减信誉或违约金',
        useWhen: '收到城市历史节点任务、机场/新城连接委托或政府合同时',
        cost: '强行接下超出财力与工期能力的合同可能触发保证金没收或违约金支出',
        entry: '主界面右侧任务栏 / 地铁芯财务账本（政府合同项）'
      },
      lead: '在历史剧本中，市政府与各类机构会按年代发布历史任务、本地委托与政府合同（PPP/建设补助），为顺应城市发展方向的玩家提供可观的现金奖励与补贴。',
      howTo: [
        { tag: 'rule', text: '任务栏会标明目标站点/区域、达成条件（如通车、客流或覆盖率）、截止日期与奖励金额，点选即可在地图上定位目标。' },
        { tag: 'warn', text: '政府合同涉及保证金、可用性付费、客流保底或超额分成等条款，账本中独立记在「政府合同（ppp / pppOut）」科目下，接单前请先确认预算足够按期通车。' }
      ],
      impacts: [
        { item: '按期履约', effect: '获得一次性任务奖励、退还保证金与后续补助，提升经营信誉' },
        { item: '逾期或违约', effect: '失去奖励并可能产生违约金或信誉折损，影响后续拨款修正' }
      ],
      planning: [
        { tag: 'advice', text: '不要被单笔高额奖励牵着鼻子修孤立“僵尸线”：优先把任务目标顺路串联进主干网规划，既拿奖励又保长期客流。' }
      ],
      faq: [
        { q: '任务一定要全部做完吗？不做会游戏失败吗？', a: '大多数历史委托属于可选机遇，放弃通常不会直接判负，但会错失对应的专项奖励资金。' }
      ],
      params: [],
      mechanics: ['任务奖励记入月度账本 reward 项；政府合同收支记入 ppp 与 pppOut 项，不与常规票款混淆。'],
      example: null,
      reality: [],
      related: ['satisfaction-and-goals', 'grants-and-settlement', 'region-unlock-growth'],
      editorial: { status: '已核验', basis: 'js/v34-economy.js (L7-14), js/v34-pages.js (L2496-2502)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-FN-03',
      slug: 'grants-and-settlement',
      title: '政府拨款与月度财政结算',
      category: 'finance',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '仅经营模式生效；自由建造（沙盒）无资金限制。',
      tags: ['财政与经营', '政府拨款', '资金沉淀', '月度账本'],
      aliases: ['拨款公式', '资金沉淀', '为什么拨款变少', '一般资金', '专项资金'],
      diagramId: null,
      firstTip: {
        headline: '政府月度拨款受满意度（60%～140%）和资金沉淀核减共同影响，一般资金与建设专项资金分账管理',
        useWhen: '发现账上钱攒多后拨款突然缩水，或想摸清月度账本每一笔收支来源时',
        cost: '把大量一般资金长期闲置在账上不用会触发财政拨款核减；债款专款专用不可补运营亏空',
        entry: '地铁芯 → 财务 → 月度账本'
      },
      lead: '财政系统采用「一般资金」与「建设专项资金（发债募集）」双池记账。每月结算时，政府拨款按城市基础额度乘以满意度系数、事件修正与资金沉淀系数发放。',
      howTo: [
        { tag: 'rule', text: '满意度对拨款的直接系数为 f = 0.6 + 0.8 × (满意度 ÷ 100)：满意度 0 分发 60%，50 分发 100%，100 分发 140%。' },
        { tag: 'rule', text: '资金沉淀核减（idleFactor）：当一般资金结余超过一定月数的基础拨款后，政府会逐步调低新增拨款与运营补贴；把钱投入建设、购车或 TOD 开发即可恢复全额拨款（开局宽限期内与债券专项资金不计入）。' }
      ],
      impacts: [
        { item: '一般资金池', effect: '承接政府拨款、票款、TOD 租金、任务奖励；支付列车与车站运营费、安检费、利息、本金与常规建设' },
        { item: '建设专项资金池', effect: '承接债券募集资金，仅可用于新建与改扩建工程，不触发资金沉淀核减' }
      ],
      planning: [
        { tag: 'advice', text: '看到拨款开始因资金沉淀被核减时，说明账上现金已经过剩，及时拿去扩建干线、升级 GoA4 信号或一键开发盈利 TOD，相当于免费保住了后续政府拨款。' }
      ],
      faq: [
        { q: '为什么我满意度 80 分，这个月拨款却比上个月少了一截？', a: '先查两项：① 一般资金余额是不是攒太高触发了资金沉淀核减（idleFactor）；② 是否有历史事件或短期补助修正刚刚到期。' }
      ],
      params: [
        { name: '满意度拨款系数 f', value: '0.6 + 0.8 × (sat / 100)', unit: '60%～140%', scope: '月度政府拨款', cond: 'v34-economy.js (L249)' },
        { name: '事件修正下限 grantModFloor', value: '≥ 60%', unit: '最低保底', scope: '叠加负面事件时', cond: 'v34-economy.js (L251)' },
        { name: '资金沉淀核减 idleFactor', value: '超 m0 月起递减至 floor', unit: '仅计一般资金', scope: '非自由模式、过宽限期后', cond: '债券专项资金不计入（L255-260）' }
      ],
      mechanics: [
        '月度拨款核心连乘链（v34-economy.js L251）：grant = grantQuota × fiscalFactor × startGrantFactor × (0.6 + 0.8×sat/100) × rateFactor × max(0.6, modFactor) × idleFactor。'
      ],
      example: {
        note: '固定其他系数为 1.0，仅观察满意度对政府拨款的影响：',
        rows: [
          ['满意度 30 分', '0.6 + 0.8 × 0.30', '84%', '比基准少拿 16% 拨款'],
          ['满意度 50 分', '0.6 + 0.8 × 0.50', '100%', '基准拨款'],
          ['满意度 85 分', '0.6 + 0.8 × 0.85', '128%', '比基准多拿 28% 拨款']
        ],
        conclusion: '保持高满意度并避免现金闲置，能稳定为线网扩张提供最充沛的无息资金流。'
      },
      reality: [],
      related: ['fares-and-subsidy', 'satisfaction-and-goals', 'tasks-and-contracts'],
      editorial: {
        status: '已核验',
        basis: 'js/v34-economy.js (L7-16, L249-262)',
        watch: [{ file: 'js/v34-economy.js', expr: '0.6 + 0.8 * this.sat / 100', note: '3.0 重构政府评价与拨款弱关联后须立即同步更新本词条' }],
        lastCheck: '2026-12-29 · Starry 2.99.5'
      }
    },

    {
      id: 'WIKI-CM-03',
      slug: 'region-unlock-growth',
      title: '区域开放与城市扩张',
      category: 'city-map',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['城市与地图', '区域开放', '城市扩张'],
      aliases: ['未开放区域', '新区', '扩图', '人口增长', '开放年份'],
      diagramId: null,
      firstTip: {
        headline: '许多城市地图按历史年代分阶段开放外围新区，未开放前限制落站建线，开放后人口与就业快速成长',
        useWhen: '想把线路拉向郊区却提示区域未开放，或规划未来十年主干网延伸方向时',
        cost: '过早把终点站卡死在死胡同角度，未来新区开放后延伸可能被迫拐急弯',
        entry: '地图边界提示 / 城市发展面板'
      },
      lead: '随着游戏年份推进，城市不仅人口与就业总量逐年增长，原本未开发的外围新区、跨江片区与机场新城也会按历史时间线逐步解除建设限制。',
      howTo: [
        { tag: 'rule', text: '地图上被边界线框出并标注年份的片区，在到达对应开放年份（或达成剧本提前开放条件）前不可落站建设。' },
        { tag: 'rule', text: '片区开放后，其网格人口、就业与重点设施（如新机场、高铁站）会陆续激活并产生新的跨区通勤走廊。' }
      ],
      impacts: [
        { item: '线路延伸预留', effect: '终点站朝向顺着未来待开放新区方向布置，开放后可直接顺直延伸' },
        { item: '站台编组前瞻', effect: '未来会延伸至百万人口新城的干线，早期即按 6～8 节预留站台长度可省去全线改造' }
      ],
      planning: [
        { tag: 'advice', text: '开局先扫一遍地图边缘的待开放年份，把主干放射线的端点提前对准即将开放的大型新区与跨城方向。' }
      ],
      faq: [
        { q: '为什么同一年份里，有的老城区人口不涨了，反而是郊区客流越来越大？', a: '这是大城市真实的郊区化进程：中心城区建筑密度趋近饱和后，新增人口与新建住宅主要落在外围开放新区，跨区通勤距离随之拉长。' }
      ],
      params: [],
      mechanics: ['区域解锁状态在绘线合法性检查（geom.locked / outside）中实时校验，并在开放年份自动刷新网格人口与就业权重。'],
      example: null,
      reality: [],
      related: ['population-jobs-demand', 'alignment-elevation', 'tasks-and-contracts'],
      editorial: { status: '已核验', basis: 'js/v34-metro.js (geom.locked), js/v34-city.js', lastCheck: '2026-12-29 · Starry 2.99.5' }
    },

    {
      id: 'WIKI-CM-04',
      slug: 'coverage-and-gaps',
      title: '车站覆盖与地铁服务缺口',
      category: 'city-map',
      sinceVersion: '2.4',
      untilVersion: null,
      verifiedVersion: '2.99.5',
      modes: ['standard', 'lite'],
      modeNote: '标准模式与简洁规划模式通用。',
      tags: ['城市与地图', '覆盖率', '服务缺口', '步行路网'],
      aliases: ['覆盖率', '服务缺口', '隔河覆盖不到', '步行圈'],
      diagramId: null,
      firstTip: {
        headline: '车站覆盖按「实际可步行路网」而非简单画圆计算，河流、铁路和断头路都会截断覆盖范围',
        useWhen: '发现某片高密度社区离车站直线很近却没被覆盖，或寻找下一条线该往哪修时',
        cost: '把车站建在隔水/隔铁路一侧会白白损失另一侧大片人口的步行吸引',
        entry: '地图左下角图层 → 地铁服务缺口'
      },
      lead: '游戏中的地铁覆盖率是「人口加权覆盖率」，且每个车站的步行覆盖圈沿着真实城市道路网格向外搜索生成，而非理想化的同心圆。',
      howTo: [
        { tag: 'rule', text: '打开左下角「地铁服务缺口」图层：高亮区域代表人口/岗位密集但尚在所有既有地铁站步行圈之外的空白片区。' },
        { tag: 'rule', text: '全城覆盖率（D.coverage）按步行可达地铁站的人口占总人口比例统计，不是按地图面积计算。' }
      ],
      impacts: [
        { item: '地形与通道阻隔', effect: '没有跨河桥或过街通道时，对岸直线 200 米的居民也无法步行进站' },
        { item: '标准模式出入口延伸', effect: '在道路对侧或商业体旁增设出入口，可直接把步行起点拉近对应街区' }
      ],
      planning: [
        { tag: 'advice', text: '覆盖人口只是客流的“入场券”：覆盖率高但线路不直达就业中心、间隔太长或票价太贵，实际坐地铁的人依然会很少。' }
      ],
      faq: [
        { q: '步行圈以外的居民就完全不会坐地铁了吗？', a: '不会。居住地步行圈外 4 km 内最多有 45% 的居民愿意通过公交或单车接驳到最近地铁站（feeder 机制），但额外接驳耗时较高，吸引力远不如步行直达。' }
      ],
      params: [
        { name: '覆盖率口径 D.coverage', value: '覆盖人口 ÷ 城市总人口', unit: '人口加权百分比', scope: '已开通车站步行可达网格', cond: 'v34-sim.js (serviceCoverage L2053, L4075)' }
      ],
      mechanics: ['serviceCoverage 汇总全部已运营车站的步行可达单元格（acc.stationCells），按各单元格人口加权得出全城地铁覆盖率。'],
      example: null,
      reality: [],
      related: ['population-jobs-demand', 'station-exits', 'metro-share'],
      editorial: { status: '已核验', basis: 'js/v34-sim.js (serviceCoverage L2053, L4075)', lastCheck: '2026-12-29 · Starry 2.99.5' }
    }
  ];

  for (const e of coreEntries) {
    if (!D.entries.some(x => x.slug === e.slug)) D.entries.push(e);
  }

  // 4. 游戏数据字典（25 项核心指标：定义 → 单位 → 计算公式 → 统计范围 → 简单算例）
  D.glossary = [
    { id: 'GL-01', group: '客流指标', name: '日均客运量', unit: '万人次/日', def: '全网每日通过地铁完成出行的总人数（进站人次）。', formula: '5/7 × 工作日进站人次 + 2/7 × 周末进站人次', scope: '全网（站内换乘不重复计数）', example: '1 名乘客经 2 次站内换乘到达目的地，日均客运量只计 1 人次。', relatedSlug: 'metro-share' },
    { id: 'GL-02', group: '客流指标', name: '线路客运量', unit: '万人次/日', def: '单条线路每日承载的乘客人次（含本线进站与他线换入）。', formula: '本线直接进站人次 + 由他线换乘进入本线人次', scope: '单条线路（全网各线相加 ≥ 全网日均客运量）', example: '乘客坐 1 号线换 2 号线，1、2 号线各计 1 次，两线之和为 2，但全网客运量为 1。', relatedSlug: 'metro-share' },
    { id: 'GL-03', group: '客流指标', name: '客运强度', unit: '万人次/km·日', def: '平均每公里运营里程每日承担的客运量，衡量线网繁忙程度。', formula: '日均客运量 ÷ 线网运营里程（单线或全网）', scope: '按运营线路里程计（非双线轨道总长）', example: '日均 60 万人次、运营里程 40 km，则客运强度 = 1.50 万人次/km·日。', relatedSlug: 'od-demand' },
    { id: 'GL-04', group: '客流指标', name: '地铁分担率', unit: '%', def: '全城所有出行中，选择地铁出行的比例。', formula: 'D.metro ÷ D.trips × 100%', scope: '全城六类出行（5:2 周平均，不含换乘重复计数）', example: '全城日出行 1,000 万次，其中 380 万次坐地铁，分担率 = 38.0%。', relatedSlug: 'metro-share' },
    { id: 'GL-05', group: '客流指标', name: '满载率（列车）', unit: '%', def: '某区段单向高峰断面客流占该方向列车额定总载客量的比例。', formula: '区段单向小时断面客流 ÷ (f × 编组 × 单节定员 × bizCapK)', scope: '单线单向单区段；100% 表示站满含立席的额定定员（不是仅坐满座位）', example: '小时运力 30,000 人，实际断面 36,000 人，满载率 = 120%（超载 20%）。', relatedSlug: 'crowding-and-delay' },
    { id: 'GL-06', group: '客流指标', name: '断面客流', unit: '人/小时', def: '单位时间内通过两座相邻车站之间某单向轨道区间的乘客总数。', formula: '该区间车上所有在途乘客之和（含过境直行与刚上车乘客）', scope: '相邻两站间单向区间（不同于单站进出站人数）', example: '前两站共上车 1.2 万人、无人下车，则下一区间断面客流就是 1.2 万人/时。', relatedSlug: 'crowding-and-delay' },
    { id: 'GL-07', group: '客流指标', name: '站厅 / 通道负荷率', unit: '%', def: '车站进出站或换乘小时客流占该设施设计能力的比例。', formula: '设施小时实际客流 ÷ 设施设计能力', scope: '单站站厅、站台或换乘通道（>80% 起排队，>100% 剧增）', example: '单节点直连能力 14,000 人/时，实际 15,400 人/时，负荷率 110%，排队 +4.0 分钟。', relatedSlug: 'entry-facilities' },
    { id: 'GL-08', group: '客流指标', name: '客运周转量（人公里）', unit: '万人·公里', def: '所有地铁乘客的乘车距离总和，反映长途与短途综合运输工作量。', formula: '∑(单次出行人数 × 地铁乘距 km)', scope: '全网或单线日均', example: '10 万人每人平均坐 8 km，客运周转量 = 80 万人·公里。', relatedSlug: 'od-demand' },
    { id: 'GL-09', group: '客流指标', name: '广义出行时间', unit: '分钟', def: '将步行、候车、换乘惩罚、排队与票价全部折算成“等效乘车分钟”的综合阻抗。', formula: '步行×1.6 + 进站/安检 + 候车×1.5 + 乘车 + 换乘 + 排队 + 票价分钟 − 偏好', scope: '用于 Logit 方式选择与多路径寻路', example: '车内坐 10 分 + 步行 5×1.6 + 候车 2×1.5 = 21 等效分钟。', relatedSlug: 'mode-choice' },

    { id: 'GL-10', group: '运营指标', name: '周转时间', unit: '分钟', def: '一列列车跑完完整往返一圈并完成两端折返重新发车所需的总时间。', formula: '双向区间运行时间 + 全程停站时间 + 两端折返时间（环线为 0）', scope: '单交路（决定所需上线配车数）', example: '单程运行含停站 27.5 分，两端折返各 2.5 分，完整周转 = 60 分钟。', relatedSlug: 'frequency-capacity-trains' },
    { id: 'GL-11', group: '运营指标', name: '发车频率与综合间隔', unit: '列/时 · 分钟', def: '每小时单向发出的列车班次；发车间隔 = 60 ÷ 发车频率。', formula: '多交路共段时，综合发车频率 = 停靠本站各交路频率之和', scope: '按时段区分（最低 fMin = 8/6/8/4，最高受信号 fMax 限制）', example: '大交路 12 列/时 + 小交路 12 列/时，核心段综合 24 列/时（间隔 2.5 分钟）。', relatedSlug: 'headway-and-signal' },
    { id: 'GL-12', group: '运营指标', name: '旅行速度', unit: 'km/h', def: '包含中途所有停站与加减速在内的实际平均运行速度。', formula: '区间总里程 ÷ (纯运行时间 + 停站时间)', scope: '单线或单交路（必然低于车型最高设计速度）', example: '30 km 线路跑完含停站用时 45 分钟，旅行速度 = 40 km/h。', relatedSlug: 'alignment-elevation' },
    { id: 'GL-13', group: '运营指标', name: '单向小时运力', unit: '人/小时', def: '一条线路单向每小时最大可运送的额定乘客数。', formula: '发车频率 f × 编组节数 × 单节定员 × bizCapK', scope: '单线单向单时段', example: '20 列/时 × 6 节 × 310 人 × 1.0 = 37,200 人/时。', relatedSlug: 'frequency-capacity-trains' },
    { id: 'GL-14', group: '运营指标', name: '停站时间', unit: '秒/站', def: '列车在车站开门上下客的平均停留时间。', formula: '基准 30 秒 × 站台形式系数（岛/侧 1.0，一岛两侧 0.7）', scope: '单线单站（快车跳过站为 0）', example: '一岛两侧站台基准停站 30 × 0.7 = 21 秒。', relatedSlug: 'platform-types' },
    { id: 'GL-15', group: '运营指标', name: '排队延误 Δt', unit: '分钟', def: '设施负荷率超过 80% 自由流阈值后产生的额外排队等待时间。', formula: 'r≤0.8: 0；0.8<r≤1: 2(r−0.8)/0.2；r>1: min(30, 2+20(r−1))', scope: '站厅、站台、换乘通道与车厢留乘', example: '负荷率 150%（r=1.5）时，Δt = 2 + 20×0.5 = 12.0 分钟。', relatedSlug: 'crowding-and-delay' },

    { id: 'GL-16', group: '城市与交通', name: '平均通勤时间', unit: '分钟', def: '全城上班通勤（hw）居民的门到门平均出行耗时。', formula: 'D.commTime ÷ D.commTrips', scope: '全城所有通勤者（含地铁、汽车与步行）', example: '新建主干网后，全城平均通勤时间从 46 分钟降至 37 分钟。', relatedSlug: 'commute-time' },
    { id: 'GL-17', group: '城市与交通', name: '道路拥堵指数', unit: '倍率（≥1.00）', def: '汽车实际带拥堵行车时间与畅通自由流时间之比。', formula: 'D.congNum ÷ D.congDen（基于 BPR 路阻 1+0.15(V/C)⁴）', scope: '全城路网（1.00 畅通，1.50 明显拥堵，2.00 严重拥堵）', example: '自由流 20 分钟的路段实跑 32 分钟，拥堵指数 = 1.60。', relatedSlug: 'road-congestion' },
    { id: 'GL-18', group: '城市与交通', name: '地铁覆盖率', unit: '%', def: '处于已开通地铁站实际步行可达范围内的人口占城市总人口比例。', formula: '已覆盖网格人口之和 ÷ 城市总人口 × 100%', scope: '人口加权覆盖（非地理面积覆盖），受河流铁路阻隔影响', example: '全市 800 万人中有 520 万人可步行进站，覆盖率 = 65.0%。', relatedSlug: 'coverage-and-gaps' },
    { id: 'GL-19', group: '城市与交通', name: '满意度', unit: '0～100 分', def: '市民与乘客对覆盖、通勤效率、拥堵与票价的综合评价得分。', formula: '各分项加权汇总，直接决定政府拨款系数 0.6 + 0.8×(sat/100)', scope: '月度结算（影响拨款 60%～140%）', example: '满意度 75 分时，拨款满意度系数 = 0.6 + 0.6 = 120%。', relatedSlug: 'satisfaction-and-goals' },

    { id: 'GL-20', group: '财政指标', name: '平均票价', unit: '元/人次', def: '平均每位进站乘客实际支付的地铁票款。', formula: '日总票款收入（含附加票价与商务座） ÷ 日均进站人次', scope: '全网或单线（含快线附加费与商务座增收）', example: '日总票款 360 万元、进站 100 万人次，平均票价 = 3.60 元。', relatedSlug: 'fare-policy' },
    { id: 'GL-21', group: '财政指标', name: '政府拨款', unit: '万元/月', def: '市政府按月划拨给地铁公司的财政资金。', formula: '基础额度 × 财政系数 × 满意度系数 × 事件修正 × 资金沉淀系数', scope: '进入一般资金池', example: '基础月额 1 亿、满意度 75 分（1.2×）、无沉淀核减，则实发 1.2 亿。', relatedSlug: 'grants-and-settlement' },
    { id: 'GL-22', group: '财政指标', name: '一般资金 vs 建设专项资金', unit: '万元', def: '日常可自由支配的现金池（一般资金）与发债筹得的专款池（专项资金）。', formula: '债券募集 → 专项资金（仅限土建/改扩建）；拨款/票款/TOD → 一般资金', scope: '月度账本分列；专项资金不触发资金沉淀核减', example: '专项资金有 50 亿但一般资金见底时，仍无法直接用来发运营电费。', relatedSlug: 'grants-and-settlement' },
    { id: 'GL-23', group: '财政指标', name: '资金沉淀核减系数', unit: '倍率（≤1.0）', def: '一般资金长期闲置过多时，政府按比例调减新增拨款的系数。', formula: '一般资金余额 ÷ 月基础拨款超过 m0 个月后线性递减至下限 floor', scope: '非自由模式且过开局宽限期后生效', example: '将闲置一般资金投入新线或 TOD 开发，可让系数回升至 100%。', relatedSlug: 'grants-and-settlement' },
    { id: 'GL-24', group: '财政指标', name: '安检压力系数 pressure', unit: '无量纲倍率', def: '决定安检进站能力折损与额外耗时的核心中间变量。', formula: '严格度[0.6/1/1.5] ÷ √(设备[0.64/1/1.44] × 人员[0.64/1/1.44])', scope: '仅作用于站外进站；loss = 18%×pressure，sec = 24×pressure', example: '默认常规+标准+标准下 pressure = 1.00，折损 −18%、耗时 +24 秒。', relatedSlug: 'security-check' },
    { id: 'GL-25', group: '财政指标', name: '商务座运力与成本系数', unit: '倍率', def: '编挂商务车厢后单列额定定员折减与列车运营费增幅。', formula: 'bizCapK = (c − b + 0.4b)/c；bizOpsK = 1 + 0.10×b/c', scope: '4–5 节最多 1 节，6 节及以上最多 2 节', example: '8 节挂 2 节商务车：运力 85.0%，列车运营费 +2.50%。', relatedSlug: 'business-class' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
