'use strict';
// Starry 3.0 独立水体分区层（全 27 座真实城市，纯矢量多边形 + 原图矢量水域裁切，零原版地图文件修改）
// 原则：
// 1. 仅标注需要特殊处理的禁桥水域（allow='no'/'early'）与通航主航道（pier!='allow'）；普通窄河自动归入 'default'（可打墩低桥）。
// 2. 无并行窄支流处多边形大胆外扩至两岸陆地（1~2 km），依靠原图矢量水域 state.mask / waterDistAt 自动贴岸裁切，杜绝河道拐弯漏色。
// 3. 同一条大江上下游分区共用精确切线，零缝隙衔接。
(function (root) {
  const CM = (root.CM = root.CM || {});

  // 矩形辅助：[southLat, northLat, westLon, eastLon] → 闭合多边形
  const rect = (s, n, w, e) => [[n, w], [n, e], [s, e], [s, w]];

  // 全 27 城特殊水体分区（WGS-84 [lat, lon]，按优先级从高到低匹配）
  const CITY_ZONES = {
    // ======================== 中国大陆（14 城） ========================
    sh: [
      {
        id: 'huangpu-core',
        polys: [[
          [31.268, 121.520], [31.242, 121.552], [31.226, 121.534],
          [31.204, 121.526], [31.182, 121.512], [31.158, 121.500],
          [31.132, 121.505], [31.132, 121.420], [31.168, 121.435],
          [31.196, 121.455], [31.218, 121.485], [31.236, 121.4855],
          [31.246, 121.4855], [31.254, 121.502]
        ]]
      },
      {
        id: 'sh-lakes',
        polys: [rect(30.876, 30.916, 121.908, 121.954), rect(31.050, 31.180, 120.880, 121.020)]
      },
      {
        id: 'yangtze-mouth',
        polys: [[
          [31.680, 121.340], [31.680, 122.250], [31.160, 122.250],
          [31.160, 121.860], [31.275, 121.720], [31.345, 121.605],
          [31.392, 121.515], [31.392, 121.380]
        ]]
      },
      {
        id: 'huangpu-outer',
        polys: [
          [
            [31.392, 121.480], [31.392, 121.625], [31.295, 121.620],
            [31.242, 121.552], [31.268, 121.520], [31.270, 121.546],
            [31.274, 121.555], [31.288, 121.557], [31.300, 121.548],
            [31.308, 121.530], [31.325, 121.498], [31.355, 121.485]
          ],
          [
            [31.132, 121.420], [31.132, 121.515], [31.045, 121.515],
            [30.980, 121.495], [30.945, 121.430], [30.945, 121.250],
            [31.020, 121.250], [31.045, 121.390], [31.085, 121.420]
          ]
        ]
      }
    ],

    gz: [
      {
        // 狮子洋 / 珠江口（莲花山—南沙—虎门，55m 超大跨）
        id: 'shiziyang',
        polys: [rect(22.650, 23.065, 113.470, 113.850)]
      },
      {
        // 珠江后航道（白鹅潭南口 → 丫髻沙 → 洛溪 → 沥滘 → 新光 → 黄埔新港，24m 禁墩；北界沿荔湾南/海珠中线切齐，保留珠江前航道可打墩）
        id: 'pearl-back',
        polys: [[
          [23.092, 113.225], [23.085, 113.305], [23.076, 113.385],
          [23.088, 113.470], [23.020, 113.470], [23.020, 113.225]
        ]]
      },
      {
        // 佛山东平水道 / 潭洲水道 / 洪奇沥（20m 主航道）
        id: 'foshan-channels',
        polys: [rect(22.880, 23.020, 112.960, 113.470)]
      }
    ],

    sz: [
      {
        // 赤湾—蛇口南侧外海、大铲湾深水外航道（113.86°E 以西）及盐田港外海（48m 港区超高净空）
        // 前海湾内湾（广深沿江高速走廊 22.51~22.56°N, 113.86~113.91°E）不落入此处，按可打墩跨海高架放行
        id: 'sz-ports',
        polys: [
          rect(22.420, 22.620, 113.700, 113.860),
          rect(22.420, 22.495, 113.860, 113.920),
          rect(22.480, 22.640, 114.210, 114.550)
        ]
      },
      {
        // 深圳湾 / 后海湾（35m 主航道禁墩，与赤湾外海在 113.920°E 无缝衔接）
        id: 'shenzhen-bay',
        polys: [rect(22.430, 22.540, 113.920, 114.045)]
      }
    ],

    bj: [
      {
        // 什刹海 / 北海 / 中南海 + 昆明湖 + 圆明园福海（核心皇家园林，禁桥）
        id: 'bj-royal-lakes',
        polys: [
          rect(39.906, 39.948, 116.368, 116.405),
          rect(39.980, 40.008, 116.256, 116.288),
          rect(40.000, 40.018, 116.288, 116.318)
        ]
      }
    ],

    hz: [
      {
        // 西湖 & 湘湖（核心风景区，禁桥）
        id: 'west-lake',
        polys: [rect(30.218, 30.266, 120.112, 120.166), rect(30.114, 30.156, 120.184, 120.246)]
      },
      {
        // 钱塘江主干（之江大桥 30.12°N → 钱江一~九桥 → 下沙—大江东，24m 主航道）
        id: 'qiantang',
        polys: [[
          [30.120, 120.080], [30.120, 120.250], [30.220, 120.360],
          [30.360, 120.560], [30.420, 120.560], [30.420, 120.290],
          [30.260, 120.195], [30.180, 120.080]
        ]]
      },
      {
        // 富春江上游（30.12°N 以南，14m）
        id: 'fuchun',
        polys: [rect(29.920, 30.120, 119.820, 120.180)]
      },
      {
        // 京杭大运河杭州段（武林门—拱宸桥—塘栖，10m）
        id: 'hz-canal',
        polys: [rect(30.270, 30.480, 120.115, 120.205)]
      }
    ],

    wh: [
      {
        // 东湖核心湖面（禁桥）
        id: 'east-lake',
        polys: [rect(30.525, 30.588, 114.355, 114.448)]
      },
      {
        // 长江武汉段（军山/沌口 → 鹦鹉洲/一桥 → 二桥/天兴洲 → 阳逻，28m 主航道）
        id: 'wh-yangtze',
        polys: [[
          [30.340, 114.080], [30.340, 114.260], [30.530, 114.335],
          [30.650, 114.460], [30.740, 114.620], [30.740, 114.380],
          [30.610, 114.290], [30.460, 114.160], [30.340, 114.080]
        ]]
      },
      {
        // 汉江武汉段（蔡甸—古田—南岸嘴汇口，18m）
        id: 'wh-han',
        polys: [rect(30.535, 30.635, 114.020, 114.290)]
      }
    ],

    nj: [
      {
        // 玄武湖 & 莫愁湖（禁桥）
        id: 'nj-lakes',
        polys: [rect(32.064, 32.094, 118.780, 118.820), rect(32.031, 32.045, 118.753, 118.769)]
      },
      {
        // 长江（南京长江大桥下游段：32.115°N 以北/东，48m 海轮高净空）
        id: 'nj-yangtze-down',
        polys: [rect(32.115, 32.350, 118.700, 119.200)]
      },
      {
        // 长江（南京长江大桥及上游段：32.115°N 以南至大胜关/江心洲，26m）
        id: 'nj-yangtze-up',
        polys: [rect(31.820, 32.115, 118.420, 118.780)]
      }
    ],

    tj: [
      {
        // 海河下游滨海—塘沽—渤海湾（117.52°E 以东，40m 高净空）
        id: 'haihe-port',
        polys: [rect(38.750, 39.250, 117.520, 118.000)]
      },
      {
        // 海河中心城区段（三岔河口—解放桥—外环，12m）
        id: 'haihe-core',
        polys: [rect(38.980, 39.170, 117.165, 117.520)]
      }
    ],

    cq: [
      {
        // 长江重庆段（大渡口—菜园坝—朝天门—寸滩—广阳岛—鱼嘴，28m）
        id: 'cq-yangtze',
        polys: [[
          [29.380, 106.420], [29.380, 106.660], [29.550, 106.720],
          [29.680, 106.880], [29.680, 106.590], [29.568, 106.588],
          [29.545, 106.520], [29.460, 106.460]
        ]]
      },
      {
        // 嘉陵江重庆段（北碚—磁器口—石门—千厮门—朝天门，22m）
        id: 'cq-jialing',
        polys: [[
          [29.555, 106.590], [29.590, 106.590], [29.850, 106.520],
          [29.850, 106.340], [29.560, 106.380], [29.555, 106.520]
        ]]
      }
    ],

    cd: [], // 成都锦江/沙河等全为非通航窄河，默认可打墩

    qd: [
      {
        // 胶州湾湾口（团岛—薛家岛—外海，60m 悬索专属）
        id: 'jiaozhou-mouth',
        polys: [rect(35.920, 36.070, 120.200, 120.500)]
      },
      {
        // 胶州湾中北部（36.070°N 以北，45m）
        id: 'jiaozhou-mid',
        polys: [rect(36.070, 36.320, 120.040, 120.400)]
      }
    ],

    su: [
      {
        // 独墅湖 / 石湖 / 太湖东岸（禁桥）
        id: 'su-lakes',
        polys: [
          rect(31.232, 31.289, 120.678, 120.746),
          rect(31.226, 31.269, 120.576, 120.620),
          rect(31.020, 31.310, 120.150, 120.490)
        ]
      },
      {
        // 金鸡湖（现实有金鸡湖大桥，允许建可打墩跨湖景观桥）
        id: 'jinjihu',
        polys: [rect(31.289, 31.334, 120.670, 120.730)]
      },
      {
        // 京杭大运河苏州段（10m）
        id: 'su-canals',
        polys: [rect(31.180, 31.390, 120.515, 120.640)]
      }
    ],

    nb: [
      {
        // 东钱湖（禁桥）
        id: 'dongqian',
        polys: [rect(29.738, 29.808, 121.612, 121.694)]
      },
      {
        // 甬江（三江口至镇海口，30m）
        id: 'yongjiang',
        polys: [rect(29.870, 30.010, 121.560, 121.820)]
      },
      {
        // 姚江 / 奉化江（12m，三江口西侧）
        id: 'nb-rivers',
        polys: [rect(29.760, 29.960, 121.400, 121.560)]
      }
    ],

    xa: [
      {
        // 明城墙护城河（古城文保，禁桥；渭河/灞河/浐河默认可打墩）
        id: 'xa-moat',
        polys: [rect(34.247, 34.281, 108.917, 108.973)]
      }
    ],

    // ======================== 港澳台（3 城） ========================
    hk: [
      {
        // 维多利亚港中段（绝对禁桥）
        id: 'victoria-harbour',
        polys: [rect(22.274, 22.312, 114.126, 114.238)]
      },
      {
        // 马湾海峡 / 汲水门 / 蓝巴勒海峡（62m 超高净空悬索专属）
        id: 'mawan-strait',
        polys: [rect(22.312, 22.382, 114.020, 114.138)]
      },
      {
        // 香港仔海峡 / 吐露港 / 将军澳等其余港湾（20m）
        id: 'hk-channels',
        polys: [rect(22.180, 22.500, 113.880, 114.400)]
      }
    ],

    mz: [
      {
        // 澳氹水道（32m）
        id: 'macau-taipa',
        polys: [rect(22.160, 22.188, 113.528, 113.600)]
      },
      {
        // 十字门水道（澳珠—横琴，22m）
        id: 'shizimen',
        polys: [rect(22.110, 22.198, 113.480, 113.535)]
      },
      {
        // 磨刀门 / 鸡啼门（珠海西区宽航道，30m）
        id: 'zhuhai-west',
        polys: [rect(22.020, 22.360, 113.150, 113.460)]
      }
    ],

    tp: [
      {
        // 淡水河主干（16m）
        id: 'tamsui',
        polys: [rect(25.010, 25.210, 121.400, 121.522)]
      }
    ],

    // ======================== 日韩新（3 城） ========================
    tk: [
      {
        // 东京湾（台场—彩虹桥—羽田—浦安—横滨外海，52m）
        id: 'tokyo-bay',
        polys: [rect(35.380, 35.660, 139.720, 140.150)]
      },
      {
        // 隅田川 / 荒川下游（12m，与东京湾在 35.660°N 无缝衔接）
        id: 'sumida',
        polys: [rect(35.660, 35.810, 139.765, 139.910)]
      }
    ],

    se: [
      {
        // 汉江全段（18m）
        id: 'han-river',
        polys: [rect(37.490, 37.625, 126.740, 127.240)]
      },
      {
        // 京仁运河（16m）
        id: 'ara-canal',
        polys: [rect(37.545, 37.605, 126.580, 126.760)]
      }
    ],

    sg: [
      {
        // 滨海湾 / 新加坡河核心（禁桥）
        id: 'sg-core',
        polys: [rect(1.274, 1.302, 103.840, 103.874)]
      },
      {
        // 柔佛海峡（28m）
        id: 'johor-strait',
        polys: [rect(1.390, 1.485, 103.580, 104.120)]
      },
      {
        // 新加坡海峡南岸外海（60m）
        id: 'sg-strait',
        polys: [rect(1.150, 1.274, 103.580, 104.120)]
      }
    ],

    // ======================== 欧美俄澳（7 城） ========================
    ld: [
      {
        // 泰晤士河伦敦塔桥以东（-0.075°E 以东，45m）
        id: 'thames-east',
        polys: [rect(51.460, 51.540, -0.075, 0.300)]
      },
      {
        // 泰晤士河伦敦塔桥以西（-0.075°E 以西，1930 前允许建桥，12m）
        id: 'thames-west',
        polys: [rect(51.430, 51.530, -0.400, -0.075)]
      }
    ],

    pa: [
      {
        // 塞纳河巴黎市区核心段（1930 前允许建砖石拱桥，现代仅隧道）
        id: 'seine-core',
        polys: [rect(48.820, 48.876, 2.252, 2.398)]
      },
      {
        // 塞纳河外围段（10m）
        id: 'seine-outer',
        polys: [rect(48.720, 48.980, 2.060, 2.540)]
      }
    ],

    be: [
      {
        // 哈弗尔河 / 万湖（10m；施普雷河市区段默认可打墩低桥）
        id: 'havel-river',
        polys: [rect(52.370, 52.640, 13.060, 13.260)]
      }
    ],

    ms: [
      {
        // 莫斯科河全段（16m）
        id: 'moskva',
        polys: [rect(55.580, 55.840, 37.320, 37.860)]
      },
      {
        // 莫斯科运河北段（14m）
        id: 'moscow-canal',
        polys: [rect(55.840, 56.020, 37.400, 37.580)]
      }
    ],

    ny: [
      {
        // 哈莱姆河（曼哈顿北端，12m）
        id: 'harlem',
        polys: [rect(40.790, 40.880, -73.945, -73.902)]
      },
      {
        // 哈德逊河（曼哈顿中轴以西，62m 超高净空）
        id: 'hudson',
        polys: [[
          [40.950, -74.090], [40.950, -73.920], [40.800, -73.968],
          [40.700, -74.012], [40.660, -74.028], [40.660, -74.090]
        ]]
      },
      {
        // 东河 / 上纽约湾（41m）
        id: 'east-river',
        polys: [rect(40.580, 40.820, -74.060, -73.760)]
      }
    ],

    mi: [
      {
        // 迈阿密河 + 比斯坎湾主航道（22m）
        id: 'miami-river',
        polys: [rect(25.735, 25.825, -80.250, -80.110)]
      }
    ],

    sy: [
      {
        // 悉尼港主航道（1935 前允许建桥，49m）
        id: 'sydney-harbour',
        polys: [rect(-33.876, -33.825, 151.178, 151.295)]
      },
      {
        // 博塔尼湾（45m）
        id: 'botany-bay',
        polys: [rect(-34.040, -33.935, 151.120, 151.280)]
      },
      {
        // 帕拉马塔河 / 乔治河（18m）
        id: 'sy-rivers',
        polys: [rect(-33.890, -33.790, 150.980, 151.178), rect(-34.040, -33.940, 150.980, 151.120)]
      }
    ]
  };

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)) inside = !inside;
    }
    return inside;
  }

  // 预投影指定城市的矢量多边形至网格坐标并缓存
  function getCompiled(city, mapId) {
    const cid = CM.BridgesData ? CM.BridgesData.baseCityId(mapId || CM.mapId || '') : String(mapId || CM.mapId || '').replace(/\d+$/, '');
    if (city && city._wzCid === cid && city._wzPolys) return city._wzPolys;
    const defs = CITY_ZONES[cid];
    const geo = CM.GEOS && (CM.GEOS[cid] || CM.GEOS[mapId || CM.mapId]);
    const proj = geo && geo.proj;
    const compiled = [];
    if (defs && defs.length && proj) {
      for (let k = 0; k < defs.length; k++) {
        const def = defs[k], gridPolys = [];
        for (const llPoly of def.polys) {
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          const pts = llPoly.map(p => {
            const gx = (p[1] - proj.lon0) * proj.kx;
            const gy = (proj.lat0 - p[0]) * proj.ky;
            if (gx < minX) minX = gx; if (gx > maxX) maxX = gx;
            if (gy < minY) minY = gy; if (gy > maxY) maxY = gy;
            return [gx, gy];
          });
          gridPolys.push({ pts, minX, maxX, minY, maxY });
        }
        compiled.push({ id: def.id, gridPolys });
      }
    }
    if (city) { city._wzCid = cid; city._wzPolys = compiled; }
    return compiled;
  }

  // 精确矢量点内查询（网格坐标 x, y）：无 250m 栅格量化误差；非水面返回 null，普通窄河返回 'default'
  function zoneAt(city, x, y, mapId) {
    if (!city) return null;
    if (city.waterDistAt && city.waterDistAt(x, y) >= 0) return null;
    const compiled = getCompiled(city, mapId);
    for (let k = 0; k < compiled.length; k++) {
      const item = compiled[k];
      for (const gp of item.gridPolys) {
        if (x < gp.minX || x > gp.maxX || y < gp.minY || y > gp.maxY) continue;
        if (pointInPoly(x, y, gp.pts)) return item.id;
      }
    }
    return 'default';
  }

  // 按网格坐标 (x, y) 查询对应水道规则（用于「建设条件」点选详情）
  function ruleAtXY(city, x, y, mapId, year) {
    if (!city || !CM.BridgesData) return null;
    const zid = zoneAt(city, x, y, mapId);
    if (!zid) return null;
    return CM.BridgesData.resolve(mapId || CM.mapId || '', year || 2020, zid === 'default' ? 80 : 400, zid);
  }

  // 兼容按格中心查询
  function ruleAtCell(city, c, mapId, year) {
    if (!city || c < 0) return null;
    return ruleAtXY(city, (c % city.W) + 0.5, Math.floor(c / city.W) + 0.5, mapId, year);
  }

  // 直接在高清矢量画布 ctx（已缩放至网格坐标系 0..W, 0..H）上按原图水域形状填色
  // 调用方随后用 destination-in + state.mask（原图矢量水体）裁切，边缘 100% 锐利贴合真实河岸
  function drawVector(ctx, city, mapId, year) {
    if (!city || !CM.BridgesData) return;
    ctx.fillStyle = 'rgba(27, 154, 170, 0.32)';
    ctx.fillRect(0, 0, city.W, city.H);

    const compiled = getCompiled(city, mapId);
    for (let k = compiled.length - 1; k >= 0; k--) {
      const item = compiled[k];
      const br = CM.BridgesData.resolve(mapId || CM.mapId || '', year || 2020, 400, item.id);
      if (!br) continue;
      ctx.fillStyle = !br.allowed
        ? 'rgba(214, 51, 76, 0.62)'      // 禁桥水域：醒目红
        : (br.pierMode !== 'allow'
          ? 'rgba(109, 78, 199, 0.54)'   // 主航道禁墩高净空：深紫
          : 'rgba(27, 154, 170, 0.32)'); // 可打墩水道：青绿
      for (const gp of item.gridPolys) {
        const pts = gp.pts;
        if (pts.length < 3) continue;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  CM.WaterwayZones = {
    CITY_ZONES,
    zoneAt,
    ruleAtXY,
    ruleAtCell,
    drawVector
  };
})(typeof window !== 'undefined' ? window : globalThis);
