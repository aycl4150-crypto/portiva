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
 const {key,title,raw}=parse(it.offer_description),changes=(pvDiff.parse(raw)?.d||[]).filter(([k,a,b])=>!PVValue.same(k,a,b));
 const name=changes.find(([k])=>k==='Ürün')?.[2]||it.product_name;
 return {key,title:title||name,raw,changes,port,price:it.sale_price,qty:Number(it.quantity)||1,link:safe(it.offer_product_url)?it.offer_product_url:'',photos:safe(it.offer_image_url)?[it.offer_image_url]:[],spec:[],request:Object.fromEntries(['product_name','category','brand','model','color','specs','size','package_preference','description'].map(k=>[k,it[k]]))}
}
const change=d=>d.changes.map(([k,a,b])=>h(label(k))+' · '+(a?h(a)+' → ':'')+h(b)).join(' &nbsp; / &nbsp; ');
const generic=v=>/^(?:cep telefonu|akıllı telefon|telefon|phone|smartphone|bilgisayar|laptop|tablet|elektronik|ürün|product|diğer)$/iu.test((v||'').trim().toLocaleLowerCase('tr'));
const norm=v=>String(v||'').toLocaleLowerCase('tr').replace(/\s/g,'');
function present(d){
 const attrs=new Map();
 for(const [k,v] of [...d.spec,...d.changes.map(([k,,v])=>[k,v])])if(v)attrs.set(norm(k),[k,v]);
 const get=k=>attrs.get(norm(k))?.[1];
 let title=get('Ürün')||d.title||'',brand=get('Marka')||d.brand||'',model=get('Model');
 const note=(pvDiff.parse(d.raw)?.n??d.raw??'').trim();
 if(generic(title)&&!model&&note.length<190){
  const match=/^(?:apple\s+)?(?:[a-z0-9]+\/[a-z]\s+)?(iphone\s+\d{1,2}(?:\s+(?:pro max|pro|plus|mini|air))?)(?:\s+(\d+)\s*(gb|tb))?(?:\s+akıllı telefon)?(?:\s+(buz mavisi|siyah|beyaz|mavi|bordo|gri|pembe|yeşil|turuncu|kırmızı))?$/i.exec(note);
  if(match){
   model=match[1];if(!brand&&/^apple /i.test(note))brand='Apple';
   if(match[2]&&!get('Depolama'))attrs.set('depolama',['Depolama',match[2]+' '+match[3].toUpperCase()]);
   if(match[4]&&!get('Renk'))attrs.set('renk',['Renk',match[4]]);
  }
 }
 if(model&&(!title||generic(title)))title=model;
 else if(model&&!norm(title).includes(norm(model)))title+=' · '+model;
 if(brand&&norm(title.split(' ').slice(0,brand.split(' ').length).join(' '))===norm(brand)&&title.length>brand.length)title=title.slice(brand.length).trim();
 if(!title||generic(title))title=t('Ürün teklifi','Product offer');
 const priority=['depolama','renk','beden','ram','kapasite','ölçü','hacim','gramaj'];
 const rank=k=>priority.indexOf(k)<0?99:priority.indexOf(k);
 const features=[...attrs].filter(([k])=>!['marka','model','ürün'].includes(k)).sort(([a],[b])=>rank(a)-rank(b)).map(([,r])=>r);
 if(/^iphone$/i.test(brand)){brand='Apple';if(!/iphone/i.test(title))title='iPhone '+title}
 const brief=features.filter(([,v])=>v.length<=36&&!(norm(v).length>=3&&norm(title).includes(norm(v)))).slice(0,3);
 const extra=features.filter(pair=>!brief.includes(pair));
 return {...d,brand,title,features,brief,extra}
}
function identity(d,tag){
 const brief=d.brief;
 return `<small class="px-brand">${h(d.brand||d.request.category||t('Teklif','Quote'))}</small><${tag}>${h(d.title)}</${tag}>${brief.length?'<span class="px-meta">'+brief.map(([k,v])=>`<span>${['Depolama','Renk','Beden','Hacim','Gramaj'].includes(k)?'':h(label(k))+' '}<b>${h(v)}</b></span>`).join('')+'</span>':''}`
}
function content(data){
 const d=present(data);
 return `<span class="px-cover" data-empty="${t('Görsel yok','No photo')}">${d.photos.length?img(d.photos[0],d.title):ico('pack')}</span><span class="px-copy">${identity(d,'strong')}</span>${d.changes.length?`<span class="px-change">${change(d)}</span>`:''}<span class="px-bottom"><span><small>${d.qty} ${t('adet','pcs')} · </small><b class="ship-price" data-try="${d.qty*d.price}">${money(d.qty*d.price)}</b></span><span class="px-view">${t('Ürünü incele','View product')} ${ico('right')}</span></span>`
}
const cache=new Map(),pending=new Map();
function load(key){
 if(!pending.has(key))pending.set(key,fetchSheet(key).finally(()=>pending.delete(key)));
 return pending.get(key)
}
function card(it,port=''){
 const d=unpack(it,port);
 return `<article class="px-card" data-no-translate><button type="button" class="px-open" data-px="${h(JSON.stringify(d))}">${content({...d,...cache.get(d.key)})}</button></article>`
}
if(!admin&&window.MutationObserver){
 async function hydrate(b){
  const value=b.dataset.px,d=JSON.parse(value);
  if(!d.key)return;
  try{
   const sheet=await load(d.key);
   if(b.isConnected&&b.dataset.px===value)b.innerHTML=content({...d,...sheet})
  }catch{/* Detail view allows retry. */}
 }
 const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);hydrate(e.target)}
 },{rootMargin:'300px'}):null;
 const watch=b=>observer?observer.observe(b):hydrate(b);
 const scan=node=>{
  if(node.nodeType!==1)return;
  const selector='button.px-open[data-px]';
  if(node.matches(selector))watch(node);
  else node.querySelectorAll(selector).forEach(watch)
 };
 new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(scan))).observe(document.documentElement,{childList:true,subtree:true});
 scan(document.documentElement)
}
async function fetchSheet(key){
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
function compare(d){
 const x=pvDiff.parse(d.raw), wanted=pvDiff.fields(d.request);
 const offered=new Map([['Ürün',d.title],['Marka',d.brand],['Model',d.title],...d.spec,...d.features].map(([k,v])=>[norm(k),v]));
 const pairs=new Map(d.changes.filter(([k,a,b])=>!PVValue.same(k,a,b)).map(([k,a,b])=>[norm(k),[k,a,b,true]]));
 for(const [k,v] of wanted){
  if(!v||pairs.has(norm(k)))continue;
  const val=offered.get(norm(k));
  pairs.set(norm(k),[k,v,val,!!val&&!PVValue.same(k,v,val)&&k!=='Ürün'&&!(k==='Model'&&norm(val).includes(norm(v)))])
 }
 if(d.request.description&&!pairs.has('not'))pairs.set('not',['Not',d.request.description]);
 if(!pairs.size&&!x)return '';
 const display=v=>v?h(v):'<span aria-label="'+t('Belirtilmedi','Not specified')+'">—</span>';
 return `<section class="px-compare"><h3>${t('Talebin ve teklifimiz','Request and offer')}</h3>
 <table><thead><tr><th scope="col">${t('Özellik','Detail')}</th><th scope="col">${t('Talebin','Requested')}</th><th scope="col">${t('Teklifimiz','Offered')}</th></tr></thead>
 <tbody>${[...pairs.values()].map(([k,a,b,diff])=>`<tr class="${diff?'px-different':''}"><th scope="row">${h(k==='Not'?t('Not','Note'):label(k))}</th><td>${display(a)}</td><td>${display(b)}${diff?'<small>'+t('Farklı','Different')+'</small>':''}</td></tr>`).join('')}</tbody></table>
 ${x?`<p><strong>${t('Neden farklı?','Why the change?')}</strong>${h(x.c||pvDiff.explain(x.d,x.r,en()))}</p>${x.n?'<p>'+h(x.n)+'</p>':''}`:''}</section>`
}
function detail(d,preview=false){
 const v=modal('px-detail',d.title),back=t('Teklife dön','Back to quote');
 v.innerHTML=`<header>${btn('px-back',back,ico('back'))}<img class="px-logo" src="assets/ui/image-06.svg" alt="PORTIVA"><span>${preview?'Önizleme':t('Teklif detayı','Quote details')}</span></header><main></main><footer><div><small>${d.qty} ${t('adet · Toplam','pcs · Total')}</small><strong>${d.price!=null&&d.price!==''?money(d.qty*d.price):'—'}</strong></div>${btn('px-return',preview?'Düzenlemeye dön':back)}</footer>`;
 v.querySelectorAll('button').forEach(b=>b.onclick=()=>v.close());v.showModal();
 const main=v.querySelector('main');
 const nav=document.createElement('nav');nav.className='px-nav';nav.hidden=true;main.before(nav);
 async function draw(){
  let failed=false;
  if(d.key){main.textContent=t('Ürün yükleniyor…','Loading product…');try{d={...d,...await load(d.key)}}catch{failed=true}}
  if(!v.open)return;
  const info=[[t('Ürün durumu','Condition'),d.condition],[t('Garanti','Warranty'),d.warranty],[t('Fatura','Invoice'),d.invoice],[t('Teslimat limanı','Delivery port'),d.port],[t('İade koşulları','Return terms'),d.returns]];
  const group=(a,b)=>b?`<section><h3>${a}</h3>${b}</section>`:'';
  d=present(d);
  v.setAttribute('aria-label',d.title);
  main.innerHTML=`<div class="px-identity">${identity(d,'h2')}</div>
  <div class="px-gallery"></div><div class="px-body">
  <div class="px-unit">${t('Birim fiyat','Unit price')} <b>${money(d.price)}</b></div>
  ${failed?btn('px-retry',t('Ayrıntılar yüklenemedi · Tekrar dene','Details unavailable · Retry')):''}
  ${compare(d)}
  <div class="px-high">${d.extra.slice(0,4).map(([k,a])=>`<div><small>${h(label(k))}</small><b>${h(a)}</b></div>`).join('')}</div>
  ${group(t('Ürün hakkında','Overview'),h(d.about||(!d.changes.length?d.raw:'')))}
  ${d.about&&!d.changes.length&&d.raw?group(t('Teklif notu','Quote note'),h(d.raw)):''}
  ${d.extra.length>4?group(t('Diğer özellikler','More specifications'),rows(d.extra.slice(4))):''}
  ${group(t('Kutu içeriği','In the box'),h(d.box))}
  ${info.some(a=>a[1])?group(t('Teslimat ve güvenceler','Delivery and coverage'),rows(info)):''}
  ${d.link?`<a href="${h(d.link)}" rel="noopener noreferrer" target="_blank">${t('Ürün bağlantısını aç','Open product link')} ↗</a>`:''}
  </div>`;
  const sections=[main.querySelector('.px-gallery'),...main.querySelectorAll('.px-body>section:not(.vf-diff)')];
  nav.replaceChildren();nav.hidden=sections.length<2;
  const tabs=sections.map((section,i)=>{
   const tab=document.createElement('button');tab.type='button';tab.textContent=i?(section.matches('.px-compare')?t('Karşılaştırma','Compare'):section.querySelector('h3').textContent):t('Genel bakış','Overview');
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
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('px-keys'),true);
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('px-keys')},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-px]');if(b){e.preventDefault();detail(JSON.parse(b.dataset.px))}});
return {card,parse,detail,unpack,load,safe,h,generic,present,compare}
})();
