'use strict';
(() => {
 const key='starry.wiki.seen';
 let seen=new Set(), dialog;
 try{ seen=new Set(JSON.parse(localStorage.getItem(key)||'[]')) }catch{}
 function remember(){try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}}
 function open(g,slug='',tip=false){
  if(g?.ruleset==='lite'&&['passing-track','cross-platform-transfer'].includes(slug))return false;
  if(dialog||tip&&(seen.has(slug)||g?.tutorial))return false;
  const box=dialog=document.createElement('dialog'), frame=document.createElement('iframe');
  const params=new URLSearchParams({embed:'1'});
  if(tip)params.set('tip','1');
  if(g?.ruleset==='lite')params.set('lite','1');
  box.setAttribute('aria-label','轨道交通百科');
  box.style.cssText='margin:auto;padding:0;border:0;border-radius:18px;overflow:hidden;background:white;box-shadow:0 18px 90px #102d4866;width:min(96vw,'+(tip?760:1160)+'px);height:min(92vh,'+(tip?580:900)+'px)';
  frame.title='Starry Metro Wiki';
  frame.style.cssText='width:100%;height:100%;display:block;border:none';
  frame.src='manual.html?'+params+'#'+slug;
  function receive(e){
   if(e.source!==frame.contentWindow)return;
   if(e.data==='wiki-close')box.close();
   if(e.data==='wiki-reset'){seen.clear();remember()}
  }
  addEventListener('message',receive);
  box.onclose=()=>{removeEventListener('message',receive);box.remove();dialog=null};
  box.onclick=e=>{if(e.target===box)box.close()};
  box.append(frame);document.body.append(box);box.showModal();frame.focus();
  if(tip){seen.add(slug);remember()}
  return true;
 }
 function button(g,slug,label){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;
  b.style.cssText='background:#e3f3fa;color:#145780;border:none;border-radius:8px;padding:5px 10px;font:bold 13px system-ui;cursor:pointer';
  b.onclick=e=>{e.stopPropagation();open(g,slug)};
  return b;
 }
 window.StarryWiki={open,button};
})();