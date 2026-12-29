'use strict';
// Starry Metro Wiki · 共用 SVG 原理图引擎（供首次图解弹窗、游戏内百科、独立网页 manual.html 共用）
// 遵循《Starry Metro Wiki 编写规范》第 5 节：统一图元、支持暂停/重播/静态替代、标注非按比例示意。
(function (root) {
  const CM = (root.CM = root.CM || {});
  const Diagrams = (CM.ManualDiagrams = {});

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  }

  // 乘客沿虚线行进，实线显示已走过的路段。
  function walk(svg,d,color=gold){
    svg.insertAdjacentHTML('beforeend',`<g fill="none" stroke="${color}" stroke-linejoin="round">
      <path d="${d}" stroke-width="2.5" stroke-dasharray="5 4" opacity=".6"/>
      <path d="${d}" stroke-width="3.5"/>
      <circle r="7" fill="${color}" stroke="white" stroke-width="2"/>
    </g>`);
    const [,path,head]=svg.lastElementChild.children,len=path.getTotalLength();
    path.setAttribute('stroke-dasharray',len);
    return k=>{
      const p=path.getPointAtLength(len*clamp(k));
      path.setAttribute('stroke-dashoffset',len*(1-clamp(k)));
      head.setAttribute('cx',p.x);head.setAttribute('cy',p.y);
    };
  }
  function badge(x,y,w,text,color){
    return `<rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="7" fill="${color}"/>`+label(x,y+5,text,'white',14);
  }
  function islandTrip(svg,same){
    svg.setAttribute('viewBox','0 0 540 264');
    const dest=same?104:238;
    svg.innerHTML=[26,104,160,238].map(y=>track('M12 '+y+'H526')).join('')+
      deck(32,41,344,48,'岛台 1')+deck(32,175,344,48,'岛台 2')+
      badge(88,26,106,'A 线 · 往东 →',blue)+badge(88,160,106,'← A 线 · 往西',blue)+
      badge(88,104,106,same?'B 线 · 往东 →':'← B 线 · 往西',jade)+
      badge(88,238,106,same?'← B 线 · 往西':'B 线 · 往东 →',jade)+
      label(238,17,'下车',blue)+label(238,dest+22,'上车',jade)+
      (same?label(82,68,'同层直达',jade,12):
        '<path d="M337 65H454V199H337" stroke="#e0e9f3" stroke-width="23" fill="none" stroke-linejoin="round"/>'+
        badge(360,132,106,'经站厅跨层','#62728c'));
    const a=train(svg,blue),b=train(svg,jade);
    const route=walk(svg,same?'M304 36V94':'M304 36V65H425L454 94V170L425 199H304V228');
    return {duration:9,start:same?2:4.3,
      note:'固定乘客从 A 线往东换 B 线往东。翻向后，B 线两个方向互换站台。跨层通道以展开图表示。',
      steps:[[0,'在 A 线东行列车下车，目的车是 B 线东行。'],
        [1,same?'目标车就在对面，横穿岛台即可。':'对面是 B 线西行，沿岛台走向换乘通道。'],
        ...(same?[]:[[3,'通过站厅，前往另一座岛台。'],[5.5,'回到站台层，找到 B 线东行列车。']]),
        [same?3:7,'到达目标车门，乘上 B 线东行列车。'],[same?4:7.4,'B 线东行列车驶离站台。']],
      update(t){
        a(304+move(t,1.7,4,0,305),26);
        b(304+move(t,same?4:7.4,same?8.8:9,0,305),dest);
        route(span(t,1,same?3:7));
        svg.lastElementChild.style.opacity=1-span(t,same?3.4:7,same?4:7.4);
      }};
  }
  function stackedTrip(svg){
    svg.setAttribute('viewBox','0 0 540 278');
    svg.innerHTML=
      '<rect x="44" y="14" width="452" height="32" rx="7" fill="#edf4f8" stroke="#c3d5e2"/>'+
      label(270,35,'B1 站厅层（横向仅占双线宽度，适合狭窄市中心）','#4b667c',12.5)+
      // B2 上层岛台（A东 + B东）
      label(22,126,'B2','#334155',13)+
      '<rect x="52" y="88" width="84" height="52" rx="7" fill="'+blue+'" stroke="#fff"/>'+
      label(94,110,'A线 往东','white',12)+label(94,128,'（下车）','#dbeafe',11)+
      deck(142,100,256,40,'B2 上层岛台 1（A东 ⇄ B东）','')+
      '<rect x="404" y="88" width="84" height="52" rx="7" fill="'+jade+'" stroke="#fff"/>'+
      label(446,110,'B线 往东','white',12)+label(446,128,'同层直达','#ccfbf1',11)+
      // 中央直通扶梯井
      '<rect x="248" y="140" width="44" height="62" fill="#e0f2fe" stroke="#38bdf8" stroke-dasharray="4 3"/>'+
      label(270,175,'扶梯','#0369a1',11.5)+
      // B3 下层岛台（A西 + B西）
      label(22,230,'B3','#334155',13)+
      '<rect x="52" y="192" width="84" height="52" rx="7" fill="'+blue+'" stroke="#fff"/>'+
      label(94,214,'A线 往西','white',12)+label(94,232,'反向车','#dbeafe',11)+
      deck(142,202,256,40,'B3 下层岛台 2（A西 ⇄ B西）','')+
      '<rect x="404" y="192" width="84" height="52" rx="7" fill="'+jade+'" stroke="#fff"/>'+
      label(446,214,'B线 往西','white',12)+label(446,232,'下1层即达','#ccfbf1',11);
    const sameWalk=walk(svg,'M136 116H404',gold);
    const crossWalk=walk(svg,'M136 126H270V222H404',fast);
    return {duration:8,start:3.2,
      note:'横剖面示意（现实典型：新加坡政府大厦/莱佛士坊、香港旺角/太子）。两座岛台上下垂直叠放，配对方向同层直达，未配对方向乘中央扶梯下 1 层即可。',
      steps:[[0,'B2 层 A 线东行列车到站下客（黄线：换乘同向 B 线东行；红线：换乘反向 B 线西行）。'],
        [1,'黄线乘客在 B2 上层岛台直接横穿到对面 B 线东行；红线乘客走向岛台中央扶梯。'],
        [3.2,'黄线已完成同台换乘；红线乘客乘直通扶梯下 1 层前往 B3。'],
        [5.6,'红线乘客抵达 B3 下层岛台，直接登上 B 线西行列车（无需绕回 B1 站厅）。']],
      update(t){
        sameWalk(span(t,0.8,3.2));
        crossWalk(span(t,0.8,5.8));
      }};
  }
  function renderCrossPlatform(mount){
    player(mount,'两种同台换乘结构','pair',{same:'同层双岛·同向',reverse:'同层双岛·翻向',stacked:'上下叠落两两同台'},'same',
      (svg,id)=>id==='stacked'?stackedTrip(svg):islandTrip(svg,id==='same'));
  }

  // 原理图共用时间轴。秒数仅控制演示节奏，不参与运营计算。
  const ink='#183751', blue='#2266bb', fast='#c54a32', jade='#047b72', gold='#ad6007';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>x*x*(3-2*x);
  const span=(t,a,b)=>clamp((t-a)/(b-a));
  const move=(t,a,b,x,y)=>x+(y-x)*smooth(span(t,a,b));
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const label=(x,y,s,c=ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="650">${s}</text>`;
  function track(d){
    return [['#d8e3ea',13],['#8aa1b3',8],['#f6f9fb',4]].map(([color,w])=>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`).join('');
  }
  function deck(x,y,w,h,title,edges='tb'){
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#e6eff4" stroke="#adc4d2"/>`+
      [...edges].map(e=>`<path d="M${x+5} ${y+(e==='t'?4:h-4)}h${w-10}" stroke="#d7a337" stroke-width="2" stroke-dasharray="6 2"/>`).join('')+
      label(x+w/2,y+h/2+5,title,ink,13);
  }
  function player(mount,name,attr,choices,selected,scene){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let paused=reduced, slow=false, t=0, last=0, frame=0, visible=true, config;
    mount.innerHTML=`<div class="wiki-diag-box">
      <div class="wiki-diag-bar"><span class="wiki-diag-title">${name}</span>
      <div class="wiki-diag-ctrl">${Object.entries(choices).map(([id,title])=>`<button type="button" class="wd-btn" data-${attr}="${id}">${title}</button>`).join('')}</div></div>
      <svg class="wiki-svg" role="img" style="background:#fbfdff"></svg>
      <div style="padding:9px 12px;background:#edf5fa;color:#153e5e;font-size:14px;font-weight:600" data-caption></div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px">
      <button class="wd-btn" data-act="pause"></button><button class="wd-btn" data-act="restart">重播</button>
      <button class="wd-btn" data-act="step">下一步</button><button class="wd-btn" data-act="speed">1×</button>
      <input type="range" min="0" step="0.01" aria-label="演示进度" style="flex:1;min-width:90px;accent-color:#127a87"></div>
      <div class="wiki-diag-note"></div></div>`;
    const box=mount.firstElementChild, get=s=>box.querySelector(s), svg=get('svg'), range=get('input'), caption=get('[data-caption]');
    const play=get('[data-act=pause]');
    const set=(el,s)=>{if(el.textContent!==s)el.textContent=s};
    function paint(){
      const {steps,update}=config;
      const i=steps.reduce((idx,[time],j)=>time<=t?j:idx,0);
      set(caption,(i+1)+' / '+steps.length+'　'+steps[i][1]);
      set(play,paused?'播放':'暂停');
      range.value=t;
      update(t);
    }
    function tick(now){
      frame=0;
      if(!box.isConnected){observer.disconnect();return}
      if(last)t=(t+Math.min(80,now-last)*(slow ? .0005 : .001))%config.duration;
      last=now;
      paint();
      if(!paused&&visible)frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);last=0;paint();
      if(!paused&&visible)frame=requestAnimationFrame(tick);
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(!box.isConnected){observer.disconnect();return}
      visible=entry.isIntersecting;sync();
    });
    observer.observe(box);
    function select(id,keep=false){
      box.querySelectorAll('[data-'+attr+']').forEach(b=>{
        const on=b.dataset[attr]===id;
        b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);
        b.onclick=()=>select(b.dataset[attr],['gate','ex','pair','m','f'].includes(attr));
      });
      config=scene(svg,id);
      svg.setAttribute('aria-label',name+' · '+choices[id]);
      get('.wiki-diag-note').textContent=config.note+'　图中时间与距离仅作示意。';
      range.max=config.duration;t=keep?Math.min(t,config.duration):paused?config.start:0;sync();
    }
    box.querySelectorAll('button').forEach(b=>b.type='button');
    play.onclick=()=>{paused=!paused;sync()};
    get('[data-act=restart]').onclick=()=>{paused=false;t=0;sync()};
    get('[data-act=speed]').onclick=e=>{slow=!slow;e.currentTarget.textContent=slow?'0.5×':'1×'};
    get('[data-act=step]').onclick=()=>{
      paused=true;
      const steps=config.steps;
      const next=steps.findIndex(([at])=>at>t+.001);
      const j=next<0?0:next;
      t=(steps[j][0]+(steps[j+1]?.[0]??config.duration))/2;sync();
    };
    range.oninput=()=>{paused=true;t=+range.value;sync()};
    select(selected);
  }

  // 车厢分别跟随轨道中心线。折返时交换头尾灯，车体保持原有顺序。
  function train(svg,color,count=3,w=32){
    svg.insertAdjacentHTML('beforeend',`<g>${repeat(count,i=>`<g>
      <rect x="${1-w/2}" y="-9" width="${w-2}" height="18" rx="5" fill="${color}" stroke="#fff"/>
      <rect x="${-w*.33}" y="-5.5" width="${w*.66}" height="11" rx="2" fill="white" opacity=".88"/>
      ${repeat(3,j=>`<rect x="${(j-1)*w*.21-w*.075}" y="-3" width="${w*.15}" height="6" rx="1" fill="${color}"/>`)}
      ${i===0||i===count-1?`<path d="M${(i?1:-1)*(w/2-3)} -4v8" stroke-width="2.6" stroke-linecap="round"/>`:''}
      </g>`)}<path fill="white" d="M-4 -5L4 0L-4 5Z"/></g>`);
    const group=svg.lastElementChild,cars=group.children;
    return (x,y,dir=1)=>{
      const hidden=x+count*w/2+12<0||x-count*w/2-12>540;
      group.setAttribute('visibility',hidden?'hidden':'visible');
      if(hidden)return;
      const at=typeof y==='function'?y:()=>y;
      // 以实际弦长沿曲线排布相邻车厢。
      function offset(origin,d){
        if(typeof y!=='function')return origin+d;
        let u=origin+d;
        for(let j=0;j<4;j++){
          const slope=(at(u)-at(origin))/(u-origin);
          u=origin+d/Math.hypot(1,slope);
        }
        return u;
      }
      for(let i=0;i<count;i++){
        const dist=(i-(count-1)/2)*w;
        const cx=dist?offset(x,dist):x;
        const a=Math.atan2(at(cx+w/2)-at(cx-w/2),w)*180/Math.PI;
        cars[i].setAttribute('transform',`translate(${cx} ${at(cx)}) rotate(${a})`);
        if(i===0||i===count-1)cars[i].lastElementChild.setAttribute('stroke',(i===0)===(dir<0)?'#ffef95':'#ff8878');
      }
      const nose=offset(x,dir*(count*w/2+8));
      cars[count].setAttribute('transform',`translate(${nose} ${at(nose)}) scale(${dir} 1)`);
      cars[count].setAttribute('fill',color);
    };
  }
  function dots(svg,n,color){
    svg.insertAdjacentHTML('beforeend','<g>'+repeat(n,()=>`<circle r="4" fill="${color}" stroke="white"/>`)+'</g>');
    const nodes=svg.lastElementChild.children;
    return (t,a,b,position)=>{
      for(let i=0;i<n;i++){
        const k=span(t,a+(b-a)*.14*(i%3),b);
        const [x,y,opacity]=position(i,smooth(k));
        nodes[i].setAttribute('transform',`translate(${x} ${y})`);
        nodes[i].setAttribute('opacity',opacity);
      }
    };
  }
  function renderPassingTrack(mount){
    player(mount,'快慢车追及','v',{no:'无越行线',yes:'有越行线',both:'同步对比'},'both',(svg,id)=>{
      const both=id==='both', base=both?146:0;
      svg.setAttribute('viewBox','0 0 540 '+(both?300:156));
      const mix=x=>smooth(span(x,130,215))-smooth(span(x,325,410));
      const branch=x=>base+118-52*mix(x);
      svg.innerHTML=label(398,22,'● 普通车',blue)+label(485,22,'● 快车',fast)+
        (id==='yes'?'':label(92,22,'无越行线 · 共用正线')+track('M0 72H540')+deck(195,86,150,32,'普通车停靠','t'))+
        (id==='no'?'':label(92,base+22,'有越行线 · 分轨通过')+track('M0 '+(base+118)+'H540')+
        track('M130 '+(base+118)+'c38 0 47 -52 85 -52h110c38 0 47 52 85 52')+
        deck(203,base+79,134,26,'待避站台','t'))+
        (both?'<path d="M12 141H528" stroke="#d2dfeb"/>':'');
      const local=id!=='yes'&&train(svg,blue), express=local&&train(svg,fast);
      const side=id!=='no'&&train(svg,blue), through=side&&train(svg,fast);
      return {duration:12,start:5.7,
        note:'蓝车停站，红车跳站。两组使用相同的发车顺序。',
        steps:[[0,'普通车先到站，快车从后方接近。'],
          [3,id==='yes'?'普通车停在待避线，正线空出。':id==='no'?'前车尚未离开，快车减速等待。':'普通车停靠。上图正线被占用，下图正线空出。'],
          [5,id==='no'?'快车仍在普通车后方等待。':'快车沿正线通过，超过停靠的普通车。'],
          [7.4,id==='no'?'普通车先开，快车随后通过。':id==='yes'?'快车已经通过，普通车驶回正线。':'两列普通车同时发车。对比红车的位置。']],
        update(t){
          const x=move(t,0,3,-60,270)+move(t,7.4,10.6,0,335);
          if(local){
            local(x,72);
            express(move(t,1.6,4.8,-60,138)+move(t,7.8,11.8,0,475),72);
          }
          if(side){side(x,branch);through(-60+115*(t-1.6),base+118)}
        }};
    });
  }

  // 3. 商务座：车厢分配静态剖面图（可切换 4/6/8 节编组与 1/2 节商务车，实时代入源码公式）
  function renderBusinessClass(mount) {
    let cars = 6, biz = 1;
    function draw() {
      const effBiz = Math.min(biz, Math.max(0, Math.floor((cars - 2) / 2)));
      const capK = (cars - effBiz + effBiz * 0.4) / cars;
      const opsK = 1 + 0.10 * effBiz / cars;
      const seatShare = effBiz > 0 ? (effBiz * 0.4) / (cars - effBiz + effBiz * 0.4) : 0;
      const carW = Math.floor(460 / cars) - 6;
      let carSvg = '';
      for (let i = 0; i < cars; i++) {
        const isBiz = i < effBiz;
        const x = 30 + i * (carW + 6);
        carSvg += `
          <rect x="${x}" y="38" width="${carW}" height="52" rx="6" fill="${isBiz ? '#fef3c7' : '#e0f2fe'}" stroke="${isBiz ? '#d97706' : '#0284c7'}" stroke-width="2"/>
          <text x="${x + carW / 2}" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="${isBiz ? '#92400e' : '#075985'}">${isBiz ? '商务车厢' : '普通车厢'}</text>
          <text x="${x + carW / 2}" y="78" text-anchor="middle" font-size="10" fill="${isBiz ? '#b45309' : '#0369a1'}">${isBiz ? '定员 40%' : '定员 100%'}</text>`;
      }
      mount.innerHTML = `
        <div class="wiki-diag-box" role="img" aria-label="商务座车厢分配剖面示意图：展示不同列车编组下编挂商务车厢对整列定员与运营成本的影响">
          <div class="wiki-diag-bar">
            <span class="wiki-diag-title">车厢编组剖面 · 静态交互示意</span>
            <div class="wiki-diag-ctrl">
              ${[4, 6, 8].map(n => `<button type="button" class="wd-btn ${cars === n ? 'active' : ''}" data-c="${n}">${n}节编组</button>`).join('')}
              <button type="button" class="wd-btn ${biz === 1 ? 'active' : ''}" data-b="1">1节商务</button>
              <button type="button" class="wd-btn ${biz === 2 ? 'active' : ''}" data-b="2" ${cars < 6 ? 'disabled title="4–5节编组最多编挂1节商务车"' : ''}>2节商务</button>
            </div>
          </div>
          <svg viewBox="0 0 520 128" class="wiki-svg">
            <line x1="18" y1="98" x2="502" y2="98" stroke="#64748b" stroke-width="4"/>
            ${carSvg}
            <text x="260" y="118" text-anchor="middle" font-size="11" fill="#334155">
              实际生效：${effBiz} 节商务车 ｜ 整列运力：${(capK * 100).toFixed(1)}% ｜ 商务座席位占比：${(seatShare * 100).toFixed(1)}% ｜ 运营成本：+${((opsK - 1) * 100).toFixed(2)}%
            </text>
          </svg>
          <div class="wiki-diag-note">数值按源码 M.BIZ_CAP_RATIO = 0.4、M.effBizCars、M.bizCapK、M.bizOpsK 实时计算。</div>
        </div>
      `;
      mount.querySelectorAll('[data-c]').forEach(b => {
        b.onclick = () => { cars = +b.getAttribute('data-c'); if (cars < 6 && biz > 1) biz = 1; draw(); };
      });
      mount.querySelectorAll('[data-b]').forEach(b => {
        b.onclick = () => { if (!b.disabled) { biz = +b.getAttribute('data-b'); draw(); } };
      });
    }
    draw();
  }

  // 4. 站台形式：岛式 / 侧式 / 一岛两侧 交互对比图（直接代入 v34-config.js 参数）
  function renderPlatformTypes(mount) {
    const meta = {
      island: { name: '岛式站台', cap: '100%', dwell: '100%（30秒）', cost: '100%', refW: '9 m', note: '双方向共用同一中央站台，空间利用率高，适合潮汐不均衡客流。' },
      side: { name: '侧式站台', cap: '100%', dwell: '100%（30秒）', cost: '高架/地面 95% · 地下 100%', refW: '11 m', note: '两方向客流完全分离，无对向交织；高架站最省造价。' },
      spanish: { name: '一岛两侧（西班牙式）', cap: '150%', dwell: '70%（21秒）', cost: '130%', refW: '14 m', note: '列车双侧开门实现上下客分流，显著提升站台容量并缩短停站时间；不可与越行线共存。' }
    };
    player(mount,'站台与上下客','f',{island:'岛式',side:'侧式',spanish:'一岛两侧'},'island',(svg,id)=>{
      const split=id==='spanish',outer=id!=='island',m=meta[id];
      svg.setAttribute('viewBox','0 0 540 244');
      svg.innerHTML=track('M0 76H540')+track('M0 168H540')+
        (outer?deck(95,16,350,46,'','b')+deck(95,182,350,46,'','t')+
        label(50,43,split?'上客侧':'侧站台')+label(50,210,split?'上客侧':'侧站台'):'')+
        (id==='side'?label(270,127,'两侧分别候车'):deck(95,90,350,64,split?'中间岛台 · 下客':'中央岛台 · 双向共用'))+
        label(46,81,'→',blue,19)+label(492,173,'←',blue,19)+
        label(494,104,'● 下车',gold,13)+label(494,130,'● 上车',jade,13);
      const rows=[1,-1].map(dir=>{
        const y=122-dir*46, exit=id==='side'?-dir:dir, enter=outer?-dir:dir;
        const car=train(svg,blue,4,62);
        const out=dots(svg,8,gold),inc=dots(svg,8,jade);
        svg.insertAdjacentHTML('beforeend','<g>'+repeat(4,i=>'<rect x="'+(169+62*i)+'" width="16" height="5" rx="2"/>')+'</g>');
        const doors=svg.lastElementChild, boarding=doors.cloneNode(true);
        svg.append(boarding);
        for(const [node,side,color] of [[doors,exit,gold],[boarding,enter,jade]]){
          node.setAttribute('fill',color);
          node.setAttribute('transform','translate(0 '+(y-2.5+side*9)+')');
        }
        return t=>{
          car(270+dir*(move(t,0,2.6,-408,0)+move(t,8,10.6,0,408)),y,dir);
          doors.setAttribute('opacity',t>=2.6&&t<5?1:0);
          boarding.setAttribute('opacity',t>=(split?3.4:5)&&t<7.7?1:0);
          out(t,2.65,4.95,(i,k)=>[177+Math.floor(i/2)*62+(i%2?1:-1)*(5+5*k),y+exit*(8+19*k),k>0?clamp(6*(1-k)):0]);
          inc(t,split?3.5:5.1,7.6,(i,k)=>{
            const door=177+Math.floor(i/2)*62;
            // 专用上客侧在门前纵向排队。共用车门则分列两边留出下客通道。
            if(split)k=smooth(span(t,3.5+(i%2)*1.45,5.85+(i%2)*1.65));
            const dx=split?0:(i%2?1:-1)*(22-17*k);
            const distance=split?27+13*(i%2):24;
            return [door+dx,y+enter*(7+(distance-7)*(1-k)),clamp((1-k)*4)];
          });
        };
      });
      return {duration:10.8,start:4.1,
        note:`${m.note} 站台能力 ${m.cap} · 停站 ${m.dwell} · 造价 ${m.cost} · 参考宽度 ${m.refW}。`,
        steps:[[0,split?'示例采用中间下车、两侧上车。绿点正对车门排队。':outer?'两侧各有一座站台，乘客按方向候车。':'两个方向的乘客在中央岛台候车。'],
          [2.6,split?'先开中间一侧的门，橙色乘客下到岛台。':'橙色乘客先下车，绿色乘客在门旁等待。'],
          ...(split?[[3.4,'外侧门也打开，上客和下客同时进行。'],[5,'中间侧下客结束，外侧继续上客。']]:[[5,'绿色乘客从同一侧车门上车。']]),[7.7,'车门关闭，两列车向相反方向离站。']],
        update(t){for(const row of rows)row(t)}};
    });
  }

  function renderTransferModes(mount){
    player(mount,'站内换乘路径','m',{hall:'站厅换乘',direct:'节点直连',shared:'双岛同台'},'direct',(svg,id)=>{
      if(id==='shared'){
        const scene=islandTrip(svg,true);
        scene.note='配对方向可以横穿岛台。要求两线同层平行，改造时要检查相邻区间是否需要改弯。';
        return scene;
      }
      const hall=id==='hall';
      svg.setAttribute('viewBox','0 0 540 245');
      const d=hall?'M112 126H156L230 48H328L416 204H462':'M112 126H244L305 204H462';
      svg.innerHTML=[['B1  站厅',48],['B2  A 线',126],['B3  B 线',204]].map(([s,y])=>
        label(46,y+5,s)+deck(92,y-19,425,38,'','')).join('')+
        `<path d="${d}" fill="none" stroke="#bdcddc" stroke-width="19" stroke-linejoin="round"/>`+
        label(113,98,'下车',blue)+label(463,175,'上车',jade)+
        (hall?label(277,21,'经站厅',blue):label(272,53,'直连乘客不经过这一层','#65758a')+label(358,164,'专用通道',jade));
      const route=walk(svg,d);
      return {duration:8,start:3.5,
        steps:hall?[[0,'从 B2 下车，向上走到 B1 站厅。'],[2.6,'穿过站厅，找到另一条线的入口。'],[4.1,'从站厅下到 B3 站台。'],[7,'到达 B 线候车区。']]:
          [[0,'从 A 线下车，走向站台上的直连入口。'],[2,'沿专用通道直接下到 B3。'],[3.2,'走到 B 线候车区，无需上到站厅。']],
        note:hall?'站厅换乘保留两线走向，乘客与进出站人流共用部分通道。':'直连可缩短步行路径。通道流量集中时，仍需留意节点负荷。',
        update(t){route(span(t,.4,hall?7:5))}};
    });
  }

  function renderTurnbackTrack(mount){
    player(mount,'折返过程','tb',{tail:'站后折返',pocket:'站中折返'},'tail',(svg,id)=>{
      const tail=id==='tail';
      svg.setAttribute('viewBox','0 0 540 214');
      svg.innerHTML=label(135,24,tail?'终点站 · 清客':'中途站 · 区间车清客')+
        label(424,24,tail?'站后折返线':'中间折返线',gold)+
        track('M0 58H'+(tail?218:540))+track('M0 158H'+(tail?218:540))+
        track('M218 58 C270 58 276 108 328 108H504')+
        track('M218 158 C270 158 276 108 328 108')+
        '<path d="M504 97v22" stroke="#ab6236" stroke-width="5"/>'+
        deck(58,74,150,68,'站台')+label(135,196,'← 返程上客')+
        label(415,136,'停车换向',gold,13)+
        (tail?'':label(424,196,'绿色 · 全程车',jade));
      const shuttle=train(svg,blue), full=!tail&&train(svg,jade), reverse=!tail&&train(svg,jade);
      const out=dots(svg,6,gold),inc=dots(svg,6,jade);
      return {duration:16,start:8.3,
        note:tail?'清客后，列车驶到站台后方换向，再回到另一侧接客。':'区间车在中间换向，绿车分别沿两条正线通过。',
        steps:[[0,tail?'列车进站，停在站台上侧。':'蓝色区间车进站，下方绿色全程车向左通过。'],[2.3,'乘客下车，列车清客。'],[4,'空车经道岔驶入折返线。'],
          [7.2,tail?'停车换向，车头移到左端。':'区间车停车换向，全程车直行通过。'],
          [9.7,'列车反向驶出，转到下方轨道。'],[12.5,'返程乘客上车。'],[14,'列车沿下方轨道向左发车。']],
        update(t){
          const x=move(t,0,2.3,-60,133)+move(t,4,7.2,0,282)-move(t,9.7,12.5,0,282)-move(t,14,16,0,200);
          const back=t>=8.15;
          shuttle(x,u=>108+(back?50:-50)*(1-smooth(span(u,218,328))),back?-1:1);
          if(full){
            reverse(603-185*t,158,-1);
            full(-63+203*(t-7.2),58);
          }
          out(t,2.3,4,(i,k)=>[90+i*17,64+30*k,k>0?clamp((1-k)*5):0]);
          inc(t,12.5,14,(i,k)=>[90+i*17,125+31*k,t>9?1-k:0]);
        }};
    });
  }

  // 同一批乘客、相同到达间隔，按前一人的放行时间决定排队位置。
  function renderEntryFacilities(mount){
    player(mount,'进站排队实验','gate',{security:'安检较慢',more:'只增闸机',gate:'闸机较慢',free:'两处畅通'},'security',(svg,id)=>{
      const sec=(id==='security'||id==='more') ? .85 : .28;
      const gate=id==='gate' ? .85:id==='more' ? .16:.29;
      svg.setAttribute('viewBox','0 0 540 200');
      svg.innerHTML='<rect x="12" y="59" width="516" height="75" rx="16" fill="#eaf2f6"/>'+
        label(45,44,'进站 →')+label(484,44,'去站台 →')+
        badge(195,39,100,'安检',sec>.4?gold:jade)+badge(380,39,100,id==='more'?'闸机 × 2':'闸机',gate>.4?gold:jade)+
        [195,380].map(x=>'<path d="M'+x+' 62v69" stroke="#98b2c6" stroke-width="19" stroke-dasharray="19 37" />').join('')+
        label(195,158,sec>.4?'放行较慢':'放行顺畅',sec>.4?gold:jade)+
        label(380,158,gate>.4?'放行较慢':'放行顺畅',gate>.4?gold:jade)+
        '<text x="270" y="189" text-anchor="middle" font-size="14" fill="#244764"></text>';
      const count=svg.lastElementChild;
      const people=dots(svg,12,blue);
      const releases=[[],[]];
      for(let i=0;i<12;i++){
        const start=i*.38;
        releases[0].push(Math.max(start+1.85,releases[0][i-1]??0)+sec);
        releases[1].push(Math.max(releases[0][i]+1.85,releases[1][i-1]??0)+gate);
      }
      const constrained=sec>.4||gate>.4;
      return {duration:16,start:6,
        note:'每次放入相同的 12 人。橙点正在等待或接受检查。放行节奏仅用于比较瓶颈，不对应存档的实际处理能力。',
        steps:[[0,'同一批乘客从左侧进入，依次通过安检和闸机。'],
          [4.2,sec>.4?id==='more'?'闸机增加了，安检前的队伍仍在。':'乘客到达得比安检放行快，队伍在安检前形成。':gate>.4?'安检放行很快，队伍转移到闸机前。':'两处放行速度都跟得上，乘客连续通过。'],
          [10,constrained?'最后一批人正在通过。切换配置，比较排队位置。':'这批乘客已全部通过，站内还需要足够的楼梯和扶梯。']],
        update(t){
          const totals=[0,0];
          people(t,0,16,i=>{
            const a=releases[0][i],b=releases[1][i];
            const stage=t<a?0:t<b?1:2;
            let x=stage===0?10+(t-i*.38)*100:stage===1?195+(t-a)*100:380+(t-b)*100;
            let wait=false;
            if(stage<2){
              const queue=releases[stage].slice(0,i).filter(r=>r>t).length;
              const stop=(stage?380:195)-queue*13;
              wait=x>=stop;
              if(wait){x=stop;totals[stage]++}
            }
            svg.lastElementChild.children[i].setAttribute('fill',wait?gold:blue);
            return [x,96,x<9||x>525?0:1];
          });
          const message='安检处 '+totals[0]+' 人　 ·　 闸机处 '+totals[1]+' 人';
          if(count.textContent!==message)count.textContent=message;
        }};
    });
  }

  function renderStationExits(mount){
    player(mount,'从住宅区到站厅','ex',{two:'基础双口',quad:'四角设口'},'two',(svg,id)=>{
      const quad=id==='quad';
      svg.setAttribute('viewBox','0 0 540 256');
      const gates=[[154,63,'A'],[386,196,'B']];
      if(quad)gates.push([386,63,'C'],[154,196,'D']);
      svg.innerHTML='<path d="M0 130H540M270 0V256" stroke="#dce6ed" stroke-width="51"/>'+
        '<path d="M0 130H540M270 0V256" stroke="#fff" stroke-dasharray="10 6" stroke-width="2"/>'+
        repeat(7,i=>'<path d="M436 '+(108+i*7)+'h41" stroke="white" stroke-width="4"/>')+
        label(97,29,'西北商圈')+label(452,29,'东北住宅区',blue)+label(94,236,'西南写字楼')+label(447,236,'东南社区')+
        '<rect x="195" y="79" width="150" height="102" rx="12" fill="#e3f0ff" stroke="#598cbc" stroke-dasharray="5 3"/>'+
        label(246,134,'地下站厅',blue)+
        gates.map(([x,y,n])=>`<path d="M${x} ${y}L${x<270?218:318} ${y<130?95:164}" stroke="#9ab9cc" stroke-width="11"/>`+badge(x,y,40,n+'口',jade)).join('')+
        label(495,90,'出发',blue);
      const surface=walk(svg,quad?'M456 63H406':'M456 63V196H406',gold);
      const tunnel=walk(svg,quad?'M366 69L318 95L303 130':'M366 190L318 164L303 130',blue);
      const underground=svg.lastElementChild;
      const dot=underground.previousElementSibling.lastElementChild;
      const enter=quad?2:5.5;
      return {duration:9,start:quad?3:4,
        steps:quad?[[0,'同一栋住宅出发，沿人行道走到 C 口。'],[2,'进入 C 口，沿地下通道前往站厅。'],[4.5,'到达站厅。新增站口省去了过街路段。']]:
          [[0,'东北角没有站口，先沿斑马线过街。'],[4,'过街后向东南角的 B 口步行。'],[5.5,'从 B 口转入地下通道。'],[8,'到达站厅。切换四角设口，比较地面绕行。']],
        note:'橙线表示地面步行，蓝线表示地下通道。示例假定东侧可以过街，实际选址还要检查路网连接。',
        update(t){
          surface(span(t,.5,enter));dot.style.opacity=t<enter?1:0;
          underground.style.opacity=t>=enter?1:0;
          tunnel(span(t,enter,enter+2.5));
        }};
    });
  }

  Diagrams.render = function (id, mount, opts) {
    if (!mount) return;
    if (id === 'cross-platform-transfer') return renderCrossPlatform(mount, opts);
    if (id === 'passing-track') return renderPassingTrack(mount, opts);
    if (id === 'business-class') return renderBusinessClass(mount, opts);
    if (id === 'platform-types') return renderPlatformTypes(mount, opts);
    if (id === 'transfer-modes') return renderTransferModes(mount, opts);
    if (id === 'turnback-track') return renderTurnbackTrack(mount, opts);
    if (id === 'entry-facilities') return renderEntryFacilities(mount, opts);
    if (id === 'station-exits') return renderStationExits(mount, opts);
    mount.innerHTML = `<div class="wiki-diag-note">暂无对应图解（${esc(id)}）</div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
