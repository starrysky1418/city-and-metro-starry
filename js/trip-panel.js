(function(C){
 C.tripPanel=function(g,mode){
  const J=C.Journey,F=C.Folks,d=document.createElement('dialog');
  d.style.cssText='width:min(600px,92vw);max-height:80vh;background:#f3f7fb;color:#192d45;border:none;border-radius:20px;padding:22px;box-shadow:0 15px 70px #001b3844;font:15px/1.65 system-ui';
  function add(parent,tag,text,style=''){
   const el=document.createElement(tag);el.textContent=text;el.style.cssText=style;parent.append(el);return el;
  }
  const btn=(p,t,f)=>{const b=add(p,'button',t,'border:0;color:white;background:#236ba1;padding:8px 14px;border-radius:10px;cursor:pointer');b.onclick=f;return b};
  btn(d,'关闭',()=>d.close()).style.float='right';
  add(d,'b',mode,'font-size:21px');
  const body=add(d,'div','','clear:both;padding-top:10px');
  const card=(t)=>add(body,'div',t,'background:white;border-radius:12px;margin-top:10px;padding:14px;white-space:pre-line');
  const min=v=>J.fmtMin(v)+' 分钟';
  function route(a,b,k=0){
   const P=J.plan(g,a,b,{per:k});
   body.replaceChildren();
   if(!P.car){card(P.why);return}
   const m=P.metro;
   if(m){
    const x=card('地铁 · '+min(m.min)+'　换乘 '+m.xfers+' 次　票价 '+m.fare);
    for(const l of m.legs) add(x,'div',(l.k==='ride'?l.label+'　'+l.from+' → '+l.to:l.k==='wait'?l.st+' 候车':l.k==='xfer'?'换乘':'步行')+' · '+min(l.min),'padding:5px 10px;margin-top:5px;border-left:4px solid '+(l.color||'#cad9e6'));
   }else card(P.why||'两地暂时没有地铁连接');
   card('开车 '+min(P.car.min)+'　公交估算 '+min(P.bus.min)+'　步行 '+min(P.walk.min));
  }
  if(mode==='导航'){
   const options=new Map();
   const addPoint=(name,x,y)=>{if(name&&Number.isFinite(x)&&Number.isFinite(y)&&!options.has(name))options.set(name,{name,x,y})};
   for(const s of g.compiled.stations)addPoint(s.name,s.x,s.y);
   for(const s of C.DATA.landmarks||[])addPoint(s.name,s.x,s.y);
   for(const p of C.DATA.places||[])addPoint(...p);
   const bar=add(d,'div','','display:flex;gap:7px;flex-wrap:wrap;clear:both;padding-top:14px');d.insertBefore(bar,body);
   const dl=add(bar,'datalist','');dl.id='trip-places';
   for(const n of options.keys())add(dl,'option','').value=n;
   const input=(t,i)=>{let a=add(bar,'input','','width:42%;flex:1;padding:9px;border:1px solid #bdd0de;border-radius:9px;background:white;color:#193554');a.placeholder=t;a.setAttribute('list',dl.id);a.value=[...options.keys()][i]||'';return a};
   const a=input('起点',0),b=input('终点',1),k=add(bar,'select','','color:#193554;background:white;border-radius:8px');
   J.PER.forEach(([label,v])=>add(k,'option',label).value=v);
   function query(){body.replaceChildren();if(!options.has(a.value)||!options.has(b.value)||a.value===b.value){card('请从列表中选择两个不同地点');return}route(options.get(a.value),options.get(b.value),+k.value)}
   btn(bar,'查询',query);k.onchange=query;query();
  }else if(mode==='市民故事'){
   function list(){
    body.replaceChildren();const S=F.sync(g);F.markSeen(g);
    if(!S?.list?.length)card('城市人口数据更新后即可查看。');
    for(const c of S?.list||[]){
     const x=card(c.nick+' · '+F.purpose(c)+'\n'+c.home.name+' → '+c.dest.name+(c.cur?'　'+J.modeName[c.cur.mode]+' '+min(c.cur.min):''));
     for(const p of F.posts(g,c.id).slice(0,2))add(x,'div',p.text,'color:#506882;margin:6px 0');
     btn(x,'查看行程',()=>{route(c.home,c.dest,F.perOf(c));btn(body,'返回故事',list)});
    }
   }list();
  }else{
   const t=g.year(),ls=C.BgNet.lines()||[],links=C.BgNet.links(t,g.compiled,g.city)?.list||[];
   card('运营中的铁路与轮渡 · '+ls.filter(l=>C.BgNet.active(l,t)).length+' 条\n地铁接驳站 · '+links.length+' 座');
   if(C.DATA.fsShares){
    let p=0,j=0;const city=g.city,fs=city.regions.map(r=>r.juris==='fs');
    for(let i=0;i<city.N;i++)if(fs[city.region[i]]){p+=city.pop[i];j+=city.jobs[i]}
    card('佛山片区 · 常住人口 '+(p/1e4).toFixed(1)+' 万　岗位 '+(j/1e4).toFixed(1)+' 万');
   }
   for(const l of ls.filter(l=>C.BgNet.active(l,t)))card(l.name+'\n'+l.stops.map(p=>p[0]).join(' → '));
   for(const l of links)card(l.st.name+' → '+l.stop.name+'　'+l.m+' 米');
  }
  document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 };
})(window.CM);
