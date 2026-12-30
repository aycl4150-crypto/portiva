window.pvCenter=(()=>{
 const by=id=>document.getElementById(id),nav=document.querySelector('.sidebar'),root=by('pvReviews'),mobile=matchMedia('(max-width:900px)');
 const add=(p,k,s='',c='')=>{const e=document.createElement(k);e.textContent=s;if(c)e.className=c;p.append(e);return e};
 const groups=[
  ['Genel bakış',['overview','notifications']],
  ['Sipariş yönetimi',['new','review','quotes','orders','completed','cases','calendar']],
  ['Müşteri ilişkileri',['customers','messages','tickets','reviews']],
  ['Kurye operasyonları',['riders','dispatch']],
  ['Ticaret ve finans',['vendors','sourcing','payments','finance','crew','campaigns']],
  ['Sistem',['settings','prefs','audit']]
 ];
 const paths={
  customers:'M16 20v-2a6 6 0 0 0-12 0v2M10 10a4 4 0 1 0 0-8 4 4 0 1 0 0 8M17 4q7 3 0 6M18 13q4 1 4 7',
  vendors:'M3 11v10h18V11M2 10l3-7h14l3 7q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0M9 21v-6h6v6',
  riders:'M3 5h11v12H8m-5 0H2V9M14 9h4l4 5v3h-2M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  cases:'M8 3h12v18H4V8M1 5h12m-4-4 4 4-4 4M8 14h8M8 17h5',
  dispatch:'M2 4h20v16H2zM2 5l10 8L22 5',

  overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  notifications:'M6 9a6 6 0 0 1 12 0c0 6 3 6 3 8H3c0-2 3-2 3-8M10 21h4',
  new:'M12 3v10m-4-4 4 4 4-4M6 6 3 15v5h18v-5l-3-9M3 15h5l2 2h4l2-2h5',
  review:'M15 3H5v18h9M8 7h5M8 11h3M19 15a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0M18 18l4 4',
  quotes:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h4',
  orders:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  completed:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M7 14h3m4 0h3M7 17h3',
  messages:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
  tickets:'M3 15v-3a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4M3 12h4v6H5l-2-2zM21 12h-4v6h3',
  reviews:'M12 2l3 6.5 7 .9-5 5 1.3 7L12 18l-6.3 3.4 1.3-7-5-5 7-.9z',
  sourcing:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  payments:'M2 5h20v14H2zM2 10h20M6 15h4',
  finance:'M4 3v17h17M8 16v-5m5 5V6m5 10V9',
  crew:'M4 8h16l1 13H3zM8 10V7a4 4 0 0 1 8 0v3',
  campaigns:'M3 4h9l10 10-8 8L3 11zM8 8h.1',
  settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M11 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z',
  prefs:'M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 20h.1',
  audit:'M4 5v5h5M4 10a9 9 0 1 1 1 7M12 7v6l3 1'
 };
 const buttons=new Map([...nav.querySelectorAll('button')].map(b=>[b.dataset.tab||b.dataset.tool||'crew',b]));
 by('devicePrefs').onclick=()=>buttons.get('prefs')?.click();
 const sections=[];
 nav.replaceChildren();nav.classList.add('pvNav');
 for(const [name,keys] of groups){
  const d=add(nav,'details'),head=add(d,'summary',name),count=add(head,'span','','groupCount');
  sections.push({d,keys,count});d.open=!mobile.matches||keys.includes(activeTab);
  for(const key of keys){
   const b=buttons.get(key);if(!b)continue;
   const label=b.firstChild.textContent.trim().replace(/^[^A-Za-zÇçŞşİıÖöÜüĞğ]+/u,''),badge=b.querySelector('.nav-count');
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
   add(b,'span',label);if(badge)b.append(badge);
   d.append(b)
  }
  d.ontoggle=()=>{if(mobile.matches&&d.open)for(const g of sections)if(g.d!==d)g.d.open=false}
 }
 mobile.onchange=()=>{for(const g of sections)g.d.open=!mobile.matches||g.keys.includes(activeTab)};
 function select(tab,scroll){
  for(const {keys,d} of sections)if(keys.includes(tab))d.open=true;
  if(scroll&&mobile.matches)requestAnimationFrame(()=>document.querySelector('.work-main').scrollIntoView({block:'start'}))
 }
 function groupBadges(){
  for(const {keys,count} of sections){
   const id=keys.includes('reviews')?'navReviews':keys.includes('notifications')?'navAlerts':keys.includes('new')?'navNew':'';
   const n=(Number(by(id)?.textContent)||0)+keys.reduce((v,k)=>v+(Number(by('ops-'+k)?.textContent)||0),0); count.textContent=n||''
  }
 }
 for(const id of ['navReviews','navAlerts','navNew','ops-cases','ops-dispatch'])new MutationObserver(groupBadges).observe(by(id),{childList:true});
 groupBadges();
 const sync=by('pvSyncState');
 function synced(ok=true){
  ok=ok&&navigator.onLine;
  sync.dataset.state=ok?'ok':'retry';
  sync.textContent=ok?'Güncel · Son eşitleme '+new Date().toLocaleTimeString('tr-TR'):navigator.onLine?'Güncelleme gecikti · Yeniden deneniyor':'Çevrimdışı · Bağlantı bekleniyor'
 }
 window.addEventListener('offline',()=>synced(false));
 let data=[],seq=0,last=0,busy=false,loaded=false;
 const badge=by('navReviews'),report=add(root,'div','','rvReport'),filters=add(root,'div','','rvFilters');
 const search=add(filters,'input');search.placeholder='Müşteri, sipariş, gemi veya liman';search.type='search';search.ariaLabel=search.placeholder;
 const mode=add(filters,'select'),stars=add(filters,'select');
 mode.ariaLabel='Değerlendirme filtresi';stars.ariaLabel='Yıldız filtresi';
 ['Tümü','Okunmamış','Düşük puanlı (3 ve altı)','Yorum içerenler'].forEach((v,i)=>mode.add(new Option(v,i)));
 stars.add(new Option('Tüm yıldızlar','0'));
 for(let i=5;i;i--)stars.add(new Option(i+' yıldız',i));
 const dates=['Başlangıç','Bitiş'].map(s=>{const x=add(add(filters,'label',s),'input');x.type='date';return x});
 const reset=add(filters,'button','Filtreleri temizle');
 reset.onclick=()=>{mode.selectedIndex=stars.selectedIndex=0;search.value=dates[0].value=dates[1].value='';paint()};
 const note=add(root,'div','','rvNote'),list=add(root,'div','','rvList');
 note.role='status';filters.oninput=()=>paint();
 const labels={service:'Hizmet kalitesi',product:'Ürün memnuniyeti',delivery:'Teslimat performansı'};
 const scores=r=>Object.keys(labels).map(k=>+r[k]);
 const mean=a=>a.reduce((a,b)=>a+b,0)/a.length;
 const score=r=>mean(scores(r)),fmt=n=>Number.isFinite(n)?n.toFixed(1).replace('.',','):'—';
 function summary(){
  const expanded=report.querySelector("details")?.open??!mobile.matches;
  report.replaceChildren();
  const unread=data.filter(r=>!r.read).length;
  badge.textContent=unread;badge.hidden=!unread;
  const stats=add(report,'div','','rvStats');
  for(const [key,num] of [['Genel memnuniyet',fmt(mean(data.map(score)))+' / 5'],['Değerlendirme',data.length],['Okunmamış',unread],['3 puan ve altı',data.filter(r=>score(r)<=3).length]]){
   const box=add(stats,'div');add(box,'span',key);add(box,'strong',num)
  }
  if(!data.length)return;
  const panel=add(report,'details','','rvBreakdown');panel.open=expanded;
  add(panel,'summary','Puan dağılımı');
  const charts=add(panel,'div','','rvCharts');
  for(const [k,label] of Object.entries(labels)){
   const c=add(charts,'div');add(c,'b',label);add(c,'strong',fmt(mean(data.map(r=>+r[k])))+' ★');
   for(let i=5;i;i--){
    const n=data.filter(r=>+r[k]===i).length,bar=add(c,'div','','rvBar');add(bar,'span',i+' ★');
    const meter=add(bar,'progress');meter.max=data.length;meter.value=n;meter.ariaLabel=label+' '+i+' yıldız';add(bar,'span',n)
   }
  }
 }
 async function mark(id){
  const r=data.find(x=>x.id===id);if(!r||r.read)return;
  const {error}=await db.rpc('pv_admin_feedback',{p_seen:id}).then(v=>v,()=>({error:true}));
  if(!data.includes(r))return;
  if(error){note.textContent='Okundu bilgisi kaydedilemedi.';return}
  r.read=true;summary();
  const item=by('rv-'+id);if(item){item.classList.remove('fresh');item.querySelector('em')?.remove()}
 }
 function paint(){
  const opened=new Set([...list.querySelectorAll('details[open]')].map(e=>e.id));
  list.replaceChildren();
  const q=search.value.trim().toLocaleLowerCase('tr');
  const result=data.filter(r=>{
   const date=r.at?new Date(r.at).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}):'';
   return (!q||[r.name,r.no,r.ship,r.port].join(' ').toLocaleLowerCase('tr').includes(q))
    &&[true,!r.read,score(r)<=3,!!r.comment?.trim()][mode.value]
    &&(!+stars.value||Math.round(score(r))===+stars.value)
    &&(!dates[0].value||date>=dates[0].value)&&(!dates[1].value||date&&date<=dates[1].value)
  });
  note.textContent=result.length?result.length+' değerlendirme':loaded?'Bu seçimde değerlendirme bulunamadı.':'Değerlendirmeler yükleniyor…';
  for(const r of result){
   const d=add(list,'details','','rvRow'+(r.read?'':' fresh'));d.id='rv-'+r.id;
   const line=add(d,'summary'),who=add(line,'div');
   add(who,'strong',r.name||'Müşteri');if(!r.read)add(who,'em','Yeni');
   add(who,'small',r.no+' · '+(r.at?new Date(r.at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'}):'Tarih kayıtlı değil'));
   add(line,'b',fmt(score(r))+' ★');
   const detail=add(d,'div','','rvBody');
   add(detail,'p',[r.ship,r.port].filter(Boolean).join(' · '));
   for(const [k,label] of Object.entries(labels)){
    const row=add(detail,'div');add(row,'span',label);add(row,'b','★'.repeat(+r[k])+'☆'.repeat(5-r[k]))
   }
   add(detail,'p',r.comment||'Yorum bırakılmadı.','rvComment');
   add(detail,'button','Siparişi aç →').onclick=()=>{
    expandedRequestIds.add(String(r.id));setActiveTab('completed',true,false);
    by('search').value=r.no;renderRequests().then(()=>by('request-details-'+r.id)?.scrollIntoView({block:'start'}))
   };
   d.open=opened.has(d.id);
   d.ontoggle=()=>{if(d.open&&!r.read)void mark(r.id);else if(!d.open&&r.read&&mode.value==='1')paint()}
  }
 }
 async function refresh(force=false){
  if(busy||(!force&&Date.now()-last<30000))return;
  const v=++seq;busy=true;
  try{
   const {data:rows,error}=await db.rpc('pv_admin_feedback');
   if(v!==seq)return;
   if(error||!Array.isArray(rows))throw Error();
   last=Date.now();
   if(loaded&&JSON.stringify(data)===JSON.stringify(rows))return;
   loaded=true;data=rows;summary();paint()
  }catch{if(v===seq){last=Date.now();loaded=false;note.textContent='Değerlendirmeler alınamadı. Yönetici yetkisini ve SQL kurulumunu kontrol edin.'}}
  finally{if(v===seq)busy=false}
 }
 function clear(){seq++;data=[];last=0;busy=loaded=false;summary();reset.click()}
 return {refresh,select,mark,synced,clear,groupBadges}
})();
