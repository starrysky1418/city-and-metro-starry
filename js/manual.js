'use strict';
(() => {
const {entries:source,problems,categories,meta}=CM.ManualData;
const $=s=>document.querySelector(s), main=$('main'), search=$('#search');
const embedded=parent!==window, query=new URLSearchParams(location.search);
let quick=embedded&&query.has('tip');
const all=source.filter(e=>!query.has('lite')||e.modes.includes('lite'));
const find=id=>all.find(e=>e.slug===id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const link=e=>e?'<a href="#'+e.slug+'">'+esc(e.title)+'</a>':'';
const links=ids=>ids.map(id=>link(find(id))).join('');

let memory={};
function prefs(){
 try {for(const k of ['fav','recent'])memory[k]=JSON.parse(localStorage.getItem('starry_wiki_'+k+'_v1')||'[]')} catch {}
 return memory;
}
function save(k,v){
 memory={...prefs(),[k]:v};
 try {localStorage.setItem('starry_wiki_'+k+'_v1',JSON.stringify(v))} catch {}
}
const list=k=>(prefs()[k]||[]).filter(find);
function sidebar(){
 const q=search.value.trim().toLowerCase();
 const hits=all.filter(e=>[e.title,...e.aliases,...e.tags,e.lead,...e.faq.map(f=>f.q),...problems.filter(p=>p.links.includes(e.slug)).map(p=>p.symptom)].join(' ').toLowerCase().includes(q));
 $('#links').innerHTML=categories.map(c=>{
  const items=hits.filter(e=>e.category===c.id);
  return items.length?'<h3>'+esc(c.name)+'</h3>'+items.map(link).join(''):'';
 }).join('')||'<p>没有找到，试试「换乘」或「快车」。</p>';
 for(const a of document.querySelectorAll('#links a'))if(a.hash===location.hash)a.setAttribute('aria-current','page');
}
function home(){
 const shelf=(k,title)=>list(k).length?'<h2>'+title+'</h2><div class="related">'+links(list(k))+'</div>':'';
 main.innerHTML='<small>玩家手册　/　STARRY '+esc(meta.targetVersion)+'</small><h1>你遇到了什么问题？</h1><div class="cards">'+problems.filter(p=>p.links.some(find)).map((p,i)=>'<section><small>0'+(i+1)+'</small><h3>'+esc(p.symptom)+'</h3><p>'+esc(p.checkFirst)+'</p><div class="related">'+links(p.links)+'</div></section>').join('')+'</div>'+shelf('fav','我的收藏')+shelf('recent','最近浏览');
}
const para=s=>'<p>'+esc(s)+'</p>';
const fold=(s,body)=>'<details><summary>'+esc(s)+'</summary>'+body+'</details>';
const table=rows=>'<div class="scroll"><table>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table></div>';
function article(e){
 const t=e.firstTip, x=e.example;
 const plot=e.diagramId?'<div id="plot"></div>':'';
 if(quick){
  main.innerHTML='<small>首次使用　/　操作图解</small><h1>'+esc(e.title)+'</h1>'+para(t.headline)+plot+para(t.cost)+(e.slug==='business-class'?para('尚未更改编组。返回后再次选择车厢数量即可生效。'):'')+'<footer><button id="more">详细了解</button><button class="active" id="done">返回设置</button></footer>';
  $('#more').onclick=()=>{quick=false;render()};
  $('#done').onclick=closeWiki;
 }else{
  save('recent',[e.slug,...(prefs().recent||[]).filter(s=>s!==e.slug)].slice(0,6));
  main.innerHTML='<button id="fav"></button><small>'+esc(e.id)+'　/　'+esc(e.modes.map(m=>m==='lite'?'简洁':'标准').join(' · '))+'　/　'+esc(e.verifiedVersion)+'</small><h1>'+esc(e.title)+'</h1>'+para(e.lead)+plot+
  '<h2>如何操作</h2><ol>'+e.howTo.map(a=>'<li>'+esc(a.text)+'</li>').join('')+'</ol><h2>改动会影响什么？</h2>'+table(e.impacts.map(r=>[r.item,r.effect]))+
  '<h2>规划参考</h2>'+e.planning.map(a=>para((a.tag==='advice'?'':'注意 · ')+a.text)).join('')+
  '<h2>常见问题</h2>'+e.faq.map(f=>fold(f.q,para(f.a))).join('')+
  '<h2>深入了解</h2>'+(e.params?.length?fold('参数速查',table([['参数','数值','单位','范围','条件'],...e.params.map(p=>[p.name,p.value,p.unit,p.scope,p.cond])])):'')+
  fold('计算机制',e.mechanics.map(para).join(''))+(x?.rows?fold('计算实例',para(x.note)+table(x.rows)+para(x.conclusion)):'')+
  (e.reality?.length?fold('现实参考',e.reality.map(r=>'<h3>'+esc(r.place)+'</h3>'+para(r.text)).join('')):'')+
  '<h2>相关条目</h2><div class="related">'+links(e.related)+'</div>';
  const fav=$('#fav'),update=()=>fav.textContent=list('fav').includes(e.slug)?'★ 已收藏':'☆ 收藏';
  update();
  fav.onclick=()=>{const a=prefs().fav||[];save('fav',a.includes(e.slug)?a.filter(s=>s!==e.slug):[e.slug,...a]);update()};
 }
 if(plot)CM.ManualDiagrams.render(e.diagramId,$('#plot'));
}
function render(){
 const e=find(location.hash.slice(1));
 document.body.classList.toggle('quick',!!(quick&&e));
 document.title=(e?.title||'轨道交通百科')+' · Starry Metro Wiki';
 sidebar(); if(e)article(e);else home();
 scrollTo(0,0);
}
function closeWiki(){parent.postMessage('wiki-close','*')}
if(embedded){
 $('#close').hidden=false;$('#close').onclick=closeWiki;
 $('#reset').hidden=false;$('#reset').onclick=()=>{parent.postMessage('wiki-reset','*');$('#reset').textContent='已重置'};
 addEventListener('keydown',e=>{if(e.key==='Escape')closeWiki()});
}
$('#home').onclick=()=>{search.value='';quick=false;location.hash='';render()};
search.oninput=sidebar;
search.onkeydown=e=>{if(e.key==='Enter')$('#links a')?.click()};
addEventListener('hashchange',render);
render();
})();