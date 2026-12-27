'use strict';
// 地理使用 OSM。地图范围内的人口、岗位、客流和财政为情景估算。
(function (CM) {
  const geo = CM.GEOS.su;
  const { lon0, lat0, kx, ky } = geo.proj;
  const point = (lon, lat) => [(lon - lon0) * kx, (lat0 - lat) * ky];
  const sites = [
    ['木渎',120.520,31.278,42000,23000], ['狮山',120.550,31.297,64000,63000],
    ['苏州新区站',120.514,31.381,17000,14000], ['石路',120.599,31.308,45000,55000],
    ['乐桥',120.623,31.309,36000,73000], ['观前街',120.625,31.314,22000,67000],
    ['苏州站',120.606,31.326,24000,36000], ['拙政园',120.628,31.325,12000,13000],
    ['虎丘',120.578,31.336,11000,8000], ['金鸡湖西',120.678,31.319,43000,54000],
    ['时代广场',120.709,31.322,52000,65000], ['钟南街',120.752,31.332,58000,33000],
    ['苏州园区站',120.710,31.359,24000,31000], ['独墅湖科教区',120.734,31.266,45000,37000],
    ['元和',120.638,31.374,63000,27000], ['苏州北站',120.641,31.421,17000,23000],
    ['吴中城区',120.630,31.270,69000,31000], ['越溪',120.604,31.207,41000,23000],
    ['松陵',120.632,31.160,68000,40000], ['吴江太湖新城',120.615,31.132,20000,13000],
    ['同里',120.713,31.153,27000,12000], ['盛泽',120.644,30.904,48000,41000],
    ['唯亭',120.792,31.367,36000,35000], ['阳澄湖东',120.852,31.391,15000,15000],
    ['昆山城区',120.961,31.386,71000,62000], ['昆山南站',120.948,31.353,29000,25000],
    ['硕放',120.443,31.499,34000,28000], ['苏南硕放机场',120.426,31.495,3000,14000],
    ['新吴区',120.367,31.536,58000,56000], ['无锡新区站',120.390,31.491,19000,18000],
    ['浒墅关',120.506,31.401,40000,30000], ['望亭',120.457,31.437,26000,21000],
  ].filter(([,lon,lat]) => {
    const [x,y] = point(lon,lat);
    return x >= 0 && x < geo.w && y >= 0 && y < geo.h;
  });
  const positions = new Map(sites.map(([n,lon,lat]) => [n,point(lon,lat)]));
  const where = (name, r=4) => {
    const [x,y] = positions.get(name);
    return {name,x,y,r};
  };
  const box = ([w,s,e,n]) => [point(w,n),point(e,n),point(e,s),point(w,s)];
  const zone = (id,name,plan,pop,open,bounds) => ({id,name,plan,pop,open,poly:box(bounds)});
  const landmark = (id,name,kind,year,w,d,h) => ({id,...where(name),kind,year,w,d,h});
  const task = (id,from,by,title,stops,reward) => ({
    id,appear:[from,1],deadline:[by,12],type:'connect',title,reward,
    desc:'用运营中的地铁网络连接' + stops.join('、') + '。',anchors:stops.map(n => where(n)),
  });
  geo.places = sites.map(([name,lon,lat]) => [name,...point(lon,lat),2]).concat(geo.places);
  const data = {
    traits:[
      {use:'finance',flavor:'cn'},
      {use:'guard',level:'light',star:true,label:'拙政园地下保护',text:'拙政园保护范围只允许地下线，隧道费用 ×1.30，车站费用 ×1.20。',why:'以地图中拙政园地标为中心，保护半径为游戏设定。',guards:[{lm:'su-garden',r:1.2}]},
      {use:'crossing',label:'金鸡湖与运河',why:'苏州底图中的湖泊与运河决定实际涉水区间。',text:'水下隧道和桥梁按涉水长度加价。'},
      {use:'commuteCorridor',star:true,label:'姑苏与园区通勤',text:'老城、园区与独墅湖之间的需求随发展加强。',why:'以姑苏老城、工业园区和独墅湖的空间关系设定游戏需求。',effect:'姑苏老城—园区的通勤与购物去向权重由 1.10 升至 1.30，2017 年起独墅湖走廊同步加强。'},
      {use:'megaEvent',level:'light',star:true,icon:'stadium',label:'2015 年苏州世乒赛',text:'2012 年获得主办权后获得阶段性基建拨款加持，2015 年赛事期间金鸡湖与古城客流走高。',
        bid:{y:2012,m:3,title:'苏州获得 2015 年世乒赛主办权',desc:'国际乒联确定苏州主办第 53 届世界乒乓球锦标赛，金鸡湖畔与中心城区交通建设同步提速。'},open:[2015,4],
        why:'2012 年 3 月苏州获得 2015 年第 53 届世乒赛主办权，2015 年 4 月在苏州国际博览中心举行。'},
      {use:'foresight',level:'light',label:'苏州北站提前布局',id:'su-north-early',at:'su-north',ym:[2011,6],before:2011,r:5,region:'xiangcheng',title:'京沪高铁苏州北站启用',
        hit:'京沪高铁苏州北站启用时，早已通车的{st}站让相城高铁新城从第一天就接入主城轨交网。',miss:'苏州北站已经启用，但周边还没有地铁，高铁旅客只能靠公交和出租车进城。',
        why:'2011 年 6 月京沪高铁通车，苏州北站成为苏州最重要的高铁枢纽之一。'},
      {use:'foresight',level:'light',label:'独墅湖科教区提前布局',id:'su-campus-early',pos:positions.get('独墅湖科教区'),ym:[2017,9],before:2017,r:5,region:'university',title:'独墅湖高校与研发集群成型',
        hit:'独墅湖科教创新区师生与研发人员激增，早已通车的{st}站稳稳承接了园区南北通勤流。',miss:'独墅湖科教区规模不断扩大，但仍缺地铁直达，金鸡湖大道早晚高峰拥堵严重。',
        why:'2010 年代中后期独墅湖科教创新区高校与生物医药、纳米产业快速集聚。'},
      {use:'foresight',level:'light',label:'昆山融城提前布局',id:'su-kunshan-early',pos:positions.get('昆山城区'),ym:[2023,6],before:2023,r:6,region:'kunshan',title:'苏昆沪轨交三城贯通',
        hit:'苏昆轨交一体化落地时，提前修到昆山的{st}站直接盘活了阳澄湖以东的跨城通勤走廊。',miss:'昆山与苏州园区的跨城通勤需求已非常旺盛，但两城之间仍缺少大运量轨道直连。',
        why:'2023 年 6 月苏州 11 号线开通，连接唯亭与昆山并在花桥对接上海地铁。'},
    ],
    city:'苏州',riverName:'京杭大运河',seaName:'太湖',lineColorsNice:CM.DATA.lineColorsNice,plans:CM.DATA.plans,
    places:geo.places,rural:{pop:140,jobs:85},hsrYear:2010,
    mapLabels:['狮山','乐桥','金鸡湖西','吴中城区','松陵','唯亭','昆山城区','苏南硕放机场','新吴区'].map(n => [n,...positions.get(n)]),
    stages:[[2012,'首线筹建'],[2017,'东西与南北骨干'],[2023,'向吴江与园区延伸'],[2030,'市域连网']],stageLast:'模拟未来',
    briefing:{lead:'2010 年的苏州尚无运营地铁。先连狮山、姑苏老城和工业园区，再接铁路枢纽、吴江与昆山。',modes:[
      ['metro','首线','东西走廊串联狮山、老城和金鸡湖两岸。'],
      ['building','铁路枢纽','苏州站开局可接，苏州北站于 2011 年增加高铁接驳。'],
      ['plane','北向扩张','地图含无锡新吴区和硕放机场，后期可自行建设跨市接驳。'],
    ]},
    regions:[
      {id:'tiger',name:'虎丘保护区',scenic:true,open:null,relief:35,poly:box([120.572,31.331,120.585,31.344])},
      {id:'hill',name:'灵岩山风景区',scenic:true,open:null,relief:150,poly:box([120.474,31.235,120.502,31.270])},
      zone('old','姑苏老城','cbd',680000,2010,[120.580,31.275,120.655,31.345]),
      zone('west','狮山与木渎','mix',650000,2010,[120.473,31.238,120.580,31.353]),
      zone('park','工业园区与金鸡湖','cbd',690000,2010,[120.655,31.284,120.781,31.381]),
      zone('university','独墅湖科教区','mix',380000,2010,[120.676,31.220,120.797,31.284]),
      zone('xiangcheng','相城与高铁新城','newtown',430000,2010,[120.565,31.345,120.715,31.458]),
      zone('wuzhong','吴中与越溪','mix',550000,2010,[120.555,31.178,120.676,31.275]),
      zone('wujiang','松陵与同里','newtown',400000,2010,[120.577,31.091,120.754,31.178]),
      zone('xushuguan','浒墅关与望亭','ind',285000,2010,[120.432,31.353,120.565,31.478]),
      zone('weiting','唯亭与阳澄湖南岸','mix',250000,2010,[120.781,31.308,120.878,31.420]),
      zone('kunshan','昆山城区与昆山南站','newtown',650000,2010,[120.878,31.300,121.0,31.461]),
      zone('wuxi','无锡新吴与硕放','ind',370000,2010,[120.32,31.470,120.500,31.595]),
    ],
    defaultRegion:{id:'outer',name:'外围镇区',open:2010,plan:'res',pop:650000},
    centers:sites.map(([name,,,pop,jobs]) => ({...where(name,5),pop,jobs})),
    landmarks:[
      landmark('su-rail','苏州站','rail',1958,230,110,19),
      landmark('su-north','苏州北站','rail',2011,180,100,19),
      landmark('su-kunshan','昆山南站','rail',2010,200,110,18),
      landmark('su-garden','拙政园','monument',1513,140,100,9),
      landmark('su-tiger','虎丘','monument',961,25,25,48),
      landmark('su-airport','苏南硕放机场','airport',2010,210,95,19),
    ],
    facilities:[
      {id:'su-rail',n:'苏州站',t:'rail',lm:'su-rail',pax:[[2010,9],[2020,15]]},
      {id:'su-north',n:'苏州北站',t:'rail',lm:'su-north',y0:[2011,6],pax:[[2011,2.5],[2020,7]]},
      {id:'su-kunshan',n:'昆山南站',t:'rail',lm:'su-kunshan',y0:[2010,7],pax:[[2010,2.5],[2020,6]]},
      {id:'su-airport',n:'苏南硕放机场',t:'air',lm:'su-airport',pax:[[2010,0.7],[2019,2.3],[2020,1.3],[2025,2.8]]},
      {id:'su-old',n:'观前街商圈',t:'cbd',at:positions.get('观前街'),w:0.055},
      {id:'su-lake',n:'金鸡湖商圈',t:'cbd',at:positions.get('时代广场'),w:0.053},
      {id:'su-campus',n:'独墅湖科教区',t:'uni',at:positions.get('独墅湖科教区'),w:0.033},
      {id:'su-garden',n:'拙政园',t:'scenic',lm:'su-garden',w:0.025},
    ],
    runways:geo.runways.filter(r => {
      const [x,y] = positions.get('苏南硕放机场');
      return Math.hypot((r.a[0]+r.b[0])/2-x,(r.a[1]+r.b[1])/2-y) < 15;
    }).map(r => ({...r,from:2010})),
    roadYears:{},bridgeYears:{},bridgeDefaultYear:2010,simRoads:[],
    eras:[
      {id:'su-start',from:2010,name:'首线筹建',tag:'模拟',summary:'老城、高新区与园区形成东西向需求。',grow:{jobs:{west:1.2,park:1.35}},corridors:[{a:'old',b:'park',f:1.10}]},
      {id:'su-expand',from:2017,name:'向南扩张',tag:'模拟',summary:'吴江与独墅湖逐步形成新的需求。',grow:{pop:{wujiang:1.5,university:1.3},jobs:{park:1.45}},corridors:[{a:'old',b:'park',f:1.22},{a:'park',b:'university',f:1.20}]},
      {id:'su-regional',from:2023,name:'市域连网',tag:'模拟',summary:'园区以东和高铁新城继续发展。',grow:{jobs:{kunshan:1.3,xiangcheng:1.35,park:1.35}},corridors:[{a:'old',b:'park',f:1.30},{a:'park',b:'university',f:1.25}]},
    ],
    events:[
      {y:2010,m:1,tag:'史实',title:'苏州首线在建',desc:'现实中一号线已开工。本局可自行选择首线走向，先打通狮山、古城与金鸡湖。'},
      {y:2010,m:7,tag:'史实',title:'沪宁城际开通',desc:'苏州站、苏州园区站、昆山南站等沿线枢纽承担新的城际铁路接驳需求。'},
      {y:2011,m:6,tag:'史实',title:'苏州北站启用',desc:'京沪高铁通车带来相城高铁新城方向的快速增长与接驳客流。',fx:{grow:{region:'xiangcheng',jobs:1.15,years:5}}},
      {y:2012,m:4,tag:'史实',title:'史实背景：苏州进入地铁时代',desc:'现实中 1 号线开通，串联木渎、狮山、姑苏老城与工业园区钟南街。'},
      {y:2012,m:9,tag:'史实',title:'姑苏区设立与吴江撤市设区',desc:'沧浪、平江、金阊三区合并为姑苏区加强古城保护，吴江撤市设区加速向南融城。'},
      {y:2013,m:12,tag:'史实',title:'史实背景：2 号线形成十字骨架',desc:'现实中 2 号线一期通车，自苏州北站经苏州站、石路直达吴中。'},
      {y:2014,m:6,tag:'史实',title:'中国大运河列入世界遗产',desc:'苏州运河古城与平江路、山塘街文旅吸引力提升，非通勤观光客流稳步增长。'},
      {y:2015,m:4,tag:'史实',title:'第 53 届世乒赛在苏州举办',desc:'金鸡湖畔的国际博览中心迎来全球赛事，工业园区与硕放机场客流同步走高。'},
      {y:2017,m:4,tag:'史实',title:'史实背景：地铁延伸至吴江',desc:'现实中 4 号线开通，松陵、吴江太湖新城与中心城区之间新增南北轨道走廊。',fx:{grow:{region:'wujiang',pop:1.2,years:5}}},
      {y:2019,m:11,tag:'史实',title:'长三角生态绿色一体化示范区设立',desc:'吴江与周边长三角节点产业联动加速，园区东部与昆山通勤需求持续攀升。'},
      {y:2019,m:12,tag:'史实',title:'史实背景：3 号线 U 型干线通车',desc:'现实中 3 号线开通，串联苏州新区站、狮山、吴中、独墅湖与唯亭。'},
      {y:2021,m:6,tag:'史实',title:'史实背景：5 号线全自动无人驾驶开通',desc:'苏州首条 GoA4 全自动线路 5 号线通车，连接太湖、老城南与金鸡湖东岸。'},
      {y:2023,m:6,tag:'史实',title:'史实背景：11 号线接入昆山',desc:'现实中 11 号线（原 S1 线）开通并在花桥衔接上海 11 号线，苏昆轨交连成一体。',fx:{grow:{region:['weiting','kunshan'],jobs:1.12,years:5}}},
      {y:2024,m:6,tag:'史实',title:'史实背景：园林线与环线成网',desc:'6 号线串联虎丘、拙政园与金鸡湖，8 号线补全外围环线，苏州迈入高密度成网阶段。'},
    ],
    histTasks:[
      task('su-first',2010,2016,'东西骨干',['狮山','乐桥','金鸡湖西'],52000),
      task('su-rail',2011,2018,'老城接上两座铁路站',['乐桥','苏州站','苏州北站'],68000),
      task('su-campus',2014,2023,'园区与独墅湖科教走廊',['金鸡湖西','时代广场','独墅湖科教区','吴中城区'],72000),
      task('su-south',2015,2023,'通往吴江',['吴中城区','松陵'],75000),
      task('su-airport',2018,2028,'跨市接入硕放机场',['苏州新区站','浒墅关','苏南硕放机场'],82000),
      task('su-east',2019,2029,'园区向昆山延伸',['唯亭','昆山城区'],88000),
    ],
    taskNote:'历史目标以苏州本地的骨干走廊为主。硕放机场可自行接入。',
  };
  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id:'su',name:'苏州',title:'苏州 · 2010',sub:'社区地图 · 2010 年起 · 人民币',kind:'real',
    desc:'从姑苏老城开始，向西连高新区，向东接工业园区和昆山，向南进入吴江。',
    intro:'2010 年的苏州正站在地铁时代的门槛上，城内尚无运营线路，但东西向通勤早已高度密集：西侧高新区狮山板块、中间护城河环抱的姑苏古城，以及东侧金鸡湖畔蓬勃发展的工业园区，共同构成了苏州最早的核心轴线。随后沪宁城际与京沪高铁相继开通，苏州站、苏州北站与昆山南站形成三足鼎立的铁路枢纽；向南是加速融城的吴江与独墅湖科教区，向东可沿阳澄湖走廊直抵昆山，西北方向还能跨区接驳苏南硕放机场。',
    region:'中国内地',tagline:'从运河古城到金鸡湖两岸',difficulty:3,tags:['无地铁开局','水网古城','东西走廊','市域延伸'],
    modes:['challenge','free'],mapVersion:1,scenario:'su-2010',
    facts:[['范围',geo.w/4+' km × '+geo.h/4+' km'],['起始','2010 年'],['人口','约 590 万'],['货币','人民币']],
    features:[['wave','水网古城与金鸡湖','京杭大运河、太湖与金鸡湖将城区隔成多块，姑苏老城河网密布，线路需要兼顾穿湖跨河与古城保护。'],['building','三座铁路客运枢纽','苏州站紧邻老城，苏州北站带动相城高铁新城，昆山南站承接沪宁城际客流，三站各自形成换乘核心。'],['map','东西骨干与市域延伸','高新区、姑苏与工业园区组成高密度东西主轴，后期可向南深入吴江松陵，向东延伸接入昆山城区。'],['plane','苏南硕放机场接驳','西北侧的硕放机场位于无锡新吴方向，客流逐年增长，可在主城成网后规划跨区快线专门接驳。']],
    highlights:[[2010,'沪宁城际开通'],[2011,'苏州北站启用'],[2012,'苏州首线开通'],[2017,'地铁进入吴江'],[2023,'地铁接入昆山']],
    geo,data,cam:{cx:119,cy:152,zoom:14},
    cfg:{
      W:geo.w,H:geo.h,START:{y:2010,m:1,d:1,minute:360},econBase:1990,
      growth:Object.assign({},CM.CFG.growth,{histEnd:2026,popCurve:[[2010,5.9e6],[2020,7.65e6],[2040,9.1e6],[2300,9.8e6]],jobsRatio:[[2010,0.54],[2020,0.58]]}),
      // 月度拨款按与杭州/广州同级校准，缓解 2010 开局前期资金偏紧问题。
      economy:Object.assign({},CM.CFG.economy,{startFunds:1600000,grantBase:[[2010,80000],[2015,105000],[2020,125000],[2050,180000]],debtLimit:-350000,rewardScale:1.35}),
      macro:{area:'苏州社区地图范围（含无锡新吴局部）',region:'中国内地',gdp0:73000000,
        revRatio:[[2010,0.17],[2020,0.19]],revElastic:1.3,prod:[[2010,0.06],[2020,0.037],[2050,0.02]],
        infl:'cn',ref:'cn',histEnd:2026,longRun:{infl:0.02},struct:{trade:0.85,fin:0.55,ind:0.95,tour:0.55,prop:0.7},
        events:[{id:'trade2018',y:2018,m:7},{id:'covid2020',y:2020,m:1}]},
    },
  });

  // 补充热点地区（2026-11-12）：知名但此前未列入「重要设施」的地点。
  // 坐标取自 OSM 底图同名点，缺失时按经纬度投影；规模按同城同类设施的中低档取值。
  // 追加在数组末尾，不打乱既有设施顺序；引擎按 id 生成缓存键，旧存档不受影响。
  (function (data) {
    data.facilities.push(
      { id: 'su_hot_1', n: '虎丘', t: 'scenic', at: [98, 143.9], w: 0.028, note: '苏州地标云岩寺塔所在' },
      { id: 'su_hot_2', n: '留园', t: 'scenic', at: [101.8, 151.5], w: 0.02, note: '中国四大名园之一' },
      { id: 'su_hot_3', n: '平江路', t: 'shop', at: [117.7, 153.2], w: 0.03, note: '古城保存最完整的历史街区' },
      { id: 'su_hot_4', n: '山塘街', t: 'shop', at: [105.6, 150.2], w: 0.026, note: '唐代白居易主持修筑的七里山塘' },
      { id: 'su_hot_5', n: '寒山寺', t: 'scenic', at: [90.4, 155.4], w: 0.016, note: '唐代古寺，枫桥夜泊典故' },
      { id: 'su_hot_6', n: '苏州博物馆', t: 'scenic', at: [115.1, 149.2], y0: 2006, w: 0.018, note: '2006 年新馆开放' },
      { id: 'su_hot_7', n: '周庄古镇', t: 'scenic', at: [201.4, 242], w: 0.014, note: '江南水乡古镇' },
    );
  })(CM.MAP_LIST.find(function (m) { return m.id === 'su'; }).data);

  // 热点地区调整（2026-11-12）：市中心合并 + 外围补充。
  // 代表设施保留原 id；被合并设施从数组移除，需求按 w/pax 叠加。
  // 市中心按传统老城中心半径 24 格聚类，3 格内相邻设施并入代表设施；
  // 接驳口 / 跑道 / 有停用年 / 铁路与机场枢纽不参与合并；外围补充见下方 push。
  (function (data) {
    var fs = data.facilities, drop = {'su_hot_3':1,'su_hot_6':1};
    for (var i = fs.length - 1; i >= 0; i--) if (drop[fs[i].id]) fs.splice(i, 1);
    var upd = {
      'su-old': { w: 0.079, note: "市中心热点合并：含 平江路（需求并入本设施，位置以本设施为准）" },
      'su-garden': { w: 0.039, note: "市中心热点合并：含 苏州博物馆（需求并入本设施，位置以本设施为准）" },
    };
    for (var j = 0; j < fs.length; j++) { var u = upd[fs[j].id]; if (u) for (var k in u) fs[j][k] = u[k]; }
    data.facilities.push(
      { id: 'su_outer_1', n: '木渎古镇', t: 'scenic', at: [72.8, 177.7], w: 0.018, note: '吴中木渎，清代乾隆南巡驻跸地' },
      { id: 'su_outer_2', n: '同里古镇', t: 'scenic', at: [149.4, 224.2], w: 0.016, note: '吴江同里，退思园所在地' },
      { id: 'su_outer_3', n: '甪直古镇', t: 'scenic', at: [204.8, 173.6], w: 0.014, note: '吴中水乡古镇' },
      { id: 'su_outer_4', n: '阳澄湖半岛', t: 'park', at: [171.6, 92.3], w: 0.014, note: '阳澄湖生态休闲旅游度假区' },
      { id: 'su_outer_5', n: '穹窿山', t: 'park', at: [43.7, 180.2], w: 0.012, note: '苏州西南最高峰与孙武隐居地' },
      { id: 'su_outer_6', n: '灵岩山', t: 'scenic', at: [68.2, 179.5], w: 0.01, note: '木渎西北，灵岩山寺所在' },
    );
  })(CM.MAP_LIST.find(function (m) { return m.id === 'su'; }).data);
})(window.CM);
