'use strict';
(function(CM){
  const P=CM.StationPolicy={}, mainland=new Set('gz hz wh nj cd sh bj sz tj qd su nb xa cq'.split(' '));
  const tier=(v,d=1)=>Number.isInteger(v)&&v>=0&&v<=2?v:d;
  const defaultScope=id=>id==='mz'?2:+mainland.has((id||'').replace(/\d+$/,''));
  P.defaults=id=>({scope:defaultScope(id),machines:1,staff:1,strict:1,screen:2,gates:1,vertical:1,lift:true,alert:true,auto:false});
  P.init=(g,raw)=>{
    const s=P.defaults(g.mapId);
    if(Number.isInteger(raw?.reminded))s.reminded=raw.reminded;
    if(raw)for(const key of Object.keys(s)){
      if(typeof s[key]==='boolean'){if(typeof raw[key]==='boolean')s[key]=raw[key];}
      else s[key]=tier(raw[key],s[key]);
    }
    if(s.scope===2&&g.mapId!=='mz')s.scope=1;
    g.stationPolicy=g.city.stationPolicy=s;
    return s;
  };
  P.security=s=>{
    if(!s?.scope)return null;
    // One dimensionless workload drives both the walk-in penalty and peak screening capacity.
    const pressure=[.6,1,1.5][s.strict]/Math.sqrt([.64,1,1.44][s.machines]*[.64,1,1.44][s.staff]);
    return {scope:s.scope,loss:.18*pressure,sec:Math.round(24*pressure),equipment:[.025,.05,.085][s.machines],labor:[.055,.10,.16][s.staff]};
  };
  P.applies=(q,C,i)=>!!q&&(q.scope===1||C.stJ?.[i]===CM.Juris?.index('zh'))&&!C.stations[i]?.rail;
  P.caption=s=>['已关闭','已开启','仅珠海'][s.scope];
  P.month=(g,s)=>{
    const q=P.security(s), C=g.compiled;
    let base=0;
    if(q&&C)C.stations.forEach((st,i)=>{
      if(P.applies(q,C,i))base+=CM.CFG.ops.stationDaily[st.size]*(C.stJ?CM.Juris.opsK(C.stJ[i],g.clock.y):1);
    });
    base*=g.econ.opsIndex(g.clock.y)*CM.U.daysInMonth(g.clock.y,g.clock.m);
    return [base*(q?.equipment||0),base*(q?.labor||0)];
  };
})(window.CM);

(function(CM){
  const P=CM.StationPolicy, size=st=>['S','M','L','XL'].indexOf(st.size);
  P.fill=(g,net)=>{
    if(!g.stationPolicy)return;
    for(const st of Object.values(net.stations)){
      if(!g.net.stations[st.id]&&!st.equipment&&P.eligible(st))st.equipment=P.kit(g.stationPolicy,g.clock.y);
    }
  };
  P.eligible=st=>!!st&&!st.v&&!st.design&&!st.rail&&!st.portal&&size(st)>=0;
  P.available=y=>y>=2000?2:y>=1980?1:0;
  // g: gate tier, v: stairs/escalators, l: lift, d: platform doors. Keep ordinary stations compact.
  P.kit=(s,y)=>({g:s.gates,v:s.vertical,l:+s.lift,d:Math.min(s.screen,P.available(y))});
  P.stats=st=>{
    const i=size(st), k=st.equipment||{g:1,v:1,l:1,d:0};
    const gates=[[1,2,4,8],[2,4,8,16],[4,8,16,32]][k.g]?.[i]||2;
    const n=[1,2,3,6][i]||1, stairs=k.v===0?2*n:n, escalators=k.v*n;
    const exits=[2,2,4,6][i], shaft=stairs*10500+escalators*13500+k.l*1800;
    return {gates,stairs,escalators,exits,shaft,gateCap:Math.min(gates*9000,exits*27000,shaft),screen:[1,1.03,1.05][k.d]};
  };
  P.cost=(st,old,y)=>{
    const a=P.stats(st),b=P.stats({...st,equipment:old?.equipment}),k=st.equipment,o=old?.equipment;
    const diff=(x,z)=>Math.max(0,x-z);
    const rates=[0,.0036,.006];
    const extra=diff(a.gates,b.gates)*.001+diff(a.escalators,b.escalators)*.003+diff(k.l,o?.l??1)*.004+diff(rates[k.d],rates[o?.d||0]);
    return extra*CM.Metro.stationCost(st.type,'M',y)*(old?CM.CFG.cost.upgradeFactor:1);
  };
  P.upkeep=st=>{
    const a=P.stats(st),k=st.equipment;
    return (a.gates*.001+a.stairs*.0018+a.escalators*.003+k.l*.004+[0,.0036,.006][k.d])*CM.CFG.ops.stationDaily.M*.65;
  };
  P.accessible=st=>{
    if(!st.design)return !!st.equipment?.l||st.type==='surface';
    const p=st.design;
    return p.platforms.every(q=>q.floor===p.hall||p.facilities.some(f=>f.kind==='lift'&&f.floor===q.floor));
  };
  P.review=g=>{
    const s=g.stationPolicy,C=g.compiled,peak=g.model?.stDaily?.gate;
    if(!s||!C||!peak||(!s.alert&&!s.auto))return;
    let count=0,paid=0;
    C.stations.forEach((x,i)=>{
      const st=g.net.stations[x.id];
      if(!P.eligible(st)||!st.equipment||st.equipment.g>=2)return;
      const a=P.stats(st);
      const need=peak[i];
      if(!(need>.85*a.gates*9000)||a.gates*9000>=Math.min(a.exits*27000,a.shaft,CM.CFG.metro.stationCap[st.size]))return;
      count++;
      if(!s.auto||g.draft||g.econ.cityAccounts||g.mapId==='be'||C.stJ)return;
      const k={...st.equipment,g:st.equipment.g+1};
      const cost=P.cost({...st,equipment:k},st,g.clock.y);
      if(!(cost>0)||!g.econ.canAffordBuild(cost))return;
      g.econ.spendBuild({upgrade:cost},'自动增设闸机',g.clock);
      st.equipment=k;paid++;
    });
    if(paid){g.netVersion++;g.opsVersion++;g.touch();}
    if(paid)g.logEvent({tag:'经营',title:'自动增设闸机',desc:paid+' 座车站已扩容'});
    if(count>paid&&s.alert&&g.ym()!==(s.reminded??-100)&&g.ym()-(s.reminded??-100)>2){
      s.reminded=g.ym();
      g.emit('toast',{kind:'info',text:(count-paid)+' 座车站闸机繁忙，可在地铁芯 → 车站管理 → 建设标准扩容'});
    }
  };
})(window.CM);
