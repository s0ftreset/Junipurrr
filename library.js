(function(root){
 'use strict';
 const damage=['Be gentle with me','A little suffering builds character','I want to make questionable decisions','Absolutely ruin my fucking day'];
 const groups={
  Setting:['Modern','Fantasy','Historical','Supernatural','Sci-fi','Fandom','Omegaverse'],
  Relationship:['Strangers','Established','Marriage','Exes','Friends','Arranged marriage','Shared history','Open-ended'],
  Tropes:['Forced proximity','Forbidden romance','Second chance','Political marriage','Found family','Small town','Slow burn','Court intrigue','Secret relationship','Dragons'],
  'Emotional damage':damage
 };
 const shelves={all:'All stories',characters:'The Little Black Book',scenarios:'Between the Pages',fandom:'Borrowed Universes',saved:'My Questionable Attachments',picks:'Juni’s favorites',updated:'Recently renovated',original:'Original stories'};
 const fold=x=>String(x||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function facets(s){
  const values=new Set([...s.tags,...(s.facets||[]),s.category,s.moods?.setting,s.moods?.connection].map(fold));
  if(values.has('open'))values.add('open ended');
  if(values.has('history'))values.add('shared history');
  if(values.has('arranged marriage')||values.has('political marriage'))values.add('marriage');
  if(!damage.some(x=>values.has(fold(x)))) {
   const i={gentle:0,tangled:1,devastating:3}[s.moods?.intensity];
   if(i!==undefined)values.add(fold(damage[i]));
  }
  return values;
 }
 function chats(s){
  const match=/^([\d,]+(?:\.\d+)?)\s*([km]?)\b/i.exec(s.chatMilestone||'');
  return match?Number(match[1].replaceAll(',',''))*({k:1000,m:1e6}[match[2].toLowerCase()]||1):null;
 }
 function belongs(s,shelf,saved=[]){
  switch(shelf){
   case 'characters':return s.kind==='character';
   case 'scenarios':return s.kind==='scenario';
   case 'fandom':return s.category==='fandom';
   case 'original':return s.category!=='fandom';
   case 'saved':return saved.includes(s.id);
   case 'picks':return !!s.pick;
   case 'updated':return !!s.updated;
   default:return true;
  }
 }
 function select(stories,worlds,{shelf='all',saved=[],query='',filters=[],sort='newest'}={}){
  const terms=fold(query).split(' ');
  const active=Object.values(groups).map(g=>g.filter(f=>filters.includes(f))).filter(g=>g.length);
  const result=stories.filter(s=>{
   if(!belongs(s,shelf,saved)||sort==='chats'&&chats(s)===null)return false;
   const tags=facets(s);
   if(!active.every(g=>g.some(x=>tags.has(fold(x)))))return false;
   const parent=worlds.find(w=>w.id===s.worldId);
   const text=fold([s.title,s.subtitle,s.description,parent?.title,parent?.subtitle,...tags,...s.cast.map(c=>c.name)].join(' '));
   return terms.every(t=>text.includes(t));
  });
  const date=s=>sort==='updated'?(s.updated||s.added):s.added;
  return result.sort((a,b)=>{
   if(sort==='az')return a.title.localeCompare(b.title,'en',{sensitivity:'base'});
   if(sort==='chats')return chats(b)-chats(a);
   if(!date(a)||!date(b))return Number(!!date(b))-Number(!!date(a));
   return date(a).localeCompare(date(b))*(sort==='oldest'?1:-1);
  });
 }
 function weekly(stories,now=Date.now()){
  const week=Math.floor((now-Date.UTC(1970,0,5))/604800000);
  return stories[week%stories.length];
 }
 const api={select,groups,shelves,weekly,belongs,damage};
 if(typeof module==='object')module.exports=api;
 else root.JuniLibrary=api;
})(globalThis);
