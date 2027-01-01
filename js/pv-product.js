window.pvProduct=(()=>{
'use strict';
const admin=!!document.getElementById('adminSection'),en=()=>!admin&&shipLang==='en',t=(a,b)=>en()?b:a;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>typeof s==='string'&&/^https:\/\/[^\s]+$/i.test(s)&&s.length<=1800;
const money=n=>n==null||n===''?'—':admin?Number(n).toLocaleString('tr-TR',{style:'currency',currency:'TRY'}):shipFormatCurrency(Number(n));
const parse=s=>{const m=/^PVX2:([0-9a-f-]{36}) ([^\n]+)\n?/.exec(s||'');return m?{key:m[1],title:m[2],raw:s.slice(m[0].length)}:{raw:s||''}};
const icons={back:'M19 12H5m7-7-7 7 7 7',close:'M6 6l12 12M6 18 18 6',expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',pack:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5'};
const ico=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(c,label,body=h(label))=>`<button type="button" class="${c}" aria-label="${h(label)}">${body}</button>`;
const img=(url,title)=>`<img src="${h(url)}" referrerpolicy="no-referrer" alt="${h(title)}" decoding="async">`;
document.addEventListener('error',e=>{if(e.target.matches?.('.px-shot img,.px-cover img')){e.target.parentElement.classList.add('px-broken');e.target.hidden=true}},true);
function unpack(it,port){
 const {key,title,raw}=parse(it.offer_description),changes=pvDiff.parse(raw)?.d||[];
 const name=changes.find(([k])=>k==='Ürün')?.[2]||it.product_name;
 return {key,title:title||name,raw,changes,port,price:it.sale_price,qty:Number(it.quantity)||1,link:safe(it.offer_product_url)?it.offer_product_url:'',photos:safe(it.offer_image_url)?[it.offer_image_url]:[],spec:[],request:Object.fromEntries(['product_name','category','brand','model','color','specs','size','package_preference','description'].map(k=>[k,it[k]]))}
}
const change=d=>d.changes.map(([k,a,b])=>h(label(k))+' · '+(a?h(a)+' → ':'')+h(b)).join(' &nbsp; / &nbsp; ');
function card(it,port=''){
 const d=unpack(it,port);
 return `<article class="px-card" data-no-translate><button type="button" class="px-open" data-px="${h(JSON.stringify(d))}"><span class="px-cover" data-empty="${t('Görsel yok','No photo')}">${d.photos.length?img(d.photos[0],d.title):ico('pack')}</span><span class="px-copy"><small>${h(it.category||t('Ürün','Product'))} · ${d.qty} ${t('adet','pcs')}</small><strong>${h(d.title)}</strong>${d.changes.length?`<span class="px-change">${change(d)}</span>`:''}<b><span class="ship-price" data-try="${d.qty*d.price}">${money(d.qty*d.price)}</span></b><span class="px-view">${t('Ürünü incele','View product')} ${ico('right')}</span></span></button></article>`
}
const cache=new Map();
async function load(key){
 if(cache.has(key))return cache.get(key);
 const {data,error}=await (admin?db:supabaseClient).rpc('pv_product_read',{p_key:key});
 if(error||!data||!Array.isArray(data.photos)||!Array.isArray(data.spec))throw Error(t('Ürün ayrıntıları yüklenemedi.','Could not load product details.'));
 data.photos=data.photos.filter(safe);data.spec=data.spec.filter(r=>Array.isArray(r)&&r.length===2);
 if(cache.size>=40)cache.delete(cache.keys().next().value);
 cache.set(key,data);return data
}
function modal(cls,label){
 const el=document.createElement('dialog');el.className='px '+cls;el.dataset.noTranslate='';el.setAttribute('aria-label',label);
 document.body.append(el);el.addEventListener('close',()=>el.remove(),{once:true});return el
}
const labels={Ürün:'Product',Marka:'Brand',Model:'Model',Renk:'Colour',Beden:'Size',Depolama:'Storage',İşlemci:'Processor',Kalıp:'Fit',Kumaş:'Fabric',Ölçü:'Size',Ağırlık:'Weight',Malzeme:'Material',Paket:'Pack',Hacim:'Volume',İçerik:'Ingredients',Gramaj:'Weight',Ekran:'Display',Batarya:'Battery',Güç:'Power',Özellikler:'Specifications'};
const label=k=>en()&&Object.hasOwn(labels,k)?labels[k]:k;
function rows(pairs){return `<dl>${pairs.filter(([,v])=>v).map(([k,v])=>`<div><dt>${h(label(k))}</dt><dd>${h(v)}</dd></div>`).join('')}</dl>`}
function gallery(el,d,start,full){
 const list=d.photos,area=el.querySelector('.px-gallery');
 if(!list.length){area.classList.add('px-missing');area.innerHTML=ico('pack')+' '+t('Ürün fotoğrafı eklenmedi','No product photo');return}
 let i=start,z=1,x=0,y=0,pts=new Map();
 const nav=list.length>1;
 area.innerHTML=`<div class="px-strip">${list.map((u,n)=>`<div class="px-shot" data-empty="${t('Fotoğraf yüklenemedi','Photo unavailable')}">${img(u,d.title).replace('<img ',n===i?'<img ':'<img loading="lazy" ')}</div>`).join('')}</div>${nav?btn('px-prev',t('Önceki','Previous'),ico('left'))+btn('px-next',t('Sonraki','Next'),ico('right'))+'<span class="px-count"></span>':''}${full?'<div class="px-tools">'+btn('px-less','−')+btn('px-reset','100%')+btn('px-plus','+')+'</div>':btn('px-expand',t('Tam ekran','Full screen'),ico('expand'))}`;
 const q=s=>area.querySelector(s),strip=q('.px-strip');
 const update=()=>{if(nav){q('.px-count').textContent=(i+1)+' / '+list.length;q('.px-prev').disabled=!i;q('.px-next').disabled=i===list.length-1}};
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
 function scale(n){
  z=Math.max(1,Math.min(4,n));x=clamp(x,strip.clientWidth*(z-1)/2);y=clamp(y,strip.clientHeight*(z-1)/2);
  strip.children[i].firstElementChild.style.transform=`translate(${x}px,${y}px) scale(${z})`;
  if(full)q('.px-reset').textContent=Math.round(z*100)+'%'
 }
 function go(n){scale(1);i=Math.min(list.length-1,Math.max(0,n));strip.scrollLeft=i*strip.clientWidth;update()}
 if(nav){q('.px-prev').onclick=()=>go(i-1);q('.px-next').onclick=()=>go(i+1);
 strip.onscroll=()=>{if(strip.clientWidth){i=Math.max(0,Math.min(list.length-1,Math.round(strip.scrollLeft/strip.clientWidth)));update()}}}
 update();requestAnimationFrame(()=>{if(strip.isConnected)go(start)});
 el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(i+(e.key==='ArrowLeft'?-1:1))}};
 if(!full){
  q('.px-expand').onclick=strip.onclick=()=>{const v=modal('px-full',d.title);v.innerHTML=btn('px-close',t('Kapat','Close'),ico('close'))+'<div class="px-gallery"></div>';v.querySelector('button').onclick=()=>v.close();v.showModal();gallery(v,d,i,true)};
  return
 }
 q('.px-less').onclick=()=>scale(z-.5);q('.px-plus').onclick=()=>scale(z+.5);q('.px-reset').onclick=()=>scale(1);
 strip.ondblclick=()=>scale(z===1?2:1);
 let origin=null;
 const dist=()=>{const [a,b]=pts.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
 strip.onpointerdown=e=>{if(pts.size>=2)return;strip.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);origin=pts.size===1?e:null};
 strip.onpointermove=e=>{const a=pts.get(e.pointerId);if(!a)return;
  if(pts.size===2){const before=dist();pts.set(e.pointerId,e);scale(z*dist()/before)}
  else{pts.set(e.pointerId,e);if(z>1){x+=e.clientX-a.clientX;y+=e.clientY-a.clientY;scale(z)}}};
 strip.onpointerup=e=>{if(pts.delete(e.pointerId)&&origin&&z===1&&Math.abs(e.clientX-origin.clientX)>48)go(i+(e.clientX<origin.clientX?1:-1));origin=null};
 strip.onlostpointercapture=strip.onpointercancel=e=>{pts.delete(e.pointerId);origin=null}
}
function detail(d,preview=false){
 const v=modal('px-detail',d.title),back=t('Teklife dön','Back to quote');
 v.innerHTML=`<header>${btn('px-back',back,ico('back'))}<strong>${preview?'Müşteri önizlemesi':t('Ürün detayı','Product details')}</strong>${btn('px-close',t('Kapat','Close'),ico('close'))}</header><main></main><footer><div><small>${d.qty} ${t('adet · Toplam','pcs · Total')}</small><strong>${d.price?money(d.qty*d.price):'—'}</strong></div>${btn('px-return',preview?'Düzenlemeye dön':back)}</footer>`;
 v.querySelectorAll('button').forEach(b=>b.onclick=()=>v.close());v.showModal();
 const main=v.querySelector('main');
 const nav=document.createElement('nav');nav.className='px-nav';nav.hidden=true;main.before(nav);
 async function draw(){
  let failed=false;
  if(d.key){main.textContent=t('Ürün yükleniyor…','Loading product…');try{d={...d,...await load(d.key)}}catch{failed=true}}
  if(!v.open)return;
  const info=[[t('Ürün durumu','Condition'),d.condition],[t('Garanti','Warranty'),d.warranty],[t('Fatura','Invoice'),d.invoice],[t('Teslimat limanı','Delivery port'),d.port],[t('İade koşulları','Return terms'),d.returns]];
  const req=pvWear.normalize(d.request);
  const original=[['Ürün',req.product_name],...pvWear.rows(req),[t('Paket','Pack'),req.package_preference],[t('Not','Note'),req.description]];
  const group=(a,b)=>b?`<section><h3>${a}</h3>${b}</section>`:'';
  main.innerHTML=`<div class="px-gallery"></div><div class="px-body">${d.brand?`<small>${h(d.brand)}</small>`:''}<h2>${h(d.title)}</h2>
  <div class="px-unit">${t('Birim fiyat','Unit price')} · <b>${money(d.price)}</b></div>
  ${failed?btn('px-retry',t('Ayrıntılar yüklenemedi · Tekrar dene','Details unavailable · Retry')):''}
  ${d.changes.length?pvDiff.render(d.raw,en()):''}
  <div class="px-high">${d.spec.slice(0,4).map(([k,a])=>`<div><small>${h(label(k))}</small><b>${h(a)}</b></div>`).join('')}</div>
  ${group(t('Ürün hakkında','Overview'),h(d.about||(!d.changes.length?d.raw:'')))}
  ${d.about&&!d.changes.length&&d.raw?group(t('Teklif notu','Quote note'),h(d.raw)):''}
  ${d.spec.length?group(t('Ürün özellikleri','Specifications'),rows(d.spec)):''}
  ${group(t('Kutu içeriği','In the box'),h(d.box))}
  ${info.some(a=>a[1])?group(t('Teslimat ve güvenceler','Delivery and coverage'),rows(info)):''}
  ${d.link?`<a href="${h(d.link)}" rel="noopener noreferrer" target="_blank">${t('Ürün bağlantısını aç','Open product link')} ↗</a>`:''}
  <details><summary>${t('İlk talebin','Original request')}</summary>${rows(original)}</details></div>`;
  const sections=[main.querySelector('.px-gallery'),...main.querySelectorAll('.px-body>section:not(.vf-diff)')];
  nav.replaceChildren();nav.hidden=sections.length<2;
  const tabs=sections.map((section,i)=>{
   const tab=document.createElement('button');tab.type='button';tab.textContent=i?section.querySelector('h3').textContent:t('Genel bakış','Overview');
   tab.onclick=()=>main.scrollTo({top:i?section.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-8:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
   nav.append(tab);return tab
  });
  main.onscroll=()=>{let active=0;
   if(main.scrollTop>1)sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=main.getBoundingClientRect().top+30||main.scrollTop+main.clientHeight>=main.scrollHeight-1)active=i});
   tabs.forEach((tab,i)=>tab.setAttribute('aria-current',String(i===active)))};
  main.onscroll();
  const b=v.querySelector('.px-retry');if(b)b.onclick=draw;gallery(v,d,0,false)
 }
 draw()
}
document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-px]');if(b){e.preventDefault();detail(JSON.parse(b.dataset.px))}});
return {card,parse,detail,unpack,load,safe,h}
})();
