'use strict';
// Starry 3.0 正式 3D 程序化桥梁渲染器（合批直写 metro3d.js 的 mB/dB 缓冲，零额外 DrawCall，自动分块与通车升起动画）
// 支持 6 种通用地铁桥型（①砖石连拱/低桥 ②变截面连续梁 ③下承式钢桁梁 ④系杆钢拱 ⑤斜拉桥 ⑥悬索桥）、水中防撞承台与水面假阴影。
(function (CM) {
  const CFG = CM.CFG;

  // 在两个 3D 空间点 p0=[x,y,z], p1=[x,y,z] 之间画一根合批细长方体杆件（用于拉索、主缆、拱肋、斜撑）
  function beam3d(B, p0, p1, rXZ, rY, col, topCol) {
    const dx = p1[0] - p0[0], dz = p1[2] - p0[2];
    const lenXZ = Math.hypot(dx, dz);
    let nx = 0, nz = 1;
    if (lenXZ > 1e-6) { nx = -dz / lenXZ; nz = dx / lenXZ; }
    const ox = nx * rXZ, oz = nz * rXZ;
    const a0 = [p0[0] - ox, p0[1] - rY, p0[2] - oz], b0 = [p0[0] + ox, p0[1] - rY, p0[2] + oz];
    const c0 = [p0[0] + ox, p0[1] + rY, p0[2] + oz], d0 = [p0[0] - ox, p0[1] + rY, p0[2] + oz];
    const a1 = [p1[0] - ox, p1[1] - rY, p1[2] - oz], b1 = [p1[0] + ox, p1[1] - rY, p1[2] + oz];
    const c1 = [p1[0] + ox, p1[1] + rY, p1[2] + oz], d1 = [p1[0] - ox, p1[1] + rY, p1[2] + oz];
    const tc = topCol || col;
    B.quad(d0, c0, c1, d1, tc);   // 顶面
    B.quad(a0, a1, b1, b0, col);  // 底面
    B.quad(b0, b1, c1, c0, col);  // 右侧
    B.quad(a0, d0, d1, a1, col);  // 左侧
  }

  // 在折线 F 上按沿线距离 d（格）线性插值采样 (x, z, nx, nz, h, al)
  function sampleAt(F, hs, i0, i1, targetD, MH) {
    let lo = i0, hi = i1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (F[mid].d <= targetD) lo = mid; else hi = mid;
    }
    const a = F[lo], b = F[hi];
    const u = b.d > a.d ? Math.max(0, Math.min(1, (targetD - a.d) / (b.d - a.d))) : 0;
    const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u;
    const nx = a.nx + (b.nx - a.nx) * u, nz = a.nz + (b.nz - a.nz) * u;
    const nl = Math.hypot(nx, nz) || 1;
    const h = Math.max(2.2 * MH, (hs[lo] + (hs[hi] - hs[lo]) * u));
    return { x, z, nx: nx / nl, nz: nz / nl, ca: nz / nl, sa: -nx / nl, h, al: a.al + (b.al - a.al) * u };
  }

  // 绘制单个水中防撞承台 + 柱脚
  function waterCap(mB, s, halfW, MW, MH, colCap, colTop) {
    mB.al = s.al;
    mB.box(s.x, s.z, s.ca, s.sa, 2.8 * MW, halfW + 1.8 * MW, 0, 1.35 * MH, colCap, colTop);
  }

  // 水面假阴影带（固定日照方向偏移 dx = h*0.45, dz = h*0.35，无实时 ShadowMap 开销）
  function waterShadow(dB, F, hs, w0, w1, halfW, MW, MH, shadowCol) {
    const shOffX = 0.45 / (MH / MW), shOffZ = 0.35 / (MH / MW); // 轨道高度单位 → 水平格偏移
    let prev = null;
    for (let i = w0; i <= w1; i++) {
      const f = F[i], h = Math.max(2.2 * MH, hs[i]);
      const ox = h * shOffX, oz = h * shOffZ;
      const sx = f.x + ox, sz = f.z + oz;
      const l = [sx - f.nx * halfW, 0.04 * MH, sz - f.nz * halfW];
      const r = [sx + f.nx * halfW, 0.04 * MH, sz + f.nz * halfW];
      dB.al = f.al;
      if (prev) dB.quad(prev[0], prev[1], r, l, shadowCol);
      prev = [l, r];
    }
  }

  // 桥型 ①：早期砖石连拱（<1950，真实砖石拱券+石材拱圈+分水尖）或现代低桥水中承台
  function buildBrickOrLow(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, year, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanC = d1 - d0, spanM = spanC / MW;
    const stepM = year < 1950 ? 26 : 42;
    const n = Math.max(1, Math.round(spanM / stepM));
    for (let k = 1; k < n; k++) {
      const s = sampleAt(F, hs, i0, i1, d0 + spanC * k / n, MH);
      waterCap(mB, s, topW * 0.88, MW, MH, C.cap, C.capTop);
      if (year < 1950) {
        mB.box(s.x, s.z, s.ca, s.sa, 2.2 * MW, topW * 0.98, 1.2 * MH, Math.max(1.8 * MH, s.h - 0.8 * MH), C.brick, C.brickDark);
        dB.al = s.al;
        for (const sd of [-1, 1]) {
          dB.box(s.x + s.nx * sd * (topW + 0.9 * MW), s.z + s.nz * sd * (topW + 0.9 * MW), s.ca, s.sa, 1.3 * MW, 1.3 * MW, 0, Math.max(1.8 * MH, s.h * 0.65), C.brickDark, C.capTop);
        }
      }
    }
    if (year < 1950) {
      // 每一跨绘制真实抛物线砖石拱券 + 两侧浅色石材拱圈
      const sideW = topW + 0.25 * MW;
      for (let k = 0; k < n; k++) {
        const a0 = d0 + spanC * k / n, a1 = d0 + spanC * (k + 1) / n;
        const segs = 8;
        let prev = null;
        for (let j = 0; j <= segs; j++) {
          const u = j / segs;
          const s = sampleAt(F, hs, i0, i1, a0 + (a1 - a0) * u, MH);
          const crownY = Math.max(2.0 * MH, s.h - 1.1 * MH);
          const springY = Math.max(1.2 * MH, s.h * 0.22);
          const archY = springY + 4 * u * (1 - u) * (crownY - springY);
          mB.al = s.al; dB.al = s.al;
          const lp = [s.x - s.nx * sideW, archY, s.z - s.nz * sideW];
          const rp = [s.x + s.nx * sideW, archY, s.z + s.nz * sideW];
          const lt = [s.x - s.nx * sideW, s.h - 0.5 * MH, s.z - s.nz * sideW];
          const rt = [s.x + s.nx * sideW, s.h - 0.5 * MH, s.z + s.nz * sideW];
          if (prev) {
            // 两侧砖砌拱腹墙 + 拱底
            mB.quad(prev[0], lp, lt, prev[2], C.brick);
            mB.quad(prev[1], prev[3], rt, rp, C.brick);
            mB.quad(prev[0], prev[1], rp, lp, C.brickDark);
            // 拱券边缘浅色石材装饰圈
            beam3d(dB, prev[0], lp, 0.34 * MW, 0.42 * MH, C.capTop, C.cap);
            beam3d(dB, prev[1], rp, 0.34 * MW, 0.42 * MH, C.capTop, C.cap);
          }
          prev = [lp, rp, lt, rt];
        }
      }
    }
  }

  // 桥型 ②：变截面连续梁（鱼腹加厚梁底 + 水中承台）
  function buildBoxHaunch(mB, dB, F, hs, w0, w1, topW, MW, MH, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanC = d1 - d0;
    const nSpans = Math.max(1, Math.round((spanC / MW) / 95));
    const pierDs = [];
    for (let k = 1; k < nSpans; k++) {
      const pd = d0 + spanC * k / nSpans;
      pierDs.push(pd);
      const s = sampleAt(F, hs, w0, w1, pd, MH);
      waterCap(mB, s, topW * 0.72, MW, MH, C.cap, C.capTop);
      mB.box(s.x, s.z, s.ca, s.sa, 1.6 * MW, topW * 0.58, 1.3 * MH, Math.max(2 * MH, s.h - 3.6 * MH), C.conc, C.concDark);
    }
    // 沿水面扫掠变截面鱼腹底梁
    const segs = Math.max(8, Math.min(48, Math.round((spanC / MW) / 14)));
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const d = d0 + spanC * i / segs;
      const s = sampleAt(F, hs, w0, w1, d, MH);
      let near = 1;
      for (const pd of pierDs) near = Math.min(near, Math.abs(d - pd) / (spanC / nSpans * 0.5));
      const extraDep = (1 - Math.min(1, near)) * (1 - Math.min(1, near)) * 2.6 * MH;
      const yb = Math.max(1.4 * MH, s.h - 2.0 * MH - extraDep);
      const hw = topW * 0.62;
      const l = [s.x - s.nx * hw, yb, s.z - s.nz * hw];
      const r = [s.x + s.nx * hw, yb, s.z + s.nz * hw];
      const tl = [s.x - s.nx * hw, s.h - 1.6 * MH, s.z - s.nz * hw];
      const tr = [s.x + s.nx * hw, s.h - 1.6 * MH, s.z + s.nz * hw];
      mB.al = s.al;
      if (prev) {
        mB.quad(prev[0], l, prev[2], tl, C.concDark);
        mB.quad(prev[1], prev[3], tr, r, C.concDark);
        mB.quad(prev[0], prev[1], r, l, C.soffit);
      }
      prev = [l, r, tl, tr];
    }
  }

  // 桥型 ③：下承式钢桁梁（≤340m 岸边支座一跨过江，河中无墩）
  function buildTruss(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, pierMode, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanM = (d1 - d0) / MW;
    const oneSpan = spanM <= 340;
    const md0 = oneSpan ? Math.max(F[i0].d + 2 * MW, d0 - 6 * MW) : (d0 + d1) * 0.5 - 170 * MW;
    const md1 = oneSpan ? Math.min(F[i1].d - 2 * MW, d1 + 6 * MW) : (d0 + d1) * 0.5 + 170 * MW;
    const mainM = (md1 - md0) / MW;
    const bays = Math.max(4, Math.min(24, Math.round(mainM / 18)));
    const trussH = 8.6 * MH;
    const sideW = topW + 0.6 * MW;

    // 两岸或主跨端墩
    for (const ed of [md0, md1]) {
      const s = sampleAt(F, hs, i0, i1, ed, MH);
      if (!oneSpan) waterCap(mB, s, sideW * 0.85, MW, MH, C.cap, C.capTop);
      mB.box(s.x, s.z, s.ca, s.sa, 2.0 * MW, sideW * 0.78, 0, Math.max(2 * MH, s.h - 1.4 * MH), C.conc, C.concDark);
    }

    let prevS = null;
    for (let i = 0; i <= bays; i++) {
      const s = sampleAt(F, hs, i0, i1, md0 + (md1 - md0) * i / bays, MH);
      mB.al = s.al; dB.al = s.al;
      for (const sd of [-1, 1]) {
        const bx = s.x + s.nx * sd * sideW, bz = s.z + s.nz * sd * sideW;
        beam3d(mB, [bx, s.h, bz], [bx, s.h + trussH, bz], 0.42 * MW, 0.28 * MH, C.steel, C.steelTop);
        if (prevS) {
          const pbx = prevS.x + prevS.nx * sd * sideW, pbz = prevS.z + prevS.nz * sd * sideW;
          beam3d(mB, [pbx, prevS.h + trussH, pbz], [bx, s.h + trussH, bz], 0.54 * MW, 0.48 * MH, C.steel, C.steelTop);
          const even = (i % 2) === 0;
          beam3d(dB, [pbx, prevS.h + (even ? 0 : trussH), pbz], [bx, s.h + (even ? trussH : 0), bz], 0.26 * MW, 0.24 * MH, C.steelDark);
        }
      }
      const lx = s.x - s.nx * sideW, lz = s.z - s.nz * sideW;
      const rx = s.x + s.nx * sideW, rz = s.z + s.nz * sideW;
      beam3d(dB, [lx, s.h + trussH, lz], [rx, s.h + trussH, rz], 0.34 * MW, 0.34 * MH, C.steelDark, C.steelTop);
      prevS = s;
    }
  }

  // 桥型 ④：系杆拱 / 钢拱桥（通航主航道 ≤560m 强制岸边拱座一跨过江，河中零桥墩；可打墩宽河支持 2~4 连拱）
  function buildArch(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, count, pierMode, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanM = (d1 - d0) / MW;
    const oneSpanClear = pierMode !== 'allow' && spanM <= 560;
    const archCount = oneSpanClear ? 1 : Math.max(1, Math.min(4, count || 1));
    const md0 = oneSpanClear ? Math.max(F[i0].d + 2 * MW, d0 - 10 * MW) : (d0 + d1) * 0.5 - Math.min(spanM, archCount * 260) * 0.5 * MW;
    const md1 = oneSpanClear ? Math.min(F[i1].d - 2 * MW, d1 + 10 * MW) : (d0 + d1) * 0.5 + Math.min(spanM, archCount * 260) * 0.5 * MW;
    const oneC = (md1 - md0) / archCount;
    const oneM = oneC / MW;
    const rise = Math.min(58, Math.max(18, oneM * 0.17)) * MH;
    const sideW = topW + 0.75 * MW;

    for (let a = 0; a < archCount; a++) {
      const a0 = md0 + a * oneC, a1 = a0 + oneC;
      for (const pd of (a === 0 ? [a0, a1] : [a1])) {
        const ps = sampleAt(F, hs, i0, i1, pd, MH);
        if (!oneSpanClear) waterCap(mB, ps, sideW * 0.9, MW, MH, C.cap, C.capTop);
        mB.box(ps.x, ps.z, ps.ca, ps.sa, 2.8 * MW, sideW * 0.9, 0, Math.max(2 * MH, ps.h - 0.8 * MH), C.concDark, C.conc);
      }
      const steps = oneM > 320 ? 18 : 12;
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const s = sampleAt(F, hs, i0, i1, a0 + oneC * u, MH);
        const ay = s.h + 4 * u * (1 - u) * rise;
        mB.al = s.al; dB.al = s.al;
        const lp = [s.x - s.nx * sideW, ay, s.z - s.nz * sideW];
        const rp = [s.x + s.nx * sideW, ay, s.z + s.nz * sideW];
        if (prev) {
          beam3d(mB, prev[0], lp, 0.85 * MW, 1.05 * MH, C.arch, C.archTop);
          beam3d(mB, prev[1], rp, 0.85 * MW, 1.05 * MH, C.arch, C.archTop);
        }
        if (i > 0 && i < steps) {
          beam3d(mB, [lp[0], s.h, lp[2]], lp, 0.22 * MW, 0.22 * MH, C.cable);
          beam3d(mB, [rp[0], s.h, rp[2]], rp, 0.22 * MW, 0.22 * MH, C.cable);
          if (i >= 3 && i <= steps - 3 && i % 2 === 1) {
            beam3d(mB, lp, rp, 0.36 * MW, 0.36 * MH, C.archDark);
          }
        }
        prev = [lp, rp];
      }
    }
  }

  // 桥型 ⑤：斜拉桥（主航道禁墩且 ≤680m 时双塔立在两岸岸边，一跨过江河中零桥墩；超宽江海用 2~3 塔大主跨）
  function buildCableStayed(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, count, pierMode, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanM = (d1 - d0) / MW;
    const minD = F[i0].d + 4 * MW, maxD = F[i1].d - 4 * MW;
    const shoreSpan = pierMode !== 'allow' && spanM <= 680;
    let tDs, mainSpanM, sideReachM;

    if (shoreSpan) {
      // 南浦/杨浦模式：两座主塔立在两岸岸边，河中零桥墩，主跨完整跨越整条江面
      const tdL = Math.max(minD, d0 - 12 * MW);
      const tdR = Math.min(maxD, d1 + 12 * MW);
      tDs = [tdL, tdR];
      mainSpanM = (tdR - tdL) / MW;
      sideReachM = Math.min(mainSpanM * 0.42, 180);
    } else {
      const tCount = spanM > 1100 ? 3 : 2;
      const effM = Math.min(spanM, tCount === 3 ? 1350 : 950);
      const md0 = (d0 + d1) * 0.5 - effM * 0.5 * MW, md1 = (d0 + d1) * 0.5 + effM * 0.5 * MW;
      const fracs = tCount === 3 ? [0.20, 0.50, 0.80] : [0.22, 0.78];
      tDs = fracs.map(f => md0 + (md1 - md0) * f);
      mainSpanM = (tDs[1] - tDs[0]) / MW;
      sideReachM = mainSpanM * 0.45;
    }

    const sideW = topW + 1.0 * MW;
    const towerAbove = Math.min(82, Math.max(46, mainSpanM * 0.145)) * MH;
    const reachIn = (mainSpanM * 0.47) * MW;
    const reachOut = sideReachM * MW;

    for (let ti = 0; ti < tDs.length; ti++) {
      const td = tDs[ti];
      const ts = sampleAt(F, hs, i0, i1, td, MH);
      const topY = ts.h + towerAbove;
      if (!shoreSpan) waterCap(mB, ts, sideW + 1.8 * MW, MW, MH, C.cap, C.capTop);
      mB.al = ts.al; dB.al = ts.al;

      // 双塔柱（渐变收分，增强中景体量感）
      for (const sd of [-1, 1]) {
        const px = ts.x + ts.nx * sd * sideW, pz = ts.z + ts.nz * sd * sideW;
        mB.box(px, pz, ts.ca, ts.sa, 2.4 * MW, 1.9 * MW, 0, ts.h + towerAbove * 0.48, C.tower, C.towerTop);
        mB.box(px, pz, ts.ca, ts.sa, 1.75 * MW, 1.4 * MW, ts.h + towerAbove * 0.48, topY, C.tower, C.towerTop);
      }
      // 桥塔横梁（桥面下、中部、塔顶）
      mB.box(ts.x, ts.z, ts.ca, ts.sa, 1.7 * MW, sideW, Math.max(1.5 * MH, ts.h - 2.8 * MH), Math.max(2.4 * MH, ts.h - 0.5 * MH), C.towerDark, C.towerTop);
      mB.box(ts.x, ts.z, ts.ca, ts.sa, 1.4 * MW, sideW, ts.h + towerAbove * 0.56, ts.h + towerAbove * 0.63, C.towerDark, C.towerTop);
      mB.box(ts.x, ts.z, ts.ca, ts.sa, 1.4 * MW, sideW, topY - 3.0 * MH, topY - 0.3 * MH, C.towerDark, C.towerTop);

      // 两侧扇形斜拉索（主跨侧拉满至跨中，岸侧向两岸陆地引桥延伸平衡拉力）
      const pairs = 8;
      for (let k = 1; k <= pairs; k++) {
        const anchorY = ts.h + towerAbove * (0.40 + 0.55 * k / pairs);
        for (const dir of [-1, 1]) {
          const isRiverSide = (tDs.length === 2) ? ((ti === 0 && dir === 1) || (ti === 1 && dir === -1)) : true;
          const dist = (isRiverSide ? reachIn : reachOut) * (k / pairs);
          const ad = td + dir * dist;
          if (ad < minD || ad > maxD) continue;
          const as = sampleAt(F, hs, i0, i1, ad, MH);
          mB.al = as.al;
          for (const sd of [-1, 1]) {
            const pTop = [ts.x + ts.nx * sd * sideW, anchorY, ts.z + ts.nz * sd * sideW];
            const pDeck = [as.x + as.nx * sd * (topW + 0.25 * MW), as.h + 0.3 * MH, as.z + as.nz * sd * (topW + 0.25 * MW)];
            beam3d(mB, pTop, pDeck, 0.22 * MW, 0.22 * MH, C.cable);
          }
        }
      }
    }
  }

  // 桥型 ⑥：悬索桥（≤1100m 双巨塔立在两岸岸边，一跨过江河中零桥墩；超宽海峡用 2~3 塔）
  function buildSuspension(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, count, C) {
    const d0 = F[w0].d, d1 = F[w1].d, spanM = (d1 - d0) / MW;
    const minD = F[i0].d + 3 * MW, maxD = F[i1].d - 3 * MW;
    const shoreSpan = spanM <= 1100;
    let tDs, md0, md1, mainSpanM;

    if (shoreSpan) {
      const tdL = Math.max(minD + 20 * MW, d0 - 14 * MW);
      const tdR = Math.min(maxD - 20 * MW, d1 + 14 * MW);
      tDs = [tdL, tdR];
      mainSpanM = Math.max(120, (tdR - tdL) / MW);
      const sideC = Math.min(mainSpanM * 0.34, 180) * MW;
      md0 = Math.max(minD, tdL - sideC);
      md1 = Math.min(maxD, tdR + sideC);
    } else {
      const tCount = count >= 3 && spanM > 1800 ? 3 : 2;
      const effM = Math.min(spanM, tCount === 3 ? 1900 : 1400);
      md0 = (d0 + d1) * 0.5 - effM * 0.5 * MW;
      md1 = (d0 + d1) * 0.5 + effM * 0.5 * MW;
      const tFracs = tCount === 3 ? [0.20, 0.50, 0.80] : [0.22, 0.78];
      tDs = tFracs.map(f => md0 + (md1 - md0) * f);
      mainSpanM = (tDs[1] - tDs[0]) / MW;
    }

    const sideW = topW + 1.15 * MW;
    const towerAbove = Math.min(92, Math.max(52, mainSpanM * 0.135)) * MH;

    for (const td of tDs) {
      const ts = sampleAt(F, hs, i0, i1, td, MH);
      const topY = ts.h + towerAbove;
      if (!shoreSpan) waterCap(mB, ts, sideW + 2.0 * MW, MW, MH, C.cap, C.capTop);
      mB.al = ts.al;
      for (const sd of [-1, 1]) {
        const px = ts.x + ts.nx * sd * sideW, pz = ts.z + ts.nz * sd * sideW;
        mB.box(px, pz, ts.ca, ts.sa, 2.7 * MW, 2.1 * MW, 0, topY, C.tower, C.towerTop);
      }
      for (const f of [0.35, 0.68, 0.96]) {
        const y = ts.h + towerAbove * f;
        mB.box(ts.x, ts.z, ts.ca, ts.sa, 1.7 * MW, sideW, y - 2.6 * MH, y, C.towerDark, C.towerTop);
      }
    }
    // 两岸锚碇混凝土块
    for (const ad of [md0, md1]) {
      const as = sampleAt(F, hs, i0, i1, ad, MH);
      mB.al = as.al;
      mB.box(as.x, as.z, as.ca, as.sa, 5.5 * MW, sideW + 1.6 * MW, 0, Math.max(4 * MH, as.h + 2.2 * MH), C.concDark, C.conc);
    }

    // 抛物线主缆与竖直吊索（分中跨与两边跨）
    const spans = [[md0, tDs[0], false]];
    for (let k = 0; k < tDs.length - 1; k++) spans.push([tDs[k], tDs[k + 1], true]);
    spans.push([tDs[tDs.length - 1], md1, false]);

    for (const [s0, s1, isCenter] of spans) {
      const steps = isCenter ? 18 : 8;
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const d = s0 + (s1 - s0) * u;
        const s = sampleAt(F, hs, i0, i1, d, MH);
        let cy;
        if (isCenter) {
          const sag = towerAbove * 0.84;
          cy = s.h + towerAbove - 4 * u * (1 - u) * sag;
        } else {
          const tSide = s0 === md0 ? u : (1 - u);
          cy = s.h + 1.6 * MH + (towerAbove - 1.6 * MH) * (tSide * tSide);
        }
        mB.al = s.al; dB.al = s.al;
        const lp = [s.x - s.nx * sideW, cy, s.z - s.nz * sideW];
        const rp = [s.x + s.nx * sideW, cy, s.z + s.nz * sideW];
        if (prev) {
          beam3d(mB, prev[0], lp, 0.56 * MW, 0.56 * MH, C.mainCable, C.cable);
          beam3d(mB, prev[1], rp, 0.56 * MW, 0.56 * MH, C.mainCable, C.cable);
        }
        if (i > 0 && i < steps && cy > s.h + 2.5 * MH) {
          beam3d(mB, [lp[0], s.h, lp[2]], lp, 0.20 * MW, 0.20 * MH, C.cable);
          beam3d(mB, [rp[0], s.h, rp[2]], rp, 0.20 * MW, 0.20 * MH, C.cable);
        }
        prev = [lp, rp];
      }
    }
  }

  // 扫描连续跨水区间 [w0, w1] 并按城市水道规则解析对应桥型（支持 seg.bridgeType 玩家自选）
  function findSpans(F, i0, i1, city, MW, year, mapId, forcedType) {
    if (!city || !city.waterDistAt || !CM.BridgesData) return [];
    const spans = [];
    let i = i0;
    while (i <= i1) {
      while (i <= i1 && city.waterDistAt(F[i].x, F[i].z) >= 0) i++;
      if (i > i1) break;
      const w0 = i;
      while (i <= i1 && city.waterDistAt(F[i].x, F[i].z) < 0) i++;
      const w1 = i - 1;
      if (w1 <= w0) continue;
      const d0 = F[w0].d, d1 = F[w1].d, spanM = (d1 - d0) / MW;
      if (spanM < 35) continue;
      const mid = (w0 + w1) >> 1;
      const wid = CM.WaterwayZones ? CM.WaterwayZones.zoneAt(city, F[mid].x, F[mid].z, mapId) : undefined;
      const res = CM.BridgesData.resolve(mapId, year, spanM, wid || undefined);
      const validIds = (res.validTypes || []).map(t => t.id);
      let tid = (forcedType && validIds.includes(forcedType)) ? forcedType : (res.recommendedType ? res.recommendedType.id : 1);
      if (!forcedType) {
        if (spanM <= 100 && tid > 2) tid = year < 1950 ? 1 : 2;
        else if (spanM <= 180 && tid >= 5) tid = year < 1900 ? 3 : 4;
      }
      const cnt = CM.BridgesData.autoCount(tid, spanM);
      spans.push({ w0, w1, d0, d1, spanM, tid, cnt, pierMode: res.pierMode || 'allow' });
    }
    return spans;
  }

  // 主入口：由 metro3d.js 在高架/低桥渲染完成后调用，自动识别跨水段并绘制对应桥型
  function decorateCrossing(ctx) {
    const { mB, dB, F, hs, i0, i1, topW, MW, MH, city, night, year, mapId, forcedType } = ctx;
    if (!city || !city.waterDistAt || !CM.BridgesData) return;

    const spans = ctx.spans || findSpans(F, i0, i1, city, MW, year, mapId, forcedType);
    if (!spans.length) return;

    // 按白天/夜间匹配游戏原版 3D 沙盘色板（提高桥塔/拉索/钢拱对比度，中景清晰可辨）
    const C = night ? {
      conc: [112, 118, 128], concDark: [84, 90, 100], soffit: [66, 70, 80],
      cap: [90, 96, 106], capTop: [122, 128, 138],
      brick: [128, 86, 70], brickDark: [94, 62, 50],
      steel: [112, 124, 136], steelDark: [84, 94, 106], steelTop: [142, 154, 168],
      arch: [188, 72, 64], archDark: [142, 52, 46], archTop: [218, 96, 86],
      tower: [158, 166, 178], towerDark: [114, 122, 134], towerTop: [192, 200, 212],
      cable: [224, 234, 248], mainCable: [152, 164, 180],
      shadow: [26, 38, 52]
    } : {
      conc: [192, 196, 202], concDark: [148, 154, 162], soffit: [126, 132, 140],
      cap: [164, 170, 176], capTop: [216, 218, 220],
      brick: [166, 104, 78], brickDark: [124, 76, 56],
      steel: [96, 108, 120], steelDark: [68, 78, 90], steelTop: [134, 146, 158],
      arch: [198, 58, 50], archDark: [150, 42, 36], archTop: [226, 84, 74],
      tower: [176, 184, 194], towerDark: [122, 130, 142], towerTop: [218, 224, 232],
      cable: [126, 138, 152], mainCable: [84, 94, 108],
      shadow: [116, 150, 172]
    };

    for (const sp of spans) {
      const { w0, w1, tid, cnt, pierMode } = sp;
      // 1. 水面假阴影
      waterShadow(dB, F, hs, w0, w1, topW * 1.05, MW, MH, C.shadow);

      // 2. 绘制对应桥型主体
      if (tid === 1) buildBrickOrLow(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, year, C);
      else if (tid === 2) buildBoxHaunch(mB, dB, F, hs, w0, w1, topW, MW, MH, C);
      else if (tid === 3) buildTruss(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, pierMode, C);
      else if (tid === 4) buildArch(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, cnt, pierMode, C);
      else if (tid === 5) buildCableStayed(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, cnt, pierMode, C);
      else if (tid === 6) buildSuspension(mB, dB, F, hs, i0, i1, w0, w1, topW, MW, MH, cnt, C);
    }
  }

  CM.Bridges3D = { findSpans, decorateCrossing };
})(window.CM = window.CM || {});
