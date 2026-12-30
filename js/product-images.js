/* PORTIVA · product previews. Optional approved WooCommerce Store API origins only.
   Configure with supplier permission. Never put credentials in this file. */
window.pvPictures=(()=>{
 'use strict';
 const stores=[]; // e.g. [{origin:'https://store.example',images:['https://cdn.example']}]
 const {t,clean,normalize,data}=pvWear;
 const brandSku=['cap','beanie','mask','keys','shirt','flask','bag','neck'];
 const cats=['Elektronik','Giyim','Kişisel İhtiyaçlar','Teknik Malzemeler','Yiyecek ve İçecek','Diğer'];
 const shelf=[
  [0,/\b(power ?bank|tasinabilir sarj cihazi)\b/],[0,/\b(airpods|earbuds|kablosuz kulaklik)\b/],
  [2,/\b(termos|flask|thermos)\b/],[1,/\b(gunes gozlugu|sunglasses)\b/],
  [3,/\b(multimetre|multimeter|voltmetre)\b/],[0,/\b(hoparlor|speaker)\b/],
  [1,/\b(sirt cantasi|backpack)\b/],[2,/\b(tiras makinesi|shaver)\b/],
  [0,/\bssd\b/],[0,/\b(projeksiyon|projektor|projector)\b/],[0,/\b(sarj aleti|sarj adaptoru|charger)\b/],
  [5,/\b(kitap|book|roman)\b/],[0,/\b(tv box|medya oynatici|media player)\b/]
 ];
 function productLink(item){
  try{
   const raw=(item.description||'').split('\n')[0].trim();
   const url=new URL(/^www\./i.test(raw)?'https://'+raw:raw);
   if(/^https?:$/.test(url.protocol)&&!url.username&&!url.password)return url;
  }catch{}
 }
 function local(item){
  if(clean(item.brand)==='portiva'){
   const idx=brandSku.indexOf(String(item.model||'').split('-')[0]);
   if(idx>=0)return {src:'assets/crew/'+idx+'.webp'+(idx===7?'?v=2':''),exact:true};
  }
  let slug='';
  try{slug=decodeURIComponent(productLink(item)?.pathname.split('/').filter(Boolean).pop()||'')}catch{}
  const idx=cats.indexOf(item.category);
  const {audience,fabric}=data(item);
  const request=[fabric,item.product_name,item.model].filter(Boolean).join(' ');
  const requested=pvWear.classify(request,audience,item.color);
  // Never override discreet intimate-apparel previews with supplier pictures.
  const privateItem=requested>=78&&requested<=89;
  for(const candidate of [privateItem?'':slug,request]){
   const name=clean(candidate);if(!name)continue;
   const n=candidate===request?requested:pvWear.classify(name,audience,item.color);
   if(n!=null&&(idx===1||idx===5||idx===-1||(idx===3&&n>=32&&n<=53)||
       (idx===0&&[51,93].includes(n))||(idx===2&&n>=78))){
    return {src:'assets/styles/'+String(n).padStart(2,'0')+'.webp',discreet:privateItem||(n>=78&&n<=89)};
   }
   const id=shelf.findIndex(([k,re])=>idx===k&&re.test(name));
   if(id!==-1)return {product:id};
  }
  return {};
 }
 const lite=()=>{try{return localStorage.pvLite==='1'}catch{return true}};
 const pool=new Map(),pending=new Map();
 const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const origin=raw=>{try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.origin:''}catch{return ''}};
 const allowed=stores.filter(s=>origin(s.origin)&&origin(s.origin)===s.origin).slice(0,3);
 const compact=s=>String(s||'').replace(/[^\p{L}\p{N} +.-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100);
 function rank(product,item,link){
  const url=productLink({description:product.permalink});
  if(link&&url&&url.origin===link.origin&&url.pathname.replace(/\/$/,'')===link.pathname.replace(/\/$/,''))return 100;
  const words=new Set(clean(product.name).split(' '));
  const matches=v=>clean(v).split(' ').every(k=>words.has(k));
  if(!matches(item.product_name))return -1;
  const {audience,fit}=data(item);
  if((audience==='Erkek'&&words.has('kadin'))||(audience==='Kadın'&&words.has('erkek')))return -1;
  if(['Erkek','Kadın','Unisex'].includes(audience)&&words.has('cocuk'))return -1;
  if(item.brand&& !matches(item.brand))return -1;
  if(item.model&& !matches(item.model))return -1;
  return [audience,item.color,fit].reduce((n,v)=>n+Number(Boolean(v&&matches(v))),0);
 }
 async function lookup(item){
  const link=productLink(item),exact=allowed.find(s=>s.origin===link?.origin);
  const list=exact?[exact,...allowed.filter(s=>s!==exact)]:allowed;
  for(const store of list){
   if(lite())return;
   const slug=store===exact?link.pathname.split('/').filter(Boolean).pop():'';
   const base=store.origin+'/wp-json/wc/store/v1/products';
   const urls=[slug&&/^[a-z0-9_-]{2,160}$/i.test(slug)&&base+'/'+slug,
    base+'?per_page=12&search='+encodeURIComponent(compact(item.product_name))].filter(Boolean);
   for(const url of urls){
    if(lite())return;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3200);
    try{
     const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
     if(!res.ok||Number(res.headers?.get('Content-Length'))>2000000)continue;
     const results=await res.json();
     const valid=[store.origin,...(store.images||[])];
     const best=[].concat(results).filter(x=>x?.name&&x?.images?.length).slice(0,12)
      .map(x=>({score:rank(x,item,link),src:x.images[0].thumbnail||x.images[0].src}))
      .filter(x=>x.score>=0&&valid.includes(origin(x.src))).sort((a,b)=>b.score-a.score)[0];
     if(best)return best.src;
    }catch{}finally{clearTimeout(timer)}
   }
  }
 }
 function look(item){
  if(!allowed.length||lite()||clean(item.brand)==='portiva'||item.photo||item.photo_path||item.offer_image_url||!item.product_name)return '';
  if(local(item).discreet)return '';
  const key=JSON.stringify([pvWear.query(item),productLink(item)?.origin,productLink(item)?.pathname,item.category]);
  if(pool.has(key))return pool.get(key).id;
  while(pool.size>=180)pool.delete(pool.keys().next().value);
  const id=String(++sequence),entry={id};
  pool.set(key,entry);pending.set(id,entry);
  entry.ready=lookup(item).catch(()=>undefined).then(url=>{entry.url=url;return url});
  if(pending.size>180)pending.delete(pending.keys().next().value);
  return id;
 }
 let sequence=0;
 function attach(node){
  const entry=pending.get(node.dataset.pwLookup);
  if(!entry)return;
  entry.ready.then(url=>{
   if(!url||lite()||!node.isConnected){
    if(node.dataset.pwUnknown)node.querySelector('.pw-caption')?.remove();
    return;
   }
   const image=new Image();image.decoding='async';image.alt='';image.referrerPolicy='no-referrer';
   image.onload=()=>{
    if(!node.isConnected||lite())return;
    node.querySelector('.pw-frame')?.replaceChildren(image);
   };
   image.src=url;
  });
 }
 if(allowed.length)new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(node.matches('[data-pw-lookup]'))attach(node);
   node.querySelectorAll('[data-pw-lookup]').forEach(attach);
  }
 }).observe(document.documentElement,{subtree:true,childList:true});
 function fallback(item){
  return '<span aria-hidden="true" class="pv-photo cat-photo p'+Math.max(0,cats.indexOf(item.category))+'"></span>';
 }
 function html(raw,art){
  const item=normalize(raw);
  if(item.photo)return art||fallback(item);
  const pick=local(item),id=pick.exact?'':look(item),base=art||fallback(item);
  const picture=pick.src?`<img class="pw-auto" loading="lazy" src="${pick.src}" alt="" decoding="async" referrerpolicy="no-referrer">`:
    pick.product!=null?`<span aria-hidden="true" class="pv-photo prod-photo p${pick.product}"></span>`:base;
  if(!pick.src&&pick.product==null&&!id)return base;
  return `<span class="pw-preview" data-no-translate ${!pick.src&&pick.product==null?'data-pw-unknown="1"':''} ${id?'data-pw-lookup="'+id+'"':''}><span class="pw-frame">${picture}${pick.src?'<span class="pw-backup" hidden>'+base+'</span>':''}</span>${pick.exact?'':'<span class="pw-caption">'+t('Temsili görsel','Illustration')+'</span>'}</span>`;
 }
 document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.matches?.('.pw-auto'))return;
  const parent=img.closest('.pw-preview'),backup=parent?.querySelector('.pw-backup');
  if(backup){parent.querySelector('.pw-frame').replaceChildren(backup.firstElementChild);parent.querySelector('.pw-caption')?.remove()}
 },true);
 // Keep the most recent order's private uploads in this tab only. Never make the bucket public.
 let last;
 function forget(){
  if(last)for(const row of last.photos)if(row.url)URL.revokeObjectURL(row.url);
  last=undefined;
 }
 function remember(code,items){
  forget();
  try{last={code,photos:items.map(it=>({name:it.product_name,url:it.photo?URL.createObjectURL(it.photo):null}))}}catch{last=undefined}
 }
 function detail(item,index,code){
  if(/^https:\/\//i.test(item.offer_image_url||''))return '';
  const own=code&&code===last?.code&&last.photos[index];
  const art=own?.url&&own.name===item.product_name?`<img src="${escape(own.url)}" alt="">`:html(item);
  return `<div class="pw-detail">${art}</div>`;
 }
 function admin(raw){
  const item=normalize(raw);
  if(/^https:\/\//i.test(item.offer_image_url||''))return `<img src="${escape(item.offer_image_url)}" class="photo" referrerpolicy="no-referrer" alt="Teklif görseli" loading="lazy">`;
  if(item.photo_path)return '';
  return `<div class="pw-admin">${html(item)}</div>`;
 }
 return {html,local,detail,admin,remember,forget,look};
})();
